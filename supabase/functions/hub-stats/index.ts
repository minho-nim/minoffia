// 미니허브 운영 통계(v0.8.71 소유자 점검 5번): 미니허브 /api/stats를 서버에서 읽어 숫자만 돌려준다.
// 소유자만. AI 호출 없음. 토큰은 서버 비밀값 MINIHUB_STATS_TOKEN(= 미니허브의 STATS_API_TOKEN, 값은 내려보내지 않음).
// 주소는 MINIHUB_URL(없으면 https://minihub.pages.dev).
import { createClient } from 'npm:@supabase/supabase-js@2.118.0';
import { hubWhy, summarizeHubStats } from './hubStats.ts';

const env = (key: string) => (Deno.env.get(key) ?? '').trim();
const cors = {
  'Access-Control-Allow-Origin': env('OFFICE_ALLOWED_ORIGIN') || '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return reply(405, { ok: false, error: 'POST만 받습니다.' });
  const ownerEmail = env('OFFICE_OWNER_EMAIL').toLowerCase();
  if (!ownerEmail) return reply(500, { ok: false, error: '서버 설정(OFFICE_OWNER_EMAIL)이 빠졌습니다.' });
  const userClient = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
  const { data: auth } = await userClient.auth.getUser();
  const user = auth?.user;
  if (!user) return reply(401, { ok: false, error: '로그인이 필요합니다.' });
  if ((user.email ?? '').toLowerCase() !== ownerEmail) return reply(403, { ok: false, error: '소유자 계정만 볼 수 있습니다.' });

  const token = env('MINIHUB_STATS_TOKEN');
  // 설정 전에는 오류 대신 '아직 연결 안 됨'으로 알려 화면이 안내만 보인다
  if (!token) return reply(200, { ok: false, why: '미노피아 서버에 미니허브 통계 토큰(MINIHUB_STATS_TOKEN)이 아직 없어요.' });
  let body: { since?: string } = {};
  try {
    body = await req.json();
  } catch {
    return reply(400, { ok: false, error: '요청 형식이 올바르지 않습니다.' });
  }
  const since = Date.parse(String(body.since ?? ''));
  if (!Number.isFinite(since) || since > Date.now() || Date.now() - since > 400 * 86400_000) return reply(400, { ok: false, error: '기간이 올바르지 않습니다.' });

  const base = (env('MINIHUB_URL') || 'https://minihub.pages.dev').replace(/\/+$/, '');
  if (!/^https:\/\/[A-Za-z0-9.-]+$/.test(base)) return reply(500, { ok: false, error: '서버 설정(MINIHUB_URL)이 올바르지 않습니다.' });
  try {
    const res = await fetch(`${base}/api/stats?since=${encodeURIComponent(new Date(since).toISOString())}`, {
      headers: { authorization: `Bearer ${token}`, accept: 'application/json', 'user-agent': 'minoffia' },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      await res.body?.cancel();
      return reply(200, { ok: false, why: hubWhy(res.status) });
    }
    return reply(200, { ok: true, ...summarizeHubStats(await res.json()) });
  } catch {
    return reply(200, { ok: false, why: '미니허브에 연결하지 못했어요. 잠시 뒤 다시 시도해 주세요.' });
  }
});
