import { describe, expect, it } from 'vitest';
import { clampNav, NAV_DEFAULT, NAV_MAX, NAV_MIN } from './LeftNav';

describe('왼쪽 목록 넓이(v0.8.64)', () => {
  it('200~480px 안으로, 이상한 값은 처음 넓이', () => {
    expect(clampNav(100)).toBe(NAV_MIN);
    expect(clampNav(900)).toBe(NAV_MAX);
    expect(clampNav(301.6)).toBe(302);
    expect(clampNav(Number('abc'))).toBe(NAV_DEFAULT);
  });
});
