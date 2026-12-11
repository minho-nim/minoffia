// 화면 연기 시험(v0.8.52, 소유자 "고도화 7번"): 빌드한 데모를 1400px·400px로 열고 주요 화면을 눌러 본다.
// 잡는 것: 콘솔 오류·페이지 오류, 가로 넘침, 화면에 보이는데 폭이 거의 0으로 찌그러진 띠(v0.8.48 알림 문제 같은 것).
// 데모는 기기 안 예시 데이터만 쓴다(서버·AI·비밀값 없음). 사용: npm run build && node scripts/ui-smoke.mjs
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const PORT = 4179;
const BASE = `http://127.0.0.1:${PORT}`;
const fails = [];

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' });
const stop = () => { try { server.kill(); } catch { /* 이미 끝남 */ } };

async function waitUp() {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`${BASE}/demo`)).ok) return; } catch { /* 아직 */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('미리보기 서버가 뜨지 않았어요');
}

/** 한 화면 검사: 가로 넘침과 찌그러진 띠(보이는데 폭 24px 이하·높이 120px 이상) */
async function check(page, width, name) {
  const r = await page.evaluate(() => {
    const sw = document.documentElement.scrollWidth;
    const thin = [...document.querySelectorAll('body *')].filter((el) => {
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return cs.visibility !== 'hidden' && cs.display !== 'none' && b.width > 0 && b.width <= 24 && b.height >= 120 && (el.textContent ?? '').trim().length > 8;
    }).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`);
    return { sw, thin: thin.slice(0, 3) };
  });
  if (r.sw > width) fails.push(`${width}px ${name}: 가로 넘침 ${r.sw}px`);
  if (r.thin.length) fails.push(`${width}px ${name}: 찌그러진 띠 ${r.thin.join(', ')}`);
}

async function run(browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', (e) => fails.push(`${width}px 페이지 오류: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') fails.push(`${width}px 콘솔 오류: ${m.text()}`); });
  await page.goto(`${BASE}/demo`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(2500);
  const nav = page.getByRole('navigation', { name: '메뉴와 업무 목록' });
  await check(page, width, '첫 화면');
  // 업무 하나 열기 → 상태(휴대폰은 시트) → 하위 작업 지도
  await nav.getByRole('button', { name: /부위별 기록 화면 구현/ }).click();
  await page.waitForTimeout(600);
  await check(page, width, '업무 화면');
  if (width < 1040) await page.getByRole('button', { name: /^상태/ }).click();
  await page.getByRole('button', { name: '지도로 보기' }).click();
  await page.waitForTimeout(400);
  await check(page, width, '하위 작업 지도');
  await page.keyboard.press('Escape');
  // 메뉴 화면 모두
  for (const t of ['대화', '에이전트', '프로젝트', '스킬', '설정']) {
    if (width < 1040) await page.getByRole('button', { name: /^내 메뉴/ }).click();
    await nav.getByRole('button', { name: new RegExp(`^${t}`) }).first().click();
    await page.waitForTimeout(500);
    await check(page, width, t);
  }
  await page.close();
}

try {
  await waitUp();
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  for (const w of [1400, 400]) {
    try { await run(browser, w); } catch (e) { fails.push(`${w}px 진행 실패: ${e instanceof Error ? e.message.split('\n')[0] : e}`); }
  }
  await browser.close();
} catch (e) {
  fails.push(e instanceof Error ? e.message : String(e));
} finally {
  stop();
}
if (fails.length) {
  console.error(`화면 연기 시험 실패 ${fails.length}건\n- ${fails.join('\n- ')}`);
  process.exit(1);
}
console.log('화면 연기 시험 통과: 1400px·400px, 첫 화면·업무·지도·메뉴 5개');
