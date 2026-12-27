# Bragg Calculator

Small calculators for X-ray and neutron diffraction. There are two versions:

| | Web app | PC app |
|---|---|---|
| **Runs on** | iPhone, iPad, or any computer browser | Windows (or anywhere with Python) |
| **Get it** | [**Open the web app**](https://weirdkittyz.github.io/BraggCalculator/) | [**Download the .exe**](https://github.com/WeirdKittyZ/BraggCalculator/releases) |
| **Version** | 1.3 | 4.2 |
| **How to use it** | [WebApp/README.md](WebApp/README.md) | [GUI/README.md](GUI/README.md) |

## What they calculate

| | Web app | PC app |
|---|:---:|:---:|
| Angle between two hkl | ✓ | ✓ |
| d-spacing and 2θ for a given hkl | ✓ | ✓ |
| Q for a given hkl | ✓ | |
| X-ray photon energy → wavelength | ✓ | ✓ |
| X-ray wavelength → photon energy | ✓ | |
| Neutron energy ⇄ wavelength | ✓ | |
| Energy ⇄ temperature | ✓ | |
| Common X-ray tube wavelengths | ✓ | ✓ |

Both work for any unit cell, from cubic to triclinic, and use the same formulas.

## Screenshots

**Web app**

<img src="WebApp/screenshot.png" alt="Web app on a phone" width="700">

**PC app**

<img src="GUI/Screenshot.png" alt="PC app" width="700">

## Folders

| Folder | What is in it |
|---|---|
| [`WebApp/`](WebApp) | The web app (HTML, CSS, JavaScript) |
| [`GUI/`](GUI) | The PC app (Python) |
| [`.github/workflows/`](.github/workflows) | Puts `WebApp/` online whenever it changes |

## Remark
My code is like a three-legged horse, it is not a fully functioning horse, but it can run :smirk_cat:

This code is created with extensive help from AI.

## License
© 2026 WeirdKittyZ. All rights reserved.

The apps are free to use. If you want to reuse the code, please ask me first by [opening an issue](https://github.com/WeirdKittyZ/BraggCalculator/issues). It's free, I just want to know. See [LICENSE](LICENSE).
