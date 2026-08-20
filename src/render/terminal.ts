import pc from 'picocolors';
import type { TaoReport, TaoTitle } from '../types.ts';

const TAO_ASCII = `
   .-.      🏮 TÁO CODE 🏮      .-.
  (o.o)    BÁO CÁO THIÊN ĐÌNH  (o.o)
   |=|     ==================   |=|
  __|__                        __|__
 /     \\                      /     \\
`;

/**
 * Render báo cáo Táo Quân ra chuỗi terminal có màu hoặc plain text
 */
export function renderTerminal(report: TaoReport, noColor: boolean = false): string {
  // If noColor is true, mock picocolors to plain identity
  const c = noColor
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
      }
    : pc;

  const lines: string[] = [];

  // Header ASCII
  lines.push(c.yellow(TAO_ASCII));

  // Opening Poem
  lines.push(c.bold(c.cyan('='.repeat(56))));
  for (const p of report.openingPoem) {
    if (p.startsWith('🏮')) {
      lines.push(c.bold(c.yellow(`  ${p}`)));
    } else if (p.startsWith('Repo:')) {
      lines.push(c.dim(`  ${p}`));
    } else if (p.length === 0) {
      lines.push('');
    } else {
      lines.push(c.italic(c.magenta(`  ${p}`)));
    }
  }
  lines.push(c.bold(c.cyan('='.repeat(56))));
  lines.push('');

  // Statistics Summary Box
  lines.push(c.bold(c.green('📊 THỐNG KÊ HOẠT ĐỘNG TRONG NĂM:')));
  const s = report.stats;
  lines.push(`  • Tổng commit:           ${c.bold(c.yellow(s.totalCommits))}`);
  lines.push(`  • Commit đêm (0h - 5h):   ${c.bold(s.lateNightCommits > 0 ? c.red(s.lateNightCommits) : c.green(0))} (${Math.round(s.lateNightRatio * 100)}%)`);
  lines.push(`  • Commit cuối tuần:       ${c.bold(s.weekendCommits > 0 ? c.yellow(s.weekendCommits) : c.green(0))} (${Math.round(s.weekendRatio * 100)}%)`);
  lines.push(`  • Commit siêu ngắn (<10c): ${c.bold(s.lazyCommits > 0 ? c.magenta(s.lazyCommits) : c.green(0))} (${Math.round(s.lazyRatio * 100)}%)`);
  lines.push(`  • Chuỗi streak dài nhất:  ${c.bold(c.cyan(`${s.longestStreakDays} ngày liên tiếp`))}`);
  if (s.mostActiveDay.date) {
    lines.push(`  • Ngày bùng nổ nhất:      ${c.bold(c.blue(`${s.mostActiveDay.date} (${s.mostActiveDay.count} commits)`))}`);
  }
  if (s.shortestMessage) {
    lines.push(`  • Message ngắn nhất:      ${c.dim(`"${s.shortestMessage}"`)}`);
  }
  if (s.longestMessage) {
    const preview = s.longestMessage.length > 50 ? s.longestMessage.slice(0, 47) + '...' : s.longestMessage;
    lines.push(`  • Message dài nhất:       ${c.dim(`"${preview}"`)}`);
  }
  lines.push('');

  // Titles & Verses
  lines.push(c.bold(c.yellow('📜 SẮC PHONG DANH HIỆU TÁO QUÂN:')));
  lines.push('');

  for (const title of report.titles) {
    lines.push(`  ${c.bold(c.bgYellow(c.red(` 👑 ${title.name} `)))} — ${c.italic(title.tagline)}`);
    lines.push('');
    for (const line of title.rhyme) {
      lines.push(`     ${c.cyan('›')} ${c.bold(line)}`);
    }
    if (title.highlights.length > 0) {
      lines.push(`     ${c.dim(`[Điểm nhấn: ${title.highlights.join(', ')}]`)}`);
    }
    lines.push('');
  }

  // Closing Poem
  lines.push(c.bold(c.cyan('='.repeat(56))));
  for (const p of report.closingPoem) {
    lines.push(c.italic(c.green(`  ${p}`)));
  }
  lines.push(c.bold(c.cyan('='.repeat(56))));
  lines.push('');

  return lines.join('\n');
}
