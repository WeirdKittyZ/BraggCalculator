# Bragg Calculator: PC App

Version 4.2. A Python window with a few diffraction calculators.

There is also a [web app](../WebApp/README.md) for iPhone, iPad and computer browsers.

![Screenshot](Screenshot.png)

## What it calculates

For given lattice parameters (a, b, c, α, β, γ):
- The angle between two hkl
- d-spacing and 2θ for a given hkl and wavelength

It also has:
- X-ray photon energy (eV) to wavelength (Å)
- A list of common X-ray tube wavelengths

The lattice parameters are typed once, in the **Angle Between Two HKLs** box. The **HKL Bragg Calculator** uses the same ones.

## Install

**Windows:** download the _.exe_ file from [**Releases**](https://github.com/WeirdKittyZ/BraggCalculator/releases) and open it.

**Others (needs Python):**
1. Download this `GUI` folder.
2. Open a terminal **in the `GUI` folder** and install the packages: `pip install -r requirements.txt`
3. Run it from the same folder: `python "WeirdKittyZ Calculator.py"`

## Note
- h, k, l must be typed as whole numbers or decimals (`0.5`). Fractions (`1/2`) only work in the web app.

## Files
| File | What it is |
|---|---|
| `WeirdKittyZ Calculator.py` | The app window |
| `function.py` | The calculations |
| `three_legged_horse.png` | The picture shown while the app starts |
| `requirements.txt` | Python packages the app needs |
| `THIRD_PARTY_LICENSES.txt` | Licenses of Qt, PySide6, Python and NumPy, which the app is built with. Keep it with the _.exe_ when sharing. |
