/* WeirdKittyZ Calculator - web app.
   Calculations are ported line for line from function.py (PC app).
   Nothing is sent over the network; only the typed numbers are kept, in this device's browser storage. */
'use strict';

const APP_VERSION = '1.3.1';   // bump together with VERSION in sw.js for every release

/* =====================================================================
   Maths (same formulas as function.py)
   ===================================================================== */
const rad = (d) => d * Math.PI / 180;
const deg = (r) => r * 180 / Math.PI;
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const norm = (u) => Math.sqrt(dot(u, u));
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const scale = (u, s) => [u[0] * s, u[1] * s, u[2] * s];
const add = (...vs) => vs.reduce((s, v) => [s[0] + v[0], s[1] + v[1], s[2] + v[2]], [0, 0, 0]);

function det3(m) {
  return m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
       - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
       + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
}

// cell_V
function cellV([a, b, c, alpha, beta, gamma]) {
  const ca = Math.cos(rad(alpha)), cb = Math.cos(rad(beta)), cg = Math.cos(rad(gamma));
  const m = [[a * a, a * b * cg, a * c * cb],
             [a * b * cg, b * b, b * c * ca],
             [a * c * cb, c * b * ca, c * c]];
  return Math.sqrt(det3(m));
}

// lattice_vectors_to_cartesian
function latticeVectorsToCartesian([a, b, c, alpha, beta, gamma]) {
  const al = rad(alpha), be = rad(beta), ga = rad(gamma);
  const aC = [a, 0, 0];
  const bC = [b * Math.cos(ga), b * Math.sin(ga), 0];
  const cC = [c * Math.cos(be),
              c * (Math.cos(al) - Math.cos(be) * Math.cos(ga)) / Math.sin(ga),
              c * Math.sin(be)];
  return [aC, bC, cC];
}

// angle_between_vectors
// Note: cos is clamped to [-1, 1]. Without it, parallel planes such as (1 0 0) and (2 0 0)
// can round to cos = 1.0000000000000002 and give "nan" instead of 0.00.
function angleBetweenVectors(v1, v2) {
  let c = dot(v1, v2) / (norm(v1) * norm(v2));
  if (c > 1) c = 1; else if (c < -1) c = -1;
  return deg(Math.acos(c));
}

// reciprocal_latt
function reciprocalLatt(lp) {
  const [aC, bC, cC] = latticeVectorsToCartesian(lp);
  const V = cellV(lp);
  const aS = scale(cross(bC, cC), 1 / V);
  const bS = scale(cross(cC, aC), 1 / V);
  const cS = scale(cross(aC, bC), 1 / V);
  return [norm(aS), norm(bS), norm(cS),
          angleBetweenVectors(bS, cS), angleBetweenVectors(aS, cS), angleBetweenVectors(aS, bS)];
}

// bragg_angle
function braggAngle([h, k, l], [a, b, c, alpha, beta, gamma], wavelength) {
  const al = rad(alpha), be = rad(beta), ga = rad(gamma);
  const ca = Math.cos(al), cb = Math.cos(be), cg = Math.cos(ga);
  const sa = Math.sin(al), sb = Math.sin(be), sg = Math.sin(ga);
  const V = Math.sqrt(a ** 2 * b ** 2 * c ** 2 *
    (1 - ca ** 2 - cb ** 2 - cg ** 2 + 2 * ca * cb * cg));
  const d = V / Math.sqrt(
      h ** 2 * (b ** 2 * c ** 2 * sa ** 2)
    + k ** 2 * (a ** 2 * c ** 2 * sb ** 2)
    + l ** 2 * (a ** 2 * b ** 2 * sg ** 2)
    + 2 * h * k * a * b * c ** 2 * (ca * cb - cg)
    + 2 * h * l * a * b ** 2 * c * (ca * cg - cb)
    + 2 * k * l * a ** 2 * b * c * (cb * cg - ca));
  const twoTheta = 2 * deg(Math.asin(wavelength / (2 * d)));
  return [d, twoTheta];
}

// ev_to_angstrom (same constant as the PC app), and the reverse
const HC_EV_A = 12398.425;
const evToAngstrom = (ev) => HC_EV_A / ev;
const angstromToEv = (l) => HC_EV_A / l;

// Q = 4π/λ · sin(2θ/2), in Å⁻¹
const qFromTwoTheta = (twoTheta, lambda) => 4 * Math.PI / lambda * Math.sin(rad(twoTheta) / 2);

// Neutron: E = h² / (2 m_n λ²)  ->  E (meV) = 81.8042 / λ² (Å)   (CODATA 2018 constants)
const H_PLANCK = 6.62607015e-34;        // J s
const M_NEUTRON = 1.67492749804e-27;    // kg
const E_CHARGE = 1.602176634e-19;       // J per eV
const K_BOLTZMANN = 1.380649e-23;       // J/K
const NEUTRON_MEV_A2 = H_PLANCK ** 2 / (2 * M_NEUTRON) / (E_CHARGE * 1e-3) * 1e20;
const neutronMeVToA = (meV) => Math.sqrt(NEUTRON_MEV_A2 / meV);
const neutronAToMeV = (l) => NEUTRON_MEV_A2 / (l * l);

// Energy <-> temperature: E = k_B T  ->  T (K) = E (meV) × 11.6045
const MEV_TO_K = E_CHARGE * 1e-3 / K_BOLTZMANN;
const meVToK = (meV) => meV * MEV_TO_K;
const kToMeV = (k) => k / MEV_TO_K;

// Angle between two planes, exactly as calculate_button_click1 does it.
function angleBetweenHKLs(lp, hkl1, hkl2) {
  const [aS, bS, cS] = latticeVectorsToCartesian(reciprocalLatt(lp));
  const v1 = add(scale(aS, hkl1[0]), scale(bS, hkl1[1]), scale(cS, hkl1[2]));
  const v2 = add(scale(aS, hkl2[0]), scale(bS, hkl2[1]), scale(cS, hkl2[2]));
  return angleBetweenVectors(v1, v2);
}

/* =====================================================================
   Data
   ===================================================================== */
const WAVELENGTHS = [
  ['Cu', 'Kα1', 1.540562], ['Cu', 'Kα2', 1.544398],
  ['Co', 'Kα1', 1.788965], ['Co', 'Kα2', 1.792850], ['Co', 'Kβ1', 1.620800],
  ['Mo', 'Kα1', 0.709300], ['Mo', 'Kα2', 0.713590],
  ['Ag', 'Kα1', 0.559407], ['Ag', 'Kα2', 0.563798],
  ['Cr', 'Kα1', 2.289700], ['Cr', 'Kα2', 2.293606],
  ['Fe', 'Kα1', 1.936042], ['Fe', 'Kα2', 1.939980],
  ['Ge', 'Kα1', 1.254054], ['Ge', 'Kα2', 1.258011],
  ['Ni', 'Kα1', 1.657910], ['Ni', 'Kα2', 1.661747],
  ['Zn', 'Kα1', 1.435155], ['Zn', 'Kα2', 1.439000],
];

const LATTICE = [['lat_a', 'a'], ['lat_b', 'b'], ['lat_c', 'c'],
                 ['lat_alpha', 'alpha'], ['lat_beta', 'beta'], ['lat_gamma', 'gamma']];
const HKL_ANGLE = [['h1', 'h1'], ['k1', 'k1'], ['l1', 'l1'], ['h2', 'h2'], ['k2', 'k2'], ['l2', 'l2']];
const HKL_BRAGG = [['h', 'h'], ['k', 'k'], ['l', 'l']];
const MAX_RESULTS = 50;

/* =====================================================================
   Storage (this device only)
   Results are kept in memory only: they disappear when the app is closed.
   Only the typed numbers and the open tab are remembered (a few hundred bytes).
   ===================================================================== */
const STORE_KEY = 'weirdkittyz-bragg-calculator';
let state = { inputs: {}, results: { angle: [], bragg: [] }, tab: 'angle' };
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY));
  if (saved && typeof saved === 'object') {
    state.inputs = saved.inputs || {};
    state.tab = saved.tab || 'angle';
  }
} catch (e) { /* start empty */ }
function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ inputs: state.inputs, tab: state.tab }));
  } catch (e) { /* storage full or blocked */ }
}
save();   // rewrites the stored data without any results saved by version 1.1 or earlier

/* =====================================================================
   Helpers
   ===================================================================== */
const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// Show a number plainly: 1 -> "1", -1 -> "-1", 0.5 -> "0.5"
const fmtIdx = (n) => String(n);
const fmtHKL = (v) => `(${v.map((x) => (typeof x === 'number' ? fmtIdx(x) : x)).join(', ')})`;

// Numbers can be typed as decimals (0.5, -1.25, 2e-3) or fractions (1/2, -1/3, 0.5/2).
const DEC = '[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?';
const NUMBER_RE = new RegExp(`^${DEC}$`);
const FRACTION_RE = new RegExp(`^(${DEC})\\s*/\\s*(${DEC})$`);
const cleanText = (raw) => raw.trim().replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.').replace(/\u2044|\u2215/g, '/');

// Returns a number, or null if the text is not a number / fraction. Throws on division by zero.
function parseNumber(raw) {
  const t = cleanText(raw);
  if (NUMBER_RE.test(t)) return parseFloat(t);
  const m = t.match(FRACTION_RE);
  if (m) {
    const den = parseFloat(m[2]);
    if (den === 0) throw new Error('zero');
    return parseFloat(m[1]) / den;
  }
  return null;
}

class InputError extends Error {
  constructor(message, input) { super(message); this.input = input; }
}

// Same messages as _read_float in the PC app, plus fractions.
function readFloat(id, name) {
  const input = $(id);
  const shown = input.value.trim();
  if (!shown) throw new InputError(`${name} is empty. Please enter a number.`, input);
  let v;
  try { v = parseNumber(shown); } catch (e) {
    throw new InputError(`${name}: cannot divide by 0. Current value: ${shown}`, input);
  }
  if (v === null || !Number.isFinite(v)) {
    throw new InputError(`${name} must be a number (like 0.5) or a fraction (like 1/2). Current value: ${shown}`, input);
  }
  return v;
}
const readAll = (list) => list.map(([id, name]) => readFloat(id, name));
// The text as typed (for showing "1/2" in results instead of 0.5)
const readTexts = (list) => list.map(([id]) => cleanText($(id).value).replace(/\s+/g, ''));

function clearErrors(errId) {
  $(errId).textContent = '';
  document.querySelectorAll('input.invalid').forEach((i) => i.classList.remove('invalid'));
}

function showError(errId, err) {
  if (err instanceof InputError) {
    $(errId).textContent = err.message;
    err.input.classList.add('invalid');
  } else {
    $(errId).textContent = String(err.message || err);
  }
}

// Short message at the bottom. With onUndo, it also shows an Undo button and stays longer.
let toastTimer = null;
function hideToast() {
  clearTimeout(toastTimer);
  $('toast').classList.remove('show');
}
function toast(msg, onUndo) {
  $('toastText').textContent = msg;
  $('toastUndo').hidden = !onUndo;
  $('toastUndo').onclick = onUndo ? () => { hideToast(); onUndo(); } : null;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, onUndo ? 6000 : 2200);
}

/* =====================================================================
   Build the h k l boxes
   ===================================================================== */
document.querySelectorAll('[data-hkl]').forEach((grid) => {
  const ids = grid.dataset.hkl.split(',');
  const names = grid.dataset.names.split(',');
  ids.forEach((id, i) => {
    const field = el('div', 'field');
    const lab = el('label', null, names[i]);
    lab.htmlFor = id;
    const input = el('input');
    input.id = id;
    input.className = 'hkl-input';
    input.setAttribute('inputmode', 'decimal');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'next');
    field.append(lab, input);
    grid.append(field);
  });
});

// ± and / keys under the h k l boxes. They act on the h k l box last typed in,
// and don't take focus, so the iPhone keyboard stays open.
const lastHklInput = {};
document.querySelectorAll('[data-keys-for]').forEach((strip) => {
  const sec = strip.dataset.keysFor;
  strip.append(el('span', 'ks-label', 'Keys for h k l:'));
  for (const [key, label, aria] of [['sign', '±', 'Change sign of the h k l box'], ['slash', '/', 'Type a fraction bar']]) {
    const b = el('button', 'key', label);
    b.type = 'button';
    b.dataset.key = key;
    b.dataset.sec = sec;
    b.setAttribute('aria-label', aria);
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('mousedown', (e) => e.preventDefault());
    strip.append(b);
  }
});
document.querySelectorAll('.hkl-input').forEach((input) => {
  input.addEventListener('focus', () => { lastHklInput[input.closest('[data-panel]').dataset.panel] = input; });
});

/* =====================================================================
   Inputs: restore and remember
   ===================================================================== */
document.querySelectorAll('main input').forEach((input) => {
  if (state.inputs[input.id] != null) input.value = state.inputs[input.id];
  input.addEventListener('input', () => {
    input.classList.remove('invalid');
    state.inputs[input.id] = input.value;
    save();
  });
});

// "Clear inputs": empties every box on every tab, here and in storage. Results have their own Clear.
$('clearInputsBtn').addEventListener('click', () => {
  const filled = [...document.querySelectorAll('main input')].filter((i) => i.value !== '');
  document.querySelectorAll('main .error').forEach((p) => { p.textContent = ''; });
  document.querySelectorAll('input.invalid').forEach((i) => i.classList.remove('invalid'));
  if (!filled.length) { toast('All boxes are already empty'); return; }
  const before = filled.map((i) => [i, i.value]);
  filled.forEach((i) => { i.value = ''; });
  state.inputs = {};
  save();
  toast('All boxes cleared', () => {
    before.forEach(([i, value]) => setStored(i, value));
  });
});
// Typing again after a clear takes the Undo away, so it can't overwrite new numbers.
document.addEventListener('input', () => { if (!$('toastUndo').hidden) hideToast(); }, true);

document.addEventListener('click', (e) => {
  const k = e.target.closest('.key');
  if (!k) return;
  const input = lastHklInput[k.dataset.sec];
  if (!input) { toast('Tap an h, k or l box first'); return; }
  if (k.dataset.key === 'sign') {
    let v = input.value.trim().replace(/[\u2212\u2013]/g, '-');
    if (v.startsWith('-')) v = v.slice(1);
    else if (v.startsWith('+')) v = '-' + v.slice(1);
    else v = '-' + v;
    input.value = v;
    input.focus();
    input.setSelectionRange(v.length, v.length);
  } else {
    const v = input.value;
    const start = input.selectionStart ?? v.length;
    const end = input.selectionEnd ?? v.length;
    input.value = v.slice(0, start) + '/' + v.slice(end);
    input.focus();
    input.setSelectionRange(start + 1, start + 1);
  }
  input.dispatchEvent(new Event('input'));
});

/* =====================================================================
   Results
   ===================================================================== */
function cellNote(lp) {
  const [a, b, c, al, be, ga] = lp.map(fmtIdx);
  return `a=${a} b=${b} c=${c} Å · α=${al}° β=${be}° γ=${ga}°`;
}

function renderResults(kind) {
  const list = $(kind + 'Results');
  list.textContent = '';
  for (const r of state.results[kind]) {
    const li = el('li', 'result');
    if (kind === 'angle') {
      li.append(el('div', 'r-title', `${fmtHKL(r.hkl1Text || r.hkl1)} and ${fmtHKL(r.hkl2Text || r.hkl2)}`));
      li.append(el('div', 'r-main', `${r.angle.toFixed(2)}°`));
      li.append(el('div', 'r-note', cellNote(r.lp)));
    } else if (kind === 'bragg') {
      li.append(el('div', 'r-title', `${fmtHKL(r.hklText || r.hkl)} at λ = ${fmtIdx(r.lambda)} Å`));
      li.append(el('div', 'r-sub', `d-spacing: ${r.d.toFixed(3)} Å`));
      if (Number.isFinite(r.twoTheta)) {
        li.append(el('div', 'r-sub', `2θ angle: ${r.twoTheta.toFixed(3)}°`));
        li.append(el('div', 'r-sub', `Q: ${qFromTwoTheta(r.twoTheta, r.lambda).toFixed(3)} Å⁻¹`));
      } else {
        li.append(el('div', 'r-warn', '2θ and Q: not reachable at this wavelength (λ > 2d)'));
      }
      li.append(el('div', 'r-note', cellNote(r.lp)));
    }
    list.append(li);
  }
}

function addResult(kind, r) {
  state.results[kind].unshift(r);
  state.results[kind].length = Math.min(state.results[kind].length, MAX_RESULTS);
  save();
  renderResults(kind);
}

document.querySelectorAll('[data-clear]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const kind = btn.dataset.clear;
    if (!state.results[kind].length) return;
    state.results[kind] = [];
    save();
    renderResults(kind);
  });
});

/* =====================================================================
   Calculations (button handlers)
   ===================================================================== */
const BAD_CELL = 'These cell parameters do not form a valid unit cell. Check a, b, c and the angles.';

$('angleBtn').addEventListener('click', () => {
  clearErrors('angleErr');
  try {
    const lp = readAll(LATTICE);
    const hkl = readAll(HKL_ANGLE);
    const hkl1 = hkl.slice(0, 3), hkl2 = hkl.slice(3);
    if (hkl1.every((x) => x === 0) || hkl2.every((x) => x === 0)) {
      throw new Error('(0, 0, 0) is not a plane. Please enter a different h, k, l.');
    }
    const angle = angleBetweenHKLs(lp, hkl1, hkl2);
    if (!Number.isFinite(angle)) throw new Error(BAD_CELL);
    const texts = readTexts(HKL_ANGLE);
    addResult('angle', { lp, hkl1, hkl2, hkl1Text: texts.slice(0, 3), hkl2Text: texts.slice(3), angle });
  } catch (err) { showError('angleErr', err); }
});

$('braggBtn').addEventListener('click', () => {
  clearErrors('braggErr');
  try {
    const lp = readAll(LATTICE);
    const hkl = readAll(HKL_BRAGG);
    const lambda = readFloat('lambda', 'Wavelength');
    if (hkl.every((x) => x === 0)) throw new Error('(0, 0, 0) is not a plane. Please enter a different h, k, l.');
    const [d, twoTheta] = braggAngle(hkl, lp, lambda);
    if (!Number.isFinite(d) || d <= 0) throw new Error(BAD_CELL);
    addResult('bragg', { lp, hkl, hklText: readTexts(HKL_BRAGG), lambda, d, twoTheta });
  } catch (err) { showError('braggErr', err); }
});

/* =====================================================================
   Energy tab: two-way converters (type in either box)
   ===================================================================== */
const CONVERTERS = [
  { a: 'ph_ev', b: 'ph_A', err: 'ph_err', aName: 'Photon energy', bName: 'Wavelength', ab: evToAngstrom, ba: angstromToEv },
  { a: 'ne_meV', b: 'ne_A', err: 'ne_err', aName: 'Neutron energy', bName: 'Wavelength', ab: neutronMeVToA, ba: neutronAToMeV },
  { a: 't_meV', b: 't_K', err: 't_err', aName: 'Energy', bName: 'Temperature', ab: meVToK, ba: kToMeV },
];

// About 6 significant figures, without trailing zeros: 1.54060 -> "1.5406"
function fmtOut(x) {
  if (!Number.isFinite(x)) return '';
  const a = Math.abs(x);
  if (a !== 0 && (a < 1e-4 || a >= 1e9)) return x.toPrecision(6);
  return String(Number(x.toPrecision(6)));
}

function setStored(input, value) {
  input.value = value;
  input.classList.remove('invalid');
  state.inputs[input.id] = value;
  save();
}

for (const c of CONVERTERS) {
  const pair = [[c.a, c.b, c.aName, c.ab], [c.b, c.a, c.bName, c.ba]];
  for (const [fromId, toId, name, fn] of pair) {
    $(fromId).addEventListener('input', () => {
      const from = $(fromId), to = $(toId), err = $(c.err);
      err.textContent = '';
      to.classList.remove('invalid');
      const text = from.value.trim();
      if (!text) { setStored(to, ''); return; }
      let v = null;
      try { v = parseNumber(text); } catch (e) { v = null; }
      if (v === null || !Number.isFinite(v)) {
        err.textContent = `${name} must be a number (like 0.5) or a fraction (like 1/2).`;
        from.classList.add('invalid');
        setStored(to, '');
        return;
      }
      if (v <= 0) {
        err.textContent = `${name} must be greater than 0.`;
        from.classList.add('invalid');
        setStored(to, '');
        return;
      }
      setStored(to, fmtOut(fn(v)));
    });
  }
}

$('neFormula').textContent = `E (meV) = ${NEUTRON_MEV_A2.toFixed(4)} / λ² (Å)`;

document.querySelectorAll('[data-use-lambda]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = $(btn.dataset.useLambda);
    let v = null;
    try { v = parseNumber(input.value); } catch (e) { v = null; }
    if (v === null || !(v > 0)) { toast('Enter an energy or wavelength first'); return; }
    setLambda(fmtOut(v), btn.closest('[data-conv]').dataset.conv === 'neutron' ? 'neutron' : 'X-ray');
  });
});

/* =====================================================================
   Wavelengths list and bottom sheet
   ===================================================================== */
function setLambda(value, label) {
  const input = $('lambda');
  input.value = String(value);
  input.dispatchEvent(new Event('input'));
  closeSheet();
  setTab('bragg');
  toast(`λ set to ${value} Å (${label})`);
}

function fillWavelengthList(ul) {
  for (const [el_, line, value] of WAVELENGTHS) {
    const li = el('li');
    const b = el('button', 'wl-item');
    b.type = 'button';
    b.append(el('span', 'wl-name', `${el_} ${line}`), el('span', 'wl-val', `${value.toFixed(6)} Å`));
    b.addEventListener('click', () => setLambda(value.toFixed(6), `${el_} ${line}`));
    li.append(b);
    ul.append(li);
  }
}
fillWavelengthList($('wlList'));
fillWavelengthList($('wlSheetList'));

function openSheet() {
  document.activeElement && document.activeElement.blur();
  $('sheetBackdrop').hidden = false;
  $('lambdaSheet').hidden = false;
}
function closeSheet() {
  $('sheetBackdrop').hidden = true;
  $('lambdaSheet').hidden = true;
}
$('pickLambdaBtn').addEventListener('click', openSheet);
$('sheetClose').addEventListener('click', closeSheet);
$('sheetBackdrop').addEventListener('click', closeSheet);

/* =====================================================================
   Tabs
   ===================================================================== */
function setTab(tab) {
  if (document.body.dataset.tab !== tab) window.scrollTo(0, 0);
  document.body.dataset.tab = tab;
  state.tab = tab;
  save();
}
document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

/* =====================================================================
   Enter key moves to the next box, or runs the calculation on the last one
   ===================================================================== */
const ENTER_ORDER = {
  angle: ['lat_a', 'lat_b', 'lat_c', 'lat_alpha', 'lat_beta', 'lat_gamma', 'h1', 'k1', 'l1', 'h2', 'k2', 'l2', 'angleBtn'],
  bragg: ['lambda', 'h', 'k', 'l', 'braggBtn'],
};
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
  const tab = document.body.dataset.tab;
  let order = ENTER_ORDER[tab] || [];
  if (tab === 'bragg' && e.target.id.startsWith('lat_')) order = ENTER_ORDER.angle.slice(0, 6).concat(order);
  const i = order.indexOf(e.target.id);
  if (i < 0) { e.target.blur(); return; }
  e.preventDefault();
  const next = $(order[i + 1]);
  if (!next) return;
  if (next.tagName === 'BUTTON') { e.target.blur(); next.click(); } else next.focus();
});

/* =====================================================================
   No zoom (iPhone ignores user-scalable=no, so block it here too)
   ===================================================================== */
['gesturestart', 'gesturechange', 'gestureend'].forEach((t) =>
  document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));

document.addEventListener('touchmove', (e) => {
  if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTouchEnd < 350 && e.changedTouches.length === 1) {
    // Quick second tap: stop the double-tap zoom, but still let the tap count.
    e.preventDefault();
    const target = e.target.closest('button, input, label, a, summary');
    if (target) {
      if (target.tagName === 'INPUT') target.focus();
      else target.click();
    }
  }
  lastTouchEnd = now;
}, { passive: false });

/* =====================================================================
   Start up
   ===================================================================== */
$('copyright').textContent =
  `© 2026 WeirdKittyZ. Built with Anthropic Claude. Version ${APP_VERSION}. Free to reuse, not for profit.`;
renderResults('angle');
renderResults('bragg');
document.body.dataset.tab = ['angle', 'bragg', 'energy', 'lambda', 'more'].includes(state.tab) ? state.tab : 'angle';

/* =====================================================================
   More tab: installed check
   ===================================================================== */
$('curVersion').textContent = `version ${APP_VERSION}`;
const isInstalled = window.navigator.standalone === true ||
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
$('installedNote').hidden = !isInstalled;

/* =====================================================================
   Offline + updates only when "Update now" is tapped
   ===================================================================== */
function setUpdateStatus(text, kind) {
  const s = $('updateStatus');
  s.textContent = text;
  s.className = 'status' + (kind ? ' ' + kind : '');
}

// Ask a waiting service worker which version it holds.
function askVersion(worker) {
  return new Promise((resolve) => {
    const ch = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1500);
    ch.port1.onmessage = (e) => { clearTimeout(timer); resolve(e.data); };
    worker.postMessage('GET_VERSION', [ch.port2]);
  });
}

// Wait until a newly found version has finished downloading.
function waitInstalled(worker) {
  return new Promise((resolve) => {
    if (worker.state !== 'installing') { resolve(worker.state); return; }
    worker.addEventListener('statechange', () => {
      if (worker.state !== 'installing') resolve(worker.state);
    });
  });
}

let swReg = null;

if ('serviceWorker' in navigator) {
  let updateRequested = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updateRequested) location.reload();
  });

  const offerUpdate = async () => {
    if (!swReg || !swReg.waiting || !navigator.serviceWorker.controller) return false;
    const v = await askVersion(swReg.waiting);
    $('updateBanner').querySelector('span').textContent =
      v ? `Version ${v} is ready.` : 'A new version is ready.';
    $('updateBanner').hidden = false;
    $('updateBtn').onclick = () => {
      updateRequested = true;
      $('updateBtn').disabled = true;
      swReg.waiting.postMessage('SKIP_WAITING');
    };
    setUpdateStatus(v ? `Version ${v} is ready. Tap Update now.` : 'A new version is ready. Tap Update now.', 'ok');
    return true;
  };

  window.addEventListener('load', async () => {
    try {
      swReg = await navigator.serviceWorker.register('sw.js');
      offerUpdate();
      swReg.addEventListener('updatefound', () => {
        const w = swReg.installing;
        if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(); });
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') swReg.update().catch(() => {});
      });
    } catch (e) { /* offline support not available here */ }
  });

  $('checkUpdateBtn').addEventListener('click', async () => {
    const btn = $('checkUpdateBtn');
    if (!swReg) { setUpdateStatus('Updates are not ready yet. Try again in a moment.', 'bad'); return; }
    if (navigator.onLine === false) { setUpdateStatus('No internet connection. Try again when you are online.', 'bad'); return; }
    btn.disabled = true;
    setUpdateStatus('Checking…');
    try {
      await swReg.update();
      if (swReg.installing) {
        setUpdateStatus('Downloading the new version…');
        await waitInstalled(swReg.installing);
      }
      if (!(await offerUpdate())) {
        setUpdateStatus(`You have the latest version (${APP_VERSION}).`, 'ok');
      }
    } catch (e) {
      setUpdateStatus(navigator.onLine === false
        ? 'No internet connection. Try again when you are online.'
        : 'Could not reach GitHub. Try again later.', 'bad');
    } finally {
      btn.disabled = false;
    }
  });
} else {
  $('checkUpdateBtn').disabled = true;
  setUpdateStatus('This browser does not support updates or offline use.', 'bad');
}
