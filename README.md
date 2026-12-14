# Spellify — Grade 5 Spelling Bee Trainer

A modern, static Bootstrap 5 web application for practicing 5th-grade spelling bee words, ready to use directly in **Bootstrap Studio** (`bss.design`) or any static host.

## What's Included
- **Verified Grade 5 Word Lists** (`assets/js/words.js`):
  - **Scripps National Spelling Bee** — Two Bee Study Words for Fifth Grade (50 words)
  - **VCA Grade 5 Spelling Bee List** (540 unique words)
  - **Combined Grade 5 List** (588 unique words, deduplicated)
  - **Missed Words Practice** (automatically built from mistakes)
- **Reliable Speech & Audio** (`assets/js/speech.js`):
  - Fixes Web Speech API async voice-loading race conditions
  - Normal & Slow pronunciation, voice picker, speed slider, and optional subtle Web Audio chimes
- **Zero-RapidAPI Dictionary + Optional Gemini AI** (`assets/js/dictionary.js`):
  - Works out of the box with **Free Dictionary API** + **Wiktionary** fallback (no API key needed)
  - Optionally add a personal **Gemini API key** in **Settings** (saved only in your browser's `localStorage`) for 5th-grade-friendly definitions, blanked example sentences, word origins, and spelling tips
  - Automatically redacts the target word from definitions/sentences before verification
- **Scores, History & Mistakes Dashboard** (`assets/js/app.js`):
  - Letter-by-letter LCS spelling diff on wrong answers
  - Lifetime accuracy, per-list mastery progress bars, and session history
  - Searchable Mistakes log showing your previous attempts, one-click pronunciation/definition, CSV export, and targeted **Practice Missed Words** mode

## Importing into Bootstrap Studio (`bss.design`)
1. Create a new **Bootstrap 5** design in Bootstrap Studio (or upgrade your existing design to Bootstrap 5 in **Settings → Bootstrap**).
2. Import the files from `assets/css/styles.css` and `assets/js/` (`words.js`, `speech.js`, `dictionary.js`, `app.js`) via **File → Import** (or right-click **Styles** / **JavaScript** in the Design panel).
3. Ensure JS include order in **Design → JavaScript → Include Order** is:
   1. `words.js`
   2. `speech.js`
   3. `dictionary.js`
   4. `app.js`
4. Import `index.html` (or paste its `<main>`, `<nav>`, `<footer>`, and modals into a Custom Code / page template) and include **Bootstrap Icons** + **Google Fonts** (`Plus Jakarta Sans` & `JetBrains Mono`) in Head Content.
5. Publish to `spellify.bss.design`.
