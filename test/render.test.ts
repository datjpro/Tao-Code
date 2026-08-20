import { describe, expect, it } from 'bun:test';
import { renderTerminal } from '../src/render/terminal.ts';
import { calculateGitStats } from '../src/git/parser.ts';
import { judgeStats } from '../src/engine/judge.ts';
import type { RawCommit } from '../src/types.ts';

describe('Terminal Render & Flags (Phase 3)', () => {
  const sampleCommits: RawCommit[] = [
    {
      hash: 'abc1234',
      author: 'Dev Sieu Cap',
      email: 'dev@test.com',
      date: new Date('2026-05-10T02:30:00'),
      message: 'fix bug',
      files: ['src/index.ts'],
    },
    {
      hash: 'def5678',
      author: 'Dev Sieu Cap',
      email: 'dev@test.com',
      date: new Date('2026-05-11T03:45:00'),
      message: 'wip',
      files: ['src/index.ts', 'src/db.ts'],
    },
  ];

  it('T-030: should render full report with Vietnamese text, stats and ASCII banner', () => {
    const stats = calculateGitStats(sampleCommits, 'super-repo', 2026, 'Dev Sieu Cap');
    const report = judgeStats(stats);
    const output = renderTerminal(report, false);

    expect(output).toContain('BÁO CÁO TÁO QUÂN');
    expect(output).toContain('super-repo');
    expect(output).toContain('Dev Sieu Cap');
    expect(output).toContain('THỐNG KÊ HOẠT ĐỘNG CẢ NĂM:');
    expect(output).toContain('SẮC PHONG DANH HIỆU TÁO QUÂN:');
    expect(output).toContain('Lời tâu đã cạn, sớ đã dâng xong');
  });

  it('T-032: should strip ANSI escape sequences when noColor is true', () => {
    const stats = calculateGitStats(sampleCommits, 'super-repo', 2026, 'Dev Sieu Cap');
    const report = judgeStats(stats);
    const plainOutput = renderTerminal(report, true);

    // ANSI escape code regex: \u001b\[.*?m
    const ansiRegex = /\u001b\[[0-9;]*m/;
    expect(ansiRegex.test(plainOutput)).toBe(false);
    expect(plainOutput).toContain('BÁO CÁO TÁO QUÂN');
    expect(plainOutput).toContain('Tổng số commit:        2');
  });
});
