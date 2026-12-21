import { html, nothing, render } from '../lit.js';
import { chatLabel } from '../chat-label.js';
import { rowTime } from '../chat-groups.js';

/** @typedef {import('../chat-tree.js').ManualFolder} ManualFolder */

/**
 * A draft lives only as long as the dialog. The caller owns persistence.
 * @param {import('../chat-tree.js').Thread<import('./k-rail-left.js').ChatRow>[]} threads
 * @param {ManualFolder[]} folders
 * @param {string} previous Empty when creating.
 * @param {Set<string>} pins
 * @returns {Promise<ManualFolder|null|undefined>} Folder, null to remove, undefined to cancel.
 */
export function openFolderEditor(threads, folders, previous, pins) {
    const dialog = document.createElement('dialog');
    dialog.className = 'k-rl-editor';
    dialog.setAttribute('aria-labelledby', 'k-rl-editor-heading');
    const membership = new Map(folders.flatMap(folder => folder.ids.map(id => [id, folder.name])));
    const selected = new Set(threads.filter(t => membership.get(t.row.id) === previous).map(t => t.row.id));
    // Put existing members first, without moving rows under the pointer as boxes are checked.
    const choices = [...threads].sort((a, b) => Number(selected.has(b.row.id)) - Number(selected.has(a.row.id)));
    const rows = choices.map(({ row, branches, lastMs }) => {
        const label = chatLabel(row.title);
        const name = label.stamped && row.preview ? row.preview : label.text;
        const from = membership.get(row.id);
        const meta = [
            pins.has(row.id) && 'Pinned',
            from && from !== previous && `From ${from}`,
            branches.length && `${branches.length} branch${branches.length === 1 ? '' : 'es'}`,
            rowTime(lastMs),
        ].filter(Boolean).join(' · ');
        return html`<label title=${row.title}>
            <input type="checkbox" .checked=${selected.has(row.id)} .value=${row.id}>
            <span>${name}${meta ? html`<small>${meta}</small>` : nothing}</span>
        </label>`;
    });
    /** @type {ManualFolder|null|undefined} */
    let result;
    render(html`
        <form>
            <h2 id="k-rl-editor-heading">${previous ? 'Edit folder' : 'New folder'}</h2>
            <input type="text" required maxlength="80" aria-label="Folder name" placeholder="Folder name"
                .value=${previous} autofocus>
            <p>Choose chats to move here with their branches. Chat names stay the same.
                ${pins.size ? 'Pinned chats stay on the shelf until unpinned.' : ''}</p>
            <div class="k-rl-filter">
                <input type="search" aria-label="Search chats" placeholder="Search chats and branches">
                <output>${selected.size} selected</output>
            </div>
            <div class="k-rl-choices" role="group" aria-label="Chats">
                ${rows}
                <p hidden>No chats match your search.</p>
            </div>
            <footer>
                ${previous ? html`<button type="button" class="k-rl-remove">Remove folder</button>` : nothing}
                <button type="button" @click=${() => dialog.close()}>Cancel</button>
                <button type="submit">${previous ? 'Save' : 'Create folder'}</button>
            </footer>
        </form>`, dialog);
    const form = /** @type {HTMLFormElement} */ (dialog.querySelector('form'));
    const name = /** @type {HTMLInputElement} */ (form.querySelector('[type=text]'));
    const search = /** @type {HTMLInputElement} */ (form.querySelector('[type=search]'));
    const labels = form.querySelectorAll('label');
    const empty = /** @type {HTMLElement} */ (form.querySelector('.k-rl-choices p'));
    const count = /** @type {HTMLOutputElement} */ (form.querySelector('output'));
    const terms = choices.map(({ row, branches }) => [row.title, row.preview, ...branches.flatMap(b => [b.title, b.preview])].join(' ').toLowerCase());
    search.oninput = () => {
        const term = search.value.trim().toLowerCase();
        labels.forEach((label, i) => { label.hidden = !terms[i].includes(term); });
        empty.hidden = !!form.querySelector('label:not([hidden])');
    };
    search.onkeydown = event => { if (event.key === 'Enter') event.preventDefault(); };
    form.onchange = event => {
        const box = event.target;
        if (!(box instanceof HTMLInputElement) || box.type !== 'checkbox') return;
        if (box.checked) selected.add(box.value);
        else selected.delete(box.value);
        count.value = `${selected.size} selected`;
    };
    name.oninput = () => name.setCustomValidity('');
    form.onsubmit = event => {
        event.preventDefault();
        const value = name.value.trim();
        const duplicate = folders.some(f => f.name !== previous && f.name.toLowerCase() === value.toLowerCase());
        if (!value || duplicate) {
            name.setCustomValidity(duplicate ? 'You already have a folder with that name.' : 'Give the folder a name.');
            name.reportValidity();
            return;
        }
        result = { name: value, ids: [...selected] };
        dialog.close();
    };
    form.querySelector('.k-rl-remove')?.addEventListener('click', () => {
        render(html`<form>
            <h2 id="k-rl-editor-heading">Remove “${previous}”?</h2>
            <p>Chats return to automatic sorting. All chats and branches are kept.</p>
            <footer>
                <button type="button" @click=${() => dialog.close()}>Cancel</button>
                <button type="button" class="k-rl-remove" @click=${() => { result = null; dialog.close(); }}>Remove folder</button>
            </footer>
        </form>`, dialog);
        dialog.querySelector('button')?.focus();
    });
    return new Promise(resolve => {
        dialog.onclose = () => {
            dialog.remove();
            resolve(result);
        };
        document.body.append(dialog);
        dialog.showModal();
    });
}
