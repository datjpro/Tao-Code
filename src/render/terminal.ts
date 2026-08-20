import pc from 'picocolors';
import type { TaoReport, TeamReport, TaoTitle } from '../types.ts';

const TAO_BANNER = `
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮         BÁO CÁO TÁO QUÂN         🏮 🏮 🏮   ║
 ║              CHUYỆN NGHỀ CODE THIÊN ĐÌNH                 ║
 ╚══════════════════════════════════════════════════════════╝
`;

const TEAM_BANNER = `
 ╔══════════════════════════════════════════════════════════╗
 ║  🏮 🏮 🏮    ĐẠI HỘI TÁO QUÂN TOÀN TEAM    🏮 🏮 🏮   ║
 ║           BẢNG VÀNG SẮC PHONG THIÊN ĐÌNH                 ║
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
 * Tạo biểu đồ mini phân bố commit theo 24h
 */
function renderHourlyHistogram(hourly: number[], c: any): string {
  const max = Math.max(...hourly, 1);
  const barChars = [' ', ' ', '▂', '▃', '▄', '▅', '▆', '▇', '█'];

  const bars = hourly
    .map((count, hour) => {
      const idx = Math.min(
        barChars.length - 1,
        Math.floor((count / max) * (barChars.length - 1))
      );
      const char = count === 0 ? '·' : barChars[idx] || '█';
      if (hour >= 0 && hour <= 5) {
        return c.red(char);
      } else if (hour >= 6 && hour <= 11) {
        return c.yellow(char);
      } else if (hour >= 12 && hour <= 18) {
        return c.green(char);
      } else {
        return c.cyan(char);
      }
    })
    .join('');

  return `  ${c.dim('0h')} ${bars} ${c.dim('23h')}`;
}

/**
 * Render báo cáo Táo Quân cá nhân
 */
export function renderTerminal(report: TaoReport, noColor: boolean = false): string {
  const c = getPicocolors(noColor);
  const lines: string[] = [];
  const divider = '─'.repeat(58);

  // 1. Header Banner
  lines.push(c.yellow(TAO_BANNER));

  // 2. Sớ tâu khai mạc
  lines.push(c.cyan(`┌${divider}`));
  for (const p of report.openingPoem) {
    if (p.startsWith('🏮')) {
      lines.push(`${c.cyan('│')} ${c.bold(c.yellow(p))}`);
    } else if (p.startsWith('Repo:')) {
      lines.push(`${c.cyan('│')} ${c.dim(p)}`);
    } else if (p.length === 0) {
      lines.push(c.cyan('│'));
    } else {
      lines.push(`${c.cyan('│')} ${c.italic(c.magenta(p))}`);
    }
  }
  lines.push(c.cyan(`└${divider}`));
  lines.push('');

  // 3. Khối Thống kê số liệu
  const s = report.stats;
  lines.push(c.bold(c.green('📊 THỐNG KÊ HOẠT ĐỘNG CẢ NĂM:')));
  lines.push(`  • Tổng số commit:        ${c.bold(c.yellow(s.totalCommits))}`);
  lines.push(
    `  • Cày đêm (0h - 5h):      ${c.bold(
      s.lateNightCommits > 0 ? c.red(s.lateNightCommits) : c.green(0)
    )} commit (${Math.round(s.lateNightRatio * 100)}%)`
  );
  lines.push(
    `  • Cày cuối tuần:          ${c.bold(
      s.weekendCommits > 0 ? c.yellow(s.weekendCommits) : c.green(0)
    )} commit (${Math.round(s.weekendRatio * 100)}%)`
  );
  if (s.fridayAfternoonCommits > 0) {
    lines.push(
      `  • Deploy chiều thứ 6:     ${c.bold(c.red(s.fridayAfternoonCommits))} commit (${Math.round(
        s.fridayAfternoonRatio * 100
      )}%)`
    );
  }
  lines.push(
    `  • Commit siêu ngắn (<10c): ${c.bold(
      s.lazyCommits > 0 ? c.magenta(s.lazyCommits) : c.green(0)
    )} commit (${Math.round(s.lazyRatio * 100)}%)`
  );
  if (s.rageCommits > 0) {
    lines.push(
      `  • Commit than thở/ức chế: ${c.bold(c.red(s.rageCommits))} commit`
    );
  }
  lines.push(`  • Chuỗi streak dài nhất:  ${c.bold(c.cyan(`${s.longestStreakDays} ngày liên tục`))}`);
  lines.push(`  • Số ngày có commit:      ${c.bold(c.blue(`${s.activeDaysCount} ngày`))}`);
  if (s.mostActiveDay.date) {
    lines.push(`  • Ngày xả kho đỉnh nhất:  ${c.bold(c.red(`${s.mostActiveDay.date} (${s.mostActiveDay.count} commits)`))}`);
  }
  if (s.shortestMessage) {
    lines.push(`  • Message ngắn nhất:      ${c.dim(`"${s.shortestMessage}"`)}`);
  }
  if (s.longestMessage) {
    const preview = s.longestMessage.length > 55 ? s.longestMessage.slice(0, 52) + '...' : s.longestMessage;
    lines.push(`  • Message dài nhất:       ${c.dim(`"${preview}"`)}`);
  }

  // Biểu đồ 24h
  if (s.totalCommits > 0) {
    lines.push('');
    lines.push(c.bold('  🕒 Biểu đồ nhịp sinh học (0h -> 23h):'));
    lines.push(renderHourlyHistogram(s.hourlyDistribution, c));
  }

  // Top files
  if (s.mostModifiedFiles.length > 0) {
    lines.push('');
    lines.push(c.bold('  📁 Top file bị "hành" nhiều nhất:'));
    for (const f of s.mostModifiedFiles.slice(0, 3)) {
      lines.push(`     - ${c.dim(f.path)}: ${c.yellow(`${f.count} lần sửa`)}`);
    }
  }
  lines.push('');

  // 4. Sắc phong danh hiệu Táo Quân
  lines.push(c.bold(c.yellow('📜 SẮC PHONG DANH HIỆU TÁO QUÂN:')));
  lines.push('');

  for (const title of report.titles) {
    const badge = ` 👑 ${title.name.toUpperCase()} `;
    lines.push(`  ${c.bold(c.bgYellow(c.red(badge)))}  ${c.italic(c.white(`"${title.tagline}"`))}`);
    lines.push('');
    for (const line of title.rhyme) {
      lines.push(`     ${c.cyan('›')} ${c.bold(line)}`);
    }
    lines.push('');
    if (title.highlights.length > 0) {
      for (const h of title.highlights) {
        lines.push(`     ${c.dim(`⚡ ${h}`)}`);
      }
    }
    lines.push('');
  }

  // 5. Lời chúc bế mạc
  lines.push(c.yellow(`╔${divider}`));
  for (const p of report.closingPoem) {
    lines.push(`${c.yellow('║')} ${c.italic(c.green(p))}`);
  }
  lines.push(c.yellow(`╚${divider}`));
  lines.push('');

  return lines.join('\n');
}

/**
 * Render bảng vàng vinh danh Đại Hội Táo Quân toàn team (T-062)
 */
export function renderTeamLeaderboard(teamReport: TeamReport, noColor: boolean = false): string {
  const c = getPicocolors(noColor);
  const lines: string[] = [];
  const divider = '─'.repeat(58);

  lines.push(c.yellow(TEAM_BANNER));

  // Sớ khai mạc
  lines.push(c.cyan(`┌${divider}`));
  for (const p of teamReport.openingPoem) {
    if (p.startsWith('🏮')) {
      lines.push(`${c.cyan('│')} ${c.bold(c.yellow(p))}`);
    } else if (p.startsWith('Repo:')) {
      lines.push(`${c.cyan('│')} ${c.dim(p)}`);
    } else if (p.length === 0) {
      lines.push(c.cyan('│'));
    } else {
      lines.push(`${c.cyan('│')} ${c.italic(c.magenta(p))}`);
    }
  }
  lines.push(c.cyan(`└${divider}`));
  lines.push('');

  // Bảng xếp hạng thành viên
  lines.push(c.bold(c.yellow('🏆 BẢNG VÀNG SẮC PHONG TÁO QUÂN TOÀN TEAM:')));
  lines.push('');

  const rankMedals = ['🥇 #1', '🥈 #2', '🥉 #3'];

  teamReport.members.forEach((m, idx) => {
    const rankPrefix = idx < 3 ? rankMedals[idx] : `🎖️ #${idx + 1}`;
    lines.push(
      `  ${c.bold(c.cyan(rankPrefix))} ${c.bold(c.white(m.authorName))} (${c.yellow(
        `${m.commitsCount} commits`
      )} — ${c.green(`${m.percentage}%`)})`
    );
    lines.push(`     ${c.bold(c.bgYellow(c.red(` ${m.royalTitle} `)))}`);
    
    // Quick highlights
    const highlights: string[] = [];
    if (m.stats.lateNightCommits > 0) {
      highlights.push(`🦉 ${m.stats.lateNightCommits} cày đêm`);
    }
    if (m.stats.weekendCommits > 0) {
      highlights.push(`⚔️ ${m.stats.weekendCommits} cuối tuần`);
    }
    if (m.stats.longestStreakDays > 1) {
      highlights.push(`🐝 Streak ${m.stats.longestStreakDays} ngày`);
    }
    if (m.stats.lazyCommits > 0) {
      highlights.push(`🤐 ${m.stats.lazyCommits} cộc lốc`);
    }
    if (highlights.length > 0) {
      lines.push(`     ${c.dim(highlights.join(' | '))}`);
    }
    lines.push('');
  });

  // Bế mạc
  lines.push(c.yellow(`╔${divider}`));
  for (const p of teamReport.closingPoem) {
    lines.push(`${c.yellow('║')} ${c.italic(c.green(p))}`);
  }
  lines.push(c.yellow(`╚${divider}`));
  lines.push('');

  return lines.join('\n');
}
