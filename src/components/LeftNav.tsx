// 왼쪽 목록(v0.8.48, 소유자 "코덱스 느낌 시안 A" 조각 1): 넓은 화면에서 위 탭 줄 대신 왼쪽에 메뉴 + 업무 목록.
// 휴대폰(1039px 이하, v0.8.50 휴대폰 시안): 업무 목록이 첫 화면(mobile='home'), 나머지 메뉴는 오른쪽 위 '내 메뉴'(mobile='menu').
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { groupTasks } from '../domain/taskGroups';
import type { MyTurn } from '../domain/myTurn';
import type { Project, Task } from '../domain/types';

export type NavTab = 'chat' | 'agent' | 'tasks' | 'projects' | 'skills' | 'settings';

// 아이콘은 시안 A와 같은 선 아이콘(16px)
const ICON: Record<NavTab | 'new' | 'newChat', string> = {
  new: 'M12 5v14M5 12h14',
  newChat: 'M4 5h16v11H9l-5 4zM12 8v5M9.5 10.5h5',
  chat: 'M4 7h16M4 12h16M4 17h10',
  agent: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  tasks: 'M5 6h14M5 12h14M5 18h9',
  projects: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  skills: 'M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 4v16',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-1-3-2 .3-1.5-1.5L17 5l-3-1-1 2h-2L10 4 7 5l.3 2L6 8.5 4 8 3 11l2 1v0l-2 1 1 3 2-.3 1.5 1.5L7 19l3 1 1-2h2l1 2 3-1-.3-2 1.5-1.5 2 .3 1-3z',
};
const Icon = ({ name }: { name: keyof typeof ICON }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICON[name]} />
  </svg>
);

const MENU: { id: NavTab; label: string }[] = [
  { id: 'chat', label: '대화' },
  { id: 'agent', label: '에이전트' },
  { id: 'tasks', label: '업무' },
  { id: 'projects', label: '프로젝트' },
  { id: 'skills', label: '스킬' },
  { id: 'settings', label: '설정' },
];

const STATUS_DOT: Record<Task['status'], string> = { queued: 'is-wait', in_progress: 'is-run', review: 'is-turn', blocked: 'is-stop', done: 'is-done' };
const STATUS_WORD: Record<Task['status'], string> = { queued: '대기', in_progress: '진행 중', review: '검토', blocked: '막힘', done: '끝남' };

export function LeftNav({ tab, onTab, onNew, onNewChat, tasks, turns, projects, activeTaskId, onTask, version, footer, mobile = 'off', onCloseMenu, subOf, agentsLine, faceOf }: {
  tab: NavTab | 'team';
  onTab: (t: NavTab) => void;
  /** 새 업무: 대화 탭에서 요청을 쓴다(지금 흐름 그대로) */
  onNew: () => void;
  /** 새 채팅(v0.8.64 소유자 '일반채팅도 생성되게'): 프로젝트 없는 일반 대화를 새로 연다 */
  onNewChat?: () => void;
  tasks: Task[];
  turns: MyTurn[];
  projects: Project[];
  activeTaskId: string | null;
  onTask: (id: string) => void;
  version: string;
  /** 맨 아래 계정 줄(모드·밝기·대시보드·결과물) */
  footer: ReactNode;
  /** 휴대폰에서 이 목록을 어떻게 보일지: home = 첫 화면 목록, menu = 내 메뉴 시트, off = 숨김 */
  mobile?: 'home' | 'menu' | 'off';
  onCloseMenu?: () => void;
  /** 휴대폰 목록 두 번째 줄(담당·하위 작업 진행 등). 없으면 상태 낱말 */
  subOf?: (t: Task) => string;
  /** 에이전트 메뉴 옆 '3/8 일함' */
  agentsLine?: string;
  /** 일하는 업무 오른쪽의 캐릭터 얼굴 그림(시작 확인된 것만). 없으면 점 */
  faceOf?: (t: Task) => { src: string; name: string } | null;
}) {
  const [openDone, setOpenDone] = useState<Set<string>>(new Set());
  // 묶음 접기(v0.8.64 "클로드 탭 같은 느낌"): 묶음 이름 옆 ⌄를 누르면 그 묶음 목록을 접는다. 찾는 중에는 다 펼친다
  const [folded, setFolded] = useState<Set<string>>(() => { try { return new Set(JSON.parse(localStorage.getItem('minoffia.lnavFolded') ?? '[]') as string[]); } catch { return new Set(); } });
  const fold = (id: string) => setFolded((cur) => {
    const n = new Set(cur);
    if (!n.delete(id)) n.add(id);
    try { localStorage.setItem('minoffia.lnavFolded', JSON.stringify([...n])); } catch { /* 이 기기에 못 남겨도 지금은 접힘 */ }
    return n;
  });
  const isFolded = (id: string) => !query.trim() && folded.has(id);
  const groupHead = (id: string, label: ReactNode) => (
    <h2 className="lnav-group">
      <button type="button" className="lnav-group-btn" aria-expanded={!isFolded(id)} onClick={() => fold(id)}>
        {label}
        <span className={`lnav-chev${isFolded(id) ? ' is-folded' : ''}`} aria-hidden="true">⌄</span>
      </button>
    </h2>
  );
  const size = useNavSize();
  // 업무 찾기(v0.8.51): 제목·프로젝트 이름에 들어 있으면 남긴다. 찾는 중에는 끝난 업무도 다 보인다
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const nameOf = new Map(projects.map((p) => [p.id, p.name.toLowerCase()]));
  const hit = (t: Task) => !q || t.title.toLowerCase().includes(q) || (nameOf.get(t.projectId) ?? '').includes(q);
  const found = tasks.filter(hit);
  const g = groupTasks(found, turns.filter((t) => found.some((x) => x.id === t.taskId)), projects);
  const turnOf = new Map(turns.map((t) => [t.taskId, t]));
  const projectName = new Map(projects.map((p) => [p.id, p.name]));
  const allDone = (pid: string) => found.filter((t) => t.projectId === pid && t.status === 'done').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const item = (t: Task, turn = false) => {
    const it = turnOf.get(t.id);
    return (
      <li key={t.id}>
        <button
          type="button"
          className={`lnav-task${t.id === activeTaskId ? ' is-active' : ''}${turn ? ' is-turn' : ''}${it?.alert ? ' is-alert' : ''}`}
          aria-current={t.id === activeTaskId ? 'true' : undefined}
          onClick={() => onTask(t.id)}
        >
          {turn ? (
            <>
              <span className="lnav-task-col">
                <span className="lnav-task-title">{t.title}</span>
                <span className="lnav-task-sub">{it?.label ? `${it.word}${it.quick ? ' 승인 기다림' : ''} · ` : ''}{projectName.get(t.projectId) ?? ''}</span>
              </span>
              {it?.quick && <span className="lnav-go" aria-hidden="true">승인 ›</span>}
            </>
          ) : (
            <>
              <span className="lnav-task-col">
                <span className="lnav-task-title">{t.title}</span>
                <span className="lnav-task-msub">{subOf?.(t) || STATUS_WORD[t.status]}</span>
              </span>
              {t.status === 'blocked' ? (
                <span className="lnav-stop">막힘</span>
              ) : (() => {
                const f = t.status === 'done' ? null : faceOf?.(t);
                return f ? (
                  <span className="lnav-face" title={`${f.name} 작업 중`}><img src={f.src} alt={`${f.name} 작업 중`} /></span>
                ) : (
                  <span className={`lnav-dot ${STATUS_DOT[t.status]}`} title={STATUS_WORD[t.status]} aria-label={STATUS_WORD[t.status]} />
                );
              })()}
            </>
          )}
        </button>
      </li>
    );
  };
  return (
    <>
    {/* 넓은 화면: 닫으면 왼쪽에 얇은 줄과 '열기' 버튼만(v0.8.64 소유자 '좌측 목록은 열고 닫기') */}
    {size.closed && (
      <button type="button" className="lnav-rail" onClick={() => size.setClosed(false)} aria-label={`왼쪽 목록 열기${turns.length ? ` (내 차례 ${turns.length}개)` : ''}`} title="왼쪽 목록 열기">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></svg>
      {turns.length > 0 && <span className="lnav-rail-n" aria-hidden="true">{turns.length}</span>}
      </button>
    )}
    <nav className={`lnav is-m-${mobile}`} aria-label="메뉴와 업무 목록">
      <div className="lnav-brand">
        {/* 클로드 옆 목록처럼(v0.8.64 소유자 "클로드 탭 같은 느낌"): 맨 위 왼쪽 목록 아이콘으로 닫기·열기 */}
        <button type="button" className="lnav-close" onClick={() => size.setClosed(true)} aria-label="왼쪽 목록 닫기" title="왼쪽 목록 닫기">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M9 4v16" /></svg>
        </button>
        <span className="lnav-logo">minoffia<span>.</span></span>
        <span className="lnav-ver">v{version}</span>
        {mobile === 'menu' && onCloseMenu && <button type="button" className="lnav-mclose" onClick={onCloseMenu}>닫기</button>}
      </div>
      <button type="button" className="lnav-menu-btn" onClick={onNew}>
        <span className="lnav-ico"><Icon name="new" />새 업무</span>
      </button>
      {onNewChat && (
        <button type="button" className="lnav-menu-btn" onClick={onNewChat}>
          <span className="lnav-ico"><Icon name="newChat" />새 채팅</span>
        </button>
      )}
      <ul className="lnav-menu">
        {MENU.map((m) => (
          <li key={m.id}>
            <button type="button" className="lnav-menu-btn" aria-current={tab === m.id || (m.id === 'settings' && tab === 'team') ? 'page' : undefined} onClick={() => onTab(m.id)}>
              <span className="lnav-ico"><Icon name={m.id} />{m.label}</span>
              {m.id === 'agent' && agentsLine && <span className="lnav-count">{agentsLine}</span>}
              {m.id === 'tasks' && turns.length > 0 && <span className="lnav-badge" aria-label={`내 차례 ${turns.length}개`}>{turns.length}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="lnav-search">
        <label htmlFor="lnav-q" className="sr-only">업무 찾기</label>
        <input id="lnav-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="업무 찾기" autoComplete="off" maxLength={80} />
      </div>
      <div className="lnav-list">
        {g.turn.length > 0 && (
          <section aria-label="내 차례">
            {groupHead('__turn', <>내 차례 <span className="lnav-badge">{g.turn.length}</span></>)}
            {!isFolded('__turn') && <ul>{g.turn.map((t) => item(t, true))}</ul>}
          </section>
        )}
        {g.byProject.map(({ project, tasks: list, hiddenDone }) => {
          const open = !!q || openDone.has(project.id);
          const shown = open ? [...list.filter((t) => t.status !== 'done'), ...allDone(project.id)] : list;
          return (
            <section key={project.id} aria-label={project.name}>
              {groupHead(project.id, project.name)}
              {!isFolded(project.id) && <ul>{shown.map((t) => item(t))}</ul>}
              {hiddenDone > 0 && !q && !isFolded(project.id) && (
                <button type="button" className="lnav-more" aria-expanded={open} onClick={() => setOpenDone((s) => { const n = new Set(s); if (open) n.delete(project.id); else n.add(project.id); return n; })}>
                  {open ? '끝난 업무 접기' : `끝난 업무 ${hiddenDone}개 더 보기`}
                </button>
              )}
            </section>
          );
        })}
        {!tasks.length && <p className="lnav-empty">아직 업무가 없어요. ‘새 업무’로 시작해요.</p>}
        {tasks.length > 0 && q && !found.length && <p className="lnav-empty">‘{query.trim()}’에 맞는 업무가 없어요.</p>}
      </div>
      <div className="lnav-foot">{footer}</div>
      {mobile === 'home' && <button type="button" className="lnav-fab" onClick={onNew}>+ 새 업무</button>}
    </nav>
    {/* 세로선 끌어서 넓이 조절(v0.8.64): 키보드는 ←→, 두 번 누르면 처음 넓이 */}
    {!size.closed && (
      <div
        className="lnav-resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="왼쪽 목록 넓이"
        aria-valuemin={NAV_MIN}
        aria-valuemax={NAV_MAX}
        aria-valuenow={size.width}
        tabIndex={0}
        onPointerDown={size.onDragStart}
        onDoubleClick={() => size.setWidth(NAV_DEFAULT)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') { e.preventDefault(); size.setWidth(size.width - 16); }
          if (e.key === 'ArrowRight') { e.preventDefault(); size.setWidth(size.width + 16); }
        }}
      />
    )}
    </>
  );
}

/** 휴대폰 위 줄(v0.8.50 휴대폰 시안): 이름 + 내 메뉴(동그라미). 넓은 화면에서는 CSS로 숨긴다 */
export function MobileBar({ initial, version, turnCount, menuOpen, onMenu, onHome, onSearch }: { initial: string; version: string; turnCount: number; menuOpen: boolean; onMenu: () => void; onHome: () => void; onSearch: () => void }) {
  return (
    <header className="mbar">
      <span className="mbar-brand">
        <button type="button" className="mbar-logo" onClick={onHome} aria-label="업무 목록으로">minoffia<span>.</span></button>
        <span className="mbar-ver">v{version}</span>
      </span>
      <span className="mbar-right">
      <button type="button" className="mbar-find" aria-label="업무 찾기" onClick={onSearch}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      </button>
      {/* v0.8.62 소유자 UI 점검 6번: 이니셜 동그라미만으로는 메뉴인지 몰라서 '메뉴' 글자, 점 대신 내 차례 개수 */}
      <button type="button" className="mbar-me" aria-expanded={menuOpen} aria-label={`메뉴: 대화·에이전트·프로젝트·스킬·설정${turnCount ? ` (내 차례 ${turnCount}개)` : ''}`} onClick={onMenu}>
        <span className="mbar-me-initial" aria-hidden="true">{initial}</span>
        <span className="mbar-me-text" aria-hidden="true">메뉴</span>
        {turnCount > 0 && <span className="mbar-dot" aria-hidden="true">{turnCount > 9 ? '9+' : turnCount}</span>}
      </button>
      </span>
    </header>
  );
}

// 왼쪽 목록 넓이·열고 닫기(v0.8.64 소유자 "좌측 목록은 열고 닫기 되게, 세로선 끌어서 넓이 조절"): 이 기기에 기억한다.
// 화면 폭은 CSS 변수 --lnav-w 하나로 맞춘다(목록·가운데 여백·체험 띠가 같이 움직임). 휴대폰(1039px 이하)은 CSS에서 쓰지 않는다.
export const NAV_MIN = 200;
export const NAV_MAX = 480;
export const NAV_DEFAULT = 264;
const W_KEY = 'minoffia.lnavWidth';
const C_KEY = 'minoffia.lnavClosed';
export const clampNav = (w: number) => Math.round(Math.min(NAV_MAX, Math.max(NAV_MIN, Number.isFinite(w) ? w : NAV_DEFAULT)));

function useNavSize() {
  const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
  const [width, setW] = useState(() => clampNav(Number(read(W_KEY) ?? NAV_DEFAULT)));
  const [closed, setClosed] = useState(() => read(C_KEY) === '1');
  const drag = useRef<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--lnav-w', `${width}px`);
    root.classList.toggle('lnav-closed', closed);
    try { localStorage.setItem(W_KEY, String(width)); localStorage.setItem(C_KEY, closed ? '1' : '0'); } catch { /* 저장 못 해도 지금 화면은 그대로 */ }
  }, [width, closed]);
  useEffect(() => () => { document.documentElement.classList.remove('lnav-closed'); }, []);
  const setWidth = (w: number) => setW(clampNav(w));
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    drag.current = { x: e.clientX, w: width };
    document.documentElement.classList.add('lnav-dragging');
    const move = (ev: PointerEvent) => { if (drag.current) setW(clampNav(drag.current.w + ev.clientX - drag.current.x)); };
    const up = () => {
      drag.current = null;
      document.documentElement.classList.remove('lnav-dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  return { width, closed, setClosed, setWidth, onDragStart };
}
