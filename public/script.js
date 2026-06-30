const UNITS = {
    volume: [
        { value: 'ml', label: 'ml', toBase: 1 },
        { value: 'fl_oz', label: 'fl oz', toBase: 29.5735 },
        { value: 'pt', label: 'pt', toBase: 473.176 },
        { value: 'qt', label: 'qt', toBase: 946.353 },
        { value: 'L', label: 'L', toBase: 1000 }
    ],
    mass: [
        { value: 'mg', label: 'mg', toBase: 0.001 },
        { value: 'g', label: 'g', toBase: 1 },
        { value: 'oz', label: 'oz', toBase: 28.3495 },
        { value: 'lb', label: 'lb', toBase: 453.592 },
        { value: 'kg', label: 'kg', toBase: 1000 }
    ],
    count: [
        { value: 'units', label: 'units', toBase: 1 },
        { value: 'pack', label: 'pack', toBase: 1 },
        { value: 'dozen', label: 'dozen', toBase: 12 },
        { value: 'case', label: 'case', toBase: 24 },
        { value: 'box', label: 'box', toBase: 1 }
    ]
};

const BASE_UNITS = { volume: 'ml', mass: 'g', count: 'units' };

let productCount = 0;

function getCurrentCategory() {
    return document.getElementById('global-category').value;
}

function getUnitInfo(unitValue) {
    const category = getCurrentCategory();
    return UNITS[category].find(u => u.value === unitValue);
}

function convertToBase(value, unitValue) {
    const unit = getUnitInfo(unitValue);
    return value * unit.toBase;
}

function initApp() {
    const addProductButton = document.getElementById('add-product');
    const globalCategory = document.getElementById('global-category');

    addProductButton.addEventListener('click', () => createProductCard());

    globalCategory.addEventListener('change', () => {
        document.querySelectorAll('.product-card').forEach(card => {
            const unitSelect = card.querySelector('.unit-select');
            updateUnitOptions(unitSelect);
        });
        calculateBestDeal();
    });

    createProductCard();
}

const isTestEnv = typeof globalThis !== 'undefined' && typeof globalThis.process !== 'undefined';
if (!isTestEnv) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
}

function updateUnitOptions(unitSelect) {
    const category = getCurrentCategory();
    const units = UNITS[category];
    unitSelect.innerHTML = units.map(u =>
        `<option value="${u.value}">${u.label}</option>`
    ).join('');
}

function createProductCard() {
    productCount++;
    const id = productCount;

    const card = document.createElement('div');
    card.classList.add('product-card');
    card.dataset.id = id;

    card.innerHTML = `
        <div class="card-header">
            <h3>Product ${id}</h3>
            <button class="remove-btn" title="Remove product">&times;</button>
        </div>
        <div class="form-group">
            <label for="name-${id}">Name</label>
            <input type="text" id="name-${id}" placeholder="e.g. Brand X Milk">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label for="price-${id}">Price</label>
                <input type="number" id="price-${id}" placeholder="0.00" min="0" step="0.01">
            </div>
            <div class="form-group">
                <label for="size-${id}">Size</label>
                <input type="number" id="size-${id}" placeholder="0" min="0" step="any">
            </div>
        </div>
        <div class="form-group">
            <label for="unit-${id}">Unit</label>
            <select id="unit-${id}" class="unit-select"></select>
        </div>
        <div class="price-per-unit" id="ppu-${id}"></div>
    `;

    document.getElementById('products-container').appendChild(card);

    const unitSelect = card.querySelector(`#unit-${id}`);
    const removeBtn = card.querySelector('.remove-btn');

    updateUnitOptions(unitSelect);

    removeBtn.addEventListener('click', () => {
        card.remove();
        calculateBestDeal();
    });

    card.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('input', calculateBestDeal);
    });

    calculateBestDeal();
}

function calculateBestDeal() {
    const baseUnit = BASE_UNITS[getCurrentCategory()];
    const cards = document.querySelectorAll('.product-card');
    const products = [];

    cards.forEach(card => {
        const id = card.dataset.id;
        const name = document.getElementById(`name-${id}`)?.value;
        const price = parseFloat(document.getElementById(`price-${id}`)?.value);
        const size = parseFloat(document.getElementById(`size-${id}`)?.value);
        const unit = document.getElementById(`unit-${id}`)?.value;
        const ppuEl = document.getElementById(`ppu-${id}`);

        card.classList.remove('best-deal');
        if (ppuEl) ppuEl.textContent = '';

        if (name && !isNaN(price) && price > 0 && !isNaN(size) && size > 0 && unit) {
            const sizeInBase = convertToBase(size, unit);
            const pricePerBase = price / sizeInBase;
            products.push({ id, pricePerBase });

            if (ppuEl) {
                ppuEl.textContent = `$${pricePerBase.toFixed(4)} / ${baseUnit}`;
            }
        }
    });

    if (products.length === 0) return;

    const bestId = products.reduce((best, p) =>
        p.pricePerBase < best.pricePerBase ? p : best
    ).id;
    const bestCard = document.querySelector(`.product-card[data-id="${bestId}"]`);
    if (bestCard) bestCard.classList.add('best-deal');
}
