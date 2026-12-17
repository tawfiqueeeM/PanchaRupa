import assert from 'node:assert/strict';
import test from 'node:test';
import { ROOM_FRAME_BOUNDS, roomCameraPose } from '../../../demos/virtual-factory/room-camera.js';

test('every bay fits inside common portrait viewports with room to spare', () => {
  for (const [width, height] of [[320,568], [360,800], [390,844], [430,932], [540,1080]]) {
    for (const [id, box] of Object.entries(ROOM_FRAME_BOUNDS)) {
      const aspect = width / height;
      const target = {x: 0, y: 1.1, z: 0};
      const {eye} = roomCameraPose({id, cameraOffset:{x:0,y:4.2,z:8.7}, lookAtOffset:target}, aspect, 48);
      const d = Math.hypot(eye.y - target.y, eye.z);
      const sin = (eye.y - target.y) / d;
      const cos = eye.z / d;
      const tan = Math.tan(48 * Math.PI / 360);
      assert.ok(d < 56, 'fit must stay inside OrbitControls distance range');
      for (const z of [box.rear, box.front]) for (const y0 of [0, box.top]) {
        const y = y0 - target.y;
        const depth = d - (y * sin + z * cos);
        assert.ok(depth > 0);
        assert.ok(box.halfWidth / (depth * tan * aspect) <= 0.900001, id + ' horizontal fit');
        assert.ok(Math.abs(y * cos - z * sin) / (depth * tan) <= 0.780001, id + ' vertical fit');
      }
    }
  }
});

test('desktop keeps the authored station camera', () => {
  const station={id:'warehouse',cameraOffset:{x:16,y:4.2,z:3.4},lookAtOffset:{x:16,y:1.1,z:-5.5}};
  assert.deepEqual(roomCameraPose(station,16/9,48),{eye:station.cameraOffset,target:station.lookAtOffset});
});
