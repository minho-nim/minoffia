import { describe, expect, it } from 'vitest';
import { facingAfterMove } from './movement';

describe('facingAfterMove', () => {
  it('가로 이동 방향에 맞춰 좌우 시선을 바꾼다', () => {
    expect(facingAfterMove(10, 9, 'right')).toBe('left');
    expect(facingAfterMove(10, 11, 'left')).toBe('right');
  });

  it('가로 이동이 없으면 마지막 시선을 유지한다', () => {
    expect(facingAfterMove(10, 10, 'left')).toBe('left');
    expect(facingAfterMove(10, 10, 'right')).toBe('right');
  });
});
