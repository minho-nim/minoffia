import { useResearchPhase } from './webResearch';
import { useDrawing } from './drawing';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AGENT_BY_ID, AGENTS } from '../domain/agents';
import type { AgentId, Task } from '../domain/types';
import type { AgentAssignment, WorkflowData } from '../domain/workflow-types';
import { drawOffice } from './draw';
import { EXIT, H, HALL_Y, MEMO_BOARD, pathBetween, ROOMS, SPARE_SPOTS, W, zoneAt, type Point, type Spot } from './layout';
import { dimAt, furnitureList } from './furniture';
import { useSkinPrefs } from './skins';
import { unassignedCharacters } from './unassigned';
import { ACTIVITY_LABEL, buildScene, withResearch } from './scene';
import { badgeFor, markText } from './marks';
import { speechFor, type Speech } from './speech';
import { spriteFor } from './sprites';
import { BACKGROUND_URL } from './assets';
import type { Lamp } from '../domain/serviceLamps';
import { facingAfterMove, type Facing } from './movement';

interface Props {
  tasks: Task[];
  /** PM이 배정한 작업. 담당 AI 캐릭터 위치에 반영한다. */
  assignments?: AgentAssignment[];
  selected: AgentId | null;
  /** 말하는 캐릭터를 누르면 바로 그 업무를 연다(기본). 사무실 창은 끄고 두 번 누르기로 에이전트 탭에 간다(2026-12-12) */
  openOnTap?: boolean;
  onSelect: (id: AgentId) => void;
  /** 승인·답을 기다리는 말풍선(업무 단계로만 정함). 없으면 말풍선 없이 표시만 */
  workflow?: WorkflowData;
  /** 말풍선이 있는 캐릭터를 누르면 그 업무 카드를 연다 */
  onOpenTask?: (taskId: string) => void;
  /** 휴가 중인 AI: 아래 문으로 나가 사라진다(v0.4.39) */
  leave?: AgentId[];
  /** 서버실 불빛(v0.5.57): GitHub·Cloudflare·Supabase 상태 */
  lamps?: Lamp[];
}

interface Mover {
  x: number;
  y: number;
  zone: Spot['zone'];
  path: Point[];
  target: Spot | null;
  facing: Facing;
  /** 이번 걸음의 빠르기 배수. 목적지가 정해질 때 한 번만 정한다(걷는 도중 바뀌지 않게) */
  pace: number;
}

const SPEED = 22; // 논리 픽셀/초. 천천히 걷는다.
/** 웹 조사(v0.7.60): 검색은 몇 초 만에 끝나서 Tavily·Firecrawl·정리하는 Gemini는 리서치실로 조금 서둘러 간다.
 *  2026-12-10 소유자 "걷는 게 빨라진 느낌, 업무마다 다른 듯": 3배는 순간이동처럼 보여 2배로 줄이고, 가는 길에만 쓴다. */
const RESEARCH_PACE = 2;
const RESEARCH_RUNNERS: AgentId[] = ['search', 'firecrawl', 'studioA', 'studioB'];
const pct = (v: number, total: number) => `${(v / total) * 100}%`;
/** 터미널실 서버 랙 5개 중 가운데 3개의 가운데 x와 크기(논리 좌표, 새 배경 2026-12) */
const RACK_X = [226.3, 241.0, 255.7];
const RACK_W = 14;
const RACK_TOP = 131;
const RACK_H = 35;
/** 랙 불빛은 서버 랙 가구(바닥선 166.5) 위에 얹는다 */
const RACK_Z = 10 + 167 + 1;
/** 층(2026-12-12 소유자 "레이어 나눠서"): 바닥·벽(캔버스) < 가구·캐릭터(10+바닥선 y, 최대 234) < 방 이름표 < 말풍선 뜬 캐릭터·서버 설명 */
const LABEL_Z = 300;
const FURNITURE = furnitureList();
const RACK_TAG: Record<string, string> = { github: 'GH', cloudflare: 'CF', supabase: 'SB' };

export function OfficeView({ tasks, assignments = [], selected, onSelect, workflow, onOpenTask, leave = [], lamps = [], openOnTap = true }: Props) {
  const [lampOpen, setLampOpen] = useState<Lamp['id'] | null>(null);
  // 팀 탭에서 스킨·미배정 표시를 바꾸면 다시 그린다(2026-12)
  const skinPrefs = useSkinPrefs();
  const spares = useMemo(() => unassignedCharacters().filter((c) => skinPrefs.shown.includes(c.id)), [skinPrefs]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const agentRefs = useRef(new Map<AgentId, HTMLButtonElement>());
  const movers = useRef(new Map<AgentId, Mover>());
  const leaveKey = leave.join(',');
  const research = useResearchPhase();
  // 휴가 중인 AI는 자리 대신 아래 출입문으로 간다(도착하면 사라짐).
  const scene = useMemo(
    () => withResearch(buildScene(tasks, assignments), research?.step ?? null, research?.studio).map((s) => (leaveKey.split(',').includes(s.agent) ? { ...s, spot: { ...EXIT, zone: 'corridor' as const }, activity: 'resting' as const } : s)),
    [tasks, assignments, leaveKey, research?.step, research?.studio],
  );
  const leaveRef = useRef(leave);
  leaveRef.current = leave;
  const drawing = useDrawing();
  const speech = useMemo(() => {
    const m: Map<AgentId, Speech> = workflow ? speechFor(tasks, workflow, leaveKey ? (leaveKey.split(',') as AgentId[]) : []) : new Map();
    // 미노가 앱 지도·구조도를 만드는 중(v0.7.4): PR·배포 말풍선이 없을 때만
    if (drawing && !m.has('ci')) m.set('ci', { text: `${drawing}[…]`, label: `${drawing}을(를) 만드는 중`, kind: 'busy', taskId: '' });
    // 웹 조사(v0.7.60): 찾는 동안 Tavily 찾기·Firecrawl 본문, 답을 쓰는 동안 Gemini 정리(업무 말풍선이 없을 때만)
    if (research?.step === 'search') {
      if (!m.has('search')) m.set('search', { text: '찾기[…]', label: '대화의 웹 조사: 링크·요약을 찾는 중', kind: 'busy', taskId: '' });
      if (!m.has('firecrawl')) m.set('firecrawl', { text: '본문[…]', label: '대화의 웹 조사: 찾은 글 본문을 읽는 중', kind: 'busy', taskId: '' });
    }
    if (research?.step === 'write' && !m.has(research.studio)) m.set(research.studio, { text: '정리[…]', label: '찾은 자료로 답을 쓰는 중', kind: 'busy', taskId: '' });
    return m;
  }, [tasks, workflow, leaveKey, drawing, research?.step, research?.studio]);
  const sceneRef = useRef(scene);
  sceneRef.current = scene;

  const memos = useMemo(
    () =>
      tasks
        .filter((t) => t.status === 'queued' || t.status === 'blocked' || t.status === 'review')
        .sort((a, b) => (a.status === 'blocked' ? -1 : 0) - (b.status === 'blocked' ? -1 : 0)),
    [tasks],
  );

  const [bg, setBg] = useState<HTMLImageElement | null>(null);
  /** 대기열 메모 펼침(v0.4.33): '대기열 N'이나 '+N건 더'를 누르면 전체 목록, 업무를 누르면 업무 카드로 */
  const [memoOpen, setMemoOpen] = useState(false);
  useEffect(() => {
    if (!BACKGROUND_URL) return;
    const img = new Image();
    img.onload = () => setBg(img);
    img.src = BACKGROUND_URL;
  }, []);

  // 배경: 실제 작업 중인 자리만 모니터가 켜진다.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    // 코드로 그린 배경은 4배로 그려 화면에서 또렷하게 확대한다.
    const width = bg ? bg.naturalWidth : W * 4;
    const height = bg ? bg.naturalHeight : H * 4;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    drawOffice(
      ctx,
      {
        litSeats: new Set(scene.map((s) => s.seatId).filter((id): id is string => Boolean(id))),
        alarm: tasks.some((t) => t.status === 'blocked'),
      },
      bg,
    );
  }, [scene, tasks, bg]);

  // 목표 자리가 바뀌면 문과 복도를 거쳐 걷는 경로를 만든다.
  useEffect(() => {
    for (const s of scene) {
      const m = movers.current.get(s.agent);
      if (!m) {
        movers.current.set(s.agent, { x: s.spot.x, y: s.spot.y, zone: s.spot.zone, path: [], target: s.spot, facing: 'right', pace: 1 });
        continue;
      }
      const t = m.target;
      if (t && t.x === s.spot.x && t.y === s.spot.y && t.zone === s.spot.zone) continue;
      // 걷는 도중이면 지금 실제로 서 있는 칸(방·복도)에서 다시 출발한다. 예전엔 떠나온 방으로 알고 곧장 가서 벽을 뚫었다.
      const from = m.path.length ? zoneAt(m) : m.zone;
      m.path = pathBetween({ x: m.x, y: m.y, zone: from }, s.spot);
      m.zone = from;
      m.target = s.spot;
      m.pace = s.spot.zone === 'research' && !s.task && RESEARCH_RUNNERS.includes(s.agent) && s.activity !== 'resting' ? RESEARCH_PACE : 1;
    }
  }, [scene]);

  // 오피스가 화면 밖이면 걷기를 멈춘다. 휴대폰에서 목록을 보다 올라와도 걷는 모습이 보인다.
  const visibleRef = useRef(true);
  useEffect(() => {
    const el = canvasRef.current?.parentElement;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      visibleRef.current = e.isIntersecting;
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    // 동작 줄이기 설정이어도 이동 경로는 보여 준다(순간 이동하면 누가 어디로 갔는지 알 수 없다). 흔들림만 끈다.
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = visibleRef.current ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      for (const s of sceneRef.current) {
        const m = movers.current.get(s.agent);
        const el = agentRefs.current.get(s.agent);
        if (!m || !el) continue;
        let walking = false;
        if (m.path.length) {
          const previousX = m.x;
          let budget = SPEED * dt * m.pace;
          while (budget > 0 && m.path.length) {
            const p = m.path[0];
            const dx = p.x - m.x;
            const dy = p.y - m.y;
            const d = Math.hypot(dx, dy);
            if (d <= budget) {
              m.x = p.x;
              m.y = p.y;
              m.path.shift();
              budget -= d;
            } else {
              m.x += (dx / d) * budget;
              m.y += (dy / d) * budget;
              budget = 0;
            }
          }
          walking = m.path.length > 0;
          m.facing = facingAfterMove(previousX, m.x, m.facing);
          if (!m.path.length && m.target) m.zone = m.target.zone;
        }
        // 실제로 작업 중일 때만 살짝 흔들린다.
        const busy = !walking && !reduce && (s.activity === 'working' || s.activity === 'helping');
        const sway = busy && Math.floor(now / 600) % 2 === 0 ? 0.5 : 0;
        const agent = AGENT_BY_ID[s.agent];
        const step = walking && Math.floor(now / 320) % 2 === 0;
        const sprite = spriteFor(agent, step ? 'walk' : 'stand');
        // 걷는 그림이 없으면 아주 작게만 들썩인다.
        const bob = walking && !sprite.hasWalk && step ? -0.6 : 0;
        el.style.left = pct(m.x + sway, W);
        el.style.top = pct(m.y + bob, H);
        el.style.zIndex = String(10 + Math.round(m.y));
        if (el.dataset.src !== sprite.src) {
          el.dataset.src = sprite.src;
          const img = el.querySelector('img');
          if (img) img.src = sprite.src;
        }
        el.dataset.walking = walking ? 'true' : 'false';
        el.dataset.facing = m.facing;
        // 휴가: 문에 닿으면 사라진다. 돌아오면 문에서 다시 보인다.
        const gone = leaveRef.current.includes(s.agent) && !walking && m.x === EXIT.x && m.y === EXIT.y;
        el.classList.toggle('is-away', gone);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="office" aria-label="도트 오피스">
      <canvas ref={canvasRef} width={W} height={H} className="office-bg" aria-hidden="true" />
      {FURNITURE.map((f) => (
        <img
          key={f.id}
          className="furniture"
          src={f.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{ left: pct(f.x, W), top: pct(f.y, H), width: pct(f.w, W), height: pct(f.h, H), zIndex: 10 + Math.round(f.base), ['--dim' as string]: dimAt(f.x + f.w / 2, f.y + f.h / 2) }}
        />
      ))}
      {ROOMS.flatMap((r) =>
        r.seats
          .filter((st) => st.glow && scene.some((x) => x.seatId === st.id))
          .map((st) => (
            // 실제 작업 중인 자리 모니터 불빛: 책상 가구 위, 그 자리 캐릭터 뒤
            <span
              key={st.id}
              className="seat-glow"
              aria-hidden="true"
              style={{ left: pct(st.glow!.x, W), top: pct(st.glow!.y, H), width: pct(st.glow!.w, W), height: pct(st.glow!.h, H), zIndex: 10 + Math.round(st.y) - 1 }}
            />
          )),
      )}
      {spares.map((c, i) => {
        const spot = SPARE_SPOTS[i % SPARE_SPOTS.length];
        return (
          <span key={c.id} className="agent is-art is-spare" title={`미배정 · ${c.label}`} style={{ left: pct(spot.x, W), top: pct(spot.y, H), zIndex: 10 + Math.round(spot.y) }}>
            <img src={c.stand} alt={`미배정 캐릭터 ${c.label}`} draggable={false} />
          </span>
        );
      })}
      {ROOMS.map((r) => (
        <span
          key={r.id}
          className="room-tag"
          // 방 이름표는 늘 가구·캐릭터 위 층(가려지지 않게). 말풍선이 뜬 캐릭터만 그 위로 올라온다(styles.css)
          style={{ left: pct(r.rect.x + 2, W), top: pct(r.rect.y + 2, H), background: r.tag, zIndex: LABEL_Z }}
        >
          {r.label}
        </span>
      ))}
      {lamps.length > 0 && (() => {
        // 서버실 불빛(v0.5.59, 소유자 "가구에 하나씩"): 터미널실 배경의 서버 랙 2~4번째를 GitHub·Cloudflare·Supabase 랙으로 쓴다.
        // 랙마다 꼭대기에 불빛, 아래에 짧은 이름표. 누르면 그 서비스 설명이 뜬다.
        const open = lamps.find((l) => l.id === lampOpen);
        return (
          <>
            {lamps.map((l, i) => (
              <button
                key={l.id}
                type="button"
                className={`rack lamp-${l.state}${lampOpen === l.id ? ' is-open' : ''}`}
                style={{ left: pct(RACK_X[i] - RACK_W / 2, W), top: pct(RACK_TOP, H), width: pct(RACK_W, W), height: pct(RACK_H, H), zIndex: RACK_Z }}
                aria-label={`${l.label} 서버: ${l.detail}`}
                title={`${l.label}: ${l.detail}`}
                onClick={() => setLampOpen(lampOpen === l.id ? null : l.id)}
              >
                <span>
                  <i aria-hidden="true" />
                  {RACK_TAG[l.id]}
                </span>
              </button>
            ))}
            {open && (
              <p className="lamp-detail" style={{ right: pct(W - 290, W), top: pct(RACK_TOP + RACK_H + 9, H), zIndex: LABEL_Z + 40 }}>
                <b>{open.label}</b> {open.detail}
              </p>
            )}
          </>
        );
      })()}
      <div
        className={`memo-board${memoOpen ? ' is-open' : ''}`}
        style={{
          // 사무실 가운데 기준으로 두어 펼쳐도 양옆으로 넓어지게(오른쪽으로 빠지지 않게, v0.5.36)
          left: '50%',
          transform: 'translateX(-50%)',
          top: pct(MEMO_BOARD.y, H),
          width: pct(MEMO_BOARD.w, W),
          height: memoOpen ? undefined : pct(MEMO_BOARD.h, H),
        }}
      >
        <button type="button" className="memo-head" aria-expanded={memoOpen} onClick={() => setMemoOpen((o) => !o)} disabled={!memos.length}>
          대기열 {memos.length}
        </button>
        <ul className="memo-list">
          {(memoOpen ? memos : memos.slice(0, 3)).map((t) => (
            <li key={t.id} className={`memo memo-${t.status}`}>
              <button type="button" className="memo-btn" onClick={() => onOpenTask?.(t.id)} title={`${t.title} — 업무 카드 보기`}>
                <span className="memo-mark">{t.status === 'blocked' ? '막힘' : t.status === 'review' ? '검토' : '대기'}</span>
                <span className="memo-text">{t.title}</span>
              </button>
            </li>
          ))}
          {!memoOpen && memos.length > 3 && (
            <li className="memo memo-more">
              <button type="button" className="memo-btn" onClick={() => setMemoOpen(true)}>
                +{memos.length - 3}건 더
              </button>
            </li>
          )}
          {memoOpen && (
            <li className="memo memo-more">
              <button type="button" className="memo-btn" onClick={() => setMemoOpen(false)}>
                접기
              </button>
            </li>
          )}
          {memos.length === 0 && <li className="memo memo-more">비어 있음</li>}
        </ul>
      </div>
      {AGENTS.map((a) => {
        const s = scene.find((x) => x.agent === a.id);
        if (!s) return null;
        const say = leave.includes(a.id) ? undefined : speech.get(a.id);
        const talking = say && say.kind !== 'busy';
        // 휴가(v0.4.53): 문으로 걸어 나가는 동안 '휴가'를 띄운다. 들고 있던 업무가 있으면 그대로 둔다는 것도 함께.
        const onLeave = leave.includes(a.id);
        const held = onLeave ? tasks.filter((t) => t.assignee === a.id && t.status !== 'done').length : 0;
        const badge = onLeave ? (held ? `휴가 · 업무 ${held}건 그대로` : '휴가') : say?.kind === 'busy' ? say.text : talking ? undefined : badgeFor(s);
        const isSel = selected === a.id;
        const label = `${a.name}, ${ACTIVITY_LABEL[s.activity]}${s.task ? `: ${s.task.title}` : ''}${say ? `. ${say.label}` : ''}`;
        const sprite = spriteFor(a, 'stand');
        return (
          <button
            key={a.id}
            type="button"
            className={`agent${isSel ? ' is-selected' : ''}${sprite.art ? ' is-art' : ''}${onLeave ? ' is-leaving' : ''}${s.spot.y < HALL_Y - 20 ? ' is-top' : ''}`}
            data-activity={s.activity}
            ref={(el) => {
              if (!el) {
                agentRefs.current.delete(a.id);
                return;
              }
              // 위치는 애니메이션 루프가 직접 갱신한다. 처음 한 번만 자리를 잡아 둔다.
              if (!el.style.left) {
                el.style.left = pct(s.spot.x, W);
                el.style.top = pct(s.spot.y, H);
              }
              agentRefs.current.set(a.id, el);
            }}
            onClick={() => {
              onSelect(a.id);
              if (openOnTap && talking && say.taskId) onOpenTask?.(say.taskId);
            }}
            aria-label={label}
            aria-pressed={isSel}
          >
            <img src={sprite.src} alt="" draggable={false} />
            {badge && !isSel && <span className="agent-badge">{markText(badge)}</span>}
            {talking && !isSel && (
              <span className="agent-speech" data-kind={say.kind}>
                {markText(say.text)}
              </span>
            )}
            {isSel && (
              // 누르면: 표시(단계[표시] 또는 [상태]) 이름 / 무슨 뜻인지 / 어느 업무인지
              <span className="bubble" role="status">
                {/* 누른 캐릭터 말풍선: 표시가 없으면 이름 · 휴식처럼 짧게(v0.4.50) */}
                {say || badge ? (
                  <>
                    <b>{markText(say ? say.text : badge!)}</b> {a.name}
                  </>
                ) : (
                  <>
                    <b>{a.name}</b> · {onLeave ? '휴가' : s.activity === 'resting' ? '휴식' : ACTIVITY_LABEL[s.activity]}
                  </>
                )}
                {say ? (
                  <>
                    <br />
                    {say.label}
                  </>
                ) : (
                  // 일하는지만 보이면 된다(v0.4.78 소유자 "너무 크게 나옴"): 업무 제목은 빼고 상태만. 누르면 업무 카드로 간다.
                  s.task &&
                  badge && (
                    <>
                      <br />
                      {ACTIVITY_LABEL[s.activity]}
                      {s.open > 1 ? ` · ${s.open}건` : ''}
                    </>
                  )
                )}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
