WeirdKittyZ Calculator - web app (iPhone)
=========================================
Version 1.2. The web version of "WeirdKittyZ Calculator.py".

What it does
- Angle between two HKL planes
- HKL Bragg calculator: d-spacing, 2θ and Q = 4π/λ·sin(2θ/2) (3 decimal places)
- Energy tab, two-way (type in either box):
    X-ray photon  eV <-> Å      λ = 12398.425 / E   (same constant as the PC app)
    Neutron       meV <-> Å     E = 81.8042 / λ²    (from CODATA constants)
    Energy        meV <-> K     T = E × 11.6045     (E = kB·T)
- Common X-ray wavelengths (tap one to use it as λ)
- More: check for update, Add to Home Screen guide, how the calculations work
The formulas are the same as in function.py. Tested on 2,990 random cells
(cubic, hexagonal, monoclinic, triclinic): every number shown matches the
PC app. One difference: for parallel planes such as (1 0 0) and (2 0 0) the PC
app can show "nan"; the web app correctly shows 0.00° (or 180.00°).

Privacy
- Works fully offline after the first visit.
- Results are NOT saved: they disappear when the app is closed. Only the
  numbers typed in the boxes are remembered (a few hundred bytes). Nothing is sent
  anywhere: all network connections are blocked (connect-src 'none').
- No outside libraries, fonts or trackers.

Files (keep all together, same folder)
  index.html  style.css  app.js  sw.js  manifest.webmanifest
  icon-180.png  icon-192.png  icon-512.png

Putting it online (GitHub Pages)
1. Keep these files in a folder called "docs"
   (D:\Personal\Code\BraggCalculator\docs). In github.com/WeirdKittyZ/BraggCalculator
   click Add file > Upload files and drag the whole "docs" folder onto the page
   (GitHub keeps the folder). Commit changes.
2. Settings > Pages > Source: "Deploy from a branch", Branch: main, Folder: /docs.
3. After a minute it is at:  https://weirdkittyz.github.io/BraggCalculator/

Installing on the iPhone
Open the link in Safari > Share > Add to Home Screen.

Using it
- The unit cell (a, b, c, α, β, γ) is shared by the Angle and d & 2θ tabs.
- h, k, l can be decimals (0.5) or fractions (1/2). The iPhone number pad has
  no minus or "/" key, so use the ± and / keys under the h k l boxes: they act
  on the box you are typing in.
- Results show newest first while the app is open. "Clear" removes them.
- On an iPad sideways, all four sections show at once, like the PC app.

Releasing a new version
Change VERSION in sw.js and APP_VERSION in app.js (e.g. 1.0.1 for a small fix,
1.1 for a feature), then upload the changed files. The phone shows
"A new version is ready - Update now"; nothing changes until you tap it.
