import type { GitStats, TaoReport } from '../types.ts';

export interface OllamaGenerateResponse {
  response?: string;
  done?: boolean;
}

/**
 * Thử gọi Ollama local để sinh thơ Táo Quân ngẫu hứng bằng AI
 * Nếu Ollama không phản hồi hoặc gặp lỗi, tự động trả về null để fallback về template chuẩn
 */
export async function generateAiPoem(
  stats: GitStats,
  ollamaUrl: string = 'http://localhost:11434',
  model: string = 'qwen2.5-coder'
): Promise<string[] | null> {
  const prompt = `Bạn là Táo Quân báo cáo Ngọc Hoàng trong buổi chầu cuối năm về một lập trình viên.
Dưới đây là số liệu git trong năm ${stats.targetYear} của repo "${stats.repoName}":
- Tổng số commit: ${stats.totalCommits}
- Commit đêm khuya (0h - 5h): ${stats.lateNightCommits} (${Math.round(stats.lateNightRatio * 100)}%)
- Commit cuối tuần: ${stats.weekendCommits} (${Math.round(stats.weekendRatio * 100)}%)
- Commit message cộc lốc (<10 ký tự): ${stats.lazyCommits} (${Math.round(stats.lazyRatio * 100)}%)
- Chuỗi streak dài nhất: ${stats.longestStreakDays} ngày liên tiếp
- Message ngắn nhất: "${stats.shortestMessage}"
- Message dài nhất: "${stats.longestMessage.slice(0, 40)}"

Hãy viết đúng 4-6 câu thơ vè hoặc lục bát tiếng Việt hài hước, châm biếm nhẹ nhàng, có vần điệu.
Chỉ trả về các dòng thơ tiếng Việt, không giải thích gì thêm.`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4s timeout

    const res = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as OllamaGenerateResponse;
    if (data.response && data.response.trim()) {
      const lines = data.response
        .split('\n')
        .map((l) => l.trim().replace(/^[-*•0-9.)\s]+/, ''))
        .filter((l) => l.length > 0);
      return lines.length >= 2 ? lines : null;
    }

    return null;
  } catch {
    // Ollama offline hoặc timeout -> graceful fallback
    return null;
  }
}
