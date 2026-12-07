# Biennett IT Technologies website

A single-page static website (HTML, CSS and a little JavaScript). No build step is needed.

```
index.html         page content
styles.css         all styling (colours are at the top)
script.js          menu, hero panel tabs, contact form
images/            favicon and any photos you add (see IMAGE_PROMPTS.md)
```

## Still to add

1. **Email and office address**: add rows to the `contact-details` list in `index.html` (only the phone is listed now).
2. **Service and module descriptions**: drafted from the flyer and module names. Check they match what you offer.
3. **Contact form**: it currently opens WhatsApp (to +233 59 901 2543) with the visitor's message pre-filled.
   - To use email instead, put your address in `data-email=""` on the `contact-form` in `index.html`.
   - To receive messages directly in your inbox: create a free form at https://formspree.io,
     copy its endpoint (looks like `https://formspree.io/f/abcdwxyz`), and paste it into
     `FORM_ENDPOINT` near the bottom of `script.js`.

## Preview on your computer

Double-click `index.html`, or for a more accurate preview run this in the folder:

```
python -m http.server 8000
```

then open http://localhost:8000

## Publish on GitHub Pages

1. Create a new **public** repository on github.com (for example `biennett-website`).
2. Upload all the files in this folder (drag and drop them on the repository page, or use git):
   ```
   git init
   git add .
   git commit -m "Biennett website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/biennett-website.git
   git push -u origin main
   ```
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then **Save**.
5. After a minute or two the site is live at `https://YOUR-USERNAME.github.io/biennett-website/`.

### Using your own domain later
In **Settings → Pages → Custom domain**, enter your domain (e.g. `www.biennett.com`) and follow
GitHub's DNS instructions. Tick **Enforce HTTPS** once it's available.
