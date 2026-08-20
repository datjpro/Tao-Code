#!/usr/bin/env bun
import { parseArgs } from 'util';
import path from 'path';
import fs from 'fs';
import pc from 'picocolors';
import { getGitCommits, calculateGitStats } from './git/parser.ts';
import { judgeStats } from './engine/judge.ts';
import { renderTerminal } from './render/terminal.ts';
import type { CliOptions } from './types.ts';

function printHelp() {
  console.log(`
${pc.bold(pc.yellow('🏮 Táo Code — Báo Cáo Táo Quân Từ Git History 🏮'))}

${pc.bold('SỬ DỤNG:')}
  tao-code [đường_dẫn_repo] [tuỳ chọn]

${pc.bold('TUỲ CHỌN:')}
  --year, -y <năm>       Chỉ định năm phân tích (mặc định: năm hiện tại)
  --author, -a <tên>     Lọc commit theo tên/email tác giả
  --no-color             Tắt màu ANSI terminal
  --ai                   Bật AI châm biếm bằng Ollama (Stretch feature)
  --export, -e <file>    Xuất báo cáo ra file ảnh PNG / text (Stretch feature)
  --help, -h             Hiển thị trợ giúp
  --version, -v          Hiển thị phiên bản

${pc.bold('VÍ DỤ:')}
  tao-code .
  tao-code /path/to/repo --year 2025
  tao-code . --author "Nguyen Van A" --no-color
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
  const year = values.year ? parseInt(values.year, 10) : currentYear;

  return {
    repoPath,
    year: isNaN(year) ? currentYear : year,
    author: values.author,
    noColor: Boolean(values['no-color']),
    ai: Boolean(values.ai),
    exportPath: values.export,
    help: Boolean(values.help),
    version: Boolean(values.version),
  };
}

async function main() {
  const options = parseCliArgs();

  if (options.help) {
    printHelp();
    process.exit(0);
  }

  if (options.version) {
    console.log('tao-code v0.1.0');
    process.exit(0);
  }

  // Kiểm tra đường dẫn tồn tại
  if (!fs.existsSync(options.repoPath)) {
    console.error(pc.red(`❌ Lỗi: Thư mục "${options.repoPath}" không tồn tại.`));
    process.exit(1);
  }

  // Kiểm tra repo git
  const gitDir = path.join(options.repoPath, '.git');
  if (!fs.existsSync(gitDir)) {
    console.error(pc.red(`❌ Lỗi: "${options.repoPath}" không phải là một Git repository.`));
    process.exit(1);
  }

  const repoName = path.basename(path.resolve(options.repoPath));

  try {
    const commits = await getGitCommits(options.repoPath, {
      year: options.year,
      author: options.author,
    });

    const stats = calculateGitStats(commits, repoName, options.year, options.author);
    const report = judgeStats(stats);
    const output = renderTerminal(report, options.noColor);

    console.log(output);
  } catch (err: any) {
    console.error(pc.red(`❌ Lỗi khi đọc git log: ${err?.message || err}`));
    process.exit(1);
  }
}

main();
