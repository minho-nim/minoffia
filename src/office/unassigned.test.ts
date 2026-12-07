import { describe, expect, it } from 'vitest';
import { unassignedCharacters } from './unassigned';
import { AGENT_SKINS, SPARE_GROUPS, skinUrl, validSkin } from './skins';

describe('미배정 캐릭터', () => {
  it('서 있는 그림이 있는 묶음만, 정한 순서대로', () => {
    const list = unassignedCharacters((name, frame) => (name === 'game1' ? null : `${name}-${frame}`));
    expect(list.map((c) => c.id)).toEqual(['silver', 'whiteribbon', 'braids', 'ashbrown', 'pinkglasses']);
    expect(list[0]).toMatchObject({ skin: 'oldmino', stand: 'oldmino-stand', walk: 'oldmino-walk' });
  });
  it('저장소의 실제 그림 6묶음', () => {
    expect(unassignedCharacters().map((c) => c.id)).toEqual(['silver', 'whitebob', 'whiteribbon', 'braids', 'ashbrown', 'pinkglasses']);
  });
});

describe('스킨', () => {
  it('기본 그림이 아닌 스킨은 모두 그림 파일이 있다', () => {
    const names = [...Object.values(AGENT_SKINS).flatMap((s) => s.slice(1)), ...SPARE_GROUPS.flatMap((g) => g.skins)];
    for (const n of names) {
      expect(skinUrl(n, 'stand'), n).toBeTruthy();
      expect(skinUrl(n, 'walk'), n).toBeTruthy();
    }
  });
  it('그 묶음에 없는 스킨은 받지 않는다', () => {
    expect(validSkin('mina', 'mina-winter')).toBe(true);
    expect(validSkin('mina', 'game5')).toBe(false);
    expect(validSkin('silver', 'game4')).toBe(true);
    expect(validSkin('nope', 'game4')).toBe(false);
  });
});
