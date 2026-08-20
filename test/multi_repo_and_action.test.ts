import { describe, expect, it, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import {
  findGitRepositories,
  scanWorkspaceRepositories,
  renderMultiRepoReport,
} from '../src/git/scanner.ts';
import { exportReportToFile } from '../src/render/export.ts';

describe('Multi-Repo Scanner & GitHub Action Integration', () => {
  const workspaceDir = path.join(os.tmpdir(), `tao-multi-test-${Date.now()}`);
  const repoAlpha = path.join(workspaceDir, 'repo-alpha');
  const repoBeta = path.join(workspaceDir, 'repo-beta');
  const ignoredDir = path.join(workspaceDir, 'node_modules', 'dummy-git');

  beforeAll(async () => {
    fs.mkdirSync(repoAlpha, { recursive: true });
    fs.mkdirSync(repoBeta, { recursive: true });
    fs.mkdirSync(ignoredDir, { recursive: true });

    const run = async (cmd: string[], cwd: string, date?: string) => {
      const env = date
        ? { GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date }
        : {};
      const p = Bun.spawn(cmd, {
        cwd,
        env: { ...process.env, ...env },
      });
      await p.exited;
    };

    // Setup repo-alpha (Night Owl repo with 2am commits)
    await run(['git', 'init'], repoAlpha);
    await run(['git', 'config', 'user.name', 'Tao Alpha'], repoAlpha);
    await run(['git', 'config', 'user.email', 'alpha@taocode.vn'], repoAlpha);

    fs.writeFileSync(path.join(repoAlpha, 'backend.go'), 'package main\nfunc main() {}\n');
    await run(['git', 'add', 'backend.go'], repoAlpha);
    await run(
      ['git', 'commit', '-m', 'feat: midnight backend logic', '--date=2025-05-07 02:30:00'],
      repoAlpha,
      '2025-05-07 02:30:00'
    );

    fs.writeFileSync(path.join(repoAlpha, 'server.go'), 'package main\nfunc serve() {}\n');
    await run(['git', 'add', 'server.go'], repoAlpha);
    await run(
      ['git', 'commit', '-m', 'fix', '--date=2025-05-08 03:15:00'],
      repoAlpha,
      '2025-05-08 03:15:00'
    );

    // Setup repo-beta (Weekend repo with Sunday commit)
    await run(['git', 'init'], repoBeta);
    await run(['git', 'config', 'user.name', 'Tao Beta'], repoBeta);
    await run(['git', 'config', 'user.email', 'beta@taocode.vn'], repoBeta);

    fs.writeFileSync(path.join(repoBeta, 'App.tsx'), 'export const App = () => null;\n');
    await run(['git', 'add', 'App.tsx'], repoBeta);
    await run(
      ['git', 'commit', '-m', 'feat: Sunday UI design', '--date=2025-06-15 14:00:00'],
      repoBeta,
      '2025-06-15 14:00:00'
    );

    // Setup dummy .git in ignored directory to test filter
    await run(['git', 'init'], ignoredDir);
  });

  afterAll(() => {
    try {
      fs.rmSync(workspaceDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error
    }
  });

  it('T-SCAN-01: should discover all valid git repositories while ignoring node_modules', async () => {
    const repos = await findGitRepositories(workspaceDir, { maxDepth: 3 });
    const normalizedRepos = repos.map((r) => path.resolve(r));

    expect(normalizedRepos).toContain(path.resolve(repoAlpha));
    expect(normalizedRepos).toContain(path.resolve(repoBeta));
    expect(normalizedRepos).not.toContain(path.resolve(ignoredDir));
  });

  it('T-SCAN-02: should return empty list for non-existent workspace', async () => {
    const repos = await findGitRepositories(path.join(workspaceDir, 'non-existent-dir'));
    expect(repos).toEqual([]);
  });

  it('T-SCAN-03: should scan and aggregate statistics across all workspace repositories', async () => {
    const report = await scanWorkspaceRepositories(workspaceDir, { year: 2025 });

    expect(report.totalRepositories).toBe(2);
    expect(report.totalCommits).toBe(3);
    expect(report.repositories.length).toBe(2);

    // Repo Alpha has 2 commits, Repo Beta has 1 commit
    expect(report.mostActiveRepo?.repoName).toBe('repo-alpha');
    expect(report.mostActiveRepo?.count).toBe(2);

    // Repo Alpha has 2 late night commits (2am & 3am)
    expect(report.mostLateNightRepo?.repoName).toBe('repo-alpha');
    expect(report.mostLateNightRepo?.count).toBe(2);

    // Repo Beta has 1 weekend commit (Sunday)
    expect(report.mostWeekendRepo?.repoName).toBe('repo-beta');
    expect(report.mostWeekendRepo?.count).toBe(1);

    // Poems
    expect(report.openingPoem.length).toBeGreaterThan(0);
    expect(report.closingPoem.length).toBeGreaterThan(0);
  });

  it('T-SCAN-04: should render terminal Multi-Repo report cleanly with and without color', async () => {
    const report = await scanWorkspaceRepositories(workspaceDir, { year: 2025 });

    const colorOutput = renderMultiRepoReport(report, false);
    expect(colorOutput).toContain('ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE');
    expect(colorOutput).toContain('repo-alpha');
    expect(colorOutput).toContain('repo-beta');

    const noColorOutput = renderMultiRepoReport(report, true);
    expect(noColorOutput).toContain('ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE');
    expect(noColorOutput).toContain('TỔNG QUAN HỆ SINH THÁI WORKSPACE:');
    // Ensure no ANSI escape characters exist
    expect(noColorOutput).not.toMatch(/\x1b\[[0-9;]*m/);
  });

  it('T-SCAN-05: should export Multi-Repo report to SVG, HTML, and TXT files', async () => {
    const report = await scanWorkspaceRepositories(workspaceDir, { year: 2025 });

    const svgFile = path.join(workspaceDir, 'multi-report.svg');
    const htmlFile = path.join(workspaceDir, 'multi-report.html');
    const txtFile = path.join(workspaceDir, 'multi-report.txt');

    exportReportToFile(report, svgFile);
    exportReportToFile(report, htmlFile);
    exportReportToFile(report, txtFile);

    expect(fs.existsSync(svgFile)).toBe(true);
    expect(fs.existsSync(htmlFile)).toBe(true);
    expect(fs.existsSync(txtFile)).toBe(true);

    const svgContent = fs.readFileSync(svgFile, 'utf-8');
    expect(svgContent).toContain('<svg');
    expect(svgContent).toContain('BÁO CÁO TÁO QUÂN');

    const htmlContent = fs.readFileSync(htmlFile, 'utf-8');
    expect(htmlContent).toContain('<!DOCTYPE html>');
    expect(htmlContent).toContain('Báo Cáo Táo Quân');

    const txtContent = fs.readFileSync(txtFile, 'utf-8');
    expect(txtContent).toContain('ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE');
  });

  it('T-ACTION-01: should validate action.yml structure and inputs/outputs definition', () => {
    const actionPath = path.resolve('action.yml');
    expect(fs.existsSync(actionPath)).toBe(true);

    const actionContent = fs.readFileSync(actionPath, 'utf-8');
    expect(actionContent).toContain('name:');
    expect(actionContent).toContain('description:');
    expect(actionContent).toContain('inputs:');
    expect(actionContent).toContain('outputs:');
    expect(actionContent).toContain('runs:');

    // Check specific inputs
    expect(actionContent).toContain('year:');
    expect(actionContent).toContain('team:');
    expect(actionContent).toContain('scan:');
    expect(actionContent).toContain('export-path:');
    expect(actionContent).toContain('create-issue:');
    expect(actionContent).toContain('issue-title:');

    // Check specific outputs
    expect(actionContent).toContain('report:');
    expect(actionContent).toContain('export-file:');
  });

  it('T-ACTION-02: should validate examples/workflows/tao-code-report.yml workflow template', () => {
    const workflowPath = path.resolve('examples/workflows/tao-code-report.yml');
    expect(fs.existsSync(workflowPath)).toBe(true);

    const workflowContent = fs.readFileSync(workflowPath, 'utf-8');
    expect(workflowContent).toContain('schedule:');
    expect(workflowContent).toContain('cron:');
    expect(workflowContent).toContain('workflow_dispatch:');
    expect(workflowContent).toContain('fetch-depth: 0');
    expect(workflowContent).toContain('actions/upload-artifact');
  });

  it('T-CLI-01: should execute CLI with --scan option successfully', async () => {
    const proc = Bun.spawn(['bun', 'run', 'src/cli.ts', workspaceDir, '--scan', '--year', '2025', '--no-color'], {
      stdout: 'pipe',
      stderr: 'pipe',
    });

    const stdout = await new Response(proc.stdout).text();
    const exitCode = await proc.exited;

    expect(exitCode).toBe(0);
    expect(stdout).toContain('ĐẠI BÁO CÁO TÁO QUÂN WORKSPACE');
    expect(stdout).toContain('repo-alpha');
    expect(stdout).toContain('repo-beta');
  });
});
