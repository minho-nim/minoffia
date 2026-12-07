import { describe, expect, it } from 'vitest';
import { nextTheme } from './theme';

describe('화면 밝기 버튼', () => {
  it('밝게 ↔ 어둡게 두 가지만 오간다', () => {
    expect(nextTheme('light')).toBe('dark');
    expect(nextTheme('dark')).toBe('light');
  });
});

describe('켤 때 깜빡임 막기', () => {
  it('index.html이 앱 코드보다 먼저 같은 저장 키로 화면 밝기를 단다', async () => {
    const html = (await import('../../index.html?raw')).default as string;
    const src = (await import('./theme.ts?raw')).default as string;
    const key = /const KEY = '([^']+)'/.exec(src)?.[1];
    expect(key).toBeTruthy();
    const inline = html.indexOf(`localStorage.getItem('${key}')`);
    expect(inline).toBeGreaterThan(-1);
    expect(inline).toBeLessThan(html.indexOf('/src/main.tsx'));
  });
});
