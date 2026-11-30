import { describe, expect, it } from 'vitest';
import { fallbackWorthy, groqBody, groqText } from './groq';

describe('Groq 예비', () => {
  it('한도·서버 오류일 때만 넘긴다', () => {
    expect([429, 500, 503].every(fallbackWorthy)).toBe(true);
    expect([400, 401, 403, 404].some(fallbackWorthy)).toBe(false);
  });
  it('요청 모양: 시스템 → 지난 대화(assistant로) → 질문', () => {
    const b = groqBody('규칙', [{ role: 'user', text: '안녕' }, { role: 'model', text: '네' }], '질문');
    expect(b.messages.map((m) => m.role)).toEqual(['system', 'user', 'assistant', 'user']);
    expect(b.messages.at(-1)!.content).toBe('질문');
  });
  it('답 꺼내기', () => {
    expect(groqText({ choices: [{ message: { content: ' 답 ' } }] })).toBe('답');
    expect(groqText({})).toBe('');
  });
});
