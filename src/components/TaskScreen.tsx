// 업무 화면 묶음(v0.8.52, 소유자 "고도화 8번: App.tsx 나누기"): 업무 대화 + 오른쪽 상태 칸 + 하위 작업 지도.
// App에서 떼어 냈다. 계산은 모두 DB 기록(snap)에서 하고, 승인·보내기 같은 동작은 App의 함수를 그대로 받는다.
import { useState, type ReactNode } from 'react';
import { attachmentsOf } from '../domain/attachments';
import { codexBranch } from '../domain/handoffV2';
import type { MyTurn } from '../domain/myTurn';
import { usedSkills } from '../domain/skills';
import { changeTotals, gateRows, inboxRows, skillCountsByProject, subTaskRows, usedMcp } from '../domain/statusPane';
import { planBrief } from '../domain/threadSteps';
import { taskTimeline } from '../domain/timeline';
import type { Project, Snapshot, Task } from '../domain/types';
import { runsToday } from '../domain/usage';
import { deriveWorkflow } from '../domain/workflow';
import { FlowTail } from './FlowStrip';
import { STAGE_LABEL } from '../domain/workflow-types';
import { StatusPane } from './StatusPane';
import { SubtaskMap } from './SubtaskMap';
import { TaskThread } from './TaskThread';

const AI_LABEL = { claude: 'Claude 세션', codex: 'Codex', gemini: 'Gemini' } as const;

export function TaskScreen({ task: t, snap, project, turn, jumpKey, card, onQuick, onJump, onBack, onOffice, onSend, onSkills }: {
  task: Task;
  snap: Snapshot;
  project: Project | undefined;
  turn?: MyTurn;
  jumpKey: number;
  /** 모든 버튼이 있는 업무 카드(App의 TaskCard) */
  card: ReactNode;
  onQuick: (gate: 'A' | 'B' | 'C') => Promise<boolean>;
  onJump?: () => void;
  onBack: () => void;
  onOffice: () => void;
  onSend: (text: string) => void;
  onSkills: () => void;
}) {
  const [mapOpen, setMapOpen] = useState(false);
  const wf = snap.workflow;
  const view = deriveWorkflow(t, wf);
  const subs = subTaskRows(view);
  const first = view.assignments[0];
  const agentId = first?.assignee === 'claude' || first?.assignee === 'codex' ? first.assignee : null;
  const result = view.result;
  const projectTasks = new Set(snap.tasks.filter((x) => x.projectId === t.projectId).map((x) => x.id));
  const pr = wf.prChecks.filter((c) => c.taskId === t.id).sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))[0];
  const side = (
    <StatusPane
      gates={gateRows(t.id, view, wf.approvals, turn?.quick)}
      repo={project?.repo ?? null}
      branch={first ? codexBranch(t, first.workItemId, first.assignee) : null}
      aiLabel={first ? AI_LABEL[first.assignee] : null}
      sessionUrl={first?.providerTaskUrl && /^https:\/\//.test(first.providerTaskUrl) ? first.providerTaskUrl : null}
      runsToday={agentId ? runsToday(snap.usage, agentId) : null}
      subs={subs}
      skills={result ? usedSkills(result.summary, result.testLog) : []}
      mcps={result ? usedMcp(result.summary) : []}
      topSkills={skillCountsByProject(wf.results, projectTasks)}
      onSkills={onSkills}
      shots={result ? attachmentsOf(wf.attachments, t.id, 'result', result.revision).length : 0}
      resultLabel={result ? `결과 v${result.revision}${result.testLog ? ' · 시험 결과' : ''}${view.spec ? ` · 기획서 v${view.spec.revision}` : ''}` : null}
      changes={result?.diff ? changeTotals(result.diff) : null}
      prUrl={pr?.prUrl && /^https:\/\/github\.com\//.test(pr.prUrl) ? pr.prUrl : null}
      bApproved={view.bApproved}
      onMap={() => setMapOpen(true)}
    />
  );
  return (
    <>
      <TaskThread
        task={t}
        projectName={project?.name ?? ''}
        stageLabel={STAGE_LABEL[view.stage]}
        events={taskTimeline(t.id, wf)}
        turn={turn}
        plan={planBrief(view.spec)}
        onQuick={onQuick}
        onJump={onJump}
        onBack={onBack}
        onOffice={onOffice}
        officeTail={<FlowTail workflow={snap.workflow} taskId={t.id} />}
        jumpKey={jumpKey}
        side={side}
        onSend={onSend}
      >
        {card}
      </TaskThread>
      {mapOpen && (
        <SubtaskMap
          title={t.title}
          stageLabel={STAGE_LABEL[view.stage]}
          subs={subs}
          inbox={inboxRows(subs, wf.results.filter((r) => r.taskId === t.id), view.plan?.planRevision ?? null)}
          onClose={() => setMapOpen(false)}
        />
      )}
    </>
  );
}
