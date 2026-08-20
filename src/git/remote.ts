import type { RawCommit } from '../types.ts';

/**
 * Phân tích và trích xuất `owner/repo` từ chuỗi URL hoặc dạng shorthand
 * Ví dụ: "facebook/react" hoặc "https://github.com/facebook/react"
 */
export function parseGithubSlug(input: string): { owner: string; repo: string } | null {
  const clean = input.trim().replace(/\.git$/, '');
  const urlMatch = clean.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (urlMatch && urlMatch[1] && urlMatch[2]) {
    return { owner: urlMatch[1], repo: urlMatch[2] };
  }

  const slugParts = clean.split('/');
  if (slugParts.length === 2 && slugParts[0] && slugParts[1]) {
    return { owner: slugParts[0], repo: slugParts[1] };
  }

  return null;
}

/**
 * Đọc commit trực tiếp từ GitHub Public REST API không cần clone repo (T-080)
 */
export async function fetchGithubCommits(
  slug: string,
  year?: number
): Promise<RawCommit[]> {
  const parsed = parseGithubSlug(slug);
  if (!parsed) {
    throw new Error(`Định dạng repo GitHub không hợp lệ: "${slug}". Ví dụ đúng: "torvalds/linux" hoặc URL đầy đủ.`);
  }

  const { owner, repo } = parsed;
  const targetYear = year || new Date().getFullYear();
  const since = `${targetYear}-01-01T00:00:00Z`;
  const until = `${targetYear}-12-31T23:59:59Z`;

  const commits: RawCommit[] = [];
  let page = 1;
  const maxPages = 3; // Tối đa 300 commits để tránh rate-limit API

  while (page <= maxPages) {
    const url = `https://api.github.com/repos/${owner}/${repo}/commits?since=${since}&until=${until}&per_page=100&page=${page}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'tao-code-cli',
        Accept: 'application/vnd.github.v3+json',
      },
    });

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error(`Repo "${owner}/${repo}" không tồn tại hoặc là repo riêng tư.`);
      }
      if (res.status === 403) {
        throw new Error(`GitHub API bị giới hạn tần suất (Rate limit). Vui lòng thử lại sau.`);
      }
      throw new Error(`Lỗi khi gọi GitHub API: HTTP ${res.status}`);
    }

    const data = (await res.json()) as any[];
    if (!Array.isArray(data) || data.length === 0) {
      break;
    }

    for (const item of data) {
      const commitObj = item.commit;
      if (!commitObj) continue;

      const hash = item.sha || '';
      const author = commitObj.author?.name || item.author?.login || 'Ẩn danh';
      const email = commitObj.author?.email || '';
      const dateStr = commitObj.author?.date || '';
      const message = commitObj.message || '';

      const date = new Date(dateStr);
      if (isNaN(date.getTime())) continue;

      commits.push({
        hash,
        author,
        email,
        date,
        message,
        files: [], // API danh sách commit cơ bản không trả kèm files per commit
      });
    }

    if (data.length < 100) break;
    page++;
  }

  return commits;
}
