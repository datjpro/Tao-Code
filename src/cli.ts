#!/usr/bin/env bun
import { parseArgs } from 'util';
import path from 'path';
import fs from 'fs';
import pc from 'picocolors';
import { getGitCommits, calculateGitStats, calculateTeamStats } from './git/parser.ts';
import { scanWorkspaceRepositories, renderMultiRepoReport } from './git/scanner.ts';
import { fetchGithubCommits } from './git/remote.ts';
import { judgeStats } from './engine/judge.ts';
import { generateAiPoem } from './engine/ai.ts';
import { generateDramaScript } from './engine/drama.ts';
import { renderTerminal, renderTeamLeaderboard } from './render/terminal.ts';
import { renderDrama, animateDrama } from './render/tui.ts';
import { exportReportToFile, generateInteractiveWebPage } from './render/export.ts';
import type { CliOptions } from './types.ts';

function printHelp() {
  console.log(`
${pc.bold(pc.yellow('🏮 Táo Code — Báo Cáo Táo Quân Từ Git History 🏮'))}

${pc.bold('MÔ TẢ:')}
  Đọc git log của repo và tự động tạo sớ Táo Quân châm biếm hài hước về
  thói quen code của bạn trong năm (cú đêm, làm việc cuối tuần, message cộc lốc,
  chuỗi streak, vá lỗi liên tục, deploy chiều thứ 6, commit than thở...).

${pc.bold('SỬ DỤNG:')}
  tao-code [đường_dẫn_repo] [tuỳ chọn]

${pc.bold('TUỲ CHỌN:')}
  -y, --year <năm>       Chỉ định năm phân tích (mặc định: năm hiện tại)
  -a, --author <tên>     Lọc commit theo tên hoặc email tác giả
  -t, --team             Chế độ "Đại Hội Táo Quân" vinh danh toàn bộ team
  -s, --scan             Quét và tổng hợp toàn bộ repository con trong workspace
  -d, --drama            Kịch bản hài kịch "Buổi Chầu Cuối Năm" tranh luận đổ lỗi
      --animate          Hiệu ứng gõ chữ Typewriter sống động theo từng câu thoại
  -r, --remote <repo>    Đọc trực tiếp từ GitHub public repo (VD: facebook/react)
  -w, --web              Sinh và mở Web Showcase tương tác động kèm pháo hoa
      --no-color         Tắt toàn bộ màu ANSI terminal
      --ai               Bật AI sáng tác thơ Táo Quân tự động bằng Ollama
  -e, --export <file>    Xuất báo cáo ra file (.svg, .html, .txt)
  -h, --help             Hiển thị thông tin hướng dẫn sử dụng
  -v, --version          Hiển thị phiên bản hiện tại

${pc.bold('VÍ DỤ:')}
  tao-code .
  tao-code . --scan
  tao-code . --drama
  tao-code . --drama --animate
  tao-code . --team
  tao-code --remote "facebook/react" --year 2025
  tao-code . --web
  tao-code . --export so-tao-quan.svg
`);
}

function parseCliArgs(): CliOptions {
  const { values, positionals } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
      year: { type: 'string', short: 'y' },
      author: { type: 'string', short: 'a' },
      team: { type: 'boolean', short: 't' },
      scan: { type: 'boolean', short: 's' },
      drama: { type: 'boolean', short: 'd' },
      animate: { type: 'boolean' },
      remote: { type: 'string', short: 'r' },
      web: { type: 'boolean', short: 'w' },
      'no-color': { type: 'boolean' },
      ai: { type: 'boolean' },
      export: { type: 'string', short: 'e' },
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
    strict: false,
    allowPositionals: true,
  });

  const repoPath = positionals[0] ? path.resolve(positionals[0]) : process.cwd();
  const currentYear = new Date().getFullYear();
  const parsedYear = values.year ? parseInt(values.year, 10) : currentYear;

  return {
    repoPath,
    year: isNaN(parsedYear) ? currentYear : parsedYear,
    author: values.author,
    team: Boolean(values.team),
    scan: Boolean(values.scan),
    drama: Boolean(values.drama),
    animate: Boolean(values.animate),
    remote: values.remote,
    web: Boolean(values.web),
    noColor: Boolean(values['no-color']),
    ai: Boolean(values.ai),
    exportPath: values.export,
    help: Boolean(values.help),
    version: Boolean(values.version),
  };
}

async function checkGitInstalled(): Promise<boolean> {
  try {
    const proc = Bun.spawn(['git', '--version'], {
      stdout: 'ignore',
      stderr: 'ignore',
    });
    const code = await proc.exited;
    return code === 0;
  } catch {
    return false;
  }
}

export async function runCli(): Promise<number> {
  const options = parseCliArgs();

  if (options.help) {
    printHelp();
    return 0;
  }

  if (options.version) {
    console.log('tao-code v0.1.0');
    return 0;
  }

  // Quét Multi-Repo Workspace
  if (options.scan) {
    const hasGit = await checkGitInstalled();
    if (!hasGit) {
      console.error(
        pc.bold(pc.red('❌ Lỗi: Không tìm thấy Git trên hệ thống. Vui lòng cài đặt Git và thử lại.'))
      );
      return 1;
    }

    if (!fs.existsSync(options.repoPath)) {
      console.error(
        pc.bold(pc.red(`❌ Lỗi: Thư mục workspace "${options.repoPath}" không tồn tại.`))
      );
      return 1;
    }

    try {
      console.log(pc.cyan(`🔍 Đang quét toàn bộ git repository trong "${options.repoPath}"...`));
      const multiReport = await scanWorkspaceRepositories(options.repoPath, {
        year: options.year,
        author: options.author,
      });

      const output = renderMultiRepoReport(multiReport, options.noColor);
      console.log(output);

      if (options.exportPath) {
        exportReportToFile(multiReport, options.exportPath);
        console.log(pc.bold(pc.green(`✅ Đã xuất sớ Đại Báo Cáo Workspace ra: ${options.exportPath}`)));
      }
      return 0;
    } catch (err: any) {
      console.error(pc.bold(pc.red(`❌ Lỗi khi quét multi-repo: ${err?.message || err}`)));
      return 1;
    }
  }

  let repoName = path.basename(path.resolve(options.repoPath));
  let commits: any[] = [];

  // T-080: Kiểm tra nếu là Remote GitHub repo
  if (options.remote) {
    try {
      console.log(pc.cyan(`🌐 Đang đọc commit từ GitHub repo "${options.remote}"...`));
      commits = await fetchGithubCommits(options.remote, options.year);
      repoName = options.remote;
    } catch (err: any) {
      console.error(pc.bold(pc.red(`❌ Lỗi kết nối GitHub: ${err?.message || err}`)));
      return 1;
    }
  } else {
    // Repo local
    const hasGit = await checkGitInstalled();
    if (!hasGit) {
      console.error(
        pc.bold(pc.red('❌ Lỗi: Không tìm thấy Git trên hệ thống. Vui lòng cài đặt Git và thử lại.'))
      );
      return 1;
    }

    if (!fs.existsSync(options.repoPath)) {
      console.error(
        pc.bold(pc.red(`❌ Lỗi: Thư mục dự án "${options.repoPath}" không tồn tại.`))
      );
      return 1;
    }

    const gitDir = path.join(options.repoPath, '.git');
    if (!fs.existsSync(gitDir)) {
      console.error(
        pc.bold(
          pc.red(`❌ Lỗi: "${options.repoPath}" không phải là một thư mục Git repository hợp lệ (.git not found).`)
        )
      );
      return 1;
    }

    try {
      commits = await getGitCommits(options.repoPath, {
        year: options.year,
        author: options.author,
      });
    } catch (err: any) {
      console.error(pc.bold(pc.red(`❌ Lỗi khi đọc git log: ${err?.message || err}`)));
      return 1;
    }
  }

  // T-060, T-061, T-062: Chế độ Team Mode / Đại Hội Táo Quân
  if (options.team) {
    const teamReport = calculateTeamStats(commits, repoName, options.year);
    const output = renderTeamLeaderboard(teamReport, options.noColor);
    console.log(output);

    if (options.exportPath) {
      exportReportToFile(teamReport, options.exportPath);
      console.log(pc.bold(pc.green(`✅ Đã xuất sớ Đại Hội Táo Quân ra: ${options.exportPath}`)));
    }
    return 0;
  }

  // Chế độ Cá nhân / Tổng thể repo
  const stats = calculateGitStats(commits, repoName, options.year, options.author);

  // Chế độ Hài kịch Táo Quân "Buổi Chầu Cuối Năm"
  if (options.drama || options.animate) {
    const dramaScript = await generateDramaScript(stats, { ai: options.ai });
    if (options.animate) {
      await animateDrama(dramaScript, { noColor: options.noColor });
    } else {
      const output = renderDrama(dramaScript, options.noColor);
      console.log(output);
    }
    return 0;
  }

  const report = judgeStats(stats);

  // T-050: Nếu có cờ --ai, gọi Ollama
  if (options.ai) {
    const aiPoem = await generateAiPoem(stats);
    if (aiPoem && aiPoem.length > 0) {
      report.closingPoem = aiPoem;
    }
  }

  const output = renderTerminal(report, options.noColor);
  console.log(output);

  // T-081: Chế độ Web Showcase
  if (options.web) {
    const webFile = path.resolve('tao-code-showcase.html');
    const htmlContent = generateInteractiveWebPage(report);
    fs.writeFileSync(webFile, htmlContent, 'utf-8');
    console.log(pc.bold(pc.green(`🎆 Đã tạo Web Showcase thành công tại: ${webFile}`)));
  }

  // T-051: Xuất file
  if (options.exportPath) {
    exportReportToFile(report, options.exportPath);
    console.log(pc.bold(pc.green(`✅ Đã xuất sớ Táo Quân thành công ra: ${options.exportPath}`)));
  }

  return 0;
}

runCli().then((code) => {
  if (code !== 0) {
    process.exit(code);
  }
});
