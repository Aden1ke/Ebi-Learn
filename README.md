# Ẹbí Learn

**Learn together, in two languages.**

Ẹbí Learn is an offline-first learning tool for pairs. One partner learns a short lesson in English and teaches it back in their home language. The other partner shows whether they understood. Built for **AccessED Hacks** (Devpost).

- **Live demo:** [(https://ebi-learn.vercel.app/)]
- **Demo video:** [ADD LINK, optional]
- **Devpost page:** [ADD LINK]

---

## The problem

Many Nigerian children study in English at school, while the adults at home speak Yoruba and may read little or no English. Most learning apps assume English reading, a data connection and one phone per person. So the child studies alone, and the elder is shut out of their learning.

**Learner pair:** a Primary 4 to 5 child (about 9 to 11) and a parent or grandparent who reads little English.

**Barrier:** language and literacy at home, plus no data.

### Before and after

**Before:** Tunde, 10, cannot revise science with his grandmother. The app is English-only and needs data, and she cannot read it.

**After:** They learn together on one shared phone, offline, in two languages. He teaches the lesson back in Yoruba, and she shows what she understood.

---

## How it works: the teach-back loop

1. **Learn:** the child reads and hears a short concept in English.
2. **Teach:** the child explains it to their partner in Yoruba.
3. **Check, understanding:** the partner taps *I understood*, *A little* or *Not yet*.
4. **Check, show me:** a picture question confirms the understanding, so politeness cannot skip the learning.
5. **Result:** a star if both checks pass. If not, the child retries with a differently worded hint, up to two times. After that, the concept is marked *revisit* and returns at the end.
6. **Recap:** which concepts were understood on the first try, after a retry, or need another look.

Explaining something to another person is a recognised way to learn it. This project does **not** claim to prove better learning outcomes. It uses a known technique and reports a small test.

Pairs can be parent and child, friends, a couple or other family. The pair type is only a label chosen at setup.

---

## Content

One topic, **how plants grow**, written for Primary 4 to 5, in three concepts:

1. Parts of a plant
2. What plants need
3. Which part do we eat?

Each concept has a picture, English text and audio, Yoruba text and audio, one picture check question and a retry hint.

All lesson content lives in a single data file, separate from the app logic. A new language or topic means a new data file, not new code.

---

## Accessibility and inclusion

- Everything the partner needs is available as audio, so reading is never required.
- Large tap targets (56px or more) and text of 18px or larger.
- One main action per screen.
- Feedback uses sound, icon and colour together, never colour alone.
- No timers anywhere.
- Works offline after one load, including pictures and audio, and runs on a shared or older phone.
- Keyboard use and visible focus: [CONFIRM AFTER TESTING]

---

## Status

Update this section honestly before you submit.

| Area | Status |
|---|---|
| PWA shell, manifest and offline caching | Done |
| Core loop (Learn, Teach, Check, Result, Recap) | [In progress / Done] |
| Three concepts with audio | [In progress / Done] |
| Our week tracker and Friday mini game | [Planned / Done] |

---

## Tech stack

- **React** (JavaScript) with **Vite**
- **vite-plugin-pwa** for the web app manifest and service worker (offline caching)
- Content in JSON
- Progress saved on the device only, with no accounts and no server
- Hosted on **Vercel**

---

## Run it locally

You need [Node.js](https://nodejs.org) (LTS) and Git.

```bash
git clone [ADD YOUR REPO URL]
cd ebi-learn
npm install
npm run dev
```

The dev server is for building only. The offline feature works only in the production build, so test it like this:

```bash
npm run build
npm run preview
```

1. Open the preview address in Chrome and load the page once while online.
2. Open the developer tools (Ctrl + Shift + I), go to **Application**, then **Service workers**.
3. Tick **Offline** and reload. The app should still load.

On a phone, open the live link, choose **Add to home screen**, switch on airplane mode and reopen it.

---

## Project structure

```
ebi-learn/
  public/            icons and audio
  src/
    data/            lesson content (JSON)
    components/      one component per screen
    App.jsx          shared state and screen switching
  vite.config.js     PWA manifest and cache settings
```

Update this to match your final layout.

---

## Limitations

- One topic and a small question set.
- Yoruba wording and audio need wider review by native speakers.
- No evidence yet of better learning outcomes, only a recognised technique and a small test.
- Progress and any weekly tracking are saved on one device only. Demo weekly data is sample data: [CONFIRM OR REMOVE]
- The first visit needs an internet connection to save the app for offline use.
- iPhone support for installing and long-term offline storage is weaker than Android.

## Future work

- A competitive mode for two or four players
- Elder-recorded questions and proverbs
- A call mode for pairs in different places, using a normal phone call
- More topics and languages

---

## Testing

[ADD AFTER TESTING: who tested (first names or initials, with permission), what confused them, and what you changed. Keep it honest and short.]

---

## Credits and disclosures

- **Built by:** [YOUR NAME] ([@Aden1ke](https://github.com/Aden1ke))
- **Libraries:** React, Vite, vite-plugin-pwa
- **Yoruba audio and wording:** recorded by [NAME]; checked by [NAME OR "not yet checked by a native speaker"]
- **Pictures and icons:** [ADD SOURCE, or "drawn by the author"]
- **AI assistance:** [WRITE PLAINLY WHAT YOU USED IT FOR, for example planning and design discussion, screen mockups, explanations, and any code help. If you wrote the code yourself, say so.]
- **Pre-existing work:** [STATE WHAT EXISTED BEFORE THE EVENT, or "none"]
- No private learner data is used. All examples are synthetic or written by the author.

## Licence

MIT License

Copyright (c) 2026 OGUNLALU SARAH

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.