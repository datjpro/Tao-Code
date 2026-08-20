import type { GitStats, TaoTitle, TaoReport, TitleId } from '../types.ts';
import { TITLE_TEMPLATES } from './templates.ts';

/**
 * Đánh giá thống kê git và chọn danh hiệu Táo phù hợp nhất
 */
export function judgeStats(stats: GitStats): TaoReport {
  const titles: TaoTitle[] = [];

  // T-022: Xử lý trường hợp thiếu dữ liệu / repo mới (< 5 commit)
  if (stats.totalCommits < 5) {
    titles.push(TITLE_TEMPLATES.TAO_TAP_SU(stats));
    return buildReport(stats, titles);
  }

  const candidateScores: { id: TitleId; score: number }[] = [];

  // 1. Cú đêm: > 15% hoặc > 8 commit trong khung 0h-5h
  if (stats.lateNightRatio >= 0.15 || stats.lateNightCommits >= 8) {
    candidateScores.push({
      id: 'TAO_DEM_KHUYA',
      score: stats.lateNightRatio * 150 + stats.lateNightCommits * 2,
    });
  }

  // 2. Cuối tuần: > 25% hoặc > 10 commit vào Thứ 7/Chủ nhật
  if (stats.weekendRatio >= 0.25 || stats.weekendCommits >= 10) {
    candidateScores.push({
      id: 'TAO_CUOI_TUAN',
      score: stats.weekendRatio * 130 + stats.weekendCommits * 2,
    });
  }

  // 3. Cộc lốc: > 20% commit lười (<10 ký tự hoặc "fix", "wip"...)
  if (stats.lazyRatio >= 0.2 || stats.lazyCommits >= 8) {
    candidateScores.push({
      id: 'TAO_MESSAGE_COC_LOC',
      score: stats.lazyRatio * 140 + stats.lazyCommits * 2,
    });
  }

  // 4. Deploy chiều thứ 6 (T-070)
  if (stats.fridayAfternoonCommits >= 3 || stats.fridayAfternoonRatio >= 0.08) {
    candidateScores.push({
      id: 'TAO_THU_SAU_MAU_CHAY',
      score: stats.fridayAfternoonRatio * 160 + stats.fridayAfternoonCommits * 4,
    });
  }

  // 5. Huyết áp cao / Than thở (T-071)
  if (stats.rageCommits >= 2 || stats.rageRatio >= 0.04) {
    candidateScores.push({
      id: 'TAO_HUYET_AP_CAO',
      score: stats.rageRatio * 200 + stats.rageCommits * 6,
    });
  }

  // 6. Quăng bom cụm (T-072)
  if (stats.megaPushCommits >= 2) {
    candidateScores.push({
      id: 'TAO_BOM_CUM',
      score: stats.megaPushCommits * 30,
    });
  }

  // 7. Cần cù: streak >= 4 ngày
  if (stats.longestStreakDays >= 4) {
    candidateScores.push({
      id: 'TAO_CAN_CU',
      score: stats.longestStreakDays * 15,
    });
  }

  // 8. Bộc phát: 1 ngày chiếm > 30% tổng commit của năm
  if (stats.totalCommits >= 10 && stats.mostActiveDay.count / stats.totalCommits >= 0.3) {
    candidateScores.push({
      id: 'TAO_BOC_PHAT',
      score: (stats.mostActiveDay.count / stats.totalCommits) * 120,
    });
  }

  // 9. Domain Táo theo file extension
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

  // Nếu không rơi vào tiêu chí nào đặc biệt -> mặc định Táo Vá Lỗi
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
