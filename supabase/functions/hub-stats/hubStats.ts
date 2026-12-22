// 미니허브 운영 통계 정리(v0.8.71 소유자 점검 5번 "미니허브 통계 API를 미노피아가 받아 오게"): 숫자만 남긴다. 규칙만(모델 0).
// 미니허브 hub/functions/api/stats.ts 응답: { since, users, usage[{user,app,model,task,calls,errors,input_tokens,output_tokens}], errors[], minoclaw[{user,play,win,scan}], mimoticon[{user,made,exports}] }

export interface HubAppUsage { app: string; calls: number; errors: number; tokens: number }
export interface HubClaw { user: string; play: number; win: number; scan: number }
export interface HubMoticon { user: string; made: number; exports: number }
export interface HubStats { since: string; ai: HubAppUsage[]; minoclaw: HubClaw[]; mimoticon: HubMoticon[] }

const num = (v: unknown) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 1e12) : 0;
};
/** 이름은 짧은 글자만(화면에 그대로 보이므로 다른 글자는 뺀다) */
const label = (v: unknown) => String(v ?? '').replace(/[^A-Za-z0-9가-힣_-]/g, '').slice(0, 20) || '기타';
const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object').slice(0, 500) : []);

/** 미니허브 응답 → 앱별 AI 합계와 사람별 미노클로·미모티콘 횟수 */
export function summarizeHubStats(raw: unknown): HubStats {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const byApp = new Map<string, HubAppUsage>();
  for (const u of list(r.usage)) {
    const app = label(u.app);
    const cur = byApp.get(app) ?? { app, calls: 0, errors: 0, tokens: 0 };
    cur.calls += num(u.calls);
    cur.errors += num(u.errors);
    cur.tokens += num(u.input_tokens) + num(u.output_tokens);
    byApp.set(app, cur);
  }
  const since = typeof r.since === 'string' && Number.isFinite(Date.parse(r.since)) ? new Date(r.since).toISOString() : '';
  return {
    since,
    ai: [...byApp.values()].sort((a, b) => b.calls - a.calls),
    minoclaw: list(r.minoclaw).map((x) => ({ user: label(x.user), play: num(x.play), win: num(x.win), scan: num(x.scan) })),
    mimoticon: list(r.mimoticon).map((x) => ({ user: label(x.user), made: num(x.made), exports: num(x.exports) })),
  };
}

/** 미니허브가 준 오류 상태를 쉬운 말로 */
export function hubWhy(status: number): string {
  if (status === 401) return '미니허브와 미노피아의 통계 토큰이 달라요(MINIHUB_STATS_TOKEN = 미니허브 STATS_API_TOKEN).';
  if (status === 503) return '미니허브에 통계 토큰(STATS_API_TOKEN)이 아직 없어요.';
  if (status === 400) return '기간 형식이 올바르지 않아요.';
  return `미니허브 오류 ${status}`;
}
