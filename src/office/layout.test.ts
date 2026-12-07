import { describe, expect, it } from 'vitest';
import { pathBetween, RECEPTION_DESK, EXIT, LOUNGE_SPOTS, RECEPTION, ROOM_BY_ID, ROOMS, SPARE_SPOTS, H, HALL_Y, W } from './layout';
import { dimAt, furnitureList } from './furniture';

const inside = (p: { x: number; y: number }, r: { x: number; y: number; w: number; h: number }) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

describe('새 배경 배치(2026-12)', () => {
  it('자리·쉬는 곳은 그 방 안에 있다', () => {
    for (const r of ROOMS) {
      for (const s of r.seats) expect(inside(s, r.rect), s.id).toBe(true);
      expect(inside(r.idle, r.rect), `${r.id} idle`).toBe(true);
    }
    for (const p of LOUNGE_SPOTS) expect(inside(p, ROOM_BY_ID.lounge.rect)).toBe(true);
  });
  it('위층 방 문은 가로 복도로, 아래층 방 문은 세로 복도로 나간다', () => {
    for (const id of ['research', 'planning', 'dev'] as const) expect(ROOM_BY_ID[id].door.outside.y).toBe(HALL_Y);
    for (const id of ['lounge', 'terminal'] as const) {
      const o = ROOM_BY_ID[id].door.outside;
      expect(ROOMS.some((r) => inside(o, r.rect))).toBe(false);
    }
  });
  it('접수·출입문·미배정 자리는 어느 방에도 속하지 않는다', () => {
    for (const p of [RECEPTION, EXIT, ...SPARE_SPOTS]) {
      expect(ROOMS.some((r) => inside(p, r.rect))).toBe(false);
      expect(p.x).toBeGreaterThan(0);
      expect(p.x).toBeLessThan(W);
      expect(p.y).toBeLessThanOrEqual(H);
    }
  });
  it('가구 그림이 모두 있고 바닥선은 가구 아래 끝', () => {
    const list = furnitureList();
    expect(list.length).toBe(21);
    for (const f of list) expect(Math.abs(f.y + f.h - f.base)).toBeLessThan(1);
  });
  it('어둡게 테마 밝기: 가운데가 가장자리보다 밝다', () => {
    expect(dimAt(150, 100)).toBeGreaterThan(dimAt(5, 5));
  });
});

describe('접수 데스크 돌아가기', () => {
  const crosses = (from: { x: number; y: number }, path: { x: number; y: number }[]) => {
    const d = RECEPTION_DESK;
    let prev = from;
    for (const p of path) {
      for (let t = 0; t <= 1; t += 0.01) {
        const x = prev.x + (p.x - prev.x) * t;
        const y = prev.y + (p.y - prev.y) * t;
        if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) return true;
      }
      prev = p;
    }
    return false;
  };
  it('위층 방에서 출입문으로 갈 때 데스크를 가로지르지 않는다', () => {
    for (const id of ['research', 'planning', 'dev'] as const) {
      const from = { ...ROOM_BY_ID[id].seats[0], zone: id };
      const path = pathBetween(from, { ...EXIT, zone: 'corridor' });
      expect(crosses(from, path), id).toBe(false);
      expect(path.at(-1)).toEqual(EXIT);
    }
  });
  it('출입문에서 돌아올 때와 접수에서 휴게실로 갈 때도', () => {
    const exit = { ...EXIT, zone: 'corridor' as const };
    const back = pathBetween(exit, { ...ROOM_BY_ID.planning.seats[1], zone: 'planning' });
    expect(crosses(EXIT, back)).toBe(false);
    const rec = { ...RECEPTION, zone: 'corridor' as const };
    expect(crosses(RECEPTION, pathBetween(rec, { x: 80, y: 192, zone: 'lounge' }))).toBe(false);
  });
});
