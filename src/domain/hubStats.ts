// 미니허브 운영 통계 화면용(v0.8.71 소유자 점검 5번): 서버 hub-stats 응답을 한 번 더 검사해 화면 모양으로. 규칙만(모델 0).
// 정리 규칙의 원본은 supabase/functions/hub-stats/hubStats.ts(서버). 여기서는 받은 숫자만 다시 확인한다.

export interface HubStatsResult {
  ok: boolean;
  /** ok가 아니면 이유(연결 전·토큰 다름 등) */
  why?: string;
  since: string;
  ai: { app: string; calls: number; errors: number; tokens: number }[];
  minoclaw: { user: string; play: number; win: number; scan: number }[];
  mimoticon: { user: string; made: number; exports: number }[];
}

const n = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Math.floor(Number(v)) : 0);
const s = (v: unknown) => String(v ?? '').slice(0, 20);
const rows = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, 500) : []);

export function parseHubStats(data: Record<string, unknown>): HubStatsResult {
  if (data.ok !== true) return { ok: false, why: String(data.why ?? data.error ?? '').slice(0, 200) || '미니허브 통계를 읽지 못했어요.', since: '', ai: [], minoclaw: [], mimoticon: [] };
  return {
    ok: true,
    since: typeof data.since === 'string' ? data.since : '',
    ai: rows(data.ai).map((x) => ({ app: s(x.app), calls: n(x.calls), errors: n(x.errors), tokens: n(x.tokens) })),
    minoclaw: rows(data.minoclaw).map((x) => ({ user: s(x.user), play: n(x.play), win: n(x.win), scan: n(x.scan) })),
    mimoticon: rows(data.mimoticon).map((x) => ({ user: s(x.user), made: n(x.made), exports: n(x.exports) })),
  };
}

/** 미니허브 앱 폴더 이름 → 화면 이름 */
export const HUB_APP_LABEL: Record<string, string> = { hub: '허브', minilog: '미니로그', 'mini-log': '미니로그', minially: '미니어리', mimoticon: '미모티콘', minoclaw: '미노클로' };
export const hubAppLabel = (app: string) => HUB_APP_LABEL[app] ?? app;
