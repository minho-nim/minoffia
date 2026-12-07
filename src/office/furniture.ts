// 가구 층(2026-12, 소유자 "캐릭터랑 겹치는 곳은 배경이 앞으로"): 가구마다 오린 PNG를 배경 위에 얹는다.
// z-index = 10 + 바닥선 y. 캐릭터는 10 + 발 y라서 발보다 아래에 바닥선이 있는 가구가 자동으로 캐릭터 앞에 온다.
import list from '../assets/office/furniture/furniture.json';

const files = import.meta.glob('../assets/office/furniture/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export interface Furniture {
  id: string;
  name: string;
  /** 논리 좌표(300×224) */
  x: number;
  y: number;
  w: number;
  h: number;
  /** 바닥에 닿는 선(y). 겹침 순서를 정한다. */
  base: number;
  src: string;
}

export function furnitureList(source: Record<string, string> = files): Furniture[] {
  return (list as Omit<Furniture, 'src'>[])
    .map((f) => ({ ...f, src: source[`../assets/office/furniture/${f.id}.png`] ?? '' }))
    .filter((f) => f.src);
}

/** 어둡게 테마에서 가구가 배경과 같은 밝기가 되게: 사무실 조명(가운데 밝고 가장자리 어두움)을 흉내 낸 밝기 */
export function dimAt(x: number, y: number, w = 300, h = 224): number {
  const dx = (x - w * 0.5) / (w * 0.5 * Math.SQRT2);
  const dy = (y - h * 0.45) / (h * 0.55 * Math.SQRT2);
  const r = Math.min(1, Math.hypot(dx, dy));
  const a = 0.18 + 0.24 * r;
  return Math.round((1 - a * 0.9) * 100) / 100;
}
