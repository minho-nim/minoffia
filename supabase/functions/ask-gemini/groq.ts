// Gemini가 막힐 때 예비 AI(v0.8.24, 소유자 "무료 API 검토 → 전부 ㄱ"): Groq 무료(OpenAI 호환 API). 서버 비밀값 GROQ_API_KEY가 있을 때만 켜진다.
// 글만(사진·영상·문서 첨부는 Gemini만), Gemini가 한도(429)·서버 오류(500·503)로 모두 실패했을 때만 한 번 부른다. 키는 서버에만 있고 화면에 내려가지 않는다.
export const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
export const GROQ_MODEL = 'llama-3.3-70b-versatile';
/** 예비로 넘길 Gemini 실패 */
export const fallbackWorthy = (status: number) => status === 429 || status === 500 || status === 503;

export function groqBody(system: string, history: { role: 'user' | 'model'; text: string }[], question: string, model = GROQ_MODEL, maxTokens = 2048) {
  return {
    model,
    temperature: 0.4,
    max_tokens: maxTokens,
    messages: [
      { role: 'system', content: system.slice(0, 20000) },
      ...history.slice(-12).map((h) => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.text.slice(0, 4000) })),
      { role: 'user', content: question.slice(0, 40000) },
    ],
  };
}

export function groqText(data: unknown): string {
  const d = data as { choices?: { message?: { content?: unknown } }[] };
  const t = d?.choices?.[0]?.message?.content;
  return typeof t === 'string' ? t.trim() : '';
}
