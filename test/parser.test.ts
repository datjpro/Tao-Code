import { describe, expect, it } from 'bun:test';
import { parseGitLogOutput, calculateGitStats, determineDomain } from '../src/git/parser.ts';
import type { RawCommit } from '../src/types.ts';

describe('Git Log Parser & Statistics (Phase 1)', () => {
  const sampleLogOutput = `===COMMIT_TAO_START===
1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b
Nguyen Van Dev
dev@example.com
2026-03-15T02:30:00.000Z
fix bug
===MSG_TAO_END===
src/index.ts
package.json
===COMMIT_TAO_START===
2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c
Nguyen Van Dev
dev@example.com
2026-03-16T14:15:00.000Z
Implement comprehensive authentication system with OAuth2 and JWT refresh tokens
===MSG_TAO_END===
src/auth/oauth.ts
src/auth/jwt.ts
src/index.ts
===COMMIT_TAO_START===
3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d
Nguyen Van Dev
dev@example.com
2026-03-17T23:45:00.000Z
wip
===MSG_TAO_END===
src/auth/oauth.ts
`;

  it('T-010: should parse raw git log output with custom delimiters correctly', () => {
    const commits = parseGitLogOutput(sampleLogOutput);
    expect(commits.length).toBe(3);

    expect(commits[0]?.hash).toBe('1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b');
    expect(commits[0]?.author).toBe('Nguyen Van Dev');
    expect(commits[0]?.email).toBe('dev@example.com');
    expect(commits[0]?.message).toBe('fix bug');
    expect(commits[0]?.files).toEqual(['src/index.ts', 'package.json']);
    expect(commits[0]?.date.toISOString()).toBe('2026-03-15T02:30:00.000Z');

    expect(commits[1]?.message).toContain('Implement comprehensive authentication');
    expect(commits[1]?.files.length).toBe(3);

    expect(commits[2]?.message).toBe('wip');
  });

  it('T-010: should handle empty or invalid output safely without crash', () => {
    expect(parseGitLogOutput('')).toEqual([]);
    expect(parseGitLogOutput('   \n\n  ')).toEqual([]);
    expect(parseGitLogOutput('invalid format without delimiters')).toEqual([]);
  });

  it('T-011: should calculate basic statistics (total, hourly distribution, weekday vs weekend)', () => {
    const commits: RawCommit[] = [
      {
        hash: '1',
        author: 'Dev',
        email: 'dev@test.com',
        // 2026-03-15 is Sunday (Weekend), 02:00
        date: new Date('2026-03-15T02:00:00'),
        message: 'fix',
        files: ['a.ts'],
      },
      {
        hash: '2',
        author: 'Dev',
        email: 'dev@test.com',
        // 2026-03-16 is Monday (Weekday), 10:00
        date: new Date('2026-03-16T10:00:00'),
        message: 'Add feature A',
        files: ['b.ts'],
      },
      {
        hash: '3',
        author: 'Dev',
        email: 'dev@test.com',
        // 2026-03-21 is Saturday (Weekend), 22:00
        date: new Date('2026-03-21T22:00:00'),
        message: 'Update documentation and types',
        files: ['c.ts'],
      },
    ];

    const stats = calculateGitStats(commits, 'my-repo', 2026);
    expect(stats.totalCommits).toBe(3);
    expect(stats.weekendCommits).toBe(2);
    expect(stats.weekdayCommits).toBe(1);
    expect(stats.weekendRatio).toBeCloseTo(2 / 3);
    expect(stats.hourlyDistribution[2]).toBe(1);
    expect(stats.hourlyDistribution[10]).toBe(1);
    expect(stats.hourlyDistribution[22]).toBe(1);
  });

  it('T-012: should detect late night ratio, lazy messages, streaks and top files', () => {
    const commits: RawCommit[] = [
      // Day 1: Sunday 03:00 (Late night, lazy message)
      {
        hash: '1',
        author: 'Dev',
        email: 'dev@test.com',
        date: new Date('2026-03-15T03:00:00'),
        message: 'fix',
        files: ['src/main.ts', 'src/utils.ts'],
      },
      // Day 2: Monday 04:00 (Late night, lazy message)
      {
        hash: '2',
        author: 'Dev',
        email: 'dev@test.com',
        date: new Date('2026-03-16T04:00:00'),
        message: 'wip',
        files: ['src/main.ts', 'docker-compose.yml'],
      },
      // Day 3: Tuesday 14:00 (Normal, long message)
      {
        hash: '3',
        author: 'Dev',
        email: 'dev@test.com',
        date: new Date('2026-03-17T14:00:00'),
        message: 'Refactor database query optimization for performance improvements',
        files: ['src/main.ts', 'src/db.ts'],
      },
      // Day 3: Tuesday 15:00 (2nd commit on same day)
      {
        hash: '4',
        author: 'Dev',
        email: 'dev@test.com',
        date: new Date('2026-03-17T15:00:00'),
        message: 'update',
        files: ['src/main.ts'],
      },
    ];

    const stats = calculateGitStats(commits, 'my-repo', 2026);

    // Late night (0h-5h): 2 commits (03:00, 04:00) out of 4 -> 50%
    expect(stats.lateNightCommits).toBe(2);
    expect(stats.lateNightRatio).toBe(0.5);

    // Lazy commits: 'fix' (3), 'wip' (3), 'update' (6) -> 3 out of 4 -> 75%
    expect(stats.lazyCommits).toBe(3);
    expect(stats.lazyRatio).toBe(0.75);
    expect(stats.shortestMessage).toBe('fix');
    expect(stats.longestMessage).toContain('Refactor database query optimization');

    // Streak: March 15, 16, 17 -> 3 consecutive days
    expect(stats.activeDaysCount).toBe(3);
    expect(stats.longestStreakDays).toBe(3);

    // Most active day: March 17 (2 commits)
    expect(stats.mostActiveDay.count).toBe(2);

    // Most modified files: src/main.ts appears in all 4 commits
    expect(stats.mostModifiedFiles[0]?.path).toBe('src/main.ts');
    expect(stats.mostModifiedFiles[0]?.count).toBe(4);
  });

  it('T-012 & T-052: should categorize primary domain based on file extensions', () => {
    const feExtensions = { ts: 10, tsx: 20, css: 5 };
    expect(determineDomain(feExtensions)).toBe('frontend');

    const beExtensions = { go: 15, sql: 10, py: 5 };
    expect(determineDomain(beExtensions)).toBe('backend');

    const devopsExtensions = { yaml: 12, dockerfile: 8, sh: 4 };
    expect(determineDomain(devopsExtensions)).toBe('devops');

    const fullstack = { tsx: 10, go: 10 };
    expect(determineDomain(fullstack)).toBe('fullstack');
  });
});
