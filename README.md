# mahendrak070.github.io

Portfolio site. Plain HTML, CSS and JavaScript, with no build step.

| File | What it holds |
| --- | --- |
| `index.html` | All page content |
| `styles.css` | Design |
| `script.js` | Scroll story and SQL queries |
| `resume.pdf` | The file behind "Download resume" |
| `photo.jpg` | Portrait in the hero |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Preview locally

```bash
python3 -m http.server 4173 --bind 127.0.0.1
```

Then open http://localhost:4173.

## Deploy to GitHub Pages

1. Create a **public** GitHub repository named exactly `mahendrak070.github.io`, with no README, license or .gitignore.

2. Push the `main` branch.

   ```bash
   git remote add origin https://github.com/mahendrak070/mahendrak070.github.io.git
   git push -u origin main
   ```

3. In the repository, open **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

4. After the deployment finishes (see the **Actions** tab), open https://mahendrak070.github.io.

## Update the site

Edit the files, then:

```bash
git add .
git commit -m "Update site"
git push
```

- **New resume:** replace `resume.pdf`, keeping the name, and update the matching text in `index.html`.
- **New skill:** add it to the list in `index.html`. The SQL queries read that list. If you used it in a job, also add it to `USED_AT` in `script.js`.
