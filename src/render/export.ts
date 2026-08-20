import fs from 'fs';
import path from 'path';
import type { TaoReport } from '../types.ts';
import { renderTerminal } from './terminal.ts';

/**
 * Sinh mã SVG poster nghệ thuật phong cách Táo Quân hoàng kim & đỏ Tết
 */
export function generateSvgPoster(report: TaoReport): string {
  const s = report.stats;
  const titlesList = report.titles
    .map(
      (t) => `
    <g transform="translate(40, 0)">
      <rect width="640" height="110" rx="8" fill="#1e1e2e" stroke="#f5c2e7" stroke-width="1.5"/>
      <text x="20" y="32" fill="#f9e2af" font-size="17" font-weight="bold">👑 ${t.name.toUpperCase()} — "${t.tagline}"</text>
      <text x="20" y="60" fill="#a6e3a1" font-size="14" font-style="italic">› ${t.rhyme[0] || ''}</text>
      <text x="20" y="82" fill="#a6e3a1" font-size="14" font-style="italic">› ${t.rhyme[1] || ''}</text>
    </g>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 880" width="720" height="880" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#11111b" />
      <stop offset="100%" stop-color="#181825" />
    </linearGradient>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f9e2af" />
      <stop offset="100%" stop-color="#fab387" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="100%" height="100%" fill="url(#bgGrad)" rx="16" />
  <rect x="12" y="12" width="696" height="856" rx="12" fill="none" stroke="#f9e2af" stroke-width="2" stroke-dasharray="6,6" />

  <!-- Header -->
  <text x="360" y="60" fill="url(#goldGrad)" font-size="28" font-weight="900" text-anchor="middle">🏮 BÁO CÁO TÁO QUÂN 🏮</text>
  <text x="360" y="90" fill="#cdd6f4" font-size="15" text-anchor="middle">Repo: ${report.repoName} • Năm ${report.year}</text>

  <!-- Sớ Khai Mạc -->
  <rect x="40" y="115" width="640" height="120" rx="8" fill="#1e1e2e" stroke="#313244" />
  <text x="60" y="145" fill="#cba6f7" font-size="14" font-style="italic">Tâu Thượng Đế tối cao ngự trị,</text>
  <text x="60" y="170" fill="#cba6f7" font-size="14" font-style="italic">Thần Táo Code nay quỳ kính cẩn.</text>
  <text x="60" y="195" fill="#cba6f7" font-size="14" font-style="italic">Tròn một năm ${s.totalCommits} lần git commit, từng dòng code luận chuyện phân minh!</text>

  <!-- Thống kê Card Grid -->
  <g transform="translate(40, 255)">
    <!-- Card 1: Tổng Commits -->
    <rect x="0" y="0" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="15" y="28" fill="#a6adc8" font-size="13">Tổng Commits</text>
    <text x="15" y="62" fill="#f9e2af" font-size="26" font-weight="bold">${s.totalCommits}</text>

    <!-- Card 2: Cày Đêm -->
    <rect x="220" y="0" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="235" y="28" fill="#a6adc8" font-size="13">Cú Đêm (0h-5h)</text>
    <text x="235" y="62" fill="#f38ba8" font-size="26" font-weight="bold">${s.lateNightCommits} <tspan font-size="15">(${Math.round(s.lateNightRatio * 100)}%)</tspan></text>

    <!-- Card 3: Cuối Tuần -->
    <rect x="440" y="0" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="455" y="28" fill="#a6adc8" font-size="13">Cuối Tuần (T7/CN)</text>
    <text x="455" y="62" fill="#fab387" font-size="26" font-weight="bold">${s.weekendCommits} <tspan font-size="15">(${Math.round(s.weekendRatio * 100)}%)</tspan></text>

    <!-- Card 4: Streak -->
    <rect x="0" y="95" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="15" y="123" fill="#a6adc8" font-size="13">Chuỗi Streak</text>
    <text x="15" y="157" fill="#89dceb" font-size="24" font-weight="bold">${s.longestStreakDays} ngày</text>

    <!-- Card 5: Message Lười -->
    <rect x="220" y="95" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="235" y="123" fill="#a6adc8" font-size="13">Message Cộc Lốc</text>
    <text x="235" y="157" fill="#f5c2e7" font-size="24" font-weight="bold">${s.lazyCommits} <tspan font-size="15">(${Math.round(s.lazyRatio * 100)}%)</tspan></text>

    <!-- Card 6: Ngày Đỉnh Điểm -->
    <rect x="440" y="95" width="200" height="85" rx="8" fill="#181825" stroke="#45475a"/>
    <text x="455" y="123" fill="#a6adc8" font-size="13">Xả Kho Đỉnh Nhất</text>
    <text x="455" y="157" fill="#a6e3a1" font-size="22" font-weight="bold">${s.mostActiveDay.count} commits</text>
  </g>

  <!-- Titles Section -->
  <text x="40" y="475" fill="#f9e2af" font-size="18" font-weight="bold">📜 SẮC PHONG DANH HIỆU TÁO QUÂN</text>
  
  <g transform="translate(0, 495)">
    ${titlesList}
  </g>

  <!-- Footer Wishes -->
  <rect x="40" y="760" width="640" height="75" rx="8" fill="#1e1e2e" stroke="#f9e2af" stroke-width="1.5" />
  <text x="360" y="790" fill="#a6e3a1" font-size="14" font-style="italic" text-anchor="middle">"Lời tâu đã cạn, sớ đã dâng xong, Kính chúc sang năm bug hoá rồng!"</text>
  <text x="360" y="814" fill="#fab387" font-size="14" font-weight="bold" text-anchor="middle">Pipeline xanh ngát • Deploy êm xuôi • Lương thưởng thỏa mong! 🧧</text>
</svg>`;
}

/**
 * Xuất báo cáo ra định dạng theo đuôi file (.svg, .html, .txt)
 */
export function exportReportToFile(report: TaoReport, targetPath: string): void {
  const resolved = path.resolve(targetPath);
  const ext = path.extname(resolved).toLowerCase();

  if (ext === '.svg') {
    const svgContent = generateSvgPoster(report);
    fs.writeFileSync(resolved, svgContent, 'utf-8');
  } else if (ext === '.html') {
    const svgContent = generateSvgPoster(report);
    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Báo Cáo Táo Quân - ${report.repoName}</title>
  <style>
    body {
      background: #0f0f17;
      color: #fff;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 20px;
    }
  </style>
</head>
<body>
  ${svgContent}
</body>
</html>`;
    fs.writeFileSync(resolved, html, 'utf-8');
  } else {
    // Default: Plain text
    const textOutput = renderTerminal(report, true);
    fs.writeFileSync(resolved, textOutput, 'utf-8');
  }
}
