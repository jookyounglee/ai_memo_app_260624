'use server'

import { GoogleGenAI } from '@google/genai'

const MAX_CONTENT_LENGTH = 8000

export async function summarizeMemo(
  title: string,
  content: string
): Promise<{ summary: string } | { error: string }> {
  if (!process.env.GEMINI_API_KEY) {
    return { error: 'GEMINI_API_KEY가 설정되지 않았습니다. .env.local 파일을 확인하세요.' }
  }

  if (!title || !content || content.trim().length === 0) {
    return { error: '제목과 내용은 필수 항목입니다.' }
  }

  const truncatedContent =
    content.length > MAX_CONTENT_LENGTH
      ? content.slice(0, MAX_CONTENT_LENGTH) + '...'
      : content

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite',
      contents: `제목: ${title}\n\n내용:\n${truncatedContent}`,
      config: {
        systemInstruction:
          '당신은 메모 요약 전문가입니다. 핵심 내용을 3~5문장의 한국어로 간결하게 요약하세요. 마크다운 문법은 제거하고 순수 텍스트로 작성하세요.',
        temperature: 0.3,
        maxOutputTokens: 300,
      },
    })

    const summary = response.text
    if (!summary) {
      return { error: '요약 결과를 가져오지 못했습니다.' }
    }

    return { summary }
  } catch (err) {
    console.error('[summarizeMemo] Gemini API 오류:', err)
    return { error: 'AI 요약 생성 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' }
  }
}
