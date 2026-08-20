import fs from 'fs';
import path from 'path';
import type { TaoReport, TeamReport, MultiRepoReport } from '../types.ts';
import { renderTerminal, renderTeamLeaderboard } from './terminal.ts';
import { renderMultiRepoReport } from '../git/scanner.ts';

/**
 * Sinh mã SVG poster nghệ thuật phong cách Táo Quân hoàng kim & đỏ Tết
 */
export function generateSvgPoster(report: TaoReport | MultiRepoReport): string {
  const isMulti = 'totalRepositories' in report;
  const s = isMulti ? (report as MultiRepoReport).overallStats : (report as TaoReport).stats;
  const headerSubtitle = isMulti
    ? `Workspace: ${path.basename((report as MultiRepoReport).rootDir)} • ${(report as MultiRepoReport).totalRepositories} Repos • Năm ${(report as MultiRepoReport).year}`
    : `Repo: ${(report as TaoReport).repoName} • Năm ${(report as TaoReport).year}`;

  const titlesList = isMulti
    ? (report as MultiRepoReport).repositories.slice(0, 3).map((r) => {
        const topTitle = r.report.titles[0];
        return `
    <g transform="translate(40, 0)">
      <rect width="640" height="90" rx="8" fill="#1e1e2e" stroke="#f5c2e7" stroke-width="1.5"/>
      <text x="20" y="32" fill="#f9e2af" font-size="16" font-weight="bold">📁 ${r.repoName} (${r.stats.totalCommits} commits) — ${topTitle?.name || 'Chiến Binh'}</text>
      <text x="20" y="60" fill="#a6e3a1" font-size="13" font-style="italic">› ${topTitle?.rhyme[0] || 'Miệt mài dựng xây cả năm trời'}</text>
    </g>`;
      }).join('')
    : (report as TaoReport).titles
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
  <text x="360" y="90" fill="#cdd6f4" font-size="15" text-anchor="middle">${headerSubtitle}</text>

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
  <text x="40" y="475" fill="#f9e2af" font-size="18" font-weight="bold">${isMulti ? '📂 REPOSITORY NỔI BẬT' : '📜 SẮC PHONG DANH HIỆU TÁO QUÂN'}</text>
  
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
 * Sinh trang Web Showcase động phong cách Tết có pháo hoa (T-081)
 */
export function generateInteractiveWebPage(report: TaoReport | MultiRepoReport): string {
  const svgContent = generateSvgPoster(report);
  const title = 'totalRepositories' in report
    ? `Workspace: ${path.basename(report.rootDir)} (${report.year})`
    : `${(report as TaoReport).repoName} (${report.year})`;

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>🏮 Báo Cáo Táo Quân - ${title}</title>
  <style>
    body {
      background: radial-gradient(circle at center, #1e1e2e 0%, #11111b 100%);
      color: #f9e2af;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 30px 15px;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-height: 100vh;
      box-sizing: border-box;
    }
    .poster-box {
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(249, 226, 175, 0.15);
      border-radius: 16px;
      overflow: hidden;
      max-width: 720px;
      width: 100%;
    }
    .actions {
      margin-top: 25px;
      display: flex;
      gap: 15px;
    }
    .btn {
      background: linear-gradient(135deg, #f9e2af, #fab387);
      color: #11111b;
      font-weight: bold;
      border: none;
      padding: 12px 24px;
      border-radius: 30px;
      cursor: pointer;
      font-size: 15px;
      box-shadow: 0 4px 15px rgba(249, 226, 175, 0.3);
      transition: all 0.2s ease;
    }
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(249, 226, 175, 0.5);
    }
    canvas#fireworks {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 99;
    }
  </style>
</head>
<body>
  <canvas id="fireworks"></canvas>
  <div class="poster-box">
    ${svgContent}
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">🖨️ In / Lưu PDF</button>
    <button class="btn" onclick="celebrate()">🎆 Bắn Pháo Hoa Mừng Năm Mới</button>
  </div>

  <script>
    const canvas = document.getElementById('fireworks');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];
    function createFirework(x, y) {
      const colors = ['#f38ba8', '#fab387', '#f9e2af', '#a6e3a1', '#89dceb', '#cba6f7'];
      for (let i = 0; i < 40; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.02;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        if (p.alpha <= 0) particles.splice(idx, 1);
      });
      requestAnimationFrame(animate);
    }
    animate();

    function celebrate() {
      for (let i = 0; i < 5; i++) {
        setTimeout(() => {
          createFirework(
            Math.random() * window.innerWidth,
            Math.random() * (window.innerHeight * 0.6)
          );
        }, i * 300);
      }
    }
    window.onload = celebrate;
  </script>
</body>
</html>`;
}

/**
 * Xuất báo cáo ra định dạng theo đuôi file (.svg, .html, .txt, .md)
 */
export function exportReportToFile(
  report: TaoReport | TeamReport | MultiRepoReport,
  targetPath: string
): void {
  const resolved = path.resolve(targetPath);
  const ext = path.extname(resolved).toLowerCase();

  const isTeam = 'members' in report;
  const isMulti = 'totalRepositories' in report;

  if (ext === '.svg') {
    const singleReport = isTeam
      ? (report as TeamReport).members[0]?.stats
        ? (report as any)
        : (report as any)
      : (report as TaoReport | MultiRepoReport);
    const svgContent = generateSvgPoster(singleReport);
    fs.writeFileSync(resolved, svgContent, 'utf-8');
  } else if (ext === '.html') {
    const singleReport = isTeam ? (report as any) : (report as TaoReport | MultiRepoReport);
    const html = generateInteractiveWebPage(singleReport);
    fs.writeFileSync(resolved, html, 'utf-8');
  } else {
    // Plain text hoặc Markdown
    let textOutput = '';
    if (isMulti) {
      textOutput = renderMultiRepoReport(report as MultiRepoReport, true);
    } else if (isTeam) {
      textOutput = renderTeamLeaderboard(report as TeamReport, true);
    } else {
      textOutput = renderTerminal(report as TaoReport, true);
    }
    fs.writeFileSync(resolved, textOutput, 'utf-8');
  }
}
