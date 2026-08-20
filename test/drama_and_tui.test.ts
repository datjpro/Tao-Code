import { describe, it, expect, mock } from 'bun:test';
import type { GitStats } from '../src/types.ts';
import {
  generateDramaScript,
  generateTemplateDramaScript,
  getCharacterDisplayName,
} from '../src/engine/drama.ts';
import {
  renderDrama,
  formatDramaLine,
  formatCharacterName,
  animateDrama,
} from '../src/render/tui.ts';

const mockBaseStats: GitStats = {
  repoName: 'super-crm',
  targetYear: 2026,
  authorName: 'Nguyen Van Dev',
  totalCommits: 150,
  hourlyDistribution: [5, 4, 3, 2, 1, 0, 0, 2, 8, 15, 12, 10, 8, 14, 16, 18, 12, 8, 6, 4, 3, 2, 0, 0],
  lateNightCommits: 15,
  lateNightRatio: 0.1,
  weekendCommits: 35,
  weekendRatio: 0.23,
  weekdayCommits: 115,
  fridayAfternoonCommits: 12,
  fridayAfternoonRatio: 0.08,
  lazyCommits: 30,
  lazyRatio: 0.2,
  rageCommits: 5,
  rageRatio: 0.033,
  shortestMessage: 'fix',
  longestMessage: 'Refactor complete authentication pipeline with OAuth2 token revocation handling',
  avgMessageLength: 28,
  activeDaysCount: 85,
  longestStreakDays: 14,
  mostActiveDay: { date: '2026-06-15', count: 18 },
  megaPushCommits: 4,
  mostModifiedFiles: [
    { path: 'src/auth/jwt.ts', count: 42 },
    { path: 'src/components/Header.tsx', count: 28 },
    { path: 'docker-compose.yml', count: 15 },
  ],
  fileExtensions: { ts: 80, tsx: 40, yml: 15, json: 10, css: 5 },
  primaryDomain: 'fullstack',
};

describe('Drama Skit Engine (src/engine/drama.ts)', () => {
  it('should generate full 3-scene drama script from GitStats', () => {
    const script = generateTemplateDramaScript(mockBaseStats);

    expect(script.title).toContain('KỊCH BẢN TÁO QUÂN');
    expect(script.repoName).toBe('super-crm');
    expect(script.year).toBe(2026);
    expect(script.scenes.length).toBe(3);
    expect(script.totalLines).toBeGreaterThan(10);
    expect(script.isAiGenerated).toBe(false);

    const sceneIds = script.scenes.map((s) => s.id);
    expect(sceneIds).toContain('HOI_1_KHAI_CHIEU');
    expect(sceneIds).toContain('HOI_2_TAM_TAO_DAI_CHIEN');
    expect(sceneIds).toContain('HOI_3_NGOC_HOANG_PHAN_XU');
  });

  it('should include all main characters in the script dialogue', () => {
    const script = generateTemplateDramaScript(mockBaseStats);
    const characters = new Set(script.lines.map((l) => l.character));

    expect(characters.has('ngoc_hoang')).toBe(true);
    expect(characters.has('nam_tao')).toBe(true);
    expect(characters.has('bac_dau')).toBe(true);
    expect(characters.has('tao_frontend')).toBe(true);
    expect(characters.has('tao_backend')).toBe(true);
    expect(characters.has('tao_devops')).toBe(true);
    expect(characters.has('narrator')).toBe(true);
  });

  it('should reflect specific git metrics in dialogue lines (blame game)', () => {
    const script = generateTemplateDramaScript(mockBaseStats);
    const fullText = script.lines.map((l) => l.line).join('\n');

    // Stats reflection
    expect(fullText).toContain('150'); // totalCommits
    expect(fullText).toContain('14');  // longestStreakDays
    expect(fullText).toContain('fix'); // shortestMessage
    expect(fullText).toContain('thứ Sáu'); // fridayAfternoonCommits
    expect(fullText).toContain('15 commits'); // lateNightCommits
    expect(fullText).toContain('Thứ Bảy'); // weekendCommits
    expect(fullText).toContain('src/auth/jwt.ts'); // mostModifiedFiles
  });

  it('should handle clean stats gracefully without errors', () => {
    const cleanStats: GitStats = {
      ...mockBaseStats,
      lateNightCommits: 0,
      lateNightRatio: 0,
      fridayAfternoonCommits: 0,
      fridayAfternoonRatio: 0,
      lazyCommits: 0,
      lazyRatio: 0,
      rageCommits: 0,
      rageRatio: 0,
      megaPushCommits: 0,
      weekendCommits: 0,
      weekendRatio: 0,
      mostModifiedFiles: [],
    };

    const script = generateTemplateDramaScript(cleanStats);
    expect(script.scenes.length).toBe(3);
    const fullText = script.lines.map((l) => l.line).join('\n');
    expect(fullText).toContain('ngoan đạo');
  });

  it('should gracefully fallback when AI (Ollama) is offline or unavailable', async () => {
    const script = await generateDramaScript(mockBaseStats, {
      ai: true,
      ollamaUrl: 'http://localhost:99999', // Invalid port
    });

    expect(script).toBeDefined();
    expect(script.scenes.length).toBe(3);
    expect(script.isAiGenerated).toBe(false);
  });

  it('should return correct display names for each character', () => {
    expect(getCharacterDisplayName('ngoc_hoang')).toContain('Ngọc Hoàng');
    expect(getCharacterDisplayName('nam_tao')).toContain('Nam Tào');
    expect(getCharacterDisplayName('bac_dau')).toContain('Bắc Đẩu');
    expect(getCharacterDisplayName('tao_frontend')).toContain('Táo Frontend');
    expect(getCharacterDisplayName('tao_backend')).toContain('Táo Backend');
    expect(getCharacterDisplayName('tao_devops')).toContain('Táo DevOps');
  });
});

describe('TUI & Drama Renderer (src/render/tui.ts)', () => {
  it('should format character names with distinctive badges', () => {
    const goldName = formatCharacterName('ngoc_hoang', 'Ngọc Hoàng', true);
    expect(goldName).toBe('[ Ngọc Hoàng ]');

    const feName = formatCharacterName('tao_frontend', 'Táo Frontend', true);
    expect(feName).toBe('[ Táo Frontend ]');
  });

  it('should format drama lines with emotion and action tags', () => {
    const line = formatDramaLine(
      {
        character: 'tao_frontend',
        characterName: '🎨 Táo Frontend',
        line: 'Giao diện mượt mà tại sao API lại 500?',
        emotion: 'ấm ức',
        action: 'chỉ tay sang Backend',
      },
      true
    );

    expect(line).toContain('[ 🎨 Táo Frontend ]');
    expect(line).toContain('(ấm ức)');
    expect(line).toContain('[chỉ tay sang Backend]');
    expect(line).toContain('Giao diện mượt mà tại sao API lại 500?');
  });

  it('should render complete drama script to string', () => {
    const script = generateTemplateDramaScript(mockBaseStats);
    const output = renderDrama(script, false);

    expect(output).toContain('BUỔI CHẦU CUỐI NĂM THIÊN ĐÌNH');
    expect(output).toContain('HÀI KỊCH TÁO QUÂN & NGHỆ THUẬT ĐỔ LỖI');
    expect(output).toContain('HỒI I');
    expect(output).toContain('HỒI II');
    expect(output).toContain('HỒI III');
    expect(output).toContain('KÍNH CHÚC TOÀN THỂ LẬP TRÌNH VIÊN');
  });

  it('should support noColor mode without ANSI escapes', () => {
    const script = generateTemplateDramaScript(mockBaseStats);
    const plainOutput = renderDrama(script, true);

    // ANSI escape regex
    const ansiRegex = /\u001b\[[0-9;]*m/;
    expect(ansiRegex.test(plainOutput)).toBe(false);
    expect(plainOutput).toContain('BUỔI CHẦU CUỐI NĂM');
  });

  it('should run animateDrama typewriter flow with mock writer and sleep', async () => {
    const script = generateTemplateDramaScript(mockBaseStats);
    const buffer: string[] = [];
    let sleepCalls = 0;

    await animateDrama(script, {
      noColor: true,
      lineDelayMs: 0,
      write: (text) => buffer.push(text),
      sleepFn: async () => {
        sleepCalls++;
      },
    });

    expect(buffer.length).toBeGreaterThan(10);
    expect(sleepCalls).toBeGreaterThan(5);
    const combined = buffer.join('');
    expect(combined).toContain('BUỔI CHẦU CUỐI NĂM');
    expect(combined).toContain('TAM TÁO');
  });
});
