import type { GitStats, TaoTitle, TaoReport, TitleId } from '../types.ts';
import { TITLE_TEMPLATES } from './templates.ts';

/**
 * Đánh giá thống kê git và chọn danh hiệu Táo phù hợp nhất
 */
export function judgeStats(stats: GitStats): TaoReport {
  const titles: TaoTitle[] = [];

  // 1. Trường hợp đặc biệt: Repo quá ít commit (< 5)
  if (stats.totalCommits < 5) {
    titles.push(TITLE_TEMPLATES.TAO_TAP_SU(stats));
    return buildReport(stats, titles);
  }

  const candidateScores: { id: TitleId; score: number }[] = [];

  // Đêm khuya: > 15% hoặc > 10 commit
  if (stats.lateNightRatio >= 0.15 || stats.lateNightCommits >= 10) {
    candidateScores.push({
      id: 'TAO_DEM_KHUYA',
      score: stats.lateNightRatio * 150 + stats.lateNightCommits * 2,
    });
  }

  // Cuối tuần: > 25% hoặc > 15 commit
  if (stats.weekendRatio >= 0.25 || stats.weekendCommits >= 15) {
    candidateScores.push({
      id: 'TAO_CUOI_TUAN',
      score: stats.weekendRatio * 130 + stats.weekendCommits * 2,
    });
  }

  // Cộc lốc: > 20% commit lười
  if (stats.lazyRatio >= 0.2 || stats.lazyCommits >= 10) {
    candidateScores.push({
      id: 'TAO_MESSAGE_COC_LOC',
      score: stats.lazyRatio * 140 + stats.lazyCommits * 2,
    });
  }

  // Cần cù: streak >= 5 ngày
  if (stats.longestStreakDays >= 5) {
    candidateScores.push({
      id: 'TAO_CAN_CU',
      score: stats.longestStreakDays * 12,
    });
  }

  // Bộc phát: 1 ngày chiếm > 30% tổng commit của năm
  if (stats.totalCommits > 10 && stats.mostActiveDay.count / stats.totalCommits >= 0.3) {
    candidateScores.push({
      id: 'TAO_BOC_PHAT',
      score: (stats.mostActiveDay.count / stats.totalCommits) * 100,
    });
  }

  // Domain Táo (nếu có xác định)
  if (stats.primaryDomain === 'frontend') {
    candidateScores.push({ id: 'TAO_FRONTEND', score: 65 });
  } else if (stats.primaryDomain === 'backend') {
    candidateScores.push({ id: 'TAO_BACKEND', score: 65 });
  } else if (stats.primaryDomain === 'devops') {
    candidateScores.push({ id: 'TAO_DEVOPS', score: 65 });
  }

  // Sắp xếp theo điểm số cao nhất
  candidateScores.sort((a, b) => b.score - a.score);

  // Chọn 1 đến tối đa 3 danh hiệu tiêu biểu nhất
  const selectedIds = candidateScores.slice(0, 3).map((c) => c.id);

  // Nếu không rơi vào tiêu chí nào đặc biệt -> mặc định Táo Cần Cù hoặc Táo Vá Lỗi
  if (selectedIds.length === 0) {
    selectedIds.push('TAO_VA_LOI');
  }

  for (const id of selectedIds) {
    const compiler = TITLE_TEMPLATES[id];
    if (compiler) {
      titles.push(compiler(stats));
    }
  }

  return buildReport(stats, titles);
}

function buildReport(stats: GitStats, titles: TaoTitle[]): TaoReport {
  const authorDisplay = stats.authorName || 'Đồng chí Lập trình viên';
  const openingPoem = [
    `🏮 BÁO CÁO TÁO QUÂN — NĂM ${stats.targetYear} 🏮`,
    `Repo: ${stats.repoName} | Thần quân: ${authorDisplay}`,
    '',
    'Tâu Thượng Đế tối cao ngự trị,',
    'Thần Táo Code nay quỳ kính cẩn.',
    `Tròn một năm ${stats.totalCommits} lần git commit,`,
    'Từng dòng code luận chuyện phân minh!',
  ];

  const closingPoem = [
    'Lời tâu đã cạn, sớ đã dâng xong,',
    'Kính chúc sang năm bug hoá rồng!',
    'Pipeline xanh ngát, deploy mượt,',
    'Lương thưởng gấp năm, thỏa ước mong! 🧧',
  ];

  return {
    repoName: stats.repoName,
    year: stats.targetYear,
    author: authorDisplay,
    stats,
    titles,
    openingPoem,
    closingPoem,
    generatedAt: new Date(),
  };
}
