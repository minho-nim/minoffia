import { useState } from 'react';
import { SKILLS_REPO, type SkillView } from '../domain/skills';
import type { SkillProject } from './SkillsPanel';

const labels: Record<string, string> = {
  core: 'Core · 공통 개발', web: 'Web · 웹 구현', design: 'Design · 디자인',
  security: 'Security · 보안', game: 'Game · 게임 공통', webgame: 'WebGame · 웹 게임',
  unity: 'Unity · 유니티', deploy: 'Deploy · 배포', content: 'Content · 콘텐츠', research: 'Research · 조사',
};

function toggle(list: string[], key: string) {
  return list.includes(key) ? list.filter(x => x !== key) : [...list, key];
}

export function SkillBundles({ skills, projects, install }: {
  skills: SkillView[];
  projects: SkillProject[];
  install: (names: string, ids: string[]) => Promise<{ started: string[]; failed: string[] }>;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [targets, setTargets] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const groups = [...new Set(skills.flatMap(s => s.bundle ? [s.bundle] : []))];
  groups.sort((a, b) => Object.keys(labels).indexOf(a) - Object.keys(labels).indexOf(b));
  const chosen = skills.filter(s => s.bundle && selected.includes(s.bundle));
  const members = chosen.filter(s => !s.meta);
  const tools = chosen.filter(s => s.meta);
  const available = projects.filter(p => p.repo.toLowerCase() !== SKILLS_REPO);
  const ids = available.filter(p => targets.includes(p.id)).map(p => p.id);
  const ready = members.length > 0 && ids.length > 0 && ids.length <= 12 && !busy;
  async function submit() {
    if (!ready) return;
    setBusy(true);
    setMessage('');
    try {
      const { started, failed } = await install(members.map(s => s.name).join(','), ids);
      setMessage([
        started.length ? '넣기 시작 · ' + started.join(', ') : '넣기를 시작하지 못했어요.',
        failed.length ? '시작 실패 · ' + failed.join(', ') : '',
      ].filter(Boolean).join(' / '));
      setTargets(available.filter(p => failed.includes(p.repo)).map(p => p.id));
    } catch (e) {
      setMessage((e as Error).message || '넣기를 시작하지 못했어요.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="bundle-picker">
      <summary>꾸러미로 프로젝트에 넣기{members.length > 0 && ` · 스킬 ${members.length}개`}</summary>
      {!groups.length ? <p className="small">꾸러미 정보가 없어요. 위의 ‘새로 읽기’를 눌러 보세요. 개별 스킬은 아래에서 넣을 수 있어요.</p> : <>
        <p className="small">여러 개를 함께 고를 수 있어요. 유니티 게임은 Core + Game + Unity, 웹 게임은 Core + Game + WebGame을 추천해요.</p>
        <div className="bundle-grid" role="group" aria-label="꾸러미 선택">
          {groups.map(key => (
            <label key={key}>
              <input type="checkbox" checked={selected.includes(key)} disabled={busy}
                onChange={() => { setSelected(toggle(selected, key)); setMessage(''); }} />
              <span>{Object.hasOwn(labels, key) ? labels[key] : key}</span>
              <strong>{skills.filter(s => s.bundle === key && !s.meta).length}개</strong>
            </label>
          ))}
        </div>
        {tools.length > 0 && <p className="small muted">미노피아 전용 도구 {tools.map(s => s.name).join(', ')}는 복사 수에서 제외했어요.</p>}
        {members.length > 0 && <>
          <details className="bundle-members">
            <summary>넣을 스킬 {members.length}개 확인</summary>
            <ul>{members.map(s => <li key={s.name}>{s.title} <span className="muted">{s.name}</span></li>)}</ul>
          </details>
          <strong>대상 프로젝트</strong>
          {!available.length && <p>저장소가 연결된 프로젝트가 필요해요.</p>}
          <ul className="skill-projects">
            {available.map(p => <li key={p.id}>
              <label className="check">
                <input type="checkbox" checked={targets.includes(p.id)} disabled={busy || (ids.length >= 12 && !targets.includes(p.id))}
                  onChange={() => { setTargets(toggle(targets, p.id)); setMessage(''); }} />
                <span>{p.name} <span className="muted small">{p.repo}</span></span>
              </label>
            </li>)}
          </ul>
          {available.length > 12 && <p className="small">한 번에 12곳까지 고를 수 있어요.</p>}
          <p className="small muted">같은 이름의 스킬은 원본으로 교체해요. Codex와 Claude 폴더에 복사하고 작업 규칙도 갱신해요. 변경이 있으면 저장소마다 PR이 자동 병합돼요.</p>
          <button className="btn btn-primary" type="button" disabled={!ready} onClick={submit}>
            {busy ? '시작하는 중…' : `스킬 ${members.length}개를 ${ids.length}곳에 넣기`}
          </button>
        </>}
        {message && <p role="status">{message}</p>}
      </>}
    </details>
  );
}
