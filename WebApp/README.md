# Bragg Calculator: Web App

Version 1.3.1. Runs in any browser, installs on an iPhone or iPad like an app, and works offline.

**Open it here:** https://weirdkittyz.github.io/BraggCalculator/

There is also a [PC app](../GUI/README.md).

![On a phone](screenshot.png)

![On a computer](screenshot-computer.png)

## What it calculates

| Tab | What it does |
|---|---|
| **Angle** | The angle between two hkl |
| **d & 2θ** | d-spacing, 2θ and Q = 4π/λ · sin(2θ/2) for a given hkl and wavelength |
| **Energy** | X-ray photon energy ⇄ wavelength, neutron energy ⇄ wavelength, energy ⇄ temperature |
| **λ list** | Common X-ray tube wavelengths. Tap one to use it. |
| **More** | Check for update, how to add the app to your Home Screen, and how each calculation works |

The unit cell (a, b, c, α, β, γ) is shared by the **Angle** and **d & 2θ** tabs.

Formulas on the **Energy** tab (type in either box, the other one fills in):
- X-ray photon: λ (Å) = 12398.425 / E (eV)
- Neutron: E (meV) = 81.8042 / λ² (Å)
- Temperature: T (K) = E (meV) × 11.6045 (E = k<sub>B</sub>T)

## Install on iPhone or iPad
1. Open the link above in **Safari**.
2. Tap **Share**, then **Add to Home Screen**.
3. Open it from the Home Screen. After the first time, it works without internet.

## Tips
- h, k, l can be whole numbers, decimals (`0.5`) or fractions (`1/2`).
- The iPhone number pad has no minus or `/` key, so use the **±** and **/** keys under the h k l boxes.
- **Clear inputs** (top right) empties every box on every tab. **Undo** shows for a few seconds after. Results have their own **Clear**.
- When a new version is out, the app shows **Update now**. Nothing changes until you tap it.

## Privacy
- Nothing you type is sent anywhere. The app blocks all network connections.
- The numbers you typed are remembered on your device until you tap **Clear inputs**. Results are not saved: they disappear when the app is closed.
- No ads, trackers, outside fonts or libraries.

## Accuracy
Same formulas as the PC app (`function.py`). Tested on about 3,000 random unit cells: every number shown matches.
One difference: for parallel planes such as (1 0 0) and (2 0 0), the PC app can show "nan"; the web app shows 0.00°.

## Files
| File | What it is |
|---|---|
| `index.html` | The page |
| `style.css` | The look |
| `app.js` | Calculations and buttons |
| `sw.js` | Offline support and updates |
| `manifest.webmanifest`, `icon-*.png` | Home Screen name and icon |
| `README.txt` | How to release a new version |

## Remark
Still a three-legged horse, but now it runs on a phone :smirk_cat:

This web app was built with Anthropic Claude.
