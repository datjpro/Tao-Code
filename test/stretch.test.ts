import { describe, expect, it } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { generateAiPoem } from '../src/engine/ai.ts';
import { generateSvgPoster, exportReportToFile } from '../src/render/export.ts';
import { calculateGitStats } from '../src/git/parser.ts';
import { judgeStats } from '../src/engine/judge.ts';
import type { RawCommit } from '../src/types.ts';

describe('Stretch Features (Phase 5 / T-050, T-051, T-052)', () => {
  const sampleCommits: RawCommit[] = [
    {
      hash: 'aaa111',
      author: 'Nguyen Van Dev',
      email: 'dev@test.com',
      date: new Date('2026-04-10T01:00:00'),
      message: 'fix',
      files: ['src/App.tsx', 'src/main.css'],
    },
    {
      hash: 'bbb222',
      author: 'Nguyen Van Dev',
      email: 'dev@test.com',
      date: new Date('2026-04-11T02:00:00'),
      message: 'update',
      files: ['src/Button.vue', 'src/index.html'],
    },
  ];

  it('T-050: should gracefully fallback to null when Ollama is offline', async () => {
    const stats = calculateGitStats(sampleCommits, 'fe-repo', 2026);
    const result = await generateAiPoem(stats, 'http://127.0.0.1:59999'); // Unused port
    expect(result).toBeNull();
  });

  it('T-051: should generate valid SVG poster containing stats and headers', () => {
    const stats = calculateGitStats(sampleCommits, 'fe-repo', 2026, 'Nguyen Van Dev');
    const report = judgeStats(stats);
    const svg = generateSvgPoster(report);

    expect(svg).toContain('<svg');
    expect(svg).toContain('BÁO CÁO TÁO QUÂN');
    expect(svg).toContain('fe-repo');
    expect(svg).toContain('</svg>');
  });

  it('T-051: should export report to .svg, .html, and .txt files correctly', () => {
    const tempDir = path.join(os.tmpdir(), `tao-export-test-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });

    const stats = calculateGitStats(sampleCommits, 'fe-repo', 2026, 'Nguyen Van Dev');
    const report = judgeStats(stats);

    const svgPath = path.join(tempDir, 'report.svg');
    const htmlPath = path.join(tempDir, 'report.html');
    const txtPath = path.join(tempDir, 'report.txt');

    exportReportToFile(report, svgPath);
    exportReportToFile(report, htmlPath);
    exportReportToFile(report, txtPath);

    expect(fs.existsSync(svgPath)).toBe(true);
    expect(fs.readFileSync(svgPath, 'utf-8')).toContain('<svg');

    expect(fs.existsSync(htmlPath)).toBe(true);
    expect(fs.readFileSync(htmlPath, 'utf-8')).toContain('<!DOCTYPE html>');

    expect(fs.existsSync(txtPath)).toBe(true);
    expect(fs.readFileSync(txtPath, 'utf-8')).toContain('BÁO CÁO TÁO QUÂN');

    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  });

  it('T-052: should assign frontend domain title when repo is frontend heavy', () => {
    const stats = calculateGitStats(sampleCommits, 'fe-repo', 2026);
    expect(stats.primaryDomain).toBe('frontend');
  });
});
