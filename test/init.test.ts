import { describe, expect, it } from 'bun:test';
import { calculateGitStats } from '../src/git/parser.ts';
import { judgeStats } from '../src/engine/judge.ts';

describe('Initial Environment & Types Test', () => {
  it('should initialize and pass basic calculation placeholder', () => {
    const stats = calculateGitStats([], 'test-repo', 2026);
    expect(stats.totalCommits).toBe(0);
    expect(stats.repoName).toBe('test-repo');

    const report = judgeStats(stats);
    expect(report.titles.length).toBeGreaterThan(0);
    expect(report.titles[0]?.id).toBe('TAO_TAP_SU');
  });
});
