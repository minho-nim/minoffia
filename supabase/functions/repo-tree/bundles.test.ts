import { expect, test } from 'vitest';
import { bundleIndex, requestedSkills } from './bundles';

test('완전한 꾸러미만 표시하고 원본 폴더와 대조한다', () => {
  const folders = new Map([['one', '.claude/skills/one'], ['two', '.claude/skills/two']]);
  const raw = JSON.stringify({ plugins: [
    { name: 'minoffia-core', skills: ['./.claude/skills/one'] },
    { name: 'minoffia-game', skills: ['./.claude/skills/two', './.claude/skills/three'] },
  ] });
  expect([...bundleIndex(raw, folders)]).toEqual([['one', 'core']]);
  expect(bundleIndex('', folders).size).toBe(0);
});

test('긴 꾸러미를 자르지 않고 한 번에 요청하며 범위 밖 요청은 거절한다', () => {
  const names = Array.from({ length: 67 }, (_, i) => 'skill-' + i);
  expect(requestedSkills([...names, names[0]].join(','), false)).toEqual(names);
  expect(requestedSkills(names.join(','), true)).toEqual([]);
  expect(requestedSkills('good,../bad', false)).toEqual([]);
  expect(requestedSkills([...names, ...names.map(s => 'x-' + s)].join(','), false)).toEqual([]);
});
