/**
 * What's New — the notes, one entry per release that has something to show (`state.js` decides
 * when). Newest first by convention; `state.js` sorts anyway.
 *
 * Each card's clip lives at `media/<version>/<card id>.{webm,mp4,webp}`: a short muted loop cut
 * from a real recording (720×450), with the webp as its poster and the reduced-motion still.
 * Card copy is the UI's own voice, plain; Mikan-chan's bubble lines live in
 * `brand/mascot/lines.js` like every other line of hers. `wiki` is a page of the public wiki
 * (and an anchor on it); keep the anchors in step with that page's headings.
 */

/** The public wiki every card's "Read more" points into. */
export const WIKI_BASE = 'https://github.com/lumenastrum/kotatsu-public/wiki/';

/** @type {ReadonlyArray<import('./state.js').Release>} */
export const RELEASES = Object.freeze([
    // 1.1: chat folders. The still is composed from two real captures by
    // playwright-rig/scripts/kotatsu-whatsnew-still-folders.mjs.
    Object.freeze({
        version: '1.1.0',
        title: 'Folders for your chats',
        cards: [
            {
                id: 'folders',
                title: 'Put your chats in folders',
                body: 'Open Folders above your chat list and choose New folder. Name it, tick the chats that belong there, and their branches come along. Each character and scene keeps its own folders, and removing a folder keeps every chat. Branches open right in the list now, each with its last line, so you can look around without leaving the chat you’re in.',
                line: 'whatsNewFolders',
                wiki: 'Release-Notes#v110',
                still: true,
            },
        ],
        notes: [
            'New Claude models: Opus 5.6, Sonnet 5.6 and Haiku 5.5, with an API key or through Claude Code.',
            'More new models: Gemini Helium, GPT-6.1 Sol and Terra, GPT-6.2 Sol and Astra, GPT-6.3 Astra, GLM-5.4, MiniMax M4 and M4 Highspeed. MiMo 2.5 and 2.5 Pro leave the menu, because Xiaomi retired them.',
            'GPT-6 models no longer refuse a message because of stop strings, penalties or Maximum reasoning effort.',
            'MiniMax reaches its full one million tokens of context, and you can show it pictures. DeepSeek Flash sees pictures too.',
            'When Claude Code is signed out, Kotatsu says so and shows you how to sign in, before you send a message.',
            'Searching the settings shows every match it counts, including the ones that wait for another switch. While settings are open, notifications stay clear of the search field and the close button.',
            'A branch you give a name of its own becomes a chat of its own in the list.',
            'Safer chats: a chat that fails to load is never saved over, and Continue keeps the edits you made to the last message.',
            'Security and reliability fixes from SillyTavern, including one for crafted file names that could delete chats.',
        ],
    }),
    // 1.0: Wrapped and the Pictures polish. Stills, not clips (Andres, 2026-11-18: "No need for video on
    // these, we can use our captures"), composed by playwright-rig/scripts/kotatsu-whatsnew-stills-1.0.mjs.
    // Each 1.0.x carries 1.0.0's cards and stills (media moved along, now 1.0.8/) with its own lines on top.
    Object.freeze({
        version: '1.0.8',
        title: 'Wrapped',
        cards: [
            {
                id: 'wrapped',
                title: 'Your stories, wrapped',
                body: 'Wrapped turns a day, a week or a month of your stories into cards you can save or copy: replies read, swipes, hours at the table, your cast, the models that wrote for you and the presets they wrote under, and the days you played. Open it from the library. It reads the chats already in Kotatsu and sends nothing anywhere.',
                line: 'whatsNewWrapped',
                wiki: 'Wrapped',
                still: true,
            },
            {
                id: 'faceoff',
                title: 'Who writes what',
                body: 'The face-off sets your top models side by side: how often you kept the first try, swipes, words and the wait. Phrases spotted counts the usual suspects, like “knuckles turning white”, for each model. It only counts; it never changes what anyone writes.',
                line: 'whatsNewFaceoff',
                wiki: 'Wrapped#the-face-off-and-phrases',
                still: true,
            },
            {
                id: 'pictures',
                title: 'Pick a picture, not a form',
                body: 'The picture sheet starts with what to draw: this moment, the character, you, the place, or anything at all. Sizes are shapes you can see, and Write scene drafts the prompt from the story before you draw.',
                line: 'whatsNewPictures',
                wiki: 'Pictures#the-sheet',
                still: true,
            },
            {
                id: 'picture-menu',
                title: 'Pictures that remember',
                body: 'A drawn picture sits bigger in the chat, with a bar to draw it again or edit its prompt. Its menu opens on what it was drawn with: the model, the size and the seed. Click the seed to copy it.',
                line: 'whatsNewPictureMenu',
                wiki: 'Pictures#the-picture-menu',
                still: true,
            },
        ],
        notes: [
            'With Chat Translation on, the blocks your preset draws stay whole. Sola’s Easel, the Feeling Engine and Frankenstein’s Internal States keep their folded cards instead of spilling out as loose text. Tags, code, macros and pictures stay out of the translator, and only the story around them is translated. Long replies keep their paragraph breaks too. Thanks to Lore-Searcher for the report.',
            'Sola V5.1 · Flame ships Pyrxpia’s patched file: its Oath block checks your persona and your card by name. New installs get it. A copy you already have stays as it is.',
            'New sauces: Sola V5.1 · Flame and Sola · Kindling V3.1 by Pyrxpia. Both bring a Narration Style Guard, off until you turn it on, and Flame adds Easel: Open World, so the world keeps moving when you pass on a hook. Already playing with Sola V5? Your copy stays where it is.',
            'Chats in other languages can get faces in the Sprites look. Tick “Translate text to English before classification” under Character Expressions, and the stage reads each reply through Chat Translation before it picks a face. It stays off until you tick it, because it sends a few lines of each reply to the translator you chose. Thanks to her21105 for the idea.',
            'In the Sprites look, a long reply that starts angry and ends on a quiet line no longer leaves the character on Neutral. And with Character Expressions switched on, an extra sprite no longer shows behind the stage. Thanks to her21105 for the report.',
            'New sauces: Sola V5 · Flame and Sola · Kindling V3 by Pyrxpia, regex included. Already playing with Sola V4? Your copy stays where it is.',
            'On phones, opening a chat from the welcome screen no longer pops up that chat’s last reply. Thanks to Targren for spotting it.',
            'Tap the model icon on a reply to see the model, the API and the preset that wrote it. Thanks to Targren, who asked where to find it.',
            'On phones, tap a reply’s small readouts (context, cache, output, the timer) to read what a mouse would see on hover. Also Targren’s ask.',
            'Gemini 4 Neon joins the Gemini models.',
            'Every reply now remembers the preset it was written under, so Wrapped can tell your presets apart. Replies from before 1.0 don’t know theirs.',
            'Wrapped counts the story, not the trackers some presets write after it: a Sola or Freaky Frankenstein HUD doesn’t count as words.',
            'Wrapped cards wear whatever theme you’re running.',
            'Card names are on the cards. Hide them, or give each one a nickname, before you save.',
            'On the Android app, Save picture opens Android’s save screen, and you pick where it goes.',
            'While a picture draws, its frame already has the picture’s shape, so the chat doesn’t jump when it lands.',
            'Kotatsu keeps the cost OpenRouter reports for each reply. Nothing shows it yet.',
        ],
    }),
    // Personas are the headline of the 0.9 line (kotatsu-public#7): each 0.9.x carries 0.9.0's cards and clips
    // (media moved along, now 0.9.6/) with its own lines on top, the way 0.8.x carried Summer.
    Object.freeze({
        version: '0.9.6',
        title: 'Who you are',
        cards: [
            {
                id: 'personas',
                title: 'A shelf for every you',
                body: 'Your personas get a shelf of their own, right beside your cast in the library: full portraits, a page for each one, and one tap to wear it. All personas… under the persona chip opens it.',
                line: 'whatsNewPersonas',
                wiki: 'Personas#your-personas',
            },
            {
                id: 'persona-studio',
                title: 'A page for you, too',
                body: 'The persona you’re wearing opens as a page: who you are, what the model reads with your name filled in and what it costs, where it goes, and what it’s tied to. Change the picture or the name without leaving it.',
                line: 'whatsNewPersonaStudio',
                wiki: 'Personas#the-persona-studio',
            },
            {
                id: 'variants',
                title: 'You, but here',
                body: 'Variants are extra lines that fold into your persona only where they belong: with certain characters, in certain chats, or when a card mentions something. Switch them on and off from the persona chip. Your description itself never changes.',
                line: 'whatsNewVariants',
                wiki: 'Personas#variants',
            },
        ],
        notes: [
            'On the Android app, the backup and every export now save: Android asks where the file should go, and you pick the folder. Thanks to Lazard96, who reported it.',
            'Gemini 4 Hydrogen joins the Gemini models.',
            'In Settings, Notification size sits on one line and says its name once.',
            'Prefer plain notifications? A switch in Appearance, “Mikan-chan reacts to notifications”, turns her panels off and brings the plain ones back.',
            'Mikan-chan’s notifications no longer show a pattern of little icons across them. Thanks to Targren, who found the cause and the fix.',
            'MiniMax works again. MiniMax retired every M2 model, so Kotatsu now talks to MiniMax M3 and M3.1 Flash and moves you over on its own, and their thinking shows up too.',
            'Gemini 4 Carbon joins the Gemini models.',
            'Claude Fable 5.2 joins the Claude models.',
            'Typing a slash command on a phone no longer brings up a warning that an extension is covering the page.',
            'Lock your phone partway through a reply and the reply is still there when you come back, even if the connection dropped on the way.',
            'Mikan-chan reacts to your notifications, and a slider in Appearance sets how big they show up.',
            'The Docker image includes git now, so extensions installed there can check for updates and switch branches.',
            'Variants can live in groups, and in Advanced a joiner and a wrapper decide how they’re put together.',
            'Switching a variant on or off partway through a chat asks first, because your next reply then sends the whole chat to your provider fresh.',
            'Duplicating a persona brings its variants along.',
            'Replace a persona’s picture and the new one shows everywhere straight away.',
            'On a phone, the library shows two posters across, for your cast too.',
        ],
    }),
    // Summer is the headline of the 0.8 line, so each 0.8.x carries 0.8.0's cards and clips (media
    // moved along, now 0.8.5/) with its own lines on top, the way 0.7.x carried Sprites below.
    Object.freeze({
        version: '0.8.5',
        title: 'Summer',
        cards: [
            {
                id: 'natsumikan',
                title: 'Natsumikan, the summer look',
                body: 'Kotatsu wears Natsumikan now: warm cream, indigo ink and a little mikan orange. New installs start in her; yours keeps whatever you chose, and she’s one click away in Settings → Appearance. The original lives on as Natsumikan Classic.',
                line: 'whatsNewNatsumikan',
                wiki: 'Themes#pick-a-theme',
            },
            {
                id: 'theatre',
                title: 'A visual novel in your pocket',
                body: 'Set Messages to Sprites and a phone turns the chat into a stage: the backdrop, the speaker in the face that fits, and the reply in a textbox. Tap the words to turn the page, tap the name for edit, copy and the rest. History brings the whole conversation back.',
                line: 'whatsNewTheatre',
                wiki: 'Sprites#on-a-phone',
            },
            {
                id: 'studio',
                title: 'A page for every character',
                body: 'The Card Studio is a character page now, in chapters: who they are, how it begins, how they look, how they talk. Simple shows what matters, Advanced shows everything, and the opening appears exactly as the chat will show it.',
                line: 'whatsNewStudio',
                wiki: 'Card-Studio',
            },
            {
                id: 'backdrop',
                title: 'A place behind the stage',
                body: 'Give a chat a backdrop for the Sprite view: draw the place with Pictures, or upload your own. The Background chip over the chat has both.',
                line: 'whatsNewBackdrop',
                wiki: 'Sprites#a-background',
            },
            {
                // Body to be confirmed against the tested APK (what connects on Android, how it updates).
                id: 'android',
                title: 'Kotatsu on Android',
                body: 'Kotatsu runs on Android phones as an app: the server, your characters and your chats live on the phone itself. Connect it with an API key, or a model running on your network; Claude Code and ChatGPT plans need a computer. Download the APK from the release page and install it.',
                line: 'whatsNewAndroid',
                wiki: 'Installing-Kotatsu',
            },
        ],
        notes: [
            'New sauces: Freaky Frankenstein 5.6 and Freaky Frankenstein 6 Micro by dptgreg, regex included. Already playing with 5.4? Your copy stays where it is.',
            'Freaky Frankenstein 5.6 comes set up for Gemini, and the preset dock says what its author recommends for other models.',
            'On the Connection tab, each big card folds to one line that says where it stands. Folded cards stay folded and sit below the open ones.',
            'Switch to in the model menu lists what you actually use, newest first, and any provider with a key on file is on it.',
            'Extensions with their own popups, like Guided Generations, no longer set off the “covering the page” warning.',
            'Keep it and Disable now stick when an extension asks. Settings → Extensions lists your answers, with a switch and Ask again.',
            'Guided Generations wears your theme.',
            'Presets that write a fallback into a variable macro, like {{getvar::name::None}}, get the fallback instead of sending the macro to the model.',
            'In presets with named groups, like Kotatsu Nabe, you can drag a prompt into another group or onto a group’s header, and it stays there. What the preset dock shows is now the order prompts are sent in.',
            'A prompt on the Unlisted shelf has a drag handle: drag it straight into the list, and it arrives switched off. Append no longer sends a new prompt ahead of everything else.',
            'If a preset’s send order no longer matches its groups, the preset dock says so and offers Match the list.',
            'On a phone, the message edit box works the way it should: tap it and the keyboard comes up with the cursor where you tapped, scrolling through the message keeps the keyboard up, and the editor opens on the end of the message instead of the top of the next one.',
            'On Android, a tap in the message box puts the cursor where you tapped.',
            'The Latest pill steps aside while you edit a message, and stays readable over the story in Natsumikan.',
            'New sauces: Sola V4 · Flame and Sola · Kindling V2 by Pyrxpia, regex included. Already playing with Sola V3? Your copy stays where it is.',
            'The preset dock reads Sola V4’s sections and its three-way pick in Core: Agency-Lite, Embellished User or Director Mode.',
            'Presets that mark their sections with empty, named prompts (Voyage Universal v6 does) get those sections in the preset dock instead of one long list.',
            'The Windows installer asks before signing in to Claude, and Kotatsu installs fine without a Claude account.',
            'Sprite sets come out truer to the character: a confident grin stays on the neutral face instead of following her into sadness, sad and angry faces can change the mouth, and a green-eyed character keeps her eyes when the background is cut.',
            'The bottom of a figure on the stage fades in softly instead of eating their boots.',
            'Send feedback (Settings → System → Help) opens a pre-filled GitHub issue. You see everything before it’s sent, and it never includes your chats, names or keys.',
            'On a phone, the keyboard sits under the composer, the bars step aside while you read, and a tap or a pull on the story puts the keyboard away. Landscape gets its story back.',
            'Settings on a phone opens on Close instead of the search keyboard, and its tab row shows that it scrolls.',
            'The Connection tab lists what you’ve actually set up first.',
            'Mikan-chan’s welcome tour wears Natsumikan too.',
            'Long Claude chats keep their prompt cache through more kinds of edits, and cache writes are counted on OpenAI-style connections.',
            'Kimi K3.1 Pro, Kimi K3 and K2.7 Code, DeepSeek Flash and GLM 5.3 FlashX work out of the box with their own keys. Kimi chats with thinking on stopped failing on the temperature slider, and K3 models get their full 1M context.',
            'Fixed: a tag with a background colour and no text colour is readable, New Entry in a lorebook scrolls to the new entry, and opening Kotatsu from a link with a query string no longer loads it twice.',
        ],
    }),
    // Sprites is the headline of the whole 0.7 line, so each 0.7.x carries 0.7.0's cards and clips
    // (media moved along, now 0.7.7/) with its own lines on top. A separate notes-only entry would
    // never open: the plan skips releases without cards, and an install that closed the previous
    // sheet only sees releases newer than that.
    Object.freeze({
        version: '0.7.7',
        title: 'Sprites',
        cards: [
            {
                id: 'stage',
                title: 'Faces on the stage',
                body: 'Set Messages to Sprites in Settings → Appearance, and your cast stands beside the chat. Each finished reply picks the face that fits it. In a scene, whoever speaks steps forward.',
                line: 'whatsNewStage',
                wiki: 'Sprites#on-the-stage',
            },
            {
                id: 'generate',
                title: 'A whole set from one drawing',
                body: 'In the Card Studio, open Sprites and choose Generate. Pick the drawing you like best, and Kotatsu paints every expression from it, as a full body and as a bust. Your own ComfyUI does the drawing.',
                line: 'whatsNewGenerate',
                wiki: 'Sprites#generate-a-set',
            },
            {
                id: 'touchup',
                title: 'Touch up the edges',
                body: 'A patch of background left behind? Touch-up’s wand clears it, and with Apply to matching sprites the fix lands on the whole set at once.',
                line: 'whatsNewTouchup',
                wiki: 'Sprites#touch-up',
            },
        ],
        notes: [
            'Long Claude chats cost a lot less: Kotatsu now caches your prompt with Claude, directly or through OpenRouter, and an Author’s Note or lorebook entry at any depth no longer breaks the cache. The cache chip under a reply says Healthy when it’s working.',
            'Local models work on the OpenAI-compatible connection: it no longer starts with Claude Code’s address and model in it, and replies no longer open with “assistant”. A local or home-network server you used last reconnects by itself.',
            'The preset dock finds the sections and pick-one sets in more presets: Deus Ex Machina, Pura’s Director and Megumin now open as tidy groups instead of one long list.',
            'On a phone, a message’s … menu keeps Translate on screen: its buttons wrap onto another row instead of running off the edge.',
            'A translator URL saved without http:// in front (LibreTranslate, Lingva, OneRingTranslator, DeepLX) works now, instead of failing with “Invalid URL”.',
            'Hover a prompt in the preset dock to read what its author says it does. Sola writes a note for most of hers.',
            'New sauces: Sola V3 · Flame and Sola · Kindling by Pyrxpia, and Freaky Frankenstein 5.4 by dptgreg. Already playing with Sola V2? Your copy stays where it is.',
            'The preset dock reads Sola V3’s sections and its pick-one sets, so which Sola, the point of view and the style are each one choice.',
            'A bundled sauce’s credit line has a Ko-fi link when its author has one. Tip the people who cook for you.',
            'The Chats list in the left rail is new. Pin the chats you return to, switch between Recent and Folders, and find each branch folded under the chat it came from.',
            'Folders come from chat names: “Arc - Part one” and “Arc - Part two” land together in Arc.',
            'Blue Hour has a new palette: a quieter blue-grey room with the accent standing apart from it, and solid main buttons that no longer look like a selected toggle.',
            'Gemini 4 Argon is in the Google model list, with its thinking levels and tool calls.',
            'Already have sprites? Upload them one by one, or import a pack (.zip), in the Card Studio’s Sprites tab.',
            'The Pictures sheet draws in two steps now: set up the scene, then Write scene. It opens on the model you used last.',
            'Generate says up front when ComfyUI isn’t answering, with a button to set it up.',
            'Claude Code is optional, and its notice now says so. Don’t show again turns it off.',
        ],
    }),
    Object.freeze({
        version: '0.6.0',
        title: 'Pictures',
        cards: [
            {
                id: 'draw',
                title: 'Draw the moment',
                body: 'Choose the paintbrush on a message, or Draw a picture in the wand menu. The writer drafts a prompt from the scene; change what you like, then Draw. Mikan-chan paints while you wait.',
                line: 'whatsNewDraw',
                wiki: 'Pictures#drawing-in-the-chat',
            },
            {
                id: 'comfy',
                title: 'Your own ComfyUI',
                body: 'Point Settings → Pictures at your ComfyUI. The setup guide names any model that is missing, with a link to download it. Pick a model and preset in the sheet, and give a card its LoRAs.',
                line: 'whatsNewComfy',
                wiki: 'Pictures#local-comfyui',
            },
        ],
        notes: [
            'No GPU? Pictures can also draw with your own OpenAI or Google AI Studio key, the one you added under Connection.',
            'The old Image Generation extension is gone. Your settings from it carry over to Pictures.',
            'Kotatsu runs in Docker: see docker/ in the repository. Thank you, @siestamode, for the first outside contribution.',
        ],
    }),
    Object.freeze({
        version: '0.5.0',
        title: 'Scenes',
        cards: [
            {
                id: 'rooms',
                title: 'Who’s in the room?',
                body: 'A scene is one chat with several characters. Choose New scene in the library, seat the cast, and set the scene in a line or two.',
                line: 'whatsNewRooms',
                wiki: 'Scenes#setting-up-a-scene',
            },
            {
                id: 'mentions',
                title: 'You choose who answers',
                body: 'Write @Hana and @Pip, and they answer in that order. Or tap a face on the stage and choose Speak now.',
                line: 'whatsNewMentions',
                wiki: 'Scenes#choosing-who-speaks',
            },
            {
                id: 'talk',
                title: 'Let them talk',
                body: 'The cast carries the scene on its own, one reply after another. The stage shows who is writing and who is next. Type, or press it again, to take the floor back.',
                line: 'whatsNewTalk',
                wiki: 'Scenes#let-them-talk',
            },
            {
                id: 'narrator',
                title: 'A narrator for the world',
                body: 'Seat a narrator in Edit scene, and it voices the place, the weather and everyone outside the cast. It never speaks for your characters.',
                line: 'whatsNewNarrator',
                wiki: 'Scenes#the-narrator',
            },
        ],
        notes: [
            'Kotatsu Nabe 0.4 knows about scenes. If you never edited your copy, it updates itself and keeps a backup.',
            'MiMo’s safety-filter notice no longer ends up inside the reply.',
        ],
    }),
]);
