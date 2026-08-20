import { describe, expect, it } from 'bun:test';
import { TITLE_TEMPLATES } from '../src/engine/templates.ts';
import { judgeStats } from '../src/engine/judge.ts';
import type { GitStats, TitleId } from '../src/types.ts';

function createMockStats(overrides: Partial<GitStats> = {}): GitStats {
  return {
    repoName: 'awesome-app',
    targetYear: 2026,
    authorName: 'Nguyen Van Dev',
    totalCommits: 50,
    hourlyDistribution: new Array(24).fill(2),
    lateNightCommits: 2,
    lateNightRatio: 2 / 50,
    weekendCommits: 5,
    weekendRatio: 5 / 50,
    weekdayCommits: 45,
    lazyCommits: 5,
    lazyRatio: 5 / 50,
    shortestMessage: 'fix',
    longestMessage: 'Add user authentication flow with JWT tokens',
    avgMessageLength: 25,
    activeDaysCount: 30,
    longestStreakDays: 2,
    mostActiveDay: { date: '2026-06-10', count: 5 },
    mostModifiedFiles: [{ path: 'src/main.ts', count: 15 }],
    fileExtensions: { ts: 20, tsx: 15 },
    primaryDomain: 'frontend',
    ...overrides,
  };
}

describe('Judge & Template Engine (Phase 2)', () => {
  it('T-020: all title templates should compile valid rhymes and non-empty highlights', () => {
    const stats = createMockStats({
      lateNightCommits: 15,
      lateNightRatio: 0.3,
      weekendCommits: 20,
      weekendRatio: 0.4,
      lazyCommits: 25,
      lazyRatio: 0.5,
      longestStreakDays: 12,
    });

    const allTitleIds: TitleId[] = [
      'TAO_DEM_KHUYA',
      'TAO_CUOI_TUAN',
      'TAO_MESSAGE_COC_LOC',
      'TAO_VA_LOI',
      'TAO_CAN_CU',
      'TAO_BOC_PHAT',
      'TAO_TAP_SU',
      'TAO_FRONTEND',
      'TAO_BACKEND',
      'TAO_DEVOPS',
    ];

    for (const id of allTitleIds) {
      const templateFn = TITLE_TEMPLATES[id];
      expect(templateFn).toBeDefined();
      const compiled = templateFn(stats);
      expect(compiled.id).toBe(id);
      expect(compiled.name).toBeString();
      expect(compiled.tagline).toBeString();
      expect(compiled.rhyme.length).toBeGreaterThanOrEqual(4);
      expect(compiled.highlights.length).toBeGreaterThan(0);
      for (const line of compiled.rhyme) {
        expect(line).not.toContain('undefined');
        expect(line).not.toContain('NaN');
      }
    }
  });

  it('T-021: should award TAO_DEM_KHUYA for heavy late night commits (0h-5h)', () => {
    const stats = createMockStats({
      totalCommits: 100,
      lateNightCommits: 40,
      lateNightRatio: 0.4,
      lazyRatio: 0.05,
      weekendRatio: 0.05,
      longestStreakDays: 1,
    });

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_DEM_KHUYA');
  });

  it('T-021: should award TAO_MESSAGE_COC_LOC for high lazy commit ratio', () => {
    const stats = createMockStats({
      totalCommits: 100,
      lazyCommits: 60,
      lazyRatio: 0.6,
      shortestMessage: 'wip',
      lateNightRatio: 0.02,
      weekendRatio: 0.05,
      longestStreakDays: 1,
    });

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_MESSAGE_COC_LOC');
  });

  it('T-021: should award TAO_CAN_CU for high consecutive streak', () => {
    const stats = createMockStats({
      totalCommits: 80,
      longestStreakDays: 15,
      lateNightRatio: 0.02,
      weekendRatio: 0.05,
      lazyRatio: 0.05,
    });

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_CAN_CU');
  });

  it('T-022: should handle low commit / new repos (< 5 commits) with TAO_TAP_SU', () => {
    const emptyStats = createMockStats({
      totalCommits: 0,
      lateNightCommits: 0,
      weekendCommits: 0,
      lazyCommits: 0,
      longestStreakDays: 0,
    });
    const emptyReport = judgeStats(emptyStats);
    expect(emptyReport.titles.length).toBe(1);
    expect(emptyReport.titles[0]?.id).toBe('TAO_TAP_SU');

    const fewCommitsStats = createMockStats({
      totalCommits: 3,
      lateNightCommits: 1,
      weekendCommits: 1,
      lazyCommits: 1,
      longestStreakDays: 1,
    });
    const fewReport = judgeStats(fewCommitsStats);
    expect(fewReport.titles.length).toBe(1);
    expect(fewReport.titles[0]?.id).toBe('TAO_TAP_SU');
  });
});
