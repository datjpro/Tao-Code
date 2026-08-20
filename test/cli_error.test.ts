import { describe, expect, it } from 'bun:test';
import os from 'os';
import fs from 'fs';
import path from 'path';

describe('CLI Options & Error Handling (Phase 4 / T-042)', () => {
  it('should print help and exit with code 0 on --help', async () => {
    const proc = Bun.spawn(['bun', 'run', 'src/cli.ts', '--help'], {
      cwd: process.cwd(),
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const stdout = await new Response(proc.stdout).text();
    const code = await proc.exited;

    expect(code).toBe(0);
    expect(stdout).toContain('Báo Cáo Táo Quân Từ Git History');
    expect(stdout).toContain('--year');
  });

  it('should print version and exit with code 0 on --version', async () => {
    const proc = Bun.spawn(['bun', 'run', 'src/cli.ts', '--version'], {
      cwd: process.cwd(),
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const stdout = await new Response(proc.stdout).text();
    const code = await proc.exited;

    expect(code).toBe(0);
    expect(stdout).toContain('tao-code v');
  });

  it('should return error code 1 for non-existent directory', async () => {
    const proc = Bun.spawn(
      ['bun', 'run', 'src/cli.ts', 'Z:\\non_existent_folder_xyz_12345'],
      {
        cwd: process.cwd(),
        stdout: 'pipe',
        stderr: 'pipe',
      }
    );
    const stderr = await new Response(proc.stderr).text();
    const code = await proc.exited;

    expect(code).toBe(1);
    expect(stderr).toContain('không tồn tại');
  });

  it('should return error code 1 for directory that is not a git repo', async () => {
    const tempDir = path.join(os.tmpdir(), `tao-non-git-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });

    const proc = Bun.spawn(['bun', 'run', path.resolve('src/cli.ts'), tempDir], {
      cwd: process.cwd(),
      stdout: 'pipe',
      stderr: 'pipe',
    });
    const stderr = await new Response(proc.stderr).text();
    const code = await proc.exited;

    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch {
      // ignore
    }

    expect(code).toBe(1);
    expect(stderr).toContain('không phải là một thư mục Git repository hợp lệ');
  });
});
