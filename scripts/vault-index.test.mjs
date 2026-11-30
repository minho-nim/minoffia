import { describe, expect, it } from 'vitest';
import { readVault, upsertSql } from './vault-index.mjs';

describe('LLM 위키 채우기(v0.8.25)', () => {
  it('보관함을 행으로 읽는다(제목·링크)', () => {
    const rows = readVault('.');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.path.endsWith('.md') && /^[0-9a-f]{40}$/.test(r.sha))).toBe(true);
  });
  it('SQL을 크기대로 나누고, 따옴표 충돌은 멈춘다', () => {
    const rows = Array.from({ length: 5 }, (_, i) => ({ path: `a${i}.md`, sha: 'x', title: 't', body: 'b'.repeat(100), links: [] }));
    expect(upsertSql(rows, 300)).toHaveLength(5);
    expect(upsertSql(rows)).toHaveLength(1);
    expect(upsertSql(rows)[0]).toContain('on conflict (owner_id, path)');
    expect(() => upsertSql([{ path: 'x.md', sha: 'x', title: '$vlt$', body: '', links: [] }])).toThrow();
  });
});
