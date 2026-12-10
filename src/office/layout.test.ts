import { describe, expect, it } from 'vitest';
import { zoneAt, pathBetween, RECEPTION_DESK, EXIT, LOUNGE_SPOTS, RECEPTION, ROOM_BY_ID, ROOMS, SPARE_SPOTS, H, HALL_Y, W } from './layout';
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

describe('걷다가 목적지가 바뀌어도 벽을 뚫지 않는다(2026-12-10)', () => {
  const doorSeg = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    ROOMS.some((r) => [[r.door.inside, r.door.outside], [r.door.outside, r.door.inside]].some(([p, q]) => p.x === a.x && p.y === a.y && q.x === b.x && q.y === b.y));
  /** 한 구간의 중간 점들이 방 경계를 넘으면 문 구간이어야 한다 */
  const crossesWall = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    if (doorSeg(a, b)) return false;
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
    const z0 = zoneAt(a);
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const z = zoneAt({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      if (z !== z0) return true;
    }
    return false;
  };
  const spots = [
    ...ROOMS.flatMap((r) => [{ ...r.idle, zone: r.id }, ...r.seats.map((s) => ({ x: s.x, y: s.y, zone: r.id }))]),
    ...LOUNGE_SPOTS.map((p) => ({ ...p, zone: 'lounge' as const })),
    { ...RECEPTION, zone: 'corridor' as const },
    { ...EXIT, zone: 'corridor' as const },
  ];

  // 멈춘 뒤 다시 갈 곳: 방마다 한 곳 + 접수 + 출입문(모든 자리로 하면 CI에서 너무 느리다)
  const goals = [...ROOMS.map((r) => ({ ...r.idle, zone: r.id })), { ...RECEPTION, zone: 'corridor' as const }, { ...EXIT, zone: 'corridor' as const }];

  it('휴게실에서 리서치실로 뛰어가다 돌아와도 문으로 나온다', () => {
    const home = { ...LOUNGE_SPOTS[0], zone: 'lounge' as const };
    const seat = ROOM_BY_ID.research.seats[0];
    // 리서치실 문을 막 들어선 곳(아직 자리에 닿기 전)
    const now = { x: 40, y: 82 };
    expect(zoneAt(now)).toBe('research');
    const back = pathBetween({ ...now, zone: zoneAt(now) }, home);
    expect(back[0]).toEqual(ROOM_BY_ID.research.door.inside);
    expect(seat).toBeTruthy();
  });

  it('어느 경로 어디서 멈춰 다시 걸어도 모든 구간이 벽을 넘지 않는다', () => {
    for (const from of spots) {
      for (const to of spots) {
        const route = [from, ...pathBetween(from, to)];
        for (let i = 0; i + 1 < route.length; i++) {
          expect(crossesWall(route[i], route[i + 1]), `${from.zone}->${to.zone} 구간 ${i}`).toBe(false);
          // 구간 가운데에서 멈춰 다른 곳으로 다시 간다
          const mid = { x: (route[i].x + route[i + 1].x) / 2, y: (route[i].y + route[i + 1].y) / 2 };
          for (const next of goals) {
            const again = [mid, ...pathBetween({ ...mid, zone: zoneAt(mid) }, next)];
            for (let j = 0; j + 1 < again.length; j++) {
              if (j === 0 && doorSeg(route[i], route[i + 1])) continue; // 문턱 위에서 바로 돌아서는 첫 걸음
              expect(crossesWall(again[j], again[j + 1]), `${from.zone}->${to.zone} 중간 -> ${next.zone} 구간 ${j}`).toBe(false);
            }
          }
        }
      }
    }
  });
});
