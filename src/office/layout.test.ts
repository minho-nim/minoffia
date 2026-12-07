import { describe, expect, it } from 'vitest';
import { EXIT, LOUNGE_SPOTS, RECEPTION, ROOM_BY_ID, ROOMS, SPARE_SPOTS, H, HALL_Y, W } from './layout';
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
