# WeirdKittyZ Calculator: Web App Version 1.2

The iPhone (and iPad) version of the Bragg Calculator. It runs in Safari, installs
on your Home Screen like an app, and works fully offline.

**Open it here:** https://weirdkittyz.github.io/BraggCalculator/

![Screenshot](screenshot.png)

## What it calculates

For given lattice parameters (a, b, c, α, β, γ):
- The angle between two hkl
- d-spacing, two theta and Q for a given hkl, where Q = 4π/λ · sin(2θ/2)

h, k, l can be whole numbers, decimals (`0.5`) or fractions (`1/2`).

Energy conversions (type in either box, the other one fills in):
- X-ray photon energy (eV) ⇄ wavelength (Å): λ = 12398.425 / E
- Neutron energy (meV) ⇄ wavelength (Å): E = 81.8042 / λ²
- Energy (meV) ⇄ temperature (K): T = E × 11.6045 (E = k<sub>B</sub>T)

Plus a list of common X-ray tube wavelengths. Tap one to use it.

The **More** tab has: check for update, how to add the app to your Home Screen, and short explanations of how each calculation works.

## Install on iPhone or iPad
1. Open the link above in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the Home Screen. After the first time, it works without internet.

## Notes
- The iPhone number pad has no minus or `/` key, so use the **±** and **/** keys under the h k l boxes.
- On an iPad turned sideways, all sections show at once, like the PC version.
- Same formulas as the Python GUI (`function.py`). Tested on about 3,000 random unit cells: every number shown matches.
- When a new version is out, the app shows **Update now**. Nothing changes until you tap it.

## Privacy
- Nothing is sent anywhere. The app blocks all network connections.
- Results are not saved: they disappear when the app is closed. Only the numbers you typed are remembered, on your phone.
- No ads, trackers, outside fonts or libraries.

## Files
| File | What it is |
|---|---|
| `index.html` | The page |
| `style.css` | The look |
| `app.js` | Calculations and buttons |
| `sw.js` | Offline support and updates |
| `manifest.webmanifest`, `icon-*.png` | Home Screen name and icon |

## Remark
Still a three-legged horse, but now it runs on a phone :smirk_cat:

This web app was built with Anthropic Claude.

© 2026 WeirdKittyZ. All rights reserved.
