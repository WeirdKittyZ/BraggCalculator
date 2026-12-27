HOW TO RELEASE A NEW VERSION OF THE WEB APP
===========================================
(What the app does and how to use it: see README.md)

Every release
1. Raise the version in two places, to the same number:
     VERSION      in sw.js
     APP_VERSION  in app.js
   (For example 1.4.1 for a small fix, 1.5 for a feature.)
   Also update the version in README.md here and in the main README.md.
2. On github.com/WeirdKittyZ/BraggCalculator open the WebApp folder,
   click Add file > Upload files, drop the changed files, Commit changes.
3. GitHub puts it online by itself. The Actions tab shows a green tick when
   it is done. A phone can take about 10 more minutes to notice it.
4. The app shows "Update now". Nothing changes until it is tapped.

How it gets online
- .github/workflows/pages.yml publishes the WebApp folder at
  https://weirdkittyz.github.io/BraggCalculator/
- It needs Settings > Pages > Source to be "GitHub Actions" (set once).
- If the folder is ever renamed again, change "WebApp" in pages.yml too
  (it is there twice: under paths and next to path).

Keep these files together in the same folder
  index.html  style.css  app.js  sw.js  manifest.webmanifest
  icon-180.png  icon-192.png  icon-512.png
