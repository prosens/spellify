# Spellify — Grade 5 Spelling Bee Trainer

A modern, static Bootstrap 5 web application for practicing 5th-grade spelling bee words, ready to use directly in **Bootstrap Studio** (`bss.design`) or any static host.

## What's Included
- **Verified Word Sets** (`assets/js/words.js`):
  - **School Set** (2026–2027 School Spelling Bee Study List — **450 words**): One Bee (150), Two Bee (150), Three Bee (150), plus official alternate spellings (`fertilizer`/`fertiliser`, `glycerin`/`glycerine`, etc.) and accent-friendly matching (`piñata`, `éclair`)
  - **Global Set** (Grade 5 lists — **588 unique words**): Scripps 5th Grade Two Bee (50) & VCA Grade 5 (540)
  - **Missed Words Practice** (automatically built from mistakes)
- **Kid-Friendly Celebrations & Gestures** (`assets/js/celebrations.js`):
  - Escalating confetti bursts, side cannons, fireworks, animated bouncing gestures (`👍`, `🙌`, `🔥`, `🚀`, `🏆`, `👑`), and rising chime fanfares for single words, streaks, and session completion
- **Reliable Speech & Audio** (`assets/js/speech.js`):
  - Fixes Web Speech API async voice-loading race conditions
  - Normal & Slow pronunciation, voice picker, speed slider, and escalating Web Audio chimes
- **Zero-RapidAPI Dictionary + Optional Gemini AI** (`assets/js/dictionary.js`):
  - Works out of the box with **Free Dictionary API** + **Wiktionary** fallback (no API key needed)
  - Optionally add a personal **Gemini API key** in **Settings** (saved only in your browser's `localStorage`) for 5th-grade-friendly definitions, blanked example sentences, word origins, and spelling tips
  - Automatically redacts the target word (`_____`) from definitions/sentences before verification
- **Scores, History & Mistakes Dashboard** (`assets/js/app.js`):
  - Letter-by-letter LCS spelling diff on wrong answers
  - Lifetime accuracy, per-set mastery progress bars, and session history
  - Searchable Mistakes log showing your previous attempts, one-click pronunciation/definition, CSV export, and targeted **Practice Missed Words** mode

## Importing into Bootstrap Studio (`bss.design`)
1. Create a new **Bootstrap 5** design in Bootstrap Studio (or upgrade your existing design to Bootstrap 5 in **Settings → Bootstrap**).
2. Import the files from `assets/css/styles.css` and `assets/js/` (`words.js`, `speech.js`, `dictionary.js`, `celebrations.js`, `app.js`) via **File → Import** (or right-click **Styles** / **JavaScript** in the Design panel).
3. Ensure JS include order in **Design → JavaScript → Include Order** is:
   1. `words.js`
   2. `speech.js`
   3. `dictionary.js`
   4. `celebrations.js`
   5. `app.js`
4. Import `index.html` (or paste its `<main>`, `<nav>`, `<footer>`, and modals into a Custom Code / page template) and include **Bootstrap Icons** + **Google Fonts** (`Plus Jakarta Sans` & `JetBrains Mono`) in Head Content.
5. Publish to `spellify.bss.design`.
