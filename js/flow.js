import { noise } from './noise.js';
import { CONFIG } from './config.js';

// 화면 한 점의 흐름 방향(라디안). 배·파도·물마루가 모두 이 함수를 공유하므로
// 보이는 흐름과 떠밀리는 방향이 항상 일치한다.
export function flowAngle(x, y, t) {
  const { noiseScale, timeScale, turns } = CONFIG.flow;
  return noise(x * noiseScale, y * noiseScale, t * timeScale) * Math.PI * turns;
}
