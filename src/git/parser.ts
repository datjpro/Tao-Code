import type { RawCommit, GitStats, TeamReport, TeamMemberReport } from '../types.ts';
import { judgeStats } from '../engine/judge.ts';

const COMMIT_DELIMITER = '===COMMIT_TAO_START===';
const MSG_DELIMITER = '===MSG_TAO_END===';

/**
 * Phân tích chuỗi output từ git log thành danh sách RawCommit có cấu trúc
 */
export function parseGitLogOutput(output: string): RawCommit[] {
  if (!output || !output.trim()) {
    return [];
  }

  const rawBlocks = output.split(COMMIT_DELIMITER).filter((b) => b.trim().length > 0);
  const commits: RawCommit[] = [];

  for (const block of rawBlocks) {
    const parts = block.split(MSG_DELIMITER);
    const headerAndMsg = parts[0] || '';
    const filesPart = parts[1] || '';

    const lines = headerAndMsg.trim().split('\n');
    if (lines.length < 4) continue;

    const hash = lines[0]?.trim() || '';
    const author = lines[1]?.trim() || '';
    const email = lines[2]?.trim() || '';
    const dateStr = lines[3]?.trim() || '';
    const message = lines.slice(4).join('\n').trim();

    // Giữ nguyên wall-clock time của tác giả khi commit để phản ánh đúng nhịp sinh học
    // bất kể máy runner hay CI đang chạy ở múi giờ nào
    const cleanDateStr = dateStr.includes('T') ? dateStr.replace(/([+-]\d{2}:\d{2}|Z)$/, '') : dateStr;
    const date = new Date(cleanDateStr);
    if (isNaN(date.getTime())) continue;

    const files = filesPart
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    commits.push({
      hash,
      author,
      email,
      date,
      message,
      files,
    });
  }

  return commits;
}

/**
 * Lấy danh sách commit từ git log bằng Bun.spawn
 */
export async function getGitCommits(
  repoPath: string,
  options?: { year?: number; author?: string }
): Promise<RawCommit[]> {
  const args = [
    'log',
    `--format=${COMMIT_DELIMITER}%n%H%n%an%n%ae%n%aI%n%B%n${MSG_DELIMITER}`,
    '--name-only',
  ];

  if (options?.year) {
    args.push(`--since=${options.year}-01-01T00:00:00`);
    args.push(`--until=${options.year}-12-31T23:59:59`);
  }

  if (options?.author) {
    args.push(`--author=${options.author}`);
  }

  const proc = Bun.spawn(['git', ...args], {
    cwd: repoPath,
    stdout: 'pipe',
    stderr: 'pipe',
  });

  const [stdout, stderr] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
  ]);

  const exitCode = await proc.exited;
  if (exitCode !== 0) {
    if (stderr.includes('does not have any commits') || stderr.includes('fatal: your current branch')) {
      return [];
    }
    throw new Error(stderr.trim() || `Git exited with code ${exitCode}`);
  }

  return parseGitLogOutput(stdout);
}

const LAZY_MESSAGE_REGEX =
  /^(fix|fixed|bugfix|hotfix|wip|update|updates|updated|temp|asdf|test|ok|done|clean|revert|\.+|\s*)$/i;

const RAGE_MESSAGE_REGEX =
  /(fuck|shit|damn|wtf|wth|die|hate|god please|why|pls|cuu toi|toang|cay|sao lai the nay|khoc|met moi|chet tiet|tuc|buc minh|aaaa)/i;

/**
 * Phân loại domain chính từ thống kê extension file
 */
export function determineDomain(extensions: Record<string, number>): GitStats['primaryDomain'] {
  const frontendExts = new Set(['ts', 'tsx', 'js', 'jsx', 'vue', 'svelte', 'css', 'scss', 'sass', 'less', 'html', 'svg']);
  const backendExts = new Set(['go', 'rs', 'py', 'java', 'c', 'cpp', 'cs', 'rb', 'php', 'sql', 'kt', 'scala', 'proto']);
  const devopsExts = new Set(['yaml', 'yml', 'json', 'toml', 'dockerfile', 'sh', 'bash', 'zsh', 'bat', 'ps1', 'tf', 'hcl', 'env', 'conf']);

  let feCount = 0;
  let beCount = 0;
  let devopsCount = 0;

  for (const [ext, count] of Object.entries(extensions)) {
    const cleanExt = ext.toLowerCase();
    if (frontendExts.has(cleanExt)) feCount += count;
    else if (backendExts.has(cleanExt)) beCount += count;
    else if (devopsExts.has(cleanExt)) devopsCount += count;
  }

  const total = feCount + beCount + devopsCount;
  if (total === 0) return 'general';

  const feRatio = feCount / total;
  const beRatio = beCount / total;
  const devopsRatio = devopsCount / total;

  if (feRatio >= 0.65) return 'frontend';
  if (beRatio >= 0.65) return 'backend';
  if (devopsRatio >= 0.65) return 'devops';

  if (feCount > 0 && beCount > 0 && Math.abs(feRatio - beRatio) < 0.3) {
    return 'fullstack';
  }

  if (feRatio > beRatio && feRatio > devopsRatio) return 'frontend';
  if (beRatio > feRatio && beRatio > devopsRatio) return 'backend';
  if (devopsRatio > feRatio && devopsRatio > beRatio) return 'devops';

  return 'general';
}

/**
 * Phân tích và tính toán các chỉ số thống kê từ danh sách commit
 */
export function calculateGitStats(
  commits: RawCommit[],
  repoName: string,
  targetYear: number,
  authorName?: string
): GitStats {
  const hourlyDistribution = new Array(24).fill(0);
  let lateNightCommits = 0;
  let weekendCommits = 0;
  let weekdayCommits = 0;
  let fridayAfternoonCommits = 0;
  let lazyCommits = 0;
  let rageCommits = 0;
  let megaPushCommits = 0;
  let totalLength = 0;

  let shortestMessage = '';
  let longestMessage = '';

  const dayMap = new Map<string, number>();
  const fileCountMap = new Map<string, number>();
  const extensionMap: Record<string, number> = {};

  for (const commit of commits) {
    const hour = commit.date.getHours();
    hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1;

    // Đêm khuya: 0h -> 5h sáng
    if (hour >= 0 && hour <= 5) {
      lateNightCommits++;
    }

    // Cuối tuần: Chủ nhật (0) và Thứ 7 (6)
    const dayOfWeek = commit.date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      weekendCommits++;
    } else {
      weekdayCommits++;
    }

    // Thứ 6 máu chảy về tim: Thứ 6 (5), từ 16h trở đi
    if (dayOfWeek === 5 && hour >= 16) {
      fridayAfternoonCommits++;
    }

    // Phân tích message & cảm xúc
    const msg = commit.message.trim();
    totalLength += msg.length;

    if (msg.length < 10 || LAZY_MESSAGE_REGEX.test(msg)) {
      lazyCommits++;
    }

    if (RAGE_MESSAGE_REGEX.test(msg)) {
      rageCommits++;
    }

    if (commit.files.length >= 20) {
      megaPushCommits++;
    }

    if (!shortestMessage || (msg.length > 0 && msg.length < shortestMessage.length)) {
      shortestMessage = msg;
    }
    if (msg.length > longestMessage.length) {
      longestMessage = msg;
    }

    // Phân tích ngày active
    const dayKey = commit.date.toISOString().split('T')[0] || '';
    if (dayKey) {
      dayMap.set(dayKey, (dayMap.get(dayKey) || 0) + 1);
    }

    // Phân tích file & extension
    for (const file of commit.files) {
      fileCountMap.set(file, (fileCountMap.get(file) || 0) + 1);

      const parts = file.split('.');
      const ext = parts.length > 1 ? parts[parts.length - 1]?.toLowerCase() || '' : file.toLowerCase();
      if (ext) {
        extensionMap[ext] = (extensionMap[ext] || 0) + 1;
      }
    }
  }

  const totalCommits = commits.length;
  const lateNightRatio = totalCommits > 0 ? lateNightCommits / totalCommits : 0;
  const weekendRatio = totalCommits > 0 ? weekendCommits / totalCommits : 0;
  const fridayAfternoonRatio = totalCommits > 0 ? fridayAfternoonCommits / totalCommits : 0;
  const lazyRatio = totalCommits > 0 ? lazyCommits / totalCommits : 0;
  const rageRatio = totalCommits > 0 ? rageCommits / totalCommits : 0;
  const avgMessageLength = totalCommits > 0 ? Math.round(totalLength / totalCommits) : 0;

  // Tính longest streak
  const sortedDays = Array.from(dayMap.keys()).sort();
  let longestStreakDays = 0;
  let currentStreak = 0;
  let prevDate: Date | null = null;

  for (const dayStr of sortedDays) {
    const curDate = new Date(dayStr);
    if (!prevDate) {
      currentStreak = 1;
    } else {
      const diffTime = curDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
      if (diffDays === 1) {
        currentStreak++;
      } else {
        currentStreak = 1;
      }
    }
    if (currentStreak > longestStreakDays) {
      longestStreakDays = currentStreak;
    }
    prevDate = curDate;
  }

  // Ngày hoạt động sôi nổi nhất
  let mostActiveDay = { date: '', count: 0 };
  for (const [date, count] of dayMap.entries()) {
    if (count > mostActiveDay.count) {
      mostActiveDay = { date, count };
    }
  }

  // Top files bị sửa nhiều nhất
  const mostModifiedFiles = Array.from(fileCountMap.entries())
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const primaryDomain = determineDomain(extensionMap);

  return {
    repoName,
    targetYear,
    authorName,
    totalCommits,
    hourlyDistribution,
    lateNightCommits,
    lateNightRatio,
    weekendCommits,
    weekendRatio,
    weekdayCommits,
    fridayAfternoonCommits,
    fridayAfternoonRatio,
    lazyCommits,
    lazyRatio,
    rageCommits,
    rageRatio,
    shortestMessage,
    longestMessage,
    avgMessageLength,
    activeDaysCount: dayMap.size,
    longestStreakDays,
    mostActiveDay,
    megaPushCommits,
    mostModifiedFiles,
    fileExtensions: extensionMap,
    primaryDomain,
  };
}

/**
 * Gom nhóm commit theo từng tác giả (T-060)
 */
export function groupCommitsByAuthor(commits: RawCommit[]): Map<string, RawCommit[]> {
  const map = new Map<string, RawCommit[]>();
  for (const c of commits) {
    const key = c.author.trim() || c.email.trim() || 'Ẩn danh';
    const list = map.get(key) || [];
    list.push(c);
    map.set(key, list);
  }
  return map;
}

/**
 * Phân tích và sinh báo cáo "Đại Hội Táo Quân" cho toàn bộ team (T-060, T-061)
 */
export function calculateTeamStats(
  commits: RawCommit[],
  repoName: string,
  targetYear: number
): TeamReport {
  const overallStats = calculateGitStats(commits, repoName, targetYear, 'Toàn thể quần thần');
  const authorMap = groupCommitsByAuthor(commits);
  const totalCommits = commits.length;

  const members: TeamMemberReport[] = [];

  for (const [authorName, authorCommits] of authorMap.entries()) {
    const email = authorCommits[0]?.email || '';
    const stats = calculateGitStats(authorCommits, repoName, targetYear, authorName);
    const individualReport = judgeStats(stats);

    members.push({
      authorName,
      email,
      commitsCount: authorCommits.length,
      percentage: totalCommits > 0 ? Math.round((authorCommits.length / totalCommits) * 100) : 0,
      stats,
      titles: individualReport.titles,
      royalTitle: '', // Sẽ được bầu chọn ở bước sau
    });
  }

  // Sắp xếp giảm dần theo số lượng commit
  members.sort((a, b) => b.commitsCount - a.commitsCount);

  // Bầu chọn danh hiệu Đại Hội Táo Quân (T-061)
  if (members.length > 0 && members[0]) {
    members[0].royalTitle = '👑 Táo Chúa Sơn Lâm (Gánh Team Cả Năm)';
  }

  // Tìm Cú đêm nhất nhóm
  let maxNight = 0;
  let nightMember: TeamMemberReport | null = null;
  for (const m of members) {
    if (m.stats.lateNightCommits > maxNight && m.stats.lateNightCommits >= 2) {
      maxNight = m.stats.lateNightCommits;
      nightMember = m;
    }
  }
  if (nightMember && !nightMember.royalTitle) {
    nightMember.royalTitle = '🦉 Táo Cú Đêm Nhất Nhóm';
  }

  // Tìm Streak dài nhất nhóm
  let maxStreak = 1;
  let streakMember: TeamMemberReport | null = null;
  for (const m of members) {
    if (m.stats.longestStreakDays > maxStreak && m.stats.longestStreakDays >= 2) {
      maxStreak = m.stats.longestStreakDays;
      streakMember = m;
    }
  }
  if (streakMember && !streakMember.royalTitle) {
    streakMember.royalTitle = '🐝 Táo Ong Vàng Chăm Chỉ Nhất';
  }

  // Tìm Vua Cộc Lốc
  let maxLazy = 0;
  let lazyMember: TeamMemberReport | null = null;
  for (const m of members) {
    if (m.stats.lazyCommits > maxLazy && (m.stats.lazyCommits >= 2 || m.stats.lazyRatio >= 0.5)) {
      maxLazy = m.stats.lazyCommits;
      lazyMember = m;
    }
  }
  if (lazyMember && !lazyMember.royalTitle) {
    lazyMember.royalTitle = '🤐 Táo Tiết Kiệm Lời Nhất Nhóm';
  }

  // Gán danh hiệu mặc định cho các thành viên còn lại
  for (const m of members) {
    if (!m.royalTitle) {
      m.royalTitle = `🎖️ Táo Quân Cần Vương (${m.titles[0]?.name || 'Chiến Binh'})`;
    }
  }

  const openingPoem = [
    `🏮 ĐẠI HỘI TÁO QUÂN TOÀN TEAM — NĂM ${targetYear} 🏮`,
    `Repo: ${repoName} | Quân số: ${members.length} Táo`,
    '',
    'Thiên đình mở hội liên hoan,',
    'Tề tựu đông đủ cả làng dev ta.',
    `Tròn một năm ${totalCommits} lần git push qua,`,
    'Bảng vàng phong thưởng ngút ngàn uy danh!',
  ];

  const closingPoem = [
    'Đại hội bế mạc vinh quang,',
    'Cả team đồng lòng sang năm rực rỡ!',
    'Không còn bug vặt, release trơn tru,',
    'Thưởng Tết đầy túi, ấm êm mọi nhà! 🧧🎉',
  ];

  return {
    repoName,
    year: targetYear,
    totalCommits,
    totalAuthors: members.length,
    members,
    overallStats,
    openingPoem,
    closingPoem,
    generatedAt: new Date(),
  };
}
