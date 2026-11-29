// 일하는 모습 살피기(v0.8.18): 맴돌기·동시 작업 겹침·복붙. 규칙만(모델 0). 결과를 승인하기 전 업무 카드에 보인다.
import { useState } from 'react';
import type { PmPlan, ResultPackage } from '../domain/workflow-types';
import { circling, copyGroups, copyRule, parallelClashes } from '../domain/workInsights';

const base = (p: string) => p.split('/').pop() ?? p;

/** copyRuleAt: '복붙 줄이기' 규칙을 넣은 때(없으면 null). 넣은 뒤에 온 결과에서 또 복붙이면 '효과 없음'으로 본다 */
export function WorkInsights({ result, results, plan, copyRuleAt, onAddRule }: { result: ResultPackage; results: ResultPackage[]; plan: PmPlan | null; copyRuleAt: string | null; onAddRule?: (rule: string) => Promise<void> }) {
  const [added, setAdded] = useState(false);
  const loop = circling(result, results);
  const clashes = parallelClashes(plan, results);
  const copies = copyGroups(result.diff);
  const after = !!copyRuleAt && result.createdAt > copyRuleAt;
  const ruled = added || !!copyRuleAt;
  if (!loop.length && !clashes.length && !copies.length) return null;
  return (
    <ul className="wf-insights" aria-label="살펴볼 것">
      {loop.length > 0 && (
        <li>
          <b>맴도는 중?</b> {loop.slice(0, 3).map((x) => `${base(x.path)} ${x.times}번째`).join(', ')} 고침. 같은 곳만 계속 고치면 다시 맡기기보다 업무를 나누거나 방향을 적어 주세요.
        </li>
      )}
      {clashes.map((c) => (
        <li key={`${c.a}-${c.b}`}>
          <b>동시 작업 겹침</b> {c.a}·{c.b}가 서로 기다리지 않는데 같은 파일({c.files.slice(0, 3).map(base).join(', ')})을 고쳤어요. 합칠 때 부딪힐 수 있어요. 다음엔 한쪽이 다른 쪽을 기다리게 나누세요.
        </li>
      ))}
      {copies.slice(0, 2).map((g) => (
        <li key={g.names.join()}>
          <b>{after ? '규칙을 넣었는데도 복붙' : '복붙 의심'}</b> 거의 같은 새 함수 {g.names.length}개({g.names.slice(0, 4).join(', ')}, {g.similarity}% 이상 같음).{' '}
          {after ? (
            '규칙을 더 구체적으로 고치거나, 효과가 없으면 프로젝트 탭에서 빼세요.'
          ) : ruled ? (
            "'복붙 줄이기' 규칙이 들어가 있어요. 다음 결과에서 줄었는지 여기서 다시 알려 드려요."
          ) : onAddRule ? (
            <button type="button" className="btn btn-small btn-ghost" onClick={() => void onAddRule(copyRule(g.names)).then(() => setAdded(true))}>
              '복붙 줄이기' 규칙 넣기
            </button>
          ) : (
            '공통 함수 하나로 묶자고 요청하세요.'
          )}
        </li>
      ))}
    </ul>
  );
}
