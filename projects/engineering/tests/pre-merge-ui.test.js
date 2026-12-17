import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

import {warehouseRemainingStock} from '../../../demos/virtual-factory/warehouse-stock.js';

async function startDemo(t, name, inputs = {}) {
  const elements = new Map();
  function get(id) {
    if (!elements.has(id)) {
      const handlers = new Map();
      elements.set(id, {
        value: inputs[id] ?? '', disabled: false, validity: {badInput: false},
        style: {}, textContent: '', innerHTML: '',
        addEventListener: (event, handler) => handlers.set(event, handler),
        fire(event) { return handlers.get(event)({target: this}); },
      });
    }
    return elements.get(id);
  }
  const listeners = new Map();
  t.mock.method(globalThis, 'fetch', async (path) => ({
    ok: true,
    json: async () => JSON.parse(await readFile(new URL(path, new URL('../../../demos/' + name + '/', import.meta.url)), 'utf8')),
  }));
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {getElementById: get, addEventListener: (event, handler) => listeners.set(event, handler)},
  });
  t.after(() => {
    if (oldDocument) Object.defineProperty(globalThis, 'document', oldDocument);
    else delete globalThis.document;
  });
  await import('../../../demos/' + name + '/app.js');
  await listeners.get('DOMContentLoaded')();
  return get;
}

test('drying demo distinguishes missing moisture, numeric zero, and optional inputs', async (t) => {
  const el = await startDemo(t, 'sustainability', {
    varInputLeafKg: '200', varLeafMoisturePct: '78', varTargetMoisturePct: '3',
    varWetRejectKg: '', varDryLossKg: '', varEnergyKwh: '',
  });
  assert.equal(el('varOutReleasedKg').textContent, '45.361 kg');
  assert.equal(el('varOutKwhPerKg').textContent, 'Unavailable');
  for (const id of ['varInputLeafKg', 'varLeafMoisturePct', 'varTargetMoisturePct']) {
    const prev = el(id).value;
    el(id).value = '';
    el(id).fire('input');
    assert.match(el('varBalanceError').textContent, /^Enter /);
    assert.equal(el('varOutReleasedKg').textContent, 'Unavailable');
    el(id).value = prev;
    el(id).fire('input');
  }
  const target = el('varTargetMoisturePct');
  target.value = '0';
  target.fire('input');
  assert.equal(el('varBalanceError').textContent, '');
  assert.equal(el('varOutReleasedKg').textContent, '44.000 kg');
  el('varEnergyKwh').validity.badInput = true;
  el('varEnergyKwh').fire('input');
  assert.match(el('varBalanceError').textContent, /must be a number/);
  el('varEnergyKwh').validity.badInput = false;
  el('btnReset').fire('click');
  assert.equal(el('varOutReleasedKg').textContent, '45.361 kg');
  el('varDryLossKg').value = '40';
  el('varDryLossKg').fire('input');
  assert.equal(el('varOutReleasedKg').textContent, '5.361 kg');
  assert.equal(el('varOutSolidsKg').textContent, '44.000 kg');
  const html = await readFile(new URL('../../../demos/sustainability/index.html', import.meta.url), 'utf8');
  assert.match(html, /Dry Solids Before Product Loss/);
});

test('warehouse stock requires an exact policy in a passing live snapshot', () => {
  const snapshot = {overallStatus: 'PASS', simulation: {policies: {
    fixed_standard: {meanClosingInventoryKg: 3072.69},
    fixed_buffer: {meanClosingInventoryKg: 3122.69},
    seasonal_buffer: {meanClosingInventoryKg: 4000},
  }}};
  assert.equal(warehouseRemainingStock(snapshot, true, 'fixed_standard'), 3072.69);
  assert.equal(warehouseRemainingStock(snapshot, true, 'fixed_standard', 10), 3062.69);
  assert.equal(warehouseRemainingStock(snapshot, true, 'fixed_buffer'), 3122.69);
  assert.equal(warehouseRemainingStock(snapshot, true, 'fixed_buffer', 4000), 0);
  assert.equal(warehouseRemainingStock(snapshot, true, 'seasonal_standard'), null);
  assert.equal(warehouseRemainingStock(snapshot, false, 'fixed_standard'), null);
  assert.equal(warehouseRemainingStock({...snapshot, overallStatus: 'FAIL'}, true, 'fixed_standard'), null);
});

test('auction clears absent venue quotes and re-enables bids when venues return', async (t) => {
  const el = await startDemo(t, 'tea-auction-planning');
  assert.equal(el('kpiLocalNet').textContent, 'BDT 210.31');
  assert.equal(el('panchagarhPriceSlider').disabled, false);
  el('scenarioSelect').value = 'RESERVE-PRICE-DEFICIT-RELIST';
  el('scenarioSelect').fire('change');
  assert.equal(el('kpiLocalNet').textContent, '—');
  for (const city of ['panchagarh', 'sreemangal']) {
    assert.equal(el(city + 'PriceSlider').disabled, true);
    assert.equal(el(city + 'PriceVal').textContent, '—');
  }
  assert.equal(el('chattogramPriceSlider').disabled, false);
  assert.equal(el('chattogramPriceVal').textContent, '232.0 Tk');
  el('scenarioSelect').value = 'THREE-CENTRE-BASELINE';
  el('scenarioSelect').fire('change');
  for (const city of ['panchagarh', 'sreemangal']) assert.equal(el(city + 'PriceSlider').disabled, false);
  assert.equal(el('panchagarhPriceVal').textContent, '215.0 Tk');
  el('reserveSlider').value = '400';
  el('reserveSlider').fire('input');
  assert.equal(el('kpiBestVenue').textContent, 'HOLD');
  assert.equal(el('kpiNetPrice').textContent, '—');
  el('reserveSlider').value = '200';
  el('reserveSlider').fire('input');
  assert.equal(el('kpiBestVenue').textContent, 'CHATTOGRAM');
});
