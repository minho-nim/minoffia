// 미배정 캐릭터(2026-11-02, 소유자): 아직 연결된 AI가 없는 예비 캐릭터. 기본은 사무실에 안 나오고 팀 관리 탭에만 보인다.
// 2026-12 새 그림: 비슷한 얼굴끼리 묶음(SPARE_GROUPS)으로, 팀 탭에서 '사무실에 세우기'를 켜면 가로 복도에 선다.
// 새 AI를 연결할 때 묶음의 그림을 characters/<id>-stand|walk.png로 옮기고 agents.ts에 그 AI를 더한다.
import { currentSkin, skinUrl, SPARE_GROUPS } from './skins';

export interface UnassignedCharacter {
  id: string;
  /** 캐릭터 설명 */
  label: string;
  /** 고른 스킨 이름 */
  skin: string;
  skins: string[];
  stand: string;
  walk: string | null;
}

export function unassignedCharacters(url: (name: string, frame: 'stand' | 'walk') => string | null = skinUrl): UnassignedCharacter[] {
  return SPARE_GROUPS.map((g) => {
    const skin = currentSkin(g.id);
    const stand = url(skin, 'stand') ?? '';
    const walk = url(skin, 'walk');
    return { id: g.id, label: g.label, skin, skins: g.skins, stand, walk: walk && walk !== stand ? walk : null };
  }).filter((c) => c.stand);
}
