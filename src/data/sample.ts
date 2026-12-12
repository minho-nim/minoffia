import type { Snapshot, Task } from '../domain/types';
import type { AgentAssignment, Approval, PmPlan, ResultPackage, ResultReview, TaskSpec, WorkItem } from '../domain/workflow-types';
import { kstDay } from '../domain/usage';

/** 로컬 데모 첫 화면용 예시. 실제 저장소와 연결되어 있지 않다. */
export function sampleSnapshot(now: Date = new Date()): Snapshot {
  const at = (minAgo: number) => new Date(now.getTime() - minAgo * 60_000).toISOString();
  const projects = [
    { id: 'p-minlab', name: 'MinLab', repo: null, description: '개인 연구실 사이트', sample: true, createdAt: at(4000) },
    { id: 'p-musclemap', name: 'MuscleMap', repo: null, description: '운동 부위 기록 앱', sample: true, createdAt: at(3000) },
    { id: 'p-crossroads', name: 'Crossroads', repo: null, description: '친구들과 하는 선택지 게임', sample: true, createdAt: at(2000) },
  ];
  const t = (p: Partial<Task> & Pick<Task, 'id' | 'projectId' | 'title' | 'type' | 'assignee' | 'status' | 'routeReason'>): Task => ({
    description: '',
    requestedType: 'auto',
    priority: 'normal',
    dispatch: { state: 'none' },
    sample: true,
    createdAt: at(300),
    updatedAt: at(30),
    ...p,
  });
  const tasks: Task[] = [
    t({
      id: 's-1', projectId: 'p-musclemap', title: '부위별 기록 화면 구현', type: 'dev', assignee: 'codex', status: 'in_progress',
      description: '근육 부위를 누르면 오늘 기록이 열리게 한다.', routeReason: "키워드 '구현' → 개발 → Codex",
    }),
    t({
      id: 's-2', projectId: 'p-crossroads', title: '선택지 분기 구조 설계', type: 'planning', assignee: 'claude', status: 'queued',
      routeReason: "키워드 '설계', '구조' → 기획·설계 → Claude",
    }),
    t({
      id: 's-3', projectId: 'p-minlab', title: '메인 화면 도트 캐릭터 시안', type: 'design', assignee: 'studioA', status: 'review',
      routeReason: "키워드 '화면', '도트', '캐릭터' → UI·디자인 → Studio A",
    }),
    t({
      id: 's-4', projectId: 'p-minlab', title: '무료 호스팅 한도 비교 조사', type: 'research', assignee: 'studioA', status: 'blocked',
      routeReason: "키워드 '비교', '조사' → 리서치 → Studio A",
      dispatch: { state: 'none', error: 'Gemini 무료 한도 확인 필요. 내일 다시 전달.' },
    }),
    t({
      id: 's-5', projectId: 'p-musclemap', title: '로그인 회귀 테스트 점검', type: 'qa', assignee: 'ci', status: 'done',
      routeReason: "키워드 '테스트', '점검' → 검수·QA → 미노",
    }),
  ];
  const usage = [
    { id: 's-u1', agent: 'codex' as const, taskId: 's-1', kind: 'manual' as const, day: kstDay(now), createdAt: at(60) },
  ];
  // 예시: GPT 기획서가 붙어 기획 승인을 기다리는 업무 하나
  const specs: TaskSpec[] = [
    {
      id: 's-spec-1',
      taskId: 's-2',
      revision: 1,
      intent: 'change_request',
      planner: 'chatgpt_manual',
      userOriginalText: '선택지 분기 구조 설계',
      finalPrompt: '친구들과 하는 선택지 게임의 장면·선택지·결말 데이터 구조를 설계한다. 기존 화면은 바꾸지 않는다.',
      changeScope: 'src/story 데이터 구조, 문서',
      preserveConstraints: '기존 화면·저장 데이터 유지',
      testCriteria: 'npm test 통과, 예시 시나리오 3개 로딩',
      answer: '',
      createdAt: at(120),
    },
  ];
  // 예시(v0.8.50 하위 작업 지도): 기획 승인 → PM이 셋으로 나눔 → A 끝, B 진행, C는 B를 기다림(아직 배정 전)
  specs.push({
    id: 's-spec-2', taskId: 's-1', revision: 1, intent: 'change_request', planner: 'chatgpt_manual',
    userOriginalText: '근육 부위를 누르면 오늘 기록이 열리게 한다.', finalPrompt: '부위 고르기 → 기록 목록 → 화면 확인 순서로 만든다.',
    changeScope: 'src/body, src/log', preserveConstraints: '기록은 기기 안에만 저장', testCriteria: 'npm test 통과, 1400·400px 확인', answer: '', createdAt: at(200),
  });
  const approvals: Approval[] = [
    { id: 's-ap-1', taskId: 's-1', gate: 'A', decision: 'approved', approvedRevision: 1, previousRevision: null, workItemId: '', scope: {}, actor: 'owner', createdAt: at(190) },
  ];
  const item = (id: string, title: string, dependencies: string[]): WorkItem => ({
    id, title, goal: title, dependencies, assignee_preference: 'codex_primary', execution_mode: 'manual_handoff',
    acceptance_tests: [], preserve_constraints: [], attachment_refs: [], requires_execution_approval: false,
  });
  const plans: PmPlan[] = [{
    id: 's-plan-1', taskId: 's-1', planRevision: 1, approvedSpecRevision: 1, targetBaseRevision: 'main', source: 'manual', createdAt: at(180),
    plan: { task_id: 's-1', repository: '', target_base_revision: 'main', plan_revision: 1, status: 'planned', questions: [],
      work_items: [item('A', '부위 고르기', []), item('B', '기록 목록', ['A']), item('C', '화면 확인', ['B'])] },
  }];
  const asg = (workItemId: string, title: string, assignee: AgentAssignment['assignee'], dispatchStatus: AgentAssignment['dispatchStatus'], ago: number): AgentAssignment => ({
    id: `s-as-${workItemId}`, taskId: 's-1', planRevision: 1, workItemId, title, assignee, executionMode: 'manual_handoff', dispatchStatus,
    statusSource: dispatchStatus === 'ready' || dispatchStatus === 'proposed' ? 'none' : 'user_reported', providerExecutionId: null, providerTaskUrl: null, actualProviderStatus: '',
    startedAt: dispatchStatus === 'ready' || dispatchStatus === 'proposed' ? null : at(ago), lastVerifiedAt: null, updatedAt: at(ago),
  });
  // C는 Claude가 B를 기다림(v0.8.56 소유자 "데모에 말 꼬리 보이게"): 얼굴 버튼·사무실 창에 'Codex → Claude 넘김'이 보인다
  const assignments: AgentAssignment[] = [asg('A', '부위 고르기', 'codex', 'completed', 150), asg('B', '기록 목록', 'codex', 'started', 40), asg('C', '화면 확인', 'claude', 'proposed', 40)];
  const results: ResultPackage[] = [{
    id: 's-res-1', taskId: 's-1', revision: 1, planRevision: 1, workItemId: 'A', source: 'manual',
    summary: '부위 고르기 화면(BodyPicker) 완성, 시험 2개 통과\n쓴 스킬: ui-check, frontend-ui-engineering\n쓴 MCP: Playwright',
    diff: 'diff --git a/src/body/BodyPicker.tsx b/src/body/BodyPicker.tsx\n+export function BodyPicker() {}\n', testLog: 'npm test 통과', remainingIssues: '', sha256: '', createdAt: at(150),
  }];
  // A 결과는 이미 채점됨(데모를 열 때마다 '확인 필요' 알림이 뜨지 않게)
  const reviews: ResultReview[] = [{
    id: 's-rv-1', taskId: 's-1', resultRevision: 1, workItemId: 'A', assignee: 'codex', gates: [], score: null, total: null,
    verdict: 'pass', reasons: ['시험 2개 통과'], feedback: '', autoRedo: 0, judge: '규칙(데모)', createdAt: at(145),
  }];
  // 프로젝트에서 지켜야 할 것(v0.4.57): AI가 적어 둔 예시
  const projectRules = [
    { id: 'r-mm-1', projectId: 'p-musclemap', rule: '운동 기록은 기기 안에만 저장하고 서버로 보내지 않는다', source: 'spec' as const, taskId: null, createdAt: at(2500) },
    { id: 'r-mm-2', projectId: 'p-musclemap', rule: '모바일 400px에서 가로 넘침 없이 한 손으로 쓸 수 있게', source: 'plan' as const, taskId: null, createdAt: at(2400) },
  ];
  return { projects, tasks, usage, leave: [], projectRules, workflow: { specs, approvals, plans, assignments, results, revisionRequests: [], attachments: [], imageAnalyses: [], links: [], prChecks: [], deployments: [], clarifications: [], reviews } };
}
