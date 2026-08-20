import fs from 'fs';
import path from 'path';
import pc from 'picocolors';
import type { RawCommit, GitStats, TaoReport, RepoSummary, MultiRepoReport } from '../types.ts';
import { getGitCommits, calculateGitStats } from './parser.ts';
import { judgeStats } from '../engine/judge.ts';

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  'out',
  'target',
  'coverage',
  '.turbo',
  '.next',
  '.nuxt',
  '.cache',
  'vendor',
  '.svn',
  '.hg',
  '.idea',
  '.vscode',
]);

const WORKSPACE_BANNER = `
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮   ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE   🏮 🏮 🏮   ║
 ║         TỔNG HỢP TOÀN BỘ REPOSITORY TRONG NĂM            ║
 ╚══════════════════════════════════════════════════════════╝
`;

function getPicocolors(noColor: boolean) {
  return noColor
    ? {
        red: (s: any) => String(s),
        green: (s: any) => String(s),
        yellow: (s: any) => String(s),
        blue: (s: any) => String(s),
        magenta: (s: any) => String(s),
        cyan: (s: any) => String(s),
        bold: (s: any) => String(s),
        dim: (s: any) => String(s),
        italic: (s: any) => String(s),
        bgRed: (s: any) => String(s),
        bgYellow: (s: any) => String(s),
        bgBlue: (s: any) => String(s),
        bgCyan: (s: any) => String(s),
        white: (s: any) => String(s),
      }
    : pc;
}

/**
 * Tự động tìm kiếm tất cả các thư mục chứa .git trong một workspace/folder cha
 */
export async function findGitRepositories(
  rootDir: string,
  options?: { maxDepth?: number }
): Promise<string[]> {
  const maxDepth = options?.maxDepth ?? 4;
  const resolvedRoot = path.resolve(rootDir);
  const foundRepos = new Set<string>();

  if (!fs.existsSync(resolvedRoot)) {
    return [];
  }

  async function traverse(currentDir: string, depth: number) {
    if (depth > maxDepth) return;

    let entries: fs.Dirent[] = [];
    try {
      entries = await fs.promises.readdir(currentDir, { withFileTypes: true });
    } catch {
      return;
    }

    // Kiểm tra xem thư mục hiện tại có phải repo git không
    const hasGit = entries.some((e) => e.name === '.git');
    if (hasGit) {
      foundRepos.add(currentDir);
    }

    // Tiếp tục duyệt các thư mục con
    for (const entry of entries) {
      if (entry.isDirectory()) {
        const name = entry.name;
        if (name === '.git' || IGNORED_DIRS.has(name) || name.startsWith('.')) {
          continue;
        }
        const childPath = path.join(currentDir, name);
        await traverse(childPath, depth + 1);
      }
    }
  }

  await traverse(resolvedRoot, 0);
  return Array.from(foundRepos).sort();
}

/**
 * Quét và tổng hợp số liệu commit của tất cả các repo con trong workspace
 */
export async function scanWorkspaceRepositories(
  rootDir: string,
  options?: { year?: number; maxDepth?: number; author?: string }
): Promise<MultiRepoReport> {
  const resolvedRoot = path.resolve(rootDir);
  const targetYear = options?.year ?? new Date().getFullYear();
  const repoPaths = await findGitRepositories(resolvedRoot, { maxDepth: options?.maxDepth });

  const allCommits: RawCommit[] = [];
  const repoSummaries: RepoSummary[] = [];

  for (const rPath of repoPaths) {
    const repoName = path.basename(rPath);
    let commits: RawCommit[] = [];
    try {
      commits = await getGitCommits(rPath, {
        year: targetYear,
        author: options?.author,
      });
    } catch {
      commits = [];
    }

    const stats = calculateGitStats(commits, repoName, targetYear, options?.author);
    const report = judgeStats(stats);

    repoSummaries.push({
      repoPath: rPath,
      repoName,
      stats,
      report,
    });

    allCommits.push(...commits);
  }

  const workspaceName = path.basename(resolvedRoot) || 'Workspace';
  const overallStats = calculateGitStats(
    allCommits,
    `Workspace: ${workspaceName}`,
    targetYear,
    options?.author
  );

  // Tìm các danh hiệu nổi bật giữa các Repo
  let mostActiveRepo: { repoName: string; count: number } | null = null;
  let mostLateNightRepo: { repoName: string; count: number } | null = null;
  let mostWeekendRepo: { repoName: string; count: number } | null = null;
  let longestStreakRepo: { repoName: string; streak: number } | null = null;

  for (const rep of repoSummaries) {
    if (rep.stats.totalCommits > 0) {
      if (!mostActiveRepo || rep.stats.totalCommits > mostActiveRepo.count) {
        mostActiveRepo = { repoName: rep.repoName, count: rep.stats.totalCommits };
      }
    }
    if (rep.stats.lateNightCommits > 0) {
      if (!mostLateNightRepo || rep.stats.lateNightCommits > mostLateNightRepo.count) {
        mostLateNightRepo = { repoName: rep.repoName, count: rep.stats.lateNightCommits };
      }
    }
    if (rep.stats.weekendCommits > 0) {
      if (!mostWeekendRepo || rep.stats.weekendCommits > mostWeekendRepo.count) {
        mostWeekendRepo = { repoName: rep.repoName, count: rep.stats.weekendCommits };
      }
    }
    if (rep.stats.longestStreakDays > 0) {
      if (!longestStreakRepo || rep.stats.longestStreakDays > longestStreakRepo.streak) {
        longestStreakRepo = { repoName: rep.repoName, streak: rep.stats.longestStreakDays };
      }
    }
  }

  // Sắp xếp các repo giảm dần theo số lượng commit
  repoSummaries.sort((a, b) => b.stats.totalCommits - a.stats.totalCommits);

  const openingPoem = [
    `🏮 ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE — NĂM ${targetYear} 🏮`,
    `Thư mục gốc: ${workspaceName} | Tổng số dự án: ${repoSummaries.length} Repos`,
    '',
    'Muôn dặm repo trải khắp cùng,',
    'Táo quân gom sớ luận anh hùng.',
    `Tổng ${allCommits.length} commit trong năm cũ,`,
    'Tấu trình Ngọc Đế rạng uy phong!',
  ];

  const closingPoem = [
    'Toàn thể dự án vững tay chèo,',
    'Năm mới sang trang, vượt hiểm nghèo!',
    'Repo mượt mà không lỗi vặt,',
    'Dự án thành công, lộc tới tấp! 🧧🚀',
  ];

  return {
    rootDir: resolvedRoot,
    year: targetYear,
    totalRepositories: repoSummaries.length,
    totalCommits: allCommits.length,
    totalActiveDays: overallStats.activeDaysCount,
    mostActiveRepo,
    mostLateNightRepo,
    mostWeekendRepo,
    longestStreakRepo,
    primaryDomain: overallStats.primaryDomain,
    repositories: repoSummaries,
    overallStats,
    openingPoem,
    closingPoem,
    generatedAt: new Date(),
  };
}

/**
 * Render báo cáo tổng hợp Multi-Repo ra giao diện Terminal
 */
export function renderMultiRepoReport(report: MultiRepoReport, noColor: boolean = false): string {
  const c = getPicocolors(noColor);
  const lines: string[] = [];
  const divider = '─'.repeat(58);

  // 1. Header Banner
  lines.push(c.yellow(WORKSPACE_BANNER));

  // 2. Sớ tâu khai mạc
  lines.push(c.cyan(`┌${divider}`));
  for (const p of report.openingPoem) {
    if (p.startsWith('🏮')) {
      lines.push(`${c.cyan('│')} ${c.bold(c.yellow(p))}`);
    } else if (p.startsWith('Thư mục')) {
      lines.push(`${c.cyan('│')} ${c.dim(p)}`);
    } else if (p.length === 0) {
      lines.push(c.cyan('│'));
    } else {
      lines.push(`${c.cyan('│')} ${c.italic(c.magenta(p))}`);
    }
  }
  lines.push(c.cyan(`└${divider}`));
  lines.push('');

  // 3. Khối Thống kê Tổng quan Workspace
  const s = report.overallStats;
  lines.push(c.bold(c.green('🌐 TỔNG QUAN HỆ SINH THÁI WORKSPACE:')));
  lines.push(`  • Tổng số Repository:    ${c.bold(c.yellow(report.totalRepositories))} dự án`);
  lines.push(`  • Tổng số Commit cả năm:  ${c.bold(c.yellow(report.totalCommits))} commits`);
  lines.push(`  • Tổng số ngày active:    ${c.bold(c.blue(`${report.totalActiveDays} ngày`))}`);
  lines.push(
    `  • Cày đêm toàn hệ thống:  ${c.bold(
      s.lateNightCommits > 0 ? c.red(s.lateNightCommits) : c.green(0)
    )} commit (${Math.round(s.lateNightRatio * 100)}%)`
  );
  lines.push(
    `  • Cày cuối tuần:          ${c.bold(
      s.weekendCommits > 0 ? c.yellow(s.weekendCommits) : c.green(0)
    )} commit (${Math.round(s.weekendRatio * 100)}%)`
  );
  lines.push(`  • Lĩnh vực chủ đạo:       ${c.bold(c.magenta(report.primaryDomain?.toUpperCase() || 'GENERAL'))}`);
  lines.push('');

  // 4. Bảng phong tặng vinh danh Repo Tiêu Biểu
  lines.push(c.bold(c.yellow('🏆 BẢNG VÀNG SẮC PHONG REPOSITORY:')));
  lines.push('');

  if (report.mostActiveRepo) {
    lines.push(
      `  🥇 ${c.bold(c.yellow('Repo Năng Nổ Nhất:'))}   ${c.bold(c.white(report.mostActiveRepo.repoName))} (${c.yellow(
        `${report.mostActiveRepo.count} commits`
      )})`
    );
  }
  if (report.mostLateNightRepo) {
    lines.push(
      `  🦉 ${c.bold(c.red('Repo Cú Đêm Nhất:'))}     ${c.bold(c.white(report.mostLateNightRepo.repoName))} (${c.red(
        `${report.mostLateNightRepo.count} late night`
      )})`
    );
  }
  if (report.mostWeekendRepo) {
    lines.push(
      `  ⚔️ ${c.bold(c.cyan('Repo Cày Cuối Tuần:'))}   ${c.bold(c.white(report.mostWeekendRepo.repoName))} (${c.cyan(
        `${report.mostWeekendRepo.count} weekend`
      )})`
    );
  }
  if (report.longestStreakRepo) {
    lines.push(
      `  🐝 ${c.bold(c.green('Repo Bền Bỉ Nhất:'))}     ${c.bold(c.white(report.longestStreakRepo.repoName))} (${c.green(
        `Streak ${report.longestStreakRepo.streak} ngày`
      )})`
    );
  }
  lines.push('');

  // 5. Danh sách chi tiết từng Repository
  lines.push(c.bold(c.cyan('📂 CHI TIẾT TỪNG REPOSITORY TRONG WORKSPACE:')));
  lines.push('');

  if (report.repositories.length === 0) {
    lines.push(c.dim('  (Không tìm thấy repository git nào trong thư mục)'));
  } else {
    report.repositories.forEach((repo, idx) => {
      const percentage =
        report.totalCommits > 0
          ? Math.round((repo.stats.totalCommits / report.totalCommits) * 100)
          : 0;
      const topTitle = repo.report.titles[0];

      lines.push(
        `  ${c.bold(c.yellow(`[${idx + 1}]`))} ${c.bold(c.white(repo.repoName))} — ${c.yellow(
          `${repo.stats.totalCommits} commits`
        )} (${c.green(`${percentage}%`)})`
      );

      if (topTitle) {
        lines.push(`      👑 Sắc phong: ${c.bold(c.magenta(topTitle.name))} — ${c.italic(c.dim(`"${topTitle.tagline}"`))}`);
      }

      const highlights: string[] = [];
      if (repo.stats.lateNightCommits > 0) highlights.push(`🦉 ${repo.stats.lateNightCommits} đêm`);
      if (repo.stats.weekendCommits > 0) highlights.push(`⚔️ ${repo.stats.weekendCommits} cuối tuần`);
      if (repo.stats.longestStreakDays > 1) highlights.push(`🐝 Streak ${repo.stats.longestStreakDays} ngày`);
      if (repo.stats.primaryDomain && repo.stats.primaryDomain !== 'general') {
        highlights.push(`💻 ${repo.stats.primaryDomain}`);
      }

      if (highlights.length > 0) {
        lines.push(`      ⚡ Thống kê: ${c.dim(highlights.join(' | '))}`);
      }
      lines.push('');
    });
  }

  // 6. Lời chúc bế mạc
  lines.push(c.yellow(`╔${divider}`));
  for (const p of report.closingPoem) {
    lines.push(`${c.yellow('║')} ${c.italic(c.green(p))}`);
  }
  lines.push(c.yellow(`╚${divider}`));
  lines.push('');

  return lines.join('\n');
}
