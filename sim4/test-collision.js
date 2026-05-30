// 测试默认曲柄摇杆参数的碰撞情况
import { calculateJointPositions } from './src/kinematics/fourBar.js';
import { detectCollisions } from './src/analysis/collision.js';

const params = {
  r1: 200,
  r2: 80,
  r3: 220,
  r4: 180,
  omega2: 2,
  alpha2: 0,
  tracePointRatio: 0.5,
};

console.log('=== 默认曲柄摇杆参数 ===');
console.log('r1(机架):', params.r1);
console.log('r2(曲柄):', params.r2);
console.log('r3(连杆):', params.r3);
console.log('r4(摇杆):', params.r4);
console.log('');

// 测试多个角度
const testAngles = [0, Math.PI/4, Math.PI/2, Math.PI, 3*Math.PI/2];

for (const theta2 of testAngles) {
  const result = calculateJointPositions(params, theta2);
  console.log(`=== theta2 = ${(theta2 * 180 / Math.PI).toFixed(0)}° ===`);
  console.log('Positions:', result.positions);
  console.log('Angles (deg):', {
    theta2: (result.angles.theta2 * 180 / Math.PI).toFixed(1),
    theta3: (result.angles.theta3 * 180 / Math.PI).toFixed(1),
    theta4: (result.angles.theta4 * 180 / Math.PI).toFixed(1),
  });
  
  const collisions = detectCollisions(result.positions, 8);
  console.log('Collisions:', collisions.length > 0 ? collisions : '无碰撞');
  console.log('');
}

// 测试整个运动周期
console.log('=== 整个周期碰撞检测 ===');
let collisionCount = 0;
for (let i = 0; i < 360; i++) {
  const theta2 = (i * Math.PI) / 180;
  const result = calculateJointPositions(params, theta2);
  const collisions = detectCollisions(result.positions, 8);
  if (collisions.length > 0) {
    collisionCount++;
    if (collisionCount <= 5) {
      console.log(`角度 ${i}° 发生碰撞:`, collisions.map(c => `${c.rod1}-${c.rod2}`));
    }
  }
}
console.log(`总共有 ${collisionCount}/360 个角度发生碰撞`);
