# Ognjen Babic: portfolio website

A one-page portfolio site built with plain HTML, CSS and JavaScript. There is no framework and no build step, so what you see in these files is exactly what goes online.

Live address (once published): **https://bab1cc.github.io**

## What's in this folder

| File | What it is |
|---|---|
| `index.html` | All the content: hero, projects, process, about, contact |
| `css/styles.css` | All the styling: colors, fonts, layout, animations |
| `js/main.js` | Animations and interactions: headline cleanup, case study tabs, form |
| `assets/` | Images: the FX dashboard screenshot and the site icon (`favicon.svg`) |
| `serve.py` | A small local preview server (only used on your computer) |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

---

## 1. Run it on your computer

You need Python, which you already have.

1. Open PowerShell in this folder:
   ```powershell
   cd C:\Users\Gamer\Portfolio
   ```
2. Start the preview server:
   ```powershell
   python serve.py
   ```
3. Open **http://localhost:8080** in your browser.
4. Edit any file, save it and refresh the browser to see the change.
5. Press `Ctrl+C` in PowerShell to stop the server.

`serve.py` turns off browser caching, so a normal refresh always shows your latest edits. (With plain `python -m http.server` the browser sometimes shows an old version.)

---

## 2. Edit the content

Open `index.html` in any editor (VS Code is a good choice). Each section starts with a comment, so you can search for it:

| Search for | To change |
|---|---|
| `<!-- 1. HERO -->` | Headline, role line, location, buttons |
| `<!-- 2. FEATURED PROJECTS -->` | Project cards |
| `<!-- 3. CASE STUDY / PROCESS -->` | Problem, approach and result for each project |
| `<!-- 4. ABOUT & SKILLS -->` | Bio, facts and skill groups |
| `<!-- 5. CONTACT -->` | Email, links, contact form |

**Things to check first**

- **"Looking for" in the About section** currently says *"An internship or junior role in data or database work."* Change it if you're looking for something else. It's marked with an `EDIT` comment.
- **The headline** ("I turn messy data into databases you can trust.") is written twice in the hero: once for screen readers (`class="sr-only"`) and once for the animation, where every word that gets "cleaned" has a clean and a messy version. If you change the headline, change both.

**Add a fourth project**

1. In `index.html`, copy one whole `<article class="project">…</article>` block and paste it below the last one.
2. Change the title, summary, the Role/Tools/Result rows and the links.
3. For the picture, put a screenshot in `assets/` and use an `<img>` like the FX project does (always write an `alt` text that describes the image).
4. Optional: add a case study tab. Copy a `<button role="tab">` and a `<div role="tabpanel">`, and give them new matching ids (for example `tab-new` / `panel-new`). Then set `data-case="new"` on the project's "Read the case study" link.

**Change colors or fonts**

All colors are at the top of `css/styles.css` under `:root`. The red and green cell colors are Excel's own "Bad" and "Good" styles, which is the visual idea of the whole site. Fonts are Schibsted Grotesk (text) and Red Hat Mono (terminal output), loaded from Google Fonts in `index.html`.

---

## 3. Turn on the contact form (optional, 5 minutes)

A static website can't send email by itself. Without any setup, the form opens the visitor's email app with the message already filled in, and your email address is shown above the form as well.

To get messages delivered straight to your inbox instead:

1. Create a free account at **https://formspree.io** and create a new form. Use `babic5186@gmail.com` as the address that receives messages.
2. Formspree gives you a form URL like `https://formspree.io/f/abcdwxyz`.
3. In `index.html`, find `data-endpoint=""` on the `<form>` tag and paste the URL in:
   ```html
   <form class="contact-form" data-endpoint="https://formspree.io/f/abcdwxyz" ...>
   ```
4. Publish the change (see step 5 below), then send yourself a test message. The first message asks you to confirm the form in your email.

---

## 4. Publish it on the internet (GitHub Pages, free)

GitHub Pages hosts the site for free at **https://bab1cc.github.io**. The repository must be named exactly `Bab1cc.github.io`.

### Option A: from PowerShell (fastest)

You already have Git and the GitHub CLI (`gh`) installed and signed in as Bab1cc.

```powershell
cd C:\Users\Gamer\Portfolio
```
```powershell
git init -b main
```
```powershell
git add .
```
```powershell
git commit -m "First version of my portfolio"
```
```powershell
gh repo create Bab1cc.github.io --public --source . --push
```

Then turn on Pages (GitHub usually does this by itself for a `username.github.io` repository, so check first):

1. Open https://github.com/Bab1cc/Bab1cc.github.io/settings/pages
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*, **Branch** to `main` and folder `/ (root)`, then click **Save**.
3. Wait one to two minutes, then open **https://bab1cc.github.io**.

### Option B: in the browser, no command line

1. Go to https://github.com/new and name the repository `Bab1cc.github.io`. Make it **Public** and click **Create repository**.
2. Click **uploading an existing file** and drag in everything from this folder: `index.html`, `README.md`, `.nojekyll`, `serve.py` and the `css`, `js` and `assets` folders. Click **Commit changes**.
3. Follow steps 1–3 under "Then turn on Pages" above.

---

## 5. Update the live site later

After editing files:

```powershell
cd C:\Users\Gamer\Portfolio
```
```powershell
git add .
```
```powershell
git commit -m "Describe what you changed"
```
```powershell
git push
```

The live site updates in about a minute. If you still see the old version, press `Ctrl+F5` to reload without the cache. You can follow each deployment under the repository's **Actions** tab.

---

## Optional: your own domain

If you buy a domain (for example `ognjenbabic.com`), add it under the repository's **Settings → Pages → Custom domain** and follow GitHub's instructions for the DNS records. Then update the three `bab1cc.github.io` URLs at the top of `index.html` (`canonical`, `og:url`).

## Accessibility and quality notes

- Mobile-first layout, tested at 375px (phone) and 1366px (laptop) wide.
- Every text color pair meets WCAG AA contrast (body text about 14:1, secondary text about 7:1, the red and green cells about 6:1).
- Everything works with the keyboard: skip link, visible focus outlines, and arrow keys move between case study tabs.
- If a visitor has **reduce motion** turned on in their system settings, all animations are skipped and the final state is shown right away.
- Without JavaScript, all content is still visible and the email link still works.
