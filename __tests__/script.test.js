/**
 * @vitest-environment happy-dom
 */

import { describe, it, expect, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const rawScript = readFileSync(
  resolve(__dirname, '../public/script.js'),
  'utf-8'
);

function setupDOM() {
  document.body.innerHTML = `
    <div class="container">
      <header class="header">
        <h1>Price per Unit</h1>
        <p class="subtitle">Compare prices across products.</p>
      </header>
      <div class="controls-bar">
        <div class="category-selector">
          <label for="global-category">Comparing by</label>
          <select id="global-category">
            <option value="volume">Volume</option>
            <option value="mass">Mass</option>
            <option value="count">Units</option>
          </select>
        </div>
        <button id="add-product">+ Add Product</button>
      </div>
      <div id="products-container"></div>
    </div>
  `;
}

function loadScript() {
  const wrapped = `(function() {
    ${rawScript}
    globalThis.UNITS = UNITS;
    globalThis.BASE_UNITS = BASE_UNITS;
    globalThis.productCount = productCount;
    globalThis.createProductCard = createProductCard;
    globalThis.updateUnitOptions = updateUnitOptions;
    globalThis.calculateBestDeal = calculateBestDeal;
    globalThis.getCurrentCategory = getCurrentCategory;
    globalThis.initApp = initApp;
  })();`;
  window.eval(wrapped);
}

describe('UNITS constant', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
  });

  it('should have volume, mass, and count categories', () => {
    expect(globalThis.UNITS).toHaveProperty('volume');
    expect(globalThis.UNITS).toHaveProperty('mass');
    expect(globalThis.UNITS).toHaveProperty('count');
  });

  it('should have 5 volume units', () => {
    expect(globalThis.UNITS.volume).toHaveLength(5);
    expect(globalThis.UNITS.volume.map(u => u.value)).toEqual(['ml', 'fl_oz', 'pt', 'qt', 'L']);
  });

  it('should have 5 mass units', () => {
    expect(globalThis.UNITS.mass).toHaveLength(5);
    expect(globalThis.UNITS.mass.map(u => u.value)).toEqual(['mg', 'g', 'oz', 'lb', 'kg']);
  });

  it('should have 5 count units', () => {
    expect(globalThis.UNITS.count).toHaveLength(5);
    expect(globalThis.UNITS.count.map(u => u.value)).toEqual(['units', 'pack', 'dozen', 'case', 'box']);
  });

  it('should have value, label, and toBase for each unit', () => {
    Object.values(globalThis.UNITS).forEach(units => {
      units.forEach(unit => {
        expect(unit).toHaveProperty('value');
        expect(unit).toHaveProperty('label');
        expect(unit).toHaveProperty('toBase');
        expect(typeof unit.value).toBe('string');
        expect(typeof unit.label).toBe('string');
        expect(typeof unit.toBase).toBe('number');
      });
    });
  });
});

describe('updateUnitOptions', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
  });

  it('should populate volume units', () => {
    const select = document.createElement('select');
    globalThis.updateUnitOptions(select);
    expect(select.options).toHaveLength(5);
    expect(select.options[0].value).toBe('ml');
  });

  it('should populate mass units when category is changed', () => {
    document.getElementById('global-category').value = 'mass';
    const select = document.createElement('select');
    globalThis.updateUnitOptions(select);
    expect(select.options).toHaveLength(5);
    expect(select.options[0].value).toBe('mg');
    expect(select.options[1].value).toBe('g');
  });

  it('should populate count units when category is changed', () => {
    document.getElementById('global-category').value = 'count';
    const select = document.createElement('select');
    globalThis.updateUnitOptions(select);
    expect(select.options).toHaveLength(5);
    expect(select.options[0].value).toBe('units');
    expect(select.options[1].value).toBe('pack');
  });

  it('should replace existing options when category changes', () => {
    const select = document.createElement('select');
    globalThis.updateUnitOptions(select);
    expect(select.options).toHaveLength(5);
    expect(select.options[0].value).toBe('ml');

    document.getElementById('global-category').value = 'mass';
    globalThis.updateUnitOptions(select);
    expect(select.options).toHaveLength(5);
    expect(select.options[0].value).toBe('mg');
  });
});

describe('createProductCard', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
  });

  it('should create a card with the correct structure', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    expect(card).not.toBeNull();
    expect(card.querySelector('.card-header h3')).not.toBeNull();
    expect(card.querySelector('.remove-btn')).not.toBeNull();
    expect(card.querySelector('input[type="text"]')).not.toBeNull();
    expect(card.querySelector('input[placeholder="0.00"]')).not.toBeNull();
    expect(card.querySelector('input[placeholder="0"]')).not.toBeNull();
    expect(card.querySelector('select')).not.toBeNull();
    expect(card.querySelector('.price-per-unit')).not.toBeNull();
  });

  it('should assign incremental IDs', () => {
    globalThis.createProductCard();
    globalThis.createProductCard();
    const cards = document.querySelectorAll('.product-card');
    expect(cards).toHaveLength(2);
    expect(cards[0].dataset.id).not.toBe(cards[1].dataset.id);
  });

  it('should set the title to "Product {id}"', () => {
    globalThis.createProductCard();
    const title = document.querySelector('.card-header h3');
    expect(title.textContent).toMatch(/^Product \d+$/);
  });

  it('should populate unit dropdown on creation', () => {
    globalThis.createProductCard();
    const unitSelect = document.querySelector('select[id^="unit-"]');
    expect(unitSelect.options.length).toBe(5);
  });
});

describe('calculateBestDeal', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
  });

  it('should display price per base unit when all fields are filled', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const id = card.dataset.id;

    document.getElementById(`name-${id}`).value = 'Milk';
    document.getElementById(`price-${id}`).value = '3.00';
    document.getElementById(`size-${id}`).value = '100';
    document.getElementById(`unit-${id}`).value = 'ml';

    globalThis.calculateBestDeal();

    const ppuEl = document.getElementById(`ppu-${id}`);
    expect(ppuEl.textContent).toBe('$0.0300 / ml');
  });

  it('should convert different units to base for comparison', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const id = card.dataset.id;

    document.getElementById(`name-${id}`).value = 'Milk';
    document.getElementById(`price-${id}`).value = '3.00';
    document.getElementById(`size-${id}`).value = '1';
    document.getElementById(`unit-${id}`).value = 'L';

    globalThis.calculateBestDeal();

    const ppuEl = document.getElementById(`ppu-${id}`);
    // 1L = 1000ml, so price per ml = 3.00 / 1000 = 0.003
    expect(ppuEl.textContent).toBe('$0.0030 / ml');
  });

  it('should highlight the best deal (lowest price per base unit)', () => {
    globalThis.createProductCard();
    globalThis.createProductCard();

    const cards = document.querySelectorAll('.product-card');
    const id1 = cards[0].dataset.id;
    const id2 = cards[1].dataset.id;

    document.getElementById(`name-${id1}`).value = 'Milk A';
    document.getElementById(`price-${id1}`).value = '3.00';
    document.getElementById(`size-${id1}`).value = '100';
    document.getElementById(`unit-${id1}`).value = 'ml';

    document.getElementById(`name-${id2}`).value = 'Milk B';
    document.getElementById(`price-${id2}`).value = '2.00';
    document.getElementById(`size-${id2}`).value = '100';
    document.getElementById(`unit-${id2}`).value = 'ml';

    globalThis.calculateBestDeal();

    expect(cards[1]).toHaveClass('best-deal');
    expect(cards[0]).not.toHaveClass('best-deal');
  });

  it('should not highlight any card when fields are empty', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    globalThis.calculateBestDeal();
    expect(card).not.toHaveClass('best-deal');
  });

  it('should not highlight when price is zero', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const id = card.dataset.id;

    document.getElementById(`name-${id}`).value = 'Free Item';
    document.getElementById(`price-${id}`).value = '0';
    document.getElementById(`size-${id}`).value = '10';

    globalThis.calculateBestDeal();
    expect(card).not.toHaveClass('best-deal');
  });

  it('should not highlight when size is zero', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const id = card.dataset.id;

    document.getElementById(`name-${id}`).value = 'Item';
    document.getElementById(`price-${id}`).value = '5';
    document.getElementById(`size-${id}`).value = '0';

    globalThis.calculateBestDeal();
    expect(card).not.toHaveClass('best-deal');
  });

  it('should clear previous best-deal when a better deal appears', () => {
    globalThis.createProductCard();
    globalThis.createProductCard();

    const cards = document.querySelectorAll('.product-card');
    const id1 = cards[0].dataset.id;
    const id2 = cards[1].dataset.id;

    document.getElementById(`name-${id1}`).value = 'Cheap';
    document.getElementById(`price-${id1}`).value = '1';
    document.getElementById(`size-${id1}`).value = '100';
    document.getElementById(`unit-${id1}`).value = 'ml';

    document.getElementById(`name-${id2}`).value = 'Expensive';
    document.getElementById(`price-${id2}`).value = '10';
    document.getElementById(`size-${id2}`).value = '100';
    document.getElementById(`unit-${id2}`).value = 'ml';

    globalThis.calculateBestDeal();
    expect(cards[0]).toHaveClass('best-deal');

    document.getElementById(`price-${id2}`).value = '0.50';
    globalThis.calculateBestDeal();

    expect(cards[1]).toHaveClass('best-deal');
    expect(cards[0]).not.toHaveClass('best-deal');
  });
});

describe('remove product card', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
  });

  it('should remove the card when remove button is clicked', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const removeBtn = card.querySelector('.remove-btn');

    removeBtn.click();

    expect(document.querySelector('.product-card')).toBeNull();
  });

  it('should recalculate best deal after removal', () => {
    globalThis.createProductCard();
    globalThis.createProductCard();

    const cards = document.querySelectorAll('.product-card');
    const id1 = cards[0].dataset.id;
    const id2 = cards[1].dataset.id;

    document.getElementById(`name-${id1}`).value = 'A';
    document.getElementById(`price-${id1}`).value = '5';
    document.getElementById(`size-${id1}`).value = '100';
    document.getElementById(`unit-${id1}`).value = 'ml';

    document.getElementById(`name-${id2}`).value = 'B';
    document.getElementById(`price-${id2}`).value = '2';
    document.getElementById(`size-${id2}`).value = '100';
    document.getElementById(`unit-${id2}`).value = 'ml';

    globalThis.calculateBestDeal();
    expect(cards[1]).toHaveClass('best-deal');

    cards[1].querySelector('.remove-btn').click();

    const remaining = document.querySelector('.product-card');
    expect(remaining).not.toBeNull();
    expect(remaining).toHaveClass('best-deal');
  });
});

describe('global category change', () => {
  beforeEach(() => {
    setupDOM();
    loadScript();
    // Set up the global category change listener (normally done by initApp)
    const globalCategory = document.getElementById('global-category');
    globalCategory.addEventListener('change', () => {
      document.querySelectorAll('.product-card').forEach(card => {
        const unitSelect = card.querySelector('.unit-select');
        globalThis.updateUnitOptions(unitSelect);
      });
      globalThis.calculateBestDeal();
    });
  });

  it('should update unit options on all cards when global category changes', () => {
    globalThis.createProductCard();
    globalThis.createProductCard();

    const cards = document.querySelectorAll('.product-card');
    const unitSelect1 = document.getElementById(`unit-${cards[0].dataset.id}`);
    const unitSelect2 = document.getElementById(`unit-${cards[1].dataset.id}`);

    expect(unitSelect1.options[0].value).toBe('ml');
    expect(unitSelect2.options[0].value).toBe('ml');

    const globalCategory = document.getElementById('global-category');
    globalCategory.value = 'mass';
    globalCategory.dispatchEvent(new Event('change'));

    expect(unitSelect1.options[0].value).toBe('mg');
    expect(unitSelect2.options[0].value).toBe('mg');
    expect(unitSelect1.options.length).toBe(5);
    expect(unitSelect2.options.length).toBe(5);
  });

  it('should trigger recalculation on global category change', () => {
    globalThis.createProductCard();
    const card = document.querySelector('.product-card');
    const id = card.dataset.id;

    document.getElementById(`name-${id}`).value = 'Test';
    document.getElementById(`price-${id}`).value = '5';
    document.getElementById(`size-${id}`).value = '100';
    document.getElementById(`unit-${id}`).value = 'ml';

    globalThis.calculateBestDeal();
    expect(card).toHaveClass('best-deal');

    const globalCategory = document.getElementById('global-category');
    globalCategory.value = 'mass';
    globalCategory.dispatchEvent(new Event('change'));

    const ppuEl = document.getElementById(`ppu-${id}`);
    expect(ppuEl.textContent).toContain('/ g');
  });
});
