import { describe, expect, it, beforeAll, afterAll } from 'bun:test';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { getGitCommits, calculateGitStats } from '../src/git/parser.ts';

describe('Git Integration Test on Temp Repo (T-010)', () => {
  const tempDir = path.join(os.tmpdir(), `tao-code-test-${Date.now()}`);

  beforeAll(async () => {
    fs.mkdirSync(tempDir, { recursive: true });

    // Initialize git repo in tempDir
    const run = async (cmd: string[]) => {
      const p = Bun.spawn(cmd, { cwd: tempDir });
      await p.exited;
    };

    await run(['git', 'init']);
    await run(['git', 'config', 'user.name', 'Tao Tester']);
    await run(['git', 'config', 'user.email', 'tester@taocode.vn']);

    // Commit 1
    fs.writeFileSync(path.join(tempDir, 'main.ts'), 'console.log("hello");\n');
    await run(['git', 'add', 'main.ts']);
    await run(['git', 'commit', '-m', 'feat: initial commit with main.ts']);

    // Commit 2
    fs.writeFileSync(path.join(tempDir, 'main.ts'), 'console.log("hello world");\n');
    fs.writeFileSync(path.join(tempDir, 'style.css'), 'body { background: #000; }\n');
    await run(['git', 'add', 'main.ts', 'style.css']);
    await run(['git', 'commit', '-m', 'fix']);
  });

  afterAll(() => {
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup error on Windows temp lock
    }
  });

  it('should fetch commits and compute stats on actual git repo', async () => {
    const currentYear = new Date().getFullYear();
    const commits = await getGitCommits(tempDir, { year: currentYear });

    expect(commits.length).toBe(2);
    expect(commits[0]?.author).toBe('Tao Tester');
    expect(commits[0]?.message).toBe('fix');
    expect(commits[0]?.files).toContain('style.css');

    expect(commits[1]?.message).toContain('feat: initial commit');

    const stats = calculateGitStats(commits, 'temp-repo', currentYear, 'Tao Tester');
    expect(stats.totalCommits).toBe(2);
    expect(stats.lazyCommits).toBe(1); // 'fix' is lazy
  });
});
