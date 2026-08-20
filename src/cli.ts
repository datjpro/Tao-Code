#!/usr/bin/env bun
import { parseArgs } from 'util';
import path from 'path';
import fs from 'fs';
import pc from 'picocolors';
import { getGitCommits, calculateGitStats } from './git/parser.ts';
import { judgeStats } from './engine/judge.ts';
import { generateAiPoem } from './engine/ai.ts';
import { renderTerminal } from './render/terminal.ts';
import { exportReportToFile } from './render/export.ts';
import type { CliOptions } from './types.ts';

function printHelp() {
  console.log(`
${pc.bold(pc.yellow('🏮 Táo Code — Báo Cáo Táo Quân Từ Git History 🏮'))}

${pc.bold('MÔ TẢ:')}
  Đọc git log của repo và tự động tạo sớ Táo Quân châm biếm hài hước về
  thói quen code của bạn trong năm (cú đêm, làm việc cuối tuần, message cộc lốc,
  chuỗi streak, vá lỗi liên tục...).

${pc.bold('SỬ DỤNG:')}
  tao-code [đường_dẫn_repo] [tuỳ chọn]

${pc.bold('TUỲ CHỌN:')}
  -y, --year <năm>       Chỉ định năm phân tích (mặc định: năm hiện tại)
  -a, --author <tên>     Lọc commit theo tên hoặc email tác giả
      --no-color         Tắt toàn bộ màu ANSI terminal
      --ai               Bật AI sáng tác thơ Táo Quân tự động bằng Ollama
  -e, --export <file>    Xuất báo cáo ra file (.svg, .html, .txt)
  -h, --help             Hiển thị thông tin hướng dẫn sử dụng
  -v, --version          Hiển thị phiên bản hiện tại

${pc.bold('VÍ DỤ:')}
  tao-code .
  tao-code /duong/dan/du-an --year 2025
  tao-code . --author "Nguyen Van A" --no-color
  tao-code . --export so-tao-quan.svg
  npx tao-code . -y 2026
`);
}

function parseCliArgs(): CliOptions {
  const { values, positionals } = parseArgs({
    args: Bun.argv.slice(2),
    options: {
      year: { type: 'string', short: 'y' },
      author: { type: 'string', short: 'a' },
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

  // T-042: Kiểm tra Git đã cài đặt chưa
  const hasGit = await checkGitInstalled();
  if (!hasGit) {
    console.error(
      pc.bold(pc.red('❌ Lỗi: Không tìm thấy Git trên hệ thống. Vui lòng cài đặt Git và thử lại.'))
    );
    return 1;
  }

  // T-042: Kiểm tra đường dẫn tồn tại
  if (!fs.existsSync(options.repoPath)) {
    console.error(
      pc.bold(pc.red(`❌ Lỗi: Thư mục dự án "${options.repoPath}" không tồn tại.`))
    );
    return 1;
  }

  // T-042: Kiểm tra repo git
  const gitDir = path.join(options.repoPath, '.git');
  if (!fs.existsSync(gitDir)) {
    console.error(
      pc.bold(
        pc.red(`❌ Lỗi: "${options.repoPath}" không phải là một thư mục Git repository hợp lệ (.git not found).`)
      )
    );
    return 1;
  }

  const repoName = path.basename(path.resolve(options.repoPath));

  try {
    const commits = await getGitCommits(options.repoPath, {
      year: options.year,
      author: options.author,
    });

    const stats = calculateGitStats(commits, repoName, options.year, options.author);
    const report = judgeStats(stats);

    // T-050: Nếu có cờ --ai, gọi Ollama để sáng tác thêm thơ AI
    if (options.ai) {
      const aiPoem = await generateAiPoem(stats);
      if (aiPoem && aiPoem.length > 0) {
        report.closingPoem = aiPoem;
      }
    }

    const output = renderTerminal(report, options.noColor);
    console.log(output);

    // T-051: Xuất file nếu có cờ --export
    if (options.exportPath) {
      exportReportToFile(report, options.exportPath);
      console.log(pc.bold(pc.green(`✅ Đã xuất sớ Táo Quân thành công ra: ${options.exportPath}`)));
    }

    return 0;
  } catch (err: any) {
    console.error(pc.bold(pc.red(`❌ Lỗi khi đọc git log: ${err?.message || err}`)));
    return 1;
  }
}

runCli().then((code) => {
  if (code !== 0) {
    process.exit(code);
  }
});
