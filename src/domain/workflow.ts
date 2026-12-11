import type { Task, TaskStatus } from './types';
import type { AgentAssignment, Approval, Gate, PmPlan, ResultPackage, RevisionRequest, Stage, TaskSpec, WorkflowData } from './workflow-types';

/** 한 업무에 딸린 기록만 모은다. */
export function forTask(data: WorkflowData, taskId: string): WorkflowData {
  return {
    specs: data.specs.filter((x) => x.taskId === taskId),
    approvals: data.approvals.filter((x) => x.taskId === taskId),
    plans: data.plans.filter((x) => x.taskId === taskId),
    assignments: data.assignments.filter((x) => x.taskId === taskId),
    results: data.results.filter((x) => x.taskId === taskId),
    revisionRequests: data.revisionRequests.filter((x) => x.taskId === taskId),
    attachments: data.attachments.filter((x) => x.taskId === taskId),
    imageAnalyses: data.imageAnalyses.filter((x) => x.taskId === taskId),
    links: data.links.filter((x) => x.taskId === taskId),
    prChecks: data.prChecks.filter((x) => x.taskId === taskId),
    deployments: data.deployments.filter((x) => x.taskId === taskId),
    clarifications: data.clarifications.filter((x) => x.taskId === taskId),
  };
}

const latest = <T>(list: T[], key: (x: T) => number): T | null =>
  list.reduce<T | null>((best, x) => (best === null || key(x) > key(best) ? x : best), null);

const approved = (approvals: Approval[], gate: Gate, revision: number, workItemId = '') =>
  approvals.some((a) => a.gate === gate && a.decision === 'approved' && a.approvedRevision === revision && a.workItemId === workItemId);

export interface WorkflowView {
  stage: Stage;
  spec: TaskSpec | null;
  /** 최신 기획서가 기획 승인됐는가. 기획서가 바뀌면 자동으로 false가 된다. */
  aApproved: boolean;
  /** 이전 버전은 승인됐지만 최신 버전은 아직인 경우 */
  aStale: boolean;
  plan: PmPlan | null;
  /** 계획이 최신 기획 승인 기획서를 기준으로 했는가 */
  planCurrent: boolean;
  assignments: AgentAssignment[];
  eApproved: (workItemId: string) => boolean;
  result: ResultPackage | null;
  bApproved: boolean;
  cApproved: boolean;
  /** A 단계에서 '수정 요청(ChatGPT로)'한 내용. 최신 기획서에 대한 것만 */
  plannerFeedback: string | null;
  /** 최신 결과에 수정 요청이 있었는가 */
  resultRevised: boolean;
  /** 결과 검토에서 PM에 보낸 수정 요청 중, 아직 새 계획이 오지 않은 것 */
  pendingRevision: RevisionRequest | null;
  /** 최신 계획이 견본 먼저(Prototype First)인가 */
  prototypeFirst: boolean;
  /** 실행 승인했지만 아직 끝나지 않은 작업(시작 전·시작 중·진행 중). 있으면 결과를 올리지 않는다(v0.4.20) */
  waitingWork: AgentAssignment[];
  /** 최신 계획의 견본을 견본 승인했는가 */
  pApproved: boolean;
  /** 최신 계획에 올린 견본 수 */
  prototypeCount: number;
}

/** DB 기록만으로 현재 단계를 계산한다. 배정 완료 ≠ 실행 중, PM 세션 시작 ≠ 계획 완료. */
export function deriveWorkflow(task: Task, all: WorkflowData): WorkflowView {
  const d = forTask(all, task.id);
  const spec = latest(d.specs, (s) => s.revision);
  const aApproved = spec ? approved(d.approvals, 'A', spec.revision) : false;
  const aStale = !!spec && !aApproved && d.approvals.some((a) => a.gate === 'A' && a.decision === 'approved');
  const plan = latest(d.plans, (p) => p.planRevision);
  const lastRequest = d.revisionRequests.reduce<RevisionRequest | null>((m, r) => (!m || r.createdAt > m.createdAt ? r : m), null);
  const pendingRevision =
    lastRequest && spec && lastRequest.specRevision === spec.revision && (!plan || lastRequest.createdAt > plan.createdAt) ? lastRequest : null;
  const planCurrent = !!plan && !!spec && aApproved && plan.approvedSpecRevision === spec.revision && !pendingRevision;
  const lastARejection = spec
    ? d.approvals
        .filter((a) => a.gate === 'A' && a.decision === 'rejected' && a.approvedRevision === spec.revision)
        .reduce<Approval | null>((m, a) => (!m || a.createdAt > m.createdAt ? a : m), null)
    : null;
  const plannerFeedback = !aApproved && lastARejection ? String(lastARejection.scope.feedback ?? '') || '수정 요청' : null;
  const assignments = plan ? d.assignments.filter((a) => a.planRevision === plan.planRevision) : [];
  const result = latest(d.results, (r) => r.revision);
  /** 수정을 요청한 결과는 GitHub 업로드 대상이 아니다. 새 결과를 기다린다. */
  const resultRevised = !!result && d.revisionRequests.some((r) => r.resultRevision === result.revision);
  // 다시 하기(v0.5.85): 결과를 낸 계획보다 새 계획이 있으면 그 결과는 지난 것이다. 지난 결과의 올리기 승인은 단계에 쓰지 않는다
  // (그러지 않으면 새로 개발 중인데도 '배포 승인 대기'로 보였다).
  const superseded = !!result && !!plan && result.planRevision != null && result.planRevision < plan.planRevision;
  const bApproved = result && !superseded ? approved(d.approvals, 'B', result.revision) : false;
  const cApproved = result ? bApproved && approved(d.approvals, 'C', result.revision) : false;
  const eApproved = (id: string) => (plan ? approved(d.approvals, 'E', plan.planRevision, id) : false);
  const prototypeFirst = plan?.plan.development_mode === 'prototype_first';
  const pApproved = !!plan && prototypeFirst && approved(d.approvals, 'P', plan.planRevision);
  const prototypeCount = plan ? d.attachments.filter((a) => a.kind === 'prototype' && a.planRevision === plan.planRevision).length : 0;
  // 여러 AI가 나눠 할 때 먼저 온 결과만 올라가지 않게, 같은 계획의 다른 작업이 끝날 때까지 기다린다.
  const waitingWork = assignments.filter((a) => a.dispatchStatus === 'ready' || a.dispatchStatus === 'starting' || a.dispatchStatus === 'started');

  const stage = ((): Stage => {
    if (task.stage === 'cancelled') return 'cancelled';
    if (task.status === 'done' && !spec) return 'completed';
    if (!spec) return 'received';
    if (spec.intent === 'question') return spec.answer ? 'completed' : 'planning';
    if (spec.intent === 'ambiguous') return 'needs_clarification';
    // A에서 수정을 요청했으면 ChatGPT 재기획으로 돌아간다.
    if (!aApproved) return plannerFeedback ? 'planning' : 'development_approval_pending';
    if (cApproved) return 'completed';
    if (bApproved) return 'deployment_approval_pending';
    if (pendingRevision) {
      // 수정 요청 뒤 PM에 다시 보냈는지는 전송 시각으로 판단한다.
      const sentAfter = !!task.dispatch.at && task.dispatch.at > pendingRevision.createdAt;
      if (task.dispatch.state === 'failed') return 'integration_blocked';
      return sentAfter ? 'dispatching' : 'pm_queued';
    }
    if (result && !resultRevised && !superseded) return waitingWork.length ? 'executing' : 'github_approval_pending';
    if (!planCurrent) {
      if (task.dispatch.state === 'failed') return 'integration_blocked';
      if (task.dispatch.state === 'dispatching' || task.dispatch.state === 'dispatched') return 'dispatching';
      return 'pm_queued';
    }
    if (plan?.plan.status === 'needs_clarification') return 'needs_clarification';
    if (assignments.some((a) => a.dispatchStatus === 'blocked_quota')) return 'rate_limited';
    if (assignments.some((a) => a.dispatchStatus === 'started' || a.dispatchStatus === 'starting')) return 'executing';
    return 'agent_handoff_pending';
  })();

  return { stage, spec, aApproved, aStale, plan, planCurrent, assignments, eApproved, result, bApproved, cApproved, plannerFeedback, pendingRevision, resultRevised, prototypeFirst, pApproved, prototypeCount, waitingWork };
}

export type GateCheck = { ok: true } | { ok: false; reason: string };

/** DB 트리거(approvals_guard)와 같은 규칙. 화면에서 버튼을 켜고 끌 때 쓰고, 최종 판단은 DB가 한다. */
export function canApprove(view: WorkflowView, gate: Gate, workItemId = ''): GateCheck {
  switch (gate) {
    case 'A':
      if (!view.spec) return { ok: false, reason: '기획서가 아직 없습니다.' };
      if (view.spec.intent === 'question' || view.spec.intent === 'ambiguous')
        return { ok: false, reason: '단순 질문·의도 불분명 기획서는 개발 승인 대상이 아닙니다.' };
      if (view.aApproved) return { ok: false, reason: '이 버전은 이미 승인했습니다.' };
      return { ok: true };
    case 'E': {
      if (!view.planCurrent) return { ok: false, reason: '기획 승인된 최신 기획서 기준의 PM 계획이 필요합니다.' };
      if (!view.assignments.some((a) => a.workItemId === workItemId)) return { ok: false, reason: '계획에 없는 작업입니다.' };
      if (view.eApproved(workItemId)) return { ok: false, reason: '이미 실행 승인한 작업입니다.' };
      if (view.prototypeFirst && !view.pApproved && view.assignments.find((a) => a.workItemId === workItemId)?.assignee === 'codex')
        return { ok: false, reason: '견본 먼저 계획입니다. 견본을 올리고 견본 승인을 한 뒤 Codex를 실행 승인하세요.' };
      return { ok: true };
    }
    case 'P':
      if (!view.planCurrent || !view.prototypeFirst) return { ok: false, reason: '견본 먼저 계획에서만 견본을 승인합니다.' };
      if (view.pApproved) return { ok: false, reason: '이미 견본을 승인했습니다.' };
      if (!view.prototypeCount) return { ok: false, reason: '승인할 견본(AI Studio 결과)을 먼저 올리세요.' };
      return { ok: true };
    case 'B':
      if (!view.result) return { ok: false, reason: '검토할 결과 패키지가 없습니다.' };
      // v0.5.74: Gemini 개발이 중간에 멈춰 작업 브랜치를 못 올린 결과는 올릴 수 없다(올리면 PR을 영영 못 찾는다)
      if (resultWithoutBranch(view.result)) return { ok: false, reason: '개발이 끝까지 못 가서 작업 브랜치가 올라가지 않은 결과예요. 작업의 "다시 하기"로 새로 해 주세요.' };
      if (view.pendingRevision || view.resultRevised) return { ok: false, reason: 'PM에 수정을 요청한 결과입니다. 새 결과를 받은 뒤 승인하세요.' };
      if (view.bApproved) return { ok: false, reason: '이 결과는 이미 업로드 승인했습니다.' };
      // v0.8.48: 바뀐 것이 없는 결과는 올릴 PR이 없다. '바꿀 것 없음으로 끝내기'(canCloseNoChange)나 수정 요청으로.
      if (resultNoChange(view.result)) return { ok: false, reason: "바뀐 것이 없는 결과예요. 고칠 게 없었다면 '바꿀 것 없음으로 끝내기', 아니면 수정 요청하세요." };
      if (view.waitingWork.length)
        return { ok: false, reason: `${view.waitingWork.map((a) => `${a.workItemId}(${a.assignee})`).join(', ')} 결과를 기다리는 중입니다. 끝나거나 "중단 기록"을 하면 올릴 수 있어요.` };
      return { ok: true };
    case 'C':
      if (!view.result || !view.bApproved) return { ok: false, reason: '같은 결과의 결과 승인이 먼저 필요합니다.' };
      if (view.cApproved) return { ok: false, reason: '이미 배포 승인했습니다.' };
      return { ok: true };
  }
}

/** 바뀐 것이 없는 결과(diff가 빔, v0.8.48): 점검만 하고 고칠 것이 없었거나, 개발이 막혀 아무것도 못 바꾼 것. 소유자가 보고 고른다. */
export function resultNoChange(result: Pick<ResultPackage, 'diff'> | null | undefined): boolean {
  return !!result && !result.diff.trim();
}

/**
 * '바꿀 것 없음으로 끝내기'(v0.8.48, 소유자 "점검만 하고 고칠 게 없던 업무도 완료야"): 결과 승인(B, scope.no_change)과
 * 배포 승인(C)을 함께 기록해 PR·배포 없이 업무를 끝낸다. DB 트리거(approvals_guard, 0074)와 같은 규칙.
 */
export function canCloseNoChange(view: WorkflowView): GateCheck {
  if (!view.result) return { ok: false, reason: '검토할 결과 패키지가 없습니다.' };
  if (!resultNoChange(view.result)) return { ok: false, reason: '바뀐 것이 있는 결과는 결과 승인으로 PR을 엽니다.' };
  if (view.pendingRevision || view.resultRevised) return { ok: false, reason: 'PM에 수정을 요청한 결과입니다. 새 결과를 기다리세요.' };
  if (view.bApproved) return { ok: false, reason: '이미 승인한 결과입니다.' };
  if (view.waitingWork.length)
    return { ok: false, reason: `${view.waitingWork.map((a) => `${a.workItemId}(${a.assignee})`).join(', ')} 결과를 기다리는 중입니다.` };
  return { ok: true };
}

/** DB 트리거(revision_requests_guard)와 같은 규칙 */
export function canRequestRevision(view: WorkflowView): GateCheck {
  if (!view.aApproved) return { ok: false, reason: '기획 승인된 기획서가 필요합니다.' };
  if (!view.result) return { ok: false, reason: '검토할 결과 패키지가 없습니다.' };
  if (view.bApproved) return { ok: false, reason: '이미 GitHub 업로드를 승인한 결과입니다.' };
  if (view.pendingRevision || view.resultRevised) return { ok: false, reason: '이 결과에는 이미 수정 요청을 보냈습니다. 새 결과를 기다리세요.' };
  return { ok: true };
}

/** Gemini 개발 결과인데 작업 브랜치를 못 올린 것(워크플로가 끝까지 못 감, v0.5.74). 요약에 '작업 브랜치:' 줄이 없다. */
export function resultWithoutBranch(result: Pick<ResultPackage, 'source' | 'summary'> | null | undefined): boolean {
  return !!result && result.source === 'gemini_actions_auto' && !/작업 브랜치:/.test(result.summary);
}

/** 오피스 캐릭터가 쓰는 v0.1 상태로 옮긴다. 실제 기록이 없는 단계는 대기로 둔다. */
export function officeStatus(stage: Stage, current: TaskStatus): TaskStatus {
  switch (stage) {
    case 'completed':
    case 'cancelled': // 취소한 업무는 끝난 목록에 머문다(v0.6.52: 단계 다시 맞추기가 '접수'로 되돌리던 것)
      return 'done';
    case 'dispatching':
    case 'executing':
      return 'in_progress';
    case 'github_approval_pending':
    case 'result_review':
    case 'deployment_approval_pending':
    case 'pr_review':
      return 'review';
    case 'integration_blocked':
    case 'failed':
    case 'rate_limited':
    case 'paused':
      return 'blocked';
    case 'received':
      return current;
    default:
      return 'queued';
  }
}

/** 결과 패키지 무결성 확인용 SHA-256(16진수). */
export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** 이 업무 PR 주소에 대한 최신 서버 확인. 배포 승인은 이것이 'CI 성공'(열린 PR 또는 병합됨)일 때만 된다(DB 0022와 같은 규칙). */
export function latestPrCheck(task: Task, data: WorkflowData): import('./workflow-types').PrCheck | null {
  const url = (task.prUrl ?? '').trim().replace(/\/$/, '');
  const mine = data.prChecks.filter((c) => c.taskId === task.id).sort((a, b) => b.checkedAt.localeCompare(a.checkedAt));
  const last = mine[0];
  return last && last.prUrl === url ? last : null;
}

export function prCheckPasses(check: import('./workflow-types').PrCheck | null): boolean {
  // v0.4.5: 병합은 배포 승인 뒤 서버가 한다. 병합 없이 닫힌 PR은 안 된다.
  return !!check && check.ciState === 'success' && (check.merged || check.prState === 'open');
}

/** 이 업무의 최신 운영 배포 기록 */
export function latestDeployment(task: Task, data: WorkflowData): import('./workflow-types').Deployment | null {
  return data.deployments.filter((d) => d.taskId === task.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
}
