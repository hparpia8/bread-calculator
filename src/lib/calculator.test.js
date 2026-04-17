import { describe, it, expect } from 'vitest';
import { resolveIngredients, calcFromFlour, calcFromDoughWeight } from './calculator.js';

// --- Test recipes (mirrors JSON files) ---

const saturdayWhite = {
  id: 'saturday-white',
  name: 'Saturday White',
  type: 'yeast',
  hydrationDefault: 78,
  hydrationMin: 60,
  hydrationMax: 90,
  ingredients: [
    { id: 'flour', name: 'Flour', percentage: 100, isFlour: true },
    { id: 'water', name: 'Water', percentage: 78, dynamic: true },
    { id: 'salt', name: 'Salt', percentage: 2.2 },
    { id: 'yeast', name: 'Instant Yeast', percentage: 0.3, precision: 1 },
  ],
};

const basicLevain = {
  id: 'basic-levain',
  name: 'Basic Levain',
  type: 'levain',
  hydrationDefault: 78,
  ingredients: [
    { id: 'flour', name: 'Flour', percentage: 100, isFlour: true },
    { id: 'water', name: 'Water', percentage: 78, dynamic: true },
    { id: 'salt', name: 'Salt', percentage: 2.2 },
    { id: 'levain', name: 'Levain / Starter', percentage: 20 },
  ],
};

const countryBrown = {
  id: 'country-brown',
  name: 'Country Brown',
  type: 'yeast',
  hydrationDefault: 78,
  ingredients: [
    { id: 'bread-flour', name: 'Bread Flour', percentage: 80, isFlour: true },
    { id: 'whole-wheat-flour', name: 'Whole Wheat Flour', percentage: 20, isFlour: true },
    { id: 'water', name: 'Water', percentage: 78, dynamic: true },
    { id: 'salt', name: 'Salt', percentage: 2.2 },
    { id: 'yeast', name: 'Instant Yeast', percentage: 0.4, precision: 1 },
  ],
};

// --- resolveIngredients ---

describe('resolveIngredients', () => {
  it('replaces dynamic ingredient percentage with hydration value', () => {
    const result = resolveIngredients(saturdayWhite, 80);
    const water = result.find(i => i.id === 'water');
    expect(water.percentage).toBe(80);
  });

  it('leaves non-dynamic ingredients unchanged', () => {
    const result = resolveIngredients(saturdayWhite, 80);
    const salt = result.find(i => i.id === 'salt');
    expect(salt.percentage).toBe(2.2);
  });

  it('does not mutate the original recipe', () => {
    resolveIngredients(saturdayWhite, 80);
    const water = saturdayWhite.ingredients.find(i => i.id === 'water');
    expect(water.percentage).toBe(78);
  });
});

// --- calcFromFlour ---

describe('calcFromFlour', () => {
  it('Saturday White, 500g flour, 78% hydration', () => {
    const result = calcFromFlour(500, saturdayWhite, 78);
    const byId = Object.fromEntries(result.map(i => [i.id, i.grams]));
    expect(byId.flour).toBe(500);
    expect(byId.water).toBe(390);
    expect(byId.salt).toBe(11);
    // Yeast: 500 * 0.003 = 1.5, ceil to 1dp = 1.5
    expect(byId.yeast).toBe(1.5);
    const total = result.reduce((s, i) => s + i.grams, 0);
    expect(total).toBe(902.5);
  });

  it('Saturday White, 500g flour, 80% hydration — hydration override', () => {
    const result = calcFromFlour(500, saturdayWhite, 80);
    const water = result.find(i => i.id === 'water');
    expect(water.grams).toBe(400);
  });

  it('Basic Levain, 500g flour — levain 20% = 100g', () => {
    const result = calcFromFlour(500, basicLevain, 78);
    const levain = result.find(i => i.id === 'levain');
    expect(levain.grams).toBe(100);
  });

  it('Country Brown, 500g total flour — distributes across flour types', () => {
    const result = calcFromFlour(500, countryBrown, 78);
    const breadFlour = result.find(i => i.id === 'bread-flour');
    const wholeWheat = result.find(i => i.id === 'whole-wheat-flour');
    expect(breadFlour.grams).toBe(400);
    expect(wholeWheat.grams).toBe(100);
  });

  it('Country Brown, 500g flour — non-flour ingredients correct', () => {
    const result = calcFromFlour(500, countryBrown, 78);
    const byId = Object.fromEntries(result.map(i => [i.id, i.grams]));
    expect(byId.water).toBe(390);
    expect(byId.salt).toBe(11);
    // Yeast: 500 * 0.004 = 2.0, ceil to 1dp = 2
    expect(byId.yeast).toBe(2);
  });

  it('flourGrams = 0 — all grams return 0, no NaN', () => {
    const result = calcFromFlour(0, saturdayWhite, 78);
    result.forEach(i => {
      expect(i.grams).toBe(0);
      expect(Number.isNaN(i.grams)).toBe(false);
    });
  });

  it('flourGrams = null — returns null', () => {
    const result = calcFromFlour(null, saturdayWhite, 78);
    expect(result).toBeNull();
  });

  it('flourGrams = undefined — returns null', () => {
    const result = calcFromFlour(undefined, saturdayWhite, 78);
    expect(result).toBeNull();
  });

  it('hydration at 60% boundary', () => {
    const result = calcFromFlour(500, saturdayWhite, 60);
    const water = result.find(i => i.id === 'water');
    expect(water.grams).toBe(300);
  });

  it('hydration at 90% boundary', () => {
    const result = calcFromFlour(500, saturdayWhite, 90);
    const water = result.find(i => i.id === 'water');
    expect(water.grams).toBe(450);
  });
});

// --- calcFromDoughWeight ---

describe('calcFromDoughWeight', () => {
  it('Saturday White, 900g dough, 78% — back-calculates ~499g flour', () => {
    const result = calcFromDoughWeight(900, saturdayWhite, 78);
    const flour = result.find(i => i.id === 'flour');
    // 900 / (180.5 / 100) = 498.61... → rounds to 499
    expect(flour.grams).toBeGreaterThanOrEqual(498);
    expect(flour.grams).toBeLessThanOrEqual(499);
  });

  it('Saturday White, 900g dough — total within 1g of target', () => {
    const result = calcFromDoughWeight(900, saturdayWhite, 78);
    const total = result.reduce((s, i) => s + i.grams, 0);
    // Rounding can cause small deviations
    expect(Math.abs(total - 900)).toBeLessThanOrEqual(2);
  });

  it('targetGrams = null — returns null', () => {
    expect(calcFromDoughWeight(null, saturdayWhite, 78)).toBeNull();
  });

  it('targetGrams = undefined — returns null', () => {
    expect(calcFromDoughWeight(undefined, saturdayWhite, 78)).toBeNull();
  });

  it('Country Brown dough weight — distributes flour correctly', () => {
    const result = calcFromDoughWeight(900, countryBrown, 78);
    const breadFlour = result.find(i => i.id === 'bread-flour');
    const wholeWheat = result.find(i => i.id === 'whole-wheat-flour');
    // Bread flour should be ~4x whole wheat (rounding may cause ±1g)
    expect(Math.abs(breadFlour.grams - wholeWheat.grams * 4)).toBeLessThanOrEqual(1);
  });

  it('round-trip: calcFromFlour → total → calcFromDoughWeight matches', () => {
    const fromFlour = calcFromFlour(500, saturdayWhite, 78);
    const total = fromFlour.reduce((s, i) => s + i.grams, 0);
    const fromDough = calcFromDoughWeight(total, saturdayWhite, 78);
    const flour = fromDough.find(i => i.id === 'flour');
    expect(Math.abs(flour.grams - 500)).toBeLessThanOrEqual(1);
  });
});
