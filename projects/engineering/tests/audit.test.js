import test from 'node:test';
import assert from 'node:assert/strict';
import {LeafIntakeEngine} from '../../leaf-intake/js/leaf-intake-engine.js';
import {GreenTeaEngine} from '../../green-tea-sequence/js/green-tea-engine.js';
import {GoldenTeaEngine} from '../../golden-tea-sequence/js/golden-tea-engine.js';
import {RoboticPackingEngine} from '../../robotic-packing/js/robotic-packing-engine.js';
import {InventoryEngine} from '../../inventory-and-fulfillment/js/inventory-engine.js';
import {DryerEngine} from '../../dryer-control/js/dryer-engine.js';
import {WitheringEngine} from '../../withering-airflow/js/withering-engine.js';
import {SustainabilityEngine} from '../../sustainability/js/sustainability-engine.js';

test('Pending transfers cannot be delivered twice or once', () => {
  const e = new LeafIntakeEngine();
  e.completeTransfer();
  e.completeTransfer();
  assert.equal(e.dispatchedHistory.length, 0);
});

for (const Engine of [GreenTeaEngine, GoldenTeaEngine]) {
  test(Engine.name + ' cannot credit an idle or already completed batch', () => {
    const e = new Engine();
    e.completeBatch();
    assert.equal(e.completedBatches.length, 0);
    e.startBatch();
    for (let n=0; n<10 && !e.completedBatches.length; n++) e.stepLine();
    assert.equal(e.completedBatches.length, 1);
    e.completeBatch();
    assert.equal(e.completedBatches.length, 1);
  });
}

test('Empty carton cannot ship', () => {
  const e = new RoboticPackingEngine();
  e.completeCarton();
  assert.equal(e.completedCartons.length, 0);
});

test('40 g reservations exhaust 1 kg exactly and reject duplicate IDs', () => {
  const e = new InventoryEngine();
  e.lots = [{lotId:'A', totalKg:1, reservedKg:0, dispatchedKg:0, disposition:'RELEASED'}];
  for (let i=0;i<25;i++) assert.ok(e.reserveLot('O'+i,'A',0.04).success);
  assert.equal(e.reserveLot('O0','A',0.04).reason,'DUPLICATE_ORDER');
  assert.equal(e.reserveLot('overflow','A',0.04).success,false);
  assert.equal(e.lots[0].reservedKg,1);
  e.dispatchOrder('O0');
  assert.equal(e.lots[0].reservedKg,0.96);
  assert.equal(e.lots[0].dispatchedKg,0.04);
});

test('Dryer controller is invariant to grouping minute steps', () => {
  const run = dt => {
    const e = new DryerEngine();
    e.startBatch();
    for(let m=0;m<30;m+=dt) e.stepTime(dt);
    return e.measuredTempC;
  };
  assert.equal(run(30),run(1));
  assert.equal(run(3),run(1));
  assert.ok(run(30)<105);
});

test('Forecast matches stepping below equilibrium and rejects zero step', () => {
  const e = new WitheringEngine();
  e.setTargetMoisture(45);
  e.setInitialMoisture(50);
  const predicted = e.simulateFullRun(1)[1];
  e.stepTime(0.5);
  assert.equal(predicted.moisturePercent,e.currentMoisture);
  assert.equal(e.currentMoisture,50);
  assert.throws(()=>e.simulateFullRun(1,0),RangeError);
});

test('Variable wet balance closes including rejects and finished losses', () => {
  for (const inputLeafKg of [100,200,500,1000]) {
    const b = SustainabilityEngine.dryingBalance({inputLeafKg,leafMoisturePercent:78,
      targetMoisturePercent:3,wetRejectKg:10,dryProductLossKg:1,energyKwh:40});
    assert.ok(Math.abs(b.releasedKg+11+b.evaporatedKg-inputLeafKg)<1e-9);
    assert.ok(Math.abs((b.releasedKg+1)*0.97-(inputLeafKg-10)*0.22)<1e-9);
    assert.equal(b.kwhPerReleasedKg,40/b.releasedKg);
  }
});
