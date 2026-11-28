// คำนวณแร่และเพชร: ore needed to upgrade from one level to another, and its gem price.
// Each array entry is the cost to upgrade TO that level; index 0 is level 2.

const COST = {
    common: {
        shiny:  [120, 240, 400, 600, 840, 1120, 1440, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700],
        glowy:  [0, 20, 0, 0, 100, 0, 0, 200, 0, 0, 400, 0, 0, 600, 0, 0, 600],
        starry: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    epic: {
        shiny:  [120, 240, 400, 600, 840, 1120, 1440, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700,
                 2800, 2900, 3000, 3100, 3200, 3300, 3400, 3500, 3600],
        glowy:  [0, 20, 0, 0, 100, 0, 0, 200, 0, 0, 400, 0, 0, 600, 0, 0, 600, 0, 0, 600, 0, 0, 600, 0, 0, 600],
        starry: [0, 0, 0, 0, 0, 0, 0, 10, 0, 0, 20, 0, 0, 30, 0, 0, 50, 0, 0, 100, 0, 0, 120, 0, 0, 150],
    },
};
const MAX_LV = { common: 18, epic: 27 };
const GEM_PRICE = { shiny: 0.5, glowy: 3, starry: 20 };
const ORES = ['shiny', 'glowy', 'starry'];

const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 1 });
const cap = s => s[0].toUpperCase() + s.slice(1);

const typeBtns = document.querySelectorAll('.ec-calc .kk-seg-opt');
const stepBtns = document.querySelectorAll('.ec-calc .kk-stepper-key');
const fromEl = document.getElementById('fromLv');
const toEl = document.getElementById('toLv');
const fromHint = document.getElementById('fromHint');
const toHint = document.getElementById('toHint');

let type = 'common';

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const readInt = el => parseInt(el.value, 10);

// The level range the result uses, valid even while a field is half typed.
function range() {
    const max = MAX_LV[type];
    const from = clamp(readInt(fromEl) || 1, 1, max - 1);
    const to = clamp(readInt(toEl) || max, from + 1, max);
    return { from, to };
}

function render() {
    const { from, to } = range();
    const data = COST[type];
    let total = 0;
    for (const ore of ORES) {
        // Levels from+1 .. to sit at indexes from-1 .. to-2.
        const amount = data[ore].slice(from - 1, to - 1).reduce((a, b) => a + b, 0);
        const gems = amount * GEM_PRICE[ore];
        total += gems;
        document.getElementById('ore' + cap(ore)).textContent = fmt(amount);
        document.getElementById('gem' + cap(ore)).textContent = fmt(gems);
    }
    document.getElementById('gemTotal').textContent = fmt(total);
    updateSteppers(from, to);
}

// Grey out a +/- key when pressing it could not change the range.
function updateSteppers(from, to) {
    const max = MAX_LV[type];
    const limits = {
        fromLv: { lo: 1, hi: max - 1, v: from },
        toLv: { lo: from + 1, hi: max, v: to },
    };
    stepBtns.forEach(b => {
        const { lo, hi, v } = limits[b.dataset.target];
        b.disabled = Number(b.dataset.step) < 0 ? v <= lo : v >= hi;
    });
}

// +/- keys move one level. Raising the current level past the target pushes the target up with it;
// lowering the target onto the current level is blocked by the clamp in range().
function step(target, delta) {
    const { from, to } = range();
    const max = MAX_LV[type];
    if (target === 'fromLv') {
        const next = clamp(from + delta, 1, max - 1);
        fromEl.value = next;
        if (to <= next) toEl.value = next + 1;
    } else {
        toEl.value = clamp(to + delta, Math.max(2, from + 1), max);
    }
    settle();
}

// Any number above the top level rounds down to it straight away.
function capOnInput(el, hi) {
    const n = readInt(el);
    if (n > hi) el.value = hi;
}

// When a field is left: fill blanks, clamp, and keep the target above the current level.
function settle() {
    const { from, to } = range();
    fromEl.value = from;
    toEl.value = to;
    render();
}

function applyType(next) {
    const wasAtMax = readInt(toEl) >= MAX_LV[type];
    type = next;
    const max = MAX_LV[type];
    typeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
    fromEl.max = max - 1;
    toEl.max = max;
    fromHint.textContent = `1–${max - 1}`;
    toHint.textContent = `2–${max}`;
    if (wasAtMax) toEl.value = max;
    settle();
}

typeBtns.forEach(b => b.addEventListener('click', () => applyType(b.dataset.type)));
fromEl.addEventListener('input', () => { capOnInput(fromEl, MAX_LV[type] - 1); render(); });
toEl.addEventListener('input', () => { capOnInput(toEl, MAX_LV[type]); render(); });
stepBtns.forEach(b => b.addEventListener('click', () => step(b.dataset.target, Number(b.dataset.step))));
[fromEl, toEl].forEach(el => el.addEventListener('focus', () => el.select()));
fromEl.addEventListener('change', settle);
toEl.addEventListener('change', settle);

settle();
