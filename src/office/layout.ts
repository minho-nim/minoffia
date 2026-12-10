import type { RoomId } from '../domain/types';

/**
 * 논리 좌표계. 참고 배경(1200×896)을 1/4로 줄인 크기와 같다.
 * 배경 이미지를 넣으면 이 좌표 그대로 이미지 위에 캐릭터가 선다.
 */
export const W = 300;
export const H = 224;
/** 가로 복도에서 걷는 높이(발 위치). */
export const HALL_Y = 113;

export interface Point {
  x: number;
  y: number;
}

export interface Seat extends Point {
  id: string;
  /** 이 자리 모니터(노트북). 누가 실제로 작업 중일 때만 켜진다. */
  monitor: Point;
  /** 배경 이미지 위에 불빛을 얹을 화면 영역. 모니터가 없는 자리는 없음. */
  glow?: { x: number; y: number; w: number; h: number };
}

export interface RoomDef {
  id: RoomId;
  label: string;
  tag: string;
  rect: { x: number; y: number; w: number; h: number };
  /** 방 안쪽 문 앞 → 복도 쪽 문 앞 */
  door: { inside: Point; outside: Point };
  /** 앞쪽은 이 방에 사는 에이전트 자리, 뒤쪽은 도우러 온 에이전트 자리. */
  seats: Seat[];
  idle: Point;
}

const seat = (room: RoomId, i: number, x: number, y: number, mx: number, my: number, glow?: Seat['glow']): Seat => ({
  id: `${room}-${i}`,
  x,
  y,
  monitor: { x: mx, y: my },
  glow,
});

export const ROOMS: RoomDef[] = [
  // 새 배경(2026-12, 소유자): 위 리서치·기획·개발 / 아래 휴게·터미널 / 가운데 복도·접수. 좌표는 docs/office-art/office_coords.md(그림 px ÷ 4)
  {
    id: 'research',
    label: '리서치실',
    tag: '#e0894a',
    rect: { x: 8, y: 6, w: 84, h: 84 },
    door: { inside: { x: 50, y: 86 }, outside: { x: 50, y: HALL_Y } },
    // 책상 뒤에 앉는다(PC 책상이 앞을 가린다)
    seats: [seat('research', 0, 24.25, 77.5, 20, 76), seat('research', 1, 74, 77.5, 80, 76)],
    idle: { x: 50, y: 80 },
  },
  {
    id: 'planning',
    label: '기획실',
    tag: '#e3b23c',
    rect: { x: 96, y: 6, w: 100, h: 84 },
    door: { inside: { x: 146, y: 86 }, outside: { x: 146, y: HALL_Y } },
    // 기획 테이블 뒤 세 자리 + 오른쪽 한 자리
    seats: [
      seat('planning', 0, 126.25, 46, 128, 50),
      seat('planning', 1, 146.25, 46, 146, 50),
      seat('planning', 2, 166.25, 46, 162, 50),
      seat('planning', 3, 183.75, 57.5, 176, 56),
    ],
    idle: { x: 186, y: 82 },
  },
  {
    id: 'dev',
    label: '개발실',
    tag: '#4f8fe0',
    rect: { x: 200, y: 6, w: 92, h: 84 },
    door: { inside: { x: 246, y: 86 }, outside: { x: 246, y: HALL_Y } },
    // 2×2 책상, 화면이 우리 쪽이라 캐릭터는 책상 앞에 선다
    seats: [
      seat('dev', 0, 240.5, 52, 228, 26, { x: 228, y: 26, w: 13.5, h: 7 }),
      seat('dev', 1, 261.75, 52, 249.25, 26, { x: 249.25, y: 26, w: 13.75, h: 7 }),
      seat('dev', 2, 241, 83.5, 228, 57, { x: 228, y: 57, w: 14, h: 7 }),
      seat('dev', 3, 262.25, 83.5, 249.5, 57, { x: 249.5, y: 57, w: 14, h: 7 }),
    ],
    idle: { x: 222, y: 70 },
  },
  {
    id: 'lounge',
    label: '휴게실',
    tag: '#5fae6e',
    rect: { x: 8, y: 129, w: 109, h: 86 },
    door: { inside: { x: 113, y: 166 }, outside: { x: 126, y: 166 } },
    seats: [],
    idle: { x: 90, y: 152 },
  },
  {
    id: 'terminal',
    label: '터미널실 · CI',
    tag: '#8a939c',
    rect: { x: 190, y: 129, w: 102, h: 86 },
    door: { inside: { x: 194, y: 166 }, outside: { x: 180, y: 166 } },
    // 왼쪽·오른쪽 일자 책상 뒤
    seats: [seat('terminal', 0, 216.25, 187.5, 210, 190), seat('terminal', 1, 278, 187.5, 272, 190)],
    idle: { x: 246, y: 176 },
  },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<RoomId, RoomDef>;

/** 휴게실 쉬는 자리. 커피 카운터 앞 2자리, 바닥·러그 6자리(소파·탁자에 가리지 않게). */
export const LOUNGE_SPOTS: Point[] = [
  { x: 40, y: 165 },
  { x: 54, y: 165 },
  { x: 72, y: 172 },
  { x: 86, y: 176 },
  { x: 104, y: 178 },
  { x: 80, y: 192 },
  { x: 68, y: 201 },
  { x: 84, y: 210 },
];

/** 미배정 캐릭터를 사무실에 세울 때 서는 자리(가로 복도, 문 앞 길은 비움). */
export const SPARE_SPOTS: Point[] = [
  { x: 22, y: 120 },
  { x: 75, y: 120 },
  { x: 108, y: 120 },
  { x: 196, y: 120 },
  { x: 222, y: 120 },
  { x: 272, y: 120 },
];

/** 접수 데스크 뒤, 미니엉이 서는 자리(데스크가 가슴 아래를 가린다). */
export const RECEPTION: Point = { x: 153, y: 136 };
/** 사무실 아래쪽 출입문. 휴가 가는 AI는 여기로 나가 사라지고, 돌아오면 여기서 들어온다(v0.4.39). */
export const EXIT: Point = { x: 153, y: 222 };
/** 복도 메모 보드(HTML 오버레이) 위치. */
export const MEMO_BOARD = { x: 127, y: 150, w: 52, h: 34 };

export type Zone = RoomId | 'corridor';

export interface Spot extends Point {
  zone: Zone;
}

/** 접수 데스크 앞판(걸어서 지나가면 안 되는 곳). 미니엉은 그 뒤(y 136)에 선다. */
export const RECEPTION_DESK = { x: 134, y: 138, w: 38, h: 11 };

function crossesDesk(a: Point, b: Point): boolean {
  const d = RECEPTION_DESK;
  const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
  for (let i = 0; i <= n; i++) {
    const t = n ? i / n : 0;
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    if (x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h) return true;
  }
  return false;
}

/** 데스크를 가로지르는 구간은 가까운 쪽(왼쪽·오른쪽) 옆길로 돌아간다(2026-12-07 소유자 "데스크 좌우로 갈라져서"). */
function aroundDesk(start: Point, pts: Point[]): Point[] {
  const d = RECEPTION_DESK;
  const out: Point[] = [];
  let prev = start;
  for (const p of pts) {
    if (crossesDesk(prev, p)) {
      const lane = (prev.x + p.x) / 2 <= d.x + d.w / 2 ? d.x - 6 : d.x + d.w + 6;
      out.push({ x: lane, y: prev.y }, { x: lane, y: p.y });
    }
    out.push(p);
    prev = p;
  }
  return out;
}

/** 지금 서 있는 곳(방 안이면 그 방, 아니면 복도). 걷는 도중 목적지가 바뀌면 출발 칸을 이걸로 다시 정한다(2026-12-10 소유자 "돌아올 때 벽 뚫어"). */
export function zoneAt(p: Point): Zone {
  const r = ROOMS.find((room) => p.x >= room.rect.x && p.x <= room.rect.x + room.rect.w && p.y >= room.rect.y && p.y <= room.rect.y + room.rect.h);
  return r ? r.id : 'corridor';
}

/** 방과 방 사이는 문 → 복도(가로 복도 경유) → 문 순서로 걷는다. */
export function pathBetween(from: Spot, to: Spot): Point[] {
  // 복도끼리는 아래 복도 규칙으로 걷는다(문 앞 짧은 통로에 서 있다가 곧장 대각선으로 가면 벽을 지난다)
  if (from.zone === to.zone && from.zone !== 'corridor') return [{ x: to.x, y: to.y }];
  const pts: Point[] = [];
  let start: Point = from;
  if (from.zone !== 'corridor') {
    const d = ROOM_BY_ID[from.zone].door;
    pts.push(d.inside, d.outside);
    start = d.outside;
  }
  let end: Point = to;
  const tail: Point[] = [];
  if (to.zone !== 'corridor') {
    const d = ROOM_BY_ID[to.zone].door;
    tail.push(d.outside, d.inside);
    end = d.outside;
  }
  // 복도 안: 둘 다 세로 복도(가로 복도 아래)에 있으면 바로 간다(v0.4.30, 가운데를 찍고 돌아오지 않게).
  // 한쪽이 가로 복도(위층 방 문)면 세로로 가로 복도까지 간 뒤 옆으로 간다.
  const bothLower = start.y > HALL_Y && end.y > HALL_Y;
  if (!bothLower && (start.y !== HALL_Y || end.y !== HALL_Y)) {
    if (start.y !== HALL_Y) pts.push({ x: start.x, y: HALL_Y });
    if (end.y !== HALL_Y) pts.push({ x: end.x, y: HALL_Y });
  }
  pts.push(...tail, { x: to.x, y: to.y });
  return aroundDesk(from, pts);
}
