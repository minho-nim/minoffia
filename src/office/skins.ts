// 캐릭터 스킨(2026-12, 소유자): 헤어·얼굴이 비슷한 그림을 한 사람의 옷장으로 묶었다. 첫 항목이 기본 그림.
// 고른 스킨과 '사무실에 세울 미배정 캐릭터'는 이 기기에만 저장한다(사무실 꾸미기라 서버에 둘 필요가 없다).
// shortcut: 다른 기기에는 기본 스킨으로 보인다, 기기 사이에 맞춰 달라는 요청이 오면 설정 표로 옮긴다.
import { useSyncExternalStore } from 'react';
import type { AgentId } from '../domain/types';

const files = import.meta.glob('../assets/office/skins/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** 배정된 AI의 옷장. 첫 항목은 characters/의 기본 그림이다. */
export const AGENT_SKINS: Record<AgentId, string[]> = {
  mina: ['mina', 'mina-overall', 'mina-winter', 'mina-berry', 'mina-ponytail', 'mina-bun'],
  ci: ['ci', 'ci-black'],
  codex: ['codex', 'game5'],
  search: ['search', 'game3', 'game15', 'game24', 'game2'],
  firecrawl: ['firecrawl', 'game18', 'game22'],
  claude: ['claude', 'game9', 'game12'],
  studioA: ['studioA'],
  studioB: ['studioB'],
};

export interface SpareGroup {
  id: string;
  label: string;
  skins: string[];
}

/** 아직 연결된 AI가 없는 미배정 캐릭터(묶음별). */
export const SPARE_GROUPS: SpareGroup[] = [
  { id: 'silver', label: '은발 남자', skins: ['oldmino', 'game4', 'game20', 'game21', 'game23'] },
  { id: 'whitebob', label: '흰 단발', skins: ['game1', 'game25'] },
  { id: 'whiteribbon', label: '흰 생머리·리본', skins: ['game7', 'game14', 'game19'] },
  { id: 'braids', label: '땋은 머리', skins: ['game6', 'game16', 'game8', 'game17'] },
  { id: 'ashbrown', label: '회갈색 머리', skins: ['game11', 'game13'] },
  { id: 'pinkglasses', label: '분홍 안경', skins: ['game10'] },
];

/** 스킨 그림 주소. 기본 그림(characters/)은 null을 돌려 원래 길을 쓰게 한다. */
export function skinUrl(name: string, frame: 'stand' | 'walk', source: Record<string, string> = files): string | null {
  const find = (f: string) => source[`../assets/office/skins/${name}-${f}.png`] ?? null;
  return find(frame) ?? find('stand');
}

interface Prefs {
  /** 묶음 id(AI id 또는 미배정 묶음 id) → 고른 스킨 이름 */
  skin: Record<string, string>;
  /** 사무실에 세울 미배정 묶음 id */
  shown: string[];
}

const KEY = 'office-skins-v1';
const EMPTY: Prefs = { skin: {}, shown: [] };

function load(): Prefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Prefs> | null;
    if (!raw || typeof raw !== 'object') return EMPTY;
    const skin: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw.skin ?? {})) if (typeof v === 'string' && validSkin(k, v)) skin[k] = v;
    const shown = Array.isArray(raw.shown) ? raw.shown.filter((id) => SPARE_GROUPS.some((g) => g.id === id)) : [];
    return { skin, shown };
  } catch {
    return EMPTY;
  }
}

/** 그 묶음에 있는 스킨만 받는다(저장값을 그대로 믿지 않는다). */
export function validSkin(group: string, name: string): boolean {
  const list = (AGENT_SKINS as Record<string, string[]>)[group] ?? SPARE_GROUPS.find((g) => g.id === group)?.skins;
  return Boolean(list?.includes(name));
}

let prefs: Prefs = typeof localStorage === 'undefined' ? EMPTY : load();
const subs = new Set<() => void>();

function save(next: Prefs) {
  prefs = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 저장이 막힌 브라우저(사생활 보호 창 등): 이번 화면에서만 바뀐다.
  }
  subs.forEach((f) => f());
}

/** 그 묶음의 지금 스킨(안 골랐으면 첫 항목) */
export function currentSkin(group: string): string {
  const list = (AGENT_SKINS as Record<string, string[]>)[group] ?? SPARE_GROUPS.find((g) => g.id === group)?.skins ?? [group];
  const picked = prefs.skin[group];
  return picked && list.includes(picked) ? picked : list[0];
}

export function setSkin(group: string, name: string) {
  if (!validSkin(group, name)) return;
  save({ ...prefs, skin: { ...prefs.skin, [group]: name } });
}

export function shownSpares(): string[] {
  return prefs.shown;
}

export function setSpareShown(group: string, on: boolean) {
  if (!SPARE_GROUPS.some((g) => g.id === group)) return;
  const rest = prefs.shown.filter((id) => id !== group);
  save({ ...prefs, shown: on ? [...rest, group] : rest });
}

/** 스킨·미배정 표시가 바뀌면 다시 그린다. 값은 바뀔 때마다 새 객체라 그대로 비교된다. */
export function useSkinPrefs(): Prefs {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => prefs,
    () => EMPTY,
  );
}
