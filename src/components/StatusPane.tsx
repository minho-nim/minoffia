// 업무 오른쪽 상태 칸(v0.8.50, 시안 A 조각 3). 넓은 화면은 오른쪽 기둥, 휴대폰은 '상태 보기'로 펼치는 시트.
import { timelineTime } from '../domain/timeline';
import { elapsedWord, type GateRow, type SubRow } from '../domain/statusPane';
import { useNow } from './useNow';

const SUB_WORD = { done: '끝남', running: '진행 중', todo: '시작 전', stuck: '멈춤' } as const;

export function StatusPane({ onMap, gates, repo, branch, aiLabel, sessionUrl, runsToday, subs, skills, mcps, topSkills, onSkills, shots, resultLabel, changes, prUrl, bApproved }: {
  gates: GateRow[];
  repo: string | null;
  branch: string | null;
  aiLabel: string | null;
  sessionUrl: string | null;
  runsToday: number | null;
  subs: SubRow[];
  skills: string[];
  mcps: string[];
  topSkills: { name: string; count: number }[];
  onSkills: () => void;
  shots: number;
  resultLabel: string | null;
  changes: { files: number; add: number; del: number } | null;
  prUrl: string | null;
  bApproved: boolean;
  /** 하위 작업 지도 열기 */
  onMap?: () => void;
}) {
  const max = Math.max(1, ...topSkills.map((s) => s.count));
  const now = useNow();
  return (
    <aside className="spane" aria-label="업무 상태">
      <section>
        <h3>승인</h3>
        {gates.map((g) => (
          <div key={g.gate} className={`spane-row is-${g.state}`}>
            <span>{g.label}</span>
            <span>{g.state === 'done' ? `✓ ${g.at ? timelineTime(g.at) : ''}` : g.state === 'turn' ? '내 차례' : '대기'}</span>
          </div>
        ))}
      </section>
      <section>
        <h3>환경</h3>
        <div className="spane-row"><span>저장소</span><span className="spane-val">{repo ?? '연결 안 됨'}</span></div>
        {branch && <div className="spane-row"><span>브랜치</span><span className="spane-val">{branch}</span></div>}
        {aiLabel && (
          <div className="spane-row">
            <span>AI</span>
            <span className="spane-val">{aiLabel}{sessionUrl && <> <a href={sessionUrl} target="_blank" rel="noreferrer">열기 ↗</a></>}</span>
          </div>
        )}
        {runsToday !== null && <div className="spane-row"><span>오늘 실행</span><span className="spane-val">{runsToday}회</span></div>}
      </section>
      {subs.length > 0 && (
        <section>
          <div className="spane-sub is-head"><h3>하위 작업</h3>{onMap && <button type="button" className="spane-link" aria-haspopup="dialog" onClick={onMap}>지도로 보기</button>}</div>
          {subs.map((s) => (
            <div key={s.id} className={`spane-row sub-${s.state}`}>
              <span className="spane-ellipsis">{s.id} {s.title}</span>
              <span>{s.state === 'waiting' ? `${s.waitFor.join('·')} 기다림` : SUB_WORD[s.state]}{s.since && elapsedWord(s.since, now) ? ` · ${elapsedWord(s.since, now)}` : ''}</span>
            </div>
          ))}
        </section>
      )}
      <section>
        <h3>스킬 · 커넥터 <span className="spane-faint">(이 업무)</span></h3>
        {skills.length + mcps.length === 0 && <p className="spane-faint">아직 결과 보고에 적힌 게 없어요</p>}
        {skills.length > 0 && <div className="spane-chips">{skills.map((n) => <span key={n} className="spane-chip">{n}</span>)}</div>}
        {mcps.length > 0 && <div className="spane-chips">{mcps.map((n) => <span key={n} className="spane-chip is-mcp">{n}</span>)}</div>}
        {topSkills.length > 0 && (
          <>
            <div className="spane-sub"><span>이 프로젝트에서 많이 쓴 스킬</span><button type="button" className="spane-link" onClick={onSkills}>전체 순위</button></div>
            {topSkills.map((s) => (
              <div key={s.name} className="spane-bar">
                <span className="spane-ellipsis">{s.name}</span>
                <span className="spane-track" aria-hidden="true"><span style={{ width: `${Math.round((s.count / max) * 100)}%` }} /></span>
                <span className="spane-num">{s.count}</span>
              </div>
            ))}
          </>
        )}
        <p className="spane-note">결과 보고의 '쓴 스킬'·'쓴 MCP' 줄을 업무마다 셈</p>
      </section>
      <section>
        <h3>결과물</h3>
        {resultLabel ? (
          <>
            {shots > 0 && <div className="spane-row"><span>스크린샷</span><span className="spane-val">{shots}장</span></div>}
            <div>{resultLabel}</div>
          </>
        ) : <p className="spane-faint">아직 결과가 없어요</p>}
      </section>
      {changes && (
        <section>
          <h3>변경 사항</h3>
          <div className="spane-row"><span>파일 {changes.files}개</span><span><span className="spane-add">+{changes.add}</span> <span className="spane-del">−{changes.del}</span></span></div>
          {prUrl ? <a href={prUrl} target="_blank" rel="noreferrer">PR 보기 ↗</a> : <p className="spane-faint">{bApproved ? 'PR을 기다려요' : 'PR은 올리기 승인 뒤 열려요'}</p>}
        </section>
      )}
    </aside>
  );
}
