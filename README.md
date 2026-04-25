# MathLift (Static Website)

Mathematics tutorials site template for Senior High School and Higher Education.

## Run

- Open `index.html` in a browser (double-click), or
- Serve locally (optional):

```bash
python3 -m http.server 5173
```

Then visit `http://localhost:5173`.

## Deploy to GitHub Pages

1) Push this folder to a GitHub repository.
2) In GitHub: **Settings → Pages**
3) Under **Build and deployment** choose:
   - Source: **Deploy from a branch**
   - Branch: **main** (or your default) and **/ (root)**
4) Your site will be available at the Pages URL GitHub shows.

## Auto-updating math news (optional)

This repo includes a GitHub Action that refreshes `data/news.json` daily from public math feeds.

- Workflow: `.github/workflows/update-news.yml`
- Script: `.github/scripts/fetch_news.py`

To enable: just push to GitHub. Then in your repo, go to **Actions** and allow workflows if prompted.

## Edit content

- Videos (defaults): update `VIDEO_LIBRARY` in `app.js`
- Videos (your YouTube links): use the “Link your YouTube lesson” form in the Videos tab (saved in your browser via localStorage)
- Notes: update `NOTES` in `app.js`
- Topics/branches: update `BRANCHES` in `app.js`
- Styling: `styles.css`
