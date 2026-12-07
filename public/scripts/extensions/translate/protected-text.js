/**
 * protected-text — keeps markup and protocol blocks out of machine translation.
 *
 * Stock Translate sent the whole message to the provider. Google then translated
 * `<sola_easel>` into `<sola_caballete>` (leaving `</sola_easel>` alone) and the labels and
 * spacing inside the block, so the preset's regex could no longer find it. Any preset that
 * renders a custom block (`<fengine>`, `<internal_states>`, ...) broke the same way.
 *
 * What is protected (sent to no provider, restored byte-for-byte):
 *  - paired NON-standard elements with everything inside them (`<sola_easel>...</sola_easel>`),
 *    and code-like standard ones (`<style>`, `<script>`, `<pre>`, `<code>`, `<svg>`, ...);
 *  - any other tag on its own (`<b>`, `</span>`, `<br/>`, an unpaired `<foo>`), so the text
 *    inside ordinary HTML still gets translated;
 *  - HTML comments, fenced and inline code, `{{macros}}` and markdown images.
 *
 * How: each protected span becomes a `⟦n⟧` placeholder (live-checked: Google keeps these in
 * es/ja/ru/de, while it dropped `[[n]]` in Russian) and the masked text goes out in one
 * request, through the provider's usual chunking. The reply is accepted only if every
 * placeholder comes back exactly once with no stray brackets, and lone tags (`<b>`, `</b>`)
 * in their original order; self-contained spans may move, since Japanese and Korean reorder
 * them. Otherwise it fails closed: the prose between the spans is translated piece by piece
 * (one request per piece) and the original spans are put back in between, so a provider can
 * never corrupt them.
 *
 * Pure module (no imports) so it can be unit tested in node.
 */

const OPEN = '⟦';
const CLOSE = '⟧';

/** Standard HTML element names. Anything else that looks like a tag is a custom element. */
const HTML_ELEMENTS = new Set([
    'a', 'abbr', 'address', 'area', 'article', 'aside', 'audio', 'b', 'base', 'bdi', 'bdo', 'big',
    'blockquote', 'body', 'br', 'button', 'canvas', 'caption', 'center', 'cite', 'code', 'col',
    'colgroup', 'data', 'datalist', 'dd', 'del', 'details', 'dfn', 'dialog', 'div', 'dl', 'dt', 'em',
    'embed', 'fieldset', 'figcaption', 'figure', 'font', 'footer', 'form', 'h1', 'h2', 'h3', 'h4',
    'h5', 'h6', 'head', 'header', 'hgroup', 'hr', 'html', 'i', 'iframe', 'img', 'input', 'ins', 'kbd',
    'label', 'legend', 'li', 'link', 'main', 'map', 'mark', 'marquee', 'menu', 'meta', 'meter', 'nav',
    'nobr', 'noscript', 'object', 'ol', 'optgroup', 'option', 'output', 'p', 'param', 'picture', 'pre',
    'progress', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'script', 'search', 'section', 'select', 'slot',
    'small', 'source', 'span', 'strike', 'strong', 'style', 'sub', 'summary', 'sup', 'table', 'tbody',
    'td', 'template', 'textarea', 'tfoot', 'th', 'thead', 'time', 'title', 'tr', 'track', 'tt', 'u',
    'ul', 'var', 'video', 'wbr',
]);

/** Standard elements whose contents are code or graphics, not prose: kept whole. */
const RAW_ELEMENTS = new Set(['script', 'style', 'pre', 'code', 'textarea', 'svg', 'math', 'template']);

/** Elements that never have an end tag. */
const VOID_ELEMENTS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);

/** A start or end tag at the cursor. Quoted attribute values may contain `>`. */
const TAG_RE = /<(\/?)([A-Za-z][\w:.-]*)(\s(?:[^<>"']|"[^"]*"|'[^']*')*?)?(\/?)>/y;
const FENCE_OPEN_RE = /[ \t]{0,3}(`{3,}|~{3,})/y;
const IMAGE_RE = /!\[.*?]\([^)]*\)/y;
const LETTER_RE = /\p{L}/u;

/**
 * @param {string} s
 * @returns {string}
 */
function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
}

/**
 * Pairs every start tag named `name` (any case) in `text` with its end tag, nesting honored.
 * One pass per name, so a message full of unclosed tags stays linear.
 * @param {string} text
 * @param {string} name
 * @returns {Map<number, number>} Start tag index -> index right after its end tag (closed ones only)
 */
function matchElements(text, name) {
    const re = new RegExp(`<(\\/?)${escapeRegex(name)}(?:\\s(?:[^<>"']|"[^"]*"|'[^']*')*?)?(\\/?)>`, 'gi');
    const ends = new Map();
    const open = [];
    for (const m of text.matchAll(re)) {
        if (m[1]) {
            if (open.length) ends.set(open.pop(), m.index + m[0].length);
        } else if (!m[2]) {
            open.push(m.index);
        }
    }
    return ends;
}

/**
 * End of a fenced code block opened at a line start, or the end of the text when unclosed.
 * @param {string} text
 * @param {number} pos Line start
 * @returns {number} Index right after the closing fence line's content, or -1 if no fence opens here
 */
function findFenceEnd(text, pos) {
    FENCE_OPEN_RE.lastIndex = pos;
    const open = FENCE_OPEN_RE.exec(text);
    if (!open) return -1;
    const lineEnd = text.indexOf('\n', pos);
    // CommonMark: a backtick fence's info string has no backticks (```x``` is inline code)
    if (open[1][0] === '`' && text.slice(FENCE_OPEN_RE.lastIndex, lineEnd === -1 ? text.length : lineEnd).includes('`')) return -1;
    if (lineEnd === -1) return text.length;
    const close = new RegExp(`^[ \\t]{0,3}${escapeRegex(open[1][0])}{${open[1].length},}[ \\t]*$`, 'gm');
    close.lastIndex = lineEnd + 1;
    const m = close.exec(text);
    return m ? m.index + m[0].length : text.length;
}

/**
 * End of an inline code span opened by the backtick run at `pos` (same run length, same paragraph).
 * @param {string} text
 * @param {number} pos
 * @returns {{ end: number, run: number }} `end` is -1 when the run opens no span
 */
function findInlineCodeEnd(text, pos) {
    let run = 0;
    while (text[pos + run] === '`') run++;
    const paragraphEnd = text.indexOf('\n\n', pos);
    const limit = paragraphEnd === -1 ? text.length : paragraphEnd;
    for (let i = pos + run; i < limit; i++) {
        if (text[i] !== '`') continue;
        let n = 0;
        while (text[i + n] === '`') n++;
        if (n === run) return { end: i + n, run };
        i += n - 1;
    }
    return { end: -1, run };
}

/**
 * Pairs every `{{` in `text` with its `}}`, nesting honored, in one pass.
 * @param {string} text
 * @returns {Map<number, number>} `{{` index -> index right after its `}}` (closed ones only)
 */
function matchMacros(text) {
    const ends = new Map();
    const open = [];
    for (let i = 0; i < text.length - 1; i++) {
        if (text[i] === '{' && text[i + 1] === '{') {
            open.push(i++);
        } else if (text[i] === '}' && text[i + 1] === '}') {
            if (open.length) ends.set(open.pop(), i + 2);
            i++;
        }
    }
    return ends;
}

/**
 * Finds the spans of `text` that must not be translated. Spans are sorted, disjoint, and
 * spans separated only by whitespace are merged (fewer placeholders, layout kept verbatim).
 * A span is `anchored` when it holds a lone start or end tag (`<b>`, `</b>`, an unclosed
 * `<foo>`): moving one past another would break the markup. Everything else is
 * self-contained and may legitimately move when a language reorders the sentence.
 * @param {string} text
 * @returns {Array<{ start: number, end: number, anchored: boolean }>}
 */
export function findProtectedSpans(text) {
    /** @type {Array<{ start: number, end: number, anchored: boolean }>} */
    const spans = [];
    /** @type {Map<string, Map<number, number>>} */
    const elementEnds = new Map();
    /** @type {Map<number, number> | null} */
    let macroEnds = null;
    let pos = 0;
    while (pos < text.length) {
        let end = -1;
        let anchored = false;
        const ch = text[pos];

        if (pos === 0 || text[pos - 1] === '\n') {
            end = findFenceEnd(text, pos);
        }

        if (end === -1 && ch === '<') {
            if (text.startsWith('<!--', pos)) {
                const close = text.indexOf('-->', pos + 4);
                end = close === -1 ? text.length : close + 3;
            } else {
                TAG_RE.lastIndex = pos;
                const tag = TAG_RE.exec(text);
                if (tag) {
                    end = TAG_RE.lastIndex;
                    const [, closing, name, , selfClosing] = tag;
                    const lower = name.toLowerCase();
                    anchored = !selfClosing && !VOID_ELEMENTS.has(lower);
                    if (!closing && !selfClosing && (RAW_ELEMENTS.has(lower) || !HTML_ELEMENTS.has(lower))) {
                        if (!elementEnds.has(lower)) elementEnds.set(lower, matchElements(text, name));
                        const elementEnd = elementEnds.get(lower).get(pos) ?? -1;
                        if (elementEnd !== -1) {
                            end = elementEnd;
                            anchored = false;
                        }
                    }
                }
            }
        } else if (end === -1 && ch === '`') {
            const code = findInlineCodeEnd(text, pos);
            if (code.end === -1) {
                pos += code.run;
                continue;
            }
            end = code.end;
        } else if (end === -1 && ch === '{' && text[pos + 1] === '{') {
            macroEnds ??= matchMacros(text);
            end = macroEnds.get(pos) ?? -1;
        } else if (end === -1 && ch === '!' && text[pos + 1] === '[') {
            IMAGE_RE.lastIndex = pos;
            if (IMAGE_RE.exec(text)) end = IMAGE_RE.lastIndex;
        }

        if (end > pos) {
            const last = spans[spans.length - 1];
            if (last && !text.slice(last.end, pos).trim()) {
                last.end = end;
                last.anchored ||= anchored;
            } else {
                spans.push({ start: pos, end, anchored });
            }
            pos = end;
        } else {
            pos++;
        }
    }
    return spans;
}

/**
 * @param {string} text
 * @returns {boolean} Whether a translator has anything to do with it
 */
function isTranslatable(text) {
    return LETTER_RE.test(text);
}

/**
 * Translates `text` without its leading/trailing whitespace and puts the original edges back,
 * so providers that trim (or pad) their output can't change the layout around a piece.
 * @param {string} text
 * @param {(text: string) => Promise<string>} translateFn
 * @returns {Promise<string>}
 */
export async function translateKeepingEdges(text, translateFn) {
    const lead = text.match(/^\s*/)[0];
    if (lead.length === text.length) return text;
    const trail = text.match(/\s*$/)[0];
    const core = text.slice(lead.length, text.length - trail.length);
    const translated = await translateFn(core);
    return lead + String(translated ?? '').trim() + trail;
}

/**
 * Puts the protected spans back into a translated masked text. Every placeholder must come
 * back exactly once and anchored ones in their original relative order; movable ones may be
 * reordered (Japanese and Korean really do move them, live-checked against Google).
 * @param {string} translated Provider output for the masked text
 * @param {string[]} tokens Original protected spans, in order
 * @param {string[]} fragments Original prose between them (tokens.length + 1 entries)
 * @param {boolean[]} [movable] Per token: may it change places? Default: none may
 * @returns {string | null} The restored text, or null if any placeholder was lost or mangled
 */
export function restorePlaceholders(translated, tokens, fragments, movable = []) {
    const re = new RegExp(`(\\s*)${OPEN}\\s*(\\d+)\\s*${CLOSE}(\\s*)`, 'g');
    const seen = new Set();
    let lastAnchored = -1;
    let out = '';
    let last = 0;
    for (const m of translated.matchAll(re)) {
        const between = translated.slice(last, m.index);
        const i = Number(m[2]);
        if (i >= tokens.length || seen.has(i) || between.includes(OPEN) || between.includes(CLOSE)) return null;
        if (!movable[i]) {
            if (i < lastAnchored) return null;
            lastAnchored = i;
        }
        seen.add(i);
        // Whitespace that carries line structure around a span is the original's (a preset
        // regex may anchor a block at a line start); same-line spacing is the translator's.
        const origBefore = fragments[i].match(/\s*$/)[0];
        const origAfter = fragments[i + 1].match(/^\s*/)[0];
        const before = origBefore.includes('\n') || m[1].includes('\n') ? origBefore : m[1];
        const after = origAfter.includes('\n') || m[3].includes('\n') ? origAfter : m[3];
        out += between + before + tokens[i] + after;
        last = m.index + m[0].length;
    }
    const rest = translated.slice(last);
    if (seen.size !== tokens.length || rest.includes(OPEN) || rest.includes(CLOSE)) return null;
    return out + rest;
}

/**
 * Translates `text` while keeping every protected span byte-for-byte (see module doc).
 * Provider errors propagate; a provider that mangles placeholders cannot reach the spans.
 * @param {string} text
 * @param {(text: string) => Promise<string>} translateFn Translates one piece of text
 * @returns {Promise<string>}
 */
export async function translateProtected(text, translateFn) {
    const spans = findProtectedSpans(text);
    if (spans.length === 0) {
        return await translateFn(text);
    }

    const tokens = spans.map(s => text.slice(s.start, s.end));
    const fragments = [text.slice(0, spans[0].start)];
    for (let i = 0; i < spans.length; i++) {
        fragments.push(text.slice(spans[i].end, spans[i + 1]?.start ?? text.length));
    }
    if (!fragments.some(isTranslatable)) {
        return text;
    }

    // A literal ⟦ or ⟧ in the message would make placeholders ambiguous: skip straight to pieces.
    if (!text.includes(OPEN) && !text.includes(CLOSE)) {
        const masked = fragments.map((f, i) => i < tokens.length ? f + OPEN + i + CLOSE : f).join('');
        const translated = await translateKeepingEdges(masked, translateFn);
        const restored = restorePlaceholders(translated, tokens, fragments, spans.map(s => !s.anchored));
        if (restored !== null) {
            return restored;
        }
        console.warn('[translate] The translator lost or changed placeholders; translating around protected markup instead.');
    }

    let out = '';
    for (let i = 0; i < fragments.length; i++) {
        out += isTranslatable(fragments[i]) ? await translateKeepingEdges(fragments[i], translateFn) : fragments[i];
        if (i < tokens.length) out += tokens[i];
    }
    return out;
}

/**
 * Splits text into chunks of at most `size` characters, preferring paragraph, then line, then
 * word boundaries, never cutting a `⟦n⟧` placeholder. Joining the chunks gives back `text`
 * exactly (the separators stay at the end of the chunk before them).
 * @param {string} text
 * @param {number} size
 * @returns {string[]}
 */
export function splitTranslationChunks(text, size) {
    if (size <= 0 || text.length <= size) return [text];
    const chunks = [];
    let pos = 0;
    while (text.length - pos > size) {
        const window = text.slice(pos, pos + size);
        let cut = -1;
        for (const sep of ['\n\n', '\n', ' ']) {
            const at = window.lastIndexOf(sep);
            if (at > 0) {
                cut = at + sep.length;
                break;
            }
        }
        if (cut === -1) {
            cut = size;
            const open = window.lastIndexOf(OPEN);
            if (open > 0 && window.indexOf(CLOSE, open) === -1) cut = open;
        }
        chunks.push(text.slice(pos, pos + cut));
        pos += cut;
    }
    chunks.push(text.slice(pos));
    return chunks;
}

/**
 * Translates text in chunks of at most `size` characters, one request per chunk. Each chunk's
 * edge whitespace is kept, so the paragraph breaks between chunks survive (stock joined the
 * translated chunks with nothing, gluing paragraphs together past the chunk limit).
 * @param {string} text
 * @param {number} size
 * @param {(text: string) => Promise<string>} translateFn
 * @returns {Promise<string>}
 */
export async function translateInChunks(text, size, translateFn) {
    if (text.length <= size) {
        return await translateFn(text);
    }
    let result = '';
    for (const chunk of splitTranslationChunks(text, size)) {
        result += await translateKeepingEdges(chunk, translateFn);
    }
    return result;
}
