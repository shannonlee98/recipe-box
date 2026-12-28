# Bunny Bistro

A free, installable recipe PWA for Shannon's saved recipes, dressed as a cozy café. Anyone with the link can browse, search, and read. Only Shannon can add, edit, or delete recipes.

Live site: [https://shannonlee98.github.io/recipe-box/](https://shannonlee98.github.io/recipe-box/)

Recipes live in [`recipes/`](recipes/) as JSON, with the original markdown copies in [`recipes/markdown/`](recipes/markdown/).

## Enable GitHub Pages

1. Open the repository on GitHub: [shannonlee98/recipe-box](https://github.com/shannonlee98/recipe-box).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` (or run the **Deploy Recipe Box to GitHub Pages** workflow). The site publishes at `https://shannonlee98.github.io/recipe-box/`.

The workflow builds the app with the `/recipe-box/` base path so assets, the manifest, and the service worker resolve correctly.

## Owner editing token

Editing is locked unless Shannon signs in with a GitHub personal access token. The token is stored only in her browser's `localStorage` and is never committed to this repository.

1. Open [GitHub fine-grained tokens](https://github.com/settings/personal-access-tokens/new).
2. Name the token something like `recipe-box-owner`.
3. Set **Resource owner** to `shannonlee98`.
4. Under **Repository access**, choose **Only select repositories** and pick `shannonlee98/recipe-box`.
5. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**. Leave other permissions at **No access**.
6. Generate the token and copy it.
7. Open Bunny Bistro, tap **Owner** in the footer, paste the token, and sign in.

The app checks that the token belongs to `shannonlee98` and can write to this repository. After that, Shannon can add, edit, or delete recipes. Each save commits to `main` through the GitHub Contents API, records the previous version in the recipe history, and updates the screen immediately while Pages redeploys.

To sign out, use **Sign out** in the footer. That removes the token from the browser.

## Install on iPhone or iPad

1. Open [https://shannonlee98.github.io/recipe-box/](https://shannonlee98.github.io/recipe-box/) in **Safari**.
2. Tap the **Share** button.
3. Tap **Add to Home Screen**.
4. Confirm the name **Bunny Bistro** and tap **Add**.

## Install on Android

1. Open [https://shannonlee98.github.io/recipe-box/](https://shannonlee98.github.io/recipe-box/) in **Chrome**.
2. Tap the menu (three dots).
3. Tap **Install app** or **Add to Home screen**.
4. Confirm the install.

After the first visit, saved recipes stay readable offline.

## Local development

```bash
npm install
npm run dev
```

Then open `http://localhost:5173/recipe-box/`.

```bash
npm test
npm run build
npm run preview
```
