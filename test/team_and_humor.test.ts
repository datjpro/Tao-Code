import { describe, expect, it } from 'bun:test';
import { groupCommitsByAuthor, calculateTeamStats, calculateGitStats } from '../src/git/parser.ts';
import { parseGithubSlug } from '../src/git/remote.ts';
import { judgeStats } from '../src/engine/judge.ts';
import { renderTeamLeaderboard } from '../src/render/terminal.ts';
import { generateInteractiveWebPage } from '../src/render/export.ts';
import type { RawCommit } from '../src/types.ts';

describe('Team Mode & Advanced Humor Metrics (Phase 6 & 7)', () => {
  const teamCommits: RawCommit[] = [
    // Author A: Heavy committer + Night owl
    {
      hash: 'a1',
      author: 'Alice Lead',
      email: 'alice@team.com',
      date: new Date('2026-06-01T02:00:00'),
      message: 'Initial project setup',
      files: ['src/a.ts'],
    },
    {
      hash: 'a2',
      author: 'Alice Lead',
      email: 'alice@team.com',
      date: new Date('2026-06-02T03:00:00'),
      message: 'Add db queries',
      files: ['src/db.ts'],
    },
    {
      hash: 'a3',
      author: 'Alice Lead',
      email: 'alice@team.com',
      date: new Date('2026-06-03T04:00:00'),
      message: 'Optimize cluster',
      files: ['k8s.yaml'],
    },
    // Author B: Lazy messages
    {
      hash: 'b1',
      author: 'Bob Fixer',
      email: 'bob@team.com',
      date: new Date('2026-06-05T14:00:00'),
      message: 'fix',
      files: ['src/ui.tsx'],
    },
    {
      hash: 'b2',
      author: 'Bob Fixer',
      email: 'bob@team.com',
      date: new Date('2026-06-06T15:00:00'),
      message: 'wip',
      files: ['src/ui.tsx'],
    },
  ];

  it('T-060 & T-061: should group commits by author and assign royal titles', () => {
    const authorMap = groupCommitsByAuthor(teamCommits);
    expect(authorMap.size).toBe(2);
    expect(authorMap.get('Alice Lead')?.length).toBe(3);
    expect(authorMap.get('Bob Fixer')?.length).toBe(2);

    const teamReport = calculateTeamStats(teamCommits, 'team-repo', 2026);
    expect(teamReport.totalCommits).toBe(5);
    expect(teamReport.members.length).toBe(2);

    // Alice has 3 commits (top 1) -> Táo Chúa
    expect(teamReport.members[0]?.authorName).toBe('Alice Lead');
    expect(teamReport.members[0]?.royalTitle).toContain('Táo Chúa Sơn Lâm');

    // Bob has lazy messages -> Táo Tiết Kiệm Lời
    expect(teamReport.members[1]?.authorName).toBe('Bob Fixer');
    expect(teamReport.members[1]?.royalTitle).toContain('Táo Tiết Kiệm Lời');
  });

  it('T-062: should render Team Leaderboard with rank medals and stats', () => {
    const teamReport = calculateTeamStats(teamCommits, 'team-repo', 2026);
    const output = renderTeamLeaderboard(teamReport, true);

    expect(output).toContain('ĐẠI HỘI TÁO QUÂN TOÀN TEAM');
    expect(output).toContain('Alice Lead');
    expect(output).toContain('Bob Fixer');
    expect(output).toContain('Táo Chúa Sơn Lâm');
  });

  it('T-070: should award TAO_THU_SAU_MAU_CHAY for Friday afternoon deployments', () => {
    // 2026-06-05 is Friday, 17:30
    const fridayCommits: RawCommit[] = Array.from({ length: 6 }, (_, i) => ({
      hash: `f${i}`,
      author: 'Friday Warrior',
      email: 'fw@test.com',
      date: new Date(`2026-06-05T17:3${i}:00`),
      message: `deploy v1.${i} to prod`,
      files: ['src/app.ts'],
    }));

    const stats = calculateGitStats(fridayCommits, 'friday-repo', 2026);
    expect(stats.fridayAfternoonCommits).toBe(6);

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_THU_SAU_MAU_CHAY');
  });

  it('T-071: should award TAO_HUYET_AP_CAO for panic/rage commit messages', () => {
    const rageCommits: RawCommit[] = [
      {
        hash: 'r1',
        author: 'Rage Dev',
        email: 'rage@test.com',
        date: new Date('2026-07-01T10:00:00'),
        message: 'why the fuck does this not work???',
        files: ['src/a.ts'],
      },
      {
        hash: 'r2',
        author: 'Rage Dev',
        email: 'rage@test.com',
        date: new Date('2026-07-01T11:00:00'),
        message: 'god please save me toang roi',
        files: ['src/a.ts'],
      },
      {
        hash: 'r3',
        author: 'Rage Dev',
        email: 'rage@test.com',
        date: new Date('2026-07-01T12:00:00'),
        message: 'cuu toi voi cay the nho',
        files: ['src/a.ts'],
      },
      {
        hash: 'r4',
        author: 'Rage Dev',
        email: 'rage@test.com',
        date: new Date('2026-07-01T13:00:00'),
        message: 'sao lai the nay khoc het nuoc mat',
        files: ['src/a.ts'],
      },
      {
        hash: 'r5',
        author: 'Rage Dev',
        email: 'rage@test.com',
        date: new Date('2026-07-01T14:00:00'),
        message: 'finally works aaaaa',
        files: ['src/a.ts'],
      },
    ];

    const stats = calculateGitStats(rageCommits, 'rage-repo', 2026);
    expect(stats.rageCommits).toBe(5);

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_HUYET_AP_CAO');
  });

  it('T-072: should award TAO_BOM_CUM for mega commit touching > 20 files', () => {
    const filesList = Array.from({ length: 30 }, (_, i) => `src/file_${i}.ts`);
    const bombCommits: RawCommit[] = Array.from({ length: 5 }, (_, i) => ({
      hash: `b${i}`,
      author: 'Bomber',
      email: 'bomber@test.com',
      date: new Date(`2026-08-0${i + 1}T10:00:00`),
      message: `Massive refactor batch ${i}`,
      files: filesList,
    }));

    const stats = calculateGitStats(bombCommits, 'bomb-repo', 2026);
    expect(stats.megaPushCommits).toBe(5);

    const report = judgeStats(stats);
    const titleIds = report.titles.map((t) => t.id);
    expect(titleIds).toContain('TAO_BOM_CUM');
  });

  it('T-080: should parse GitHub slug or URL correctly', () => {
    expect(parseGithubSlug('facebook/react')).toEqual({ owner: 'facebook', repo: 'react' });
    expect(parseGithubSlug('https://github.com/torvalds/linux')).toEqual({
      owner: 'torvalds',
      repo: 'linux',
    });
    expect(parseGithubSlug('invalid-string')).toBeNull();
  });

  it('T-081: should generate interactive HTML web showcase with fireworks canvas', () => {
    const stats = calculateGitStats(teamCommits, 'web-repo', 2026);
    const report = judgeStats(stats);
    const html = generateInteractiveWebPage(report);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).toContain('canvas id="fireworks"');
    expect(html).toContain('Báo Cáo Táo Quân');
  });
});
