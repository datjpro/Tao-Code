import pc from 'picocolors';
import type {
  DramaScript,
  DramaScene,
  DramaLine,
  DramaCharacter,
} from '../types.ts';

const DRAMA_BANNER = `
 🎭 ══════════════════════════════════════════════════════════ 🎭
 🏮             BUỔI CHẦU CUỐI NĂM THIÊN ĐÌNH                🏮
 📜         HÀI KỊCH TÁO QUÂN & NGHỆ THUẬT ĐỔ LỖI             📜
 🎭 ══════════════════════════════════════════════════════════ 🎭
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
        bgMagenta: (s: any) => String(s),
        bgGreen: (s: any) => String(s),
        white: (s: any) => String(s),
      }
    : pc;
}

/**
 * Định dạng nhân vật theo bảng màu quy chuẩn Thiên Đình
 */
export function formatCharacterName(
  character: DramaCharacter,
  displayName: string,
  noColor: boolean = false
): string {
  const c = getPicocolors(noColor);

  switch (character) {
    case 'ngoc_hoang':
      // Vàng gold
      return c.bold(c.yellow(`[ ${displayName} ]`));
    case 'nam_tao':
      // Xanh dương
      return c.bold(c.blue(`[ ${displayName} ]`));
    case 'bac_dau':
      // Hồng magenta
      return c.bold(c.magenta(`[ ${displayName} ]`));
    case 'tao_frontend':
      // Lam / Cyan
      return c.bold(c.cyan(`[ ${displayName} ]`));
    case 'tao_backend':
      // Lục / Green
      return c.bold(c.green(`[ ${displayName} ]`));
    case 'tao_devops':
      // Đỏ / Red
      return c.bold(c.red(`[ ${displayName} ]`));
    case 'narrator':
    default:
      return c.bold(c.dim(`[ ${displayName} ]`));
  }
}

/**
 * Render một dòng thoại kịch bản
 */
export function formatDramaLine(line: DramaLine, noColor: boolean = false): string {
  const c = getPicocolors(noColor);
  const badge = formatCharacterName(line.character, line.characterName, noColor);

  const extras: string[] = [];
  if (line.emotion) {
    extras.push(c.italic(c.dim(`(${line.emotion})`)));
  }
  if (line.action) {
    extras.push(c.italic(c.dim(`[${line.action}]`)));
  }

  const prefixExtras = extras.length > 0 ? ` ${extras.join(' ')}` : '';

  if (line.character === 'narrator') {
    return `\n${badge}${prefixExtras}\n  ${c.italic(c.dim(line.line))}\n`;
  }

  return `${badge}${prefixExtras}\n  ${line.line}`;
}

/**
 * Render toàn bộ kịch bản ra chuỗi văn bản hoàn chỉnh có màu ANSI
 */
export function renderDrama(script: DramaScript, noColor: boolean = false): string {
  const c = getPicocolors(noColor);
  const lines: string[] = [];
  const divider = '─'.repeat(60);

  // 1. Banner
  lines.push(c.yellow(DRAMA_BANNER));

  // 2. Thông tin vở kịch
  lines.push(c.cyan(`┌${divider}`));
  lines.push(`${c.cyan('│')} ${c.bold(c.yellow(script.title))}`);
  lines.push(
    `${c.cyan('│')} ${c.dim(
      `Repo: ${script.repoName} | Năm: ${script.year} | Tổng số cảnh: ${script.scenes.length} | Tổng lời thoại: ${script.totalLines}`
    )}`
  );
  if (script.isAiGenerated) {
    lines.push(`${c.cyan('│')} ${c.magenta('✨ Kịch bản được sáng tác ngẫu hứng bởi AI (Ollama)')}`);
  }
  lines.push(c.cyan(`└${divider}`));
  lines.push('');

  // 3. Từng Cảnh
  for (const scene of script.scenes) {
    lines.push(c.bold(c.yellow(`🎬 ${scene.title.toUpperCase()}`)));
    if (scene.description) {
      lines.push(c.dim(`   ${c.italic(scene.description)}`));
    }
    lines.push(c.dim(`   ${divider.slice(0, 50)}`));
    lines.push('');

    for (const dl of scene.lines) {
      lines.push(formatDramaLine(dl, noColor));
      lines.push('');
    }
    lines.push('');
  }

  // 4. Kết thúc
  lines.push(c.yellow(`╔${divider}`));
  lines.push(
    `${c.yellow('║')} ${c.bold(
      c.green('🧧 KÍNH CHÚC TOÀN THỂ LẬP TRÌNH VIÊN NĂM MỚI AN KHANG THỊNH VƯỢNG! 🧧')
    )}`
  );
  lines.push(c.yellow(`╚${divider}`));
  lines.push('');

  return lines.join('\n');
}

export interface AnimateDramaOptions {
  speedMs?: number;
  lineDelayMs?: number;
  noColor?: boolean;
  write?: (text: string) => void;
  sleepFn?: (ms: number) => Promise<void>;
}

/**
 * Hiệu ứng Typewriter Animation dòng-theo-dòng tương tác trong Terminal
 */
export async function animateDrama(
  script: DramaScript,
  options: AnimateDramaOptions = {}
): Promise<void> {
  const write = options.write || ((t: string) => process.stdout.write(t));
  const sleep = options.sleepFn || ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  const lineDelay = options.lineDelayMs ?? 300;
  const noColor = options.noColor ?? false;
  const c = getPicocolors(noColor);
  const divider = '─'.repeat(60);

  // Banner
  write(c.yellow(DRAMA_BANNER) + '\n');
  await sleep(lineDelay);

  write(c.cyan(`┌${divider}\n`));
  write(`${c.cyan('│')} ${c.bold(c.yellow(script.title))}\n`);
  write(
    `${c.cyan('│')} ${c.dim(
      `Repo: ${script.repoName} | Năm: ${script.year} | Tổng lời thoại: ${script.totalLines}`
    )}\n`
  );
  write(c.cyan(`└${divider}\n\n`));
  await sleep(lineDelay);

  for (const scene of script.scenes) {
    write(c.bold(c.yellow(`🎬 ${scene.title.toUpperCase()}\n`)));
    if (scene.description) {
      write(c.dim(`   ${c.italic(scene.description)}\n`));
    }
    write(c.dim(`   ${divider.slice(0, 50)}\n\n`));
    await sleep(lineDelay);

    for (const line of scene.lines) {
      const formatted = formatDramaLine(line, noColor);
      write(formatted + '\n\n');
      await sleep(lineDelay);
    }
    await sleep(lineDelay);
  }

  write(c.yellow(`╔${divider}\n`));
  write(
    `${c.yellow('║')} ${c.bold(
      c.green('🧧 KÍNH CHÚC TOÀN THỂ LẬP TRÌNH VIÊN NĂM MỚI AN KHANG THỊNH VƯỢNG! 🧧\n')
    )}`
  );
  write(c.yellow(`╚${divider}\n\n`));
}
