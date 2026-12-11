// 왼쪽 목록(v0.8.48, 소유자 "코덱스 느낌 시안 A" 조각 1): 넓은 화면에서 위 탭 줄 대신 왼쪽에 메뉴 + 업무 목록.
// 휴대폰(1039px 이하)에서는 CSS로 숨기고 지금 탭 줄을 그대로 쓴다.
import { useState } from 'react';
import { groupTasks } from '../domain/taskGroups';
import type { MyTurn } from '../domain/myTurn';
import type { Project, Task } from '../domain/types';

export type NavTab = 'chat' | 'agent' | 'tasks' | 'projects' | 'skills' | 'settings';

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

export function LeftNav({ tab, onTab, onNew, tasks, turns, projects, activeTaskId, onTask, onDash, onResults, onOffice }: {
  tab: NavTab | 'team';
  onTab: (t: NavTab) => void;
  /** 새 업무: 대화 탭에서 요청을 쓴다(지금 흐름 그대로) */
  onNew: () => void;
  tasks: Task[];
  turns: MyTurn[];
  projects: Project[];
  activeTaskId: string | null;
  onTask: (id: string) => void;
  onDash: () => void;
  onResults: () => void;
  onOffice: () => void;
}) {
  const [openDone, setOpenDone] = useState<Set<string>>(new Set());
  const g = groupTasks(tasks, turns, projects);
  const word = new Map(turns.map((t) => [t.taskId, t.word]));
  const allDone = (pid: string) => tasks.filter((t) => t.projectId === pid && t.status === 'done').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const item = (t: Task, turn = false) => (
    <li key={t.id}>
      <button
        type="button"
        className={`lnav-task${t.id === activeTaskId ? ' is-active' : ''}${turn ? ' is-turn' : ''}`}
        aria-current={t.id === activeTaskId ? 'true' : undefined}
        onClick={() => onTask(t.id)}
      >
        <span className="lnav-task-title">{t.title}</span>
        {turn ? (
          <span className="lnav-turn-word">{word.get(t.id) ?? '내 차례'}</span>
        ) : (
          <span className={`lnav-dot ${STATUS_DOT[t.status]}`} title={STATUS_WORD[t.status]} aria-label={STATUS_WORD[t.status]} />
        )}
      </button>
    </li>
  );
  return (
    <nav className="lnav" aria-label="메뉴와 업무 목록">
      <button type="button" className="lnav-new" onClick={onNew}>
        <span aria-hidden>＋</span> 새 업무
      </button>
      <ul className="lnav-menu">
        {MENU.map((m) => (
          <li key={m.id}>
            <button type="button" className="lnav-menu-btn" aria-current={tab === m.id || (m.id === 'settings' && tab === 'team') ? 'page' : undefined} onClick={() => onTab(m.id)}>
              {m.label}
              {m.id === 'tasks' && turns.length > 0 && <span className="num num-turn" aria-label={`내 차례 ${turns.length}개`}>{turns.length}</span>}
            </button>
          </li>
        ))}
      </ul>
      <div className="lnav-links">
        <button type="button" onClick={onOffice}>사무실</button>
        <button type="button" onClick={onDash}>대시보드</button>
        <button type="button" onClick={onResults}>결과물</button>
      </div>
      <div className="lnav-list">
        {g.turn.length > 0 && (
          <section aria-label="내 차례">
            <h2 className="lnav-group">내 차례 <span className="num num-turn">{g.turn.length}</span></h2>
            <ul>{g.turn.map((t) => item(t, true))}</ul>
          </section>
        )}
        {g.byProject.map(({ project, tasks: list, hiddenDone }) => {
          const open = openDone.has(project.id);
          const shown = open ? [...list.filter((t) => t.status !== 'done'), ...allDone(project.id)] : list;
          return (
            <section key={project.id} aria-label={project.name}>
              <h2 className="lnav-group">{project.name}</h2>
              <ul>{shown.map((t) => item(t))}</ul>
              {hiddenDone > 0 && (
                <button type="button" className="lnav-more" aria-expanded={open} onClick={() => setOpenDone((s) => { const n = new Set(s); if (open) n.delete(project.id); else n.add(project.id); return n; })}>
                  {open ? '끝난 업무 접기' : `끝난 업무 ${hiddenDone}개 더 보기`}
                </button>
              )}
            </section>
          );
        })}
        {!tasks.length && <p className="lnav-empty">아직 업무가 없어요. ‘새 업무’로 시작해요.</p>}
      </div>
    </nav>
  );
}
