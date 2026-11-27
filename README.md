# EstLrn

**▶ Try it: [vim4all.github.io/Estonian_learning_tool](https://vim4all.github.io/Estonian_learning_tool/)**, free, no signup, works on phones.

![EstLrn's lesson view: an Estonian sentence with its English translation, word chips with IPA, and audio controls](docs/screenshot.webp)

An Estonian learning tool for English or Ukrainian speakers, served as a plain static site with four modes. Every sentence and word gloss exists in English *and* Ukrainian; an **EN/UK** toggle in the header (persisted in the browser, applies across all four modes) switches which one pairs with Estonian everywhere on the site. Progress (spaced-repetition history, daily streak, playback speed) is tracked client-side in `localStorage` — no accounts, no backend, nothing leaves your browser.

- **Lessons** (`index.html`) — short vocab-drilling sentence carousel, Estonian first then the native-language translation (both in text and in audio order), word chips with IPA, plus a 🔀 **Random** button to jump to an arbitrary sentence in the current lesson. A **Vocabulary** view toggle swaps the carousel for a paginated grid of every unique word in the current lesson — see a whole lesson's vocabulary (e.g. all the family-member words) at a glance instead of one sentence at a time. A 35-lesson A0→B1 course ships by default, in 7 units of 5:
  1. **A0 Foundations** — Alphabet, Greetings, Personal Pronouns, Numbers, Question Words
  2. **A1 Everyday Life** — Family, Colors, Days of the Week, Food & Drink, Places in Town
  3. **A1/A2 Practical Life** — Weather, Telling Time, Clothing, Shopping, Daily Routine
  4. **A2 Expanding World** — House & Home, Body & Health, Hobbies & Free Time, Work & Professions, Nationalities & Countries
  5. **A2 Consolidation** — Past Tense Basics, Making Plans, Describing People, Travel & Transportation, Restaurant & Ordering
  6. **B1 Grammar in Use I** — Comparatives & Superlatives, Cases in Context: Location, Giving Reasons, Opinions & Preferences, Conditional Mood
  7. **B1 Grammar in Use II** — Necessity & Obligation, Permission & Ability, Reported Speech, Connecting Ideas, Time & Sequencing

  The B1 units are grammar-in-use rather than vocab lists (comparatives, the full internal/external location-case sets, conditional mood, three different "can"s, reported speech...) and are a genuine step up in how much can go grammatically wrong in LLM-generated Estonian — worth a native-speaker skim more than the earlier units.

  The picker also auto-generates combined playthroughs: **All Lessons** (all 35, back to back) and **Unit 1–7** entries that batch every `BATCH_SIZE` (5) consecutive lessons together (a lesson `order` doesn't have to match its filename's `NN-` prefix — a leftover that doesn't fill a full batch of `BATCH_SIZE` wouldn't get its own redundant one-lesson "unit", though with exactly 35 lessons that doesn't currently happen). All combined tracks reuse the same carousel, word chips, and "Play full lesson" card-sync as a single lesson — they're really just lessons made of other lessons, with a topic tag showing which original lesson each sentence came from and a longer pause at each lesson boundary. A **Loop** checkbox next to "Play full lesson" makes whichever one is loaded repeat indefinitely once it reaches the end, for passive-listening practice. A **Stop** button next to it stops and resets whatever's currently playing (full track or an individual clip). A **speed** toggle (0.75x–1.5x) next to it controls playback rate for the lesson track, individual clips, and "Play sentence" alike. **Shadowing**: "Record yourself" records you saying the current sentence through the browser's microphone, and "Compare with original" plays the Estonian clip and then your recording back to back. Recordings stay in the page's memory only — never saved or uploaded — and are discarded when you move to another sentence.
- **Book** (`book.html`) — parallel-text reading: chapters of paragraphs, Estonian above/native language below each sentence, click-to-play per sentence or per word (Estonian first, then translation), a continuous "Play chapter" bilingual audio track, a playback-speed toggle, and an "immersion mode" toggle that hides the translation *and* switches playback to Estonian-only (per-sentence click and "Play chapter" alike).
- **Review** (`review.html`) — the daily spaced-repetition session, and where the home page's "words due" banner leads: up to 20 due words from every lesson (weakest first) plus up to 5 new words in curriculum order, shuffled together so lessons and exercise types are mixed rather than practiced in blocks. The exercise gets harder as a word is learned: multiple choice → fill-in-the-blank in its original sentence → type the translation → listening dictation. A missed word comes back once at the end of the session for a second try.
- **Quiz** (`quiz.html`) — vocabulary practice built from every word already glossed across the lessons (~240 unique Estonian words), always prompting with the Estonian word (recognizing the translation is the first step; the reverse direction is a later-stage skill). Four modes: **multiple choice** (4 options), **type the translation** (free recall, tolerant of gloss alternates like "goes / is going"), **listening dictation** (hear the word with no text shown, spell it), and **listen & distinguish** (hear one of two close-spelled words, pick which). A **spaced-repetition** toggle ("only due for review") filters the pool to words a Leitner-box scheduler says are due, based on your past right/wrong answers; a 🔥 streak badge tracks daily practice.
- **Practice** (`practice.html`) — sentence-level exercises, complementing the Quiz page's word-level drilling: **fill in the blank** (a sentence with one glossed word blanked out, 4-choice, with an optional translation hint) and **word order** (tap shuffled words back into the original sentence, given the translation as context). Both draw from the same spaced-repetition/streak tracking as the Quiz page.

All audio is generated once, ahead of time, 100% free — no accounts, no API keys, no billing.

## Status

Everything below is built, generated, and verified working end-to-end (headless-browser-driven, not just "the script ran") — not a roadmap:

- [x] Static site, five modes (Lessons carousel + Book parallel-text reader + daily Review + vocabulary Quiz + sentence Practice), zero backend
- [x] Fully free TTS pipeline — TartuNLP (Estonian neural voices) + Microsoft Edge neural voices via the Python `edge-tts` client, no accounts/keys/billing anywhere; `espeak`/`text2wav` wired up as an offline fallback engine
- [x] Full 35-lesson A0→B1 course, 349 sentences, in 7 units of 5 (see the syllabus above) — every sentence and word gloss exists in both English and Ukrainian
- [x] EN/UK native-language toggle, applies across all four modes and persists across reloads
- [x] Estonian-first ordering throughout (text and audio) — read/hear Estonian, then check the translation
- [x] Word-chip vocabulary glosses with IPA on every lesson sentence
- [x] 🔀 Random button, a paginated Vocabulary-grid view, and a playback-speed toggle (Lessons); immersion mode now also makes Book playback Estonian-only, not just the text (also speed-adjustable)
- [x] Quiz: multiple choice, type-the-translation, listening dictation, and listen-&-distinguish (auto-detected close-spelled word pairs, in lieu of hand-authored minimal-pair content) — all Estonian-prompted
- [x] Practice: sentence-level fill-in-the-blank (cloze) and word-order reconstruction, built from the same lesson sentences
- [x] In-app spaced repetition — a Leitner-box scheduler (`site/js/progress.js`) tracks per-word right/wrong history in `localStorage`; Quiz's "only due for review" toggle filters to what's actually due, falling back to the full pool when nothing is
- [x] Daily practice streak (🔥 badge on Review/Quiz/Practice), also `localStorage`-based
- [x] Daily mixed review session (`review.html`) — interleaves due words from all lessons, with the exercise type getting harder as each word moves up the Leitner boxes
- [x] Shadowing — record yourself on any lesson sentence and compare it with the original, in-browser only
- [x] Auto-generated combined playthroughs: **All Lessons** and **Unit 1–7**, built from the same per-lesson audio with longer pauses at lesson/unit boundaries
- [x] "Play full lesson" with live carousel sync — the card follows whichever sentence is currently sounding, not just plays audio alongside a static card
- [x] **Loop** toggle for continuous/passive-listening playback, works on any lesson or combined track
- [x] **Stop** button that stops and resets whatever's currently playing (full track or an individual clip), on both the lesson and book pages
- [x] Book reader: one demo chapter ("The Drawing", Little-Prince-inspired original content — see note below), inline clickable word glosses, per-sentence and per-chapter playback, **immersion mode** (hide English)

**Discussed but deliberately not built (yet):**
- Obsidian spaced-repetition integration — explored the user's existing vault, found real overlap with their Estonian vocab/phrases SR decks and their "Bilingual Reader" Birkenbihl-method template (which is missing exactly the audio EstLrn generates for free); paused per "stop with Obsidian for now". The in-app Leitner-box SRS above covers the same need without touching Obsidian.
- Hand-authored Estonian minimal-pair/pronunciation content (the three-way quantity-degree distinction, e.g. *sada/saada/saadaa*) — real linguistic minimal triplets need a level of Estonian-phonology certainty not worth risking a wrong claim over; "listen & distinguish" approximates the same practice using auto-detected close-spelled pairs from the already-vetted vocabulary instead.
- Remembering last lesson/position across reloads (the EN/UK toggle's reload resets to the first lesson/chapter).

## A note on the book content

`content/books/little-prince.json` is **not** a copy of any published translation of *The Little Prince*. The French original is public domain, but the specific English and Estonian translations you'd find in a bookstore are separately copyrighted by their translators — reproducing those would be a real problem. What's there instead is an original EN/ET passage I (Claude) wrote myself, inspired by the well-known (and not copyrightable) plot of the opening chapter — the child's drawing of a boa constrictor that grown-ups mistake for a hat. It's a demo of the book-reader format, not the actual book.

If you want the real text: paste in content from a copy you own (typed or OCR'd) in the same JSON shape, and everything downstream — audio generation, the reader UI — works unchanged. Note that generating full audio narration of someone else's copyrighted translation and distributing it would raise the same issue as reproducing the text; for strictly personal, unpublished use this is a much grayer area, but it's your call to make, not mine to make for you.

## How the audio is generated — fully free, no billing, no signup

- **Estonian**: Microsoft's `et-EE-AnuNeural` voice via the Python [`edge-tts`](https://github.com/rany2/edge-tts) client (see the English/Ukrainian bullet below for how that works) — chosen over TartuNLP's voices for pronunciation quality. [TartuNLP's public neural TTS API](https://neurokone.ee/) (`api.tartunlp.ai`) remains supported as an alternative engine — switch `content/voices.json`'s `et` entry back to `{ "engine": "tartunlp", "speaker": "mari", "speed": 1 }` to use it. Built by the University of Tartu's NLP research group specifically for Estonian. Free, open (MIT-licensed API, no API key), 11 Estonian speaker voices. It's a research-group service, not a commercial product — there's no SLA, so `scripts/lib/ttsClient.ts` retries once on failure, but expect occasional hiccups under shared load.
- **English and Ukrainian**: both via the Python [`edge-tts`](https://github.com/rany2/edge-tts) client (`pip install edge-tts`; `scripts/lib/ttsClient.ts` runs its command line, and `EDGE_TTS` can point it elsewhere), which reaches Microsoft's neural TTS service (the same engine behind Edge's Read Aloud and Azure Cognitive Services) over its free public endpoint — `en-US-AriaNeural` for English, `uk-UA-PolinaNeural` for Ukrainian. No key, no signup — genuinely natural-sounding, not the robotic default you'd get from an offline formant synthesizer. Caveat: this endpoint isn't an officially documented public API, just a very widely-used one (the underlying technique has thousands of dependents) — same "no SLA, retried once" treatment as TartuNLP. If it ever stops working, `content/voices.json`'s `en`/`uk` engine can be switched to `espeak` (using the bundled `text2wav`, fully offline but robotic) as a fallback with no other code changes.

Both clips get converted to a consistent MP3 format (44.1kHz mono) via `ffmpeg-static` (a bundled ffmpeg binary, no system install needed either) before being saved and concatenated into lesson tracks.

## Setup

`npm install` and `pip install edge-tts` (or `pipx install edge-tts`) — no accounts, no credentials, no billing.

## Workflow

- **Author content**: add/edit lesson JSON in `content/lessons/` (shape: `content/lessons/00-greetings.json`; the `NN-` filename prefix doesn't drive ordering, the `order` field inside the file does) or book JSON in `content/books/` (shape: `content/books/little-prince.json`, chapters → paragraphs → sentences, word glosses optional). Every title, sentence, and glossed word needs `en`, `et`, *and* `uk` fields. Ask Claude (in a normal chat) to draft new content directly in the matching JSON shape, then proofread before saving.
- **Validate**: `npm run validate` — schema + duplicate-id checks for both lessons and books, no network calls.
- **Generate audio**: `npm run generate-audio` (add `--lesson <id>` or `--book <id>` to scope to one while iterating, `--force` to regenerate everything). Idempotent — already-generated clips are skipped on re-runs, so adding one new chapter only pays for that chapter's new sentences.
- **Preview**: `npm run serve`, then open the printed local URL. (Opening the HTML files directly via `file://` can break `fetch()` of the JSON data in some browsers.)

## Structure

- `content/` — source of truth: lesson JSON, book JSON, `voices.json`. Hand-authored, git-tracked.
  - `voices.json` picks the engine per language: `{"engine": "tartunlp", "speaker": "mari", "speed": 1}` for Estonian (see available speakers below), `{"engine": "edge", "voice": "en-US-AriaNeural"}` for English, `{"engine": "edge", "voice": "uk-UA-PolinaNeural"}` for Ukrainian. To list other Edge voice names: `edge-tts --list-voices | grep ^uk-` (swap the locale prefix).
- `scripts/` — the generation pipeline (TypeScript, run via `tsx`). `generate-audio.ts` handles lessons, books, and the combined tracks (`buildCombinedLesson`), sharing the same per-clip synthesis/caching (`ensureClip`) but with different pause pacing for each: short/long pauses within a lesson, an extra paragraph pause in book chapters, an extra (longer) lesson-boundary pause in any combined track. Combined tracks are only rebuilt on a full (non `--lesson`-scoped) run; ids `_all` and `batch-N` are reserved — don't name a real lesson that.
- `site/` — the static site. `index.html`/`js/app.js` is the lesson carousel; `book.html`/`js/book.js` is the parallel-text reader; `review.html`/`js/review.js` is the daily mixed review; `quiz.html`/`js/quiz.js` is the vocabulary quiz; `practice.html`/`js/practice.js` is sentence-level cloze/word-order practice. Shared plain-global helpers (no module system, no bundler) loaded before each page's own script: `js/lang.js` (EN/UK toggle), `js/speed.js` (playback-speed toggle, Lessons/Book only), `js/progress.js` (spaced repetition + streak, Lessons/Review/Quiz/Practice). `site/audio/` and `site/data/` are generated output (gitignored) and can be deleted/regenerated at any time.

## Estonian speakers available via TartuNLP

`albert`, `indrek`, `kalev`, `kylli`, `lee`, `liivika`, `luukas`, `mari`, `meelis`, `peeter`, `tambet`, `vesta` — plus `sulev`/`hella` for Võro. To use one, set `content/voices.json`'s `et` entry to the `tartunlp` engine with that `speaker` (this changes the audio hash, so it'll regenerate everything for that language on the next `generate-audio` run). Check `https://api.tartunlp.ai/text-to-speech/v2` (GET) for the current live list.
