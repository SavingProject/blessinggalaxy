import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  sanitizeAdminUploadRelativePath,
  writeUploadedGameProjectFiles,
} from './securityVault';

test('writeUploadedGameProjectFiles supports single file, multiple files, folders, and overwrites existing files', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-admin-upload-'));
  try {
    // Seed an existing file and nested folder file
    fs.mkdirSync(path.join(tmpRoot, 'src', 'components'), { recursive: true });
    fs.writeFileSync(path.join(tmpRoot, 'README.md'), 'old-readme', 'utf8');
    fs.writeFileSync(
      path.join(tmpRoot, 'src', 'components', 'Hud.tsx'),
      'old-hud-v1',
      'utf8'
    );

    // 1. Single file overwrite
    const singleRes = writeUploadedGameProjectFiles(tmpRoot, [
      {
        relativePath: 'README.md',
        contentBase64: Buffer.from('new-readme-v2', 'utf8').toString('base64'),
      },
    ]);
    assert.deepEqual(singleRes.overwrittenPaths, ['README.md']);
    assert.deepEqual(singleRes.createdPaths, []);
    assert.equal(singleRes.skipped.length, 0);
    assert.equal(fs.readFileSync(path.join(tmpRoot, 'README.md'), 'utf8'), 'new-readme-v2');

    // 2. Multiple files & nested folder upload with mixed overwrite + create
    const multiRes = writeUploadedGameProjectFiles(
      tmpRoot,
      [
        {
          relativePath: 'components/Hud.tsx',
          contentBase64: Buffer.from('updated-hud-v2', 'utf8').toString('base64'),
        },
        {
          relativePath: 'assets/skins/new-ship.txt',
          contentBase64: Buffer.from('brand-new-asset', 'utf8').toString('base64'),
        },
      ],
      'src'
    );
    assert.deepEqual(multiRes.overwrittenPaths, ['src/components/Hud.tsx']);
    assert.deepEqual(multiRes.createdPaths, ['src/assets/skins/new-ship.txt']);
    assert.equal(multiRes.skipped.length, 0);
    assert.equal(
      fs.readFileSync(path.join(tmpRoot, 'src', 'components', 'Hud.tsx'), 'utf8'),
      'updated-hud-v2'
    );
    assert.equal(
      fs.readFileSync(path.join(tmpRoot, 'src', 'assets', 'skins', 'new-ship.txt'), 'utf8'),
      'brand-new-asset'
    );

    // 3. Explicit root alias ('/') works cleanly
    const rootRes = writeUploadedGameProjectFiles(
      tmpRoot,
      [
        {
          relativePath: 'config.json',
          contentBase64: Buffer.from('{"ok":true}', 'utf8').toString('base64'),
        },
      ],
      '/'
    );
    assert.deepEqual(rootRes.createdPaths, ['config.json']);
    assert.equal(fs.readFileSync(path.join(tmpRoot, 'config.json'), 'utf8'), '{"ok":true}');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test('writeUploadedGameProjectFiles blocks path traversal, symlinks, system dirs, and secret vaults', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-admin-upload-sec-'));
  const outsideDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bg-admin-outside-'));
  try {
    // Create a symlink inside project pointing outside
    fs.symlinkSync(outsideDir, path.join(tmpRoot, 'linked-out'));

    assert.equal(sanitizeAdminUploadRelativePath('../escape.txt').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('src/../../escape.txt').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('C:\\Windows\\system.ini').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('src/\0evil.ts').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('.git/config').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('node_modules/pkg/index.js').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('.env').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('data/player-ingame-wallets.enc').ok, false);
    assert.equal(sanitizeAdminUploadRelativePath('data/divi-wallets.enc').ok, false);

    const res = writeUploadedGameProjectFiles(tmpRoot, [
      {
        relativePath: '../escape.txt',
        contentBase64: Buffer.from('nope', 'utf8').toString('base64'),
      },
      {
        relativePath: 'linked-out/pwn.txt',
        contentBase64: Buffer.from('nope', 'utf8').toString('base64'),
      },
      {
        relativePath: '.env',
        contentBase64: Buffer.from('SECRET=1', 'utf8').toString('base64'),
      },
      {
        relativePath: 'data/player-ingame-wallets.enc',
        contentBase64: Buffer.from('tamper', 'utf8').toString('base64'),
      },
      {
        relativePath: 'safe/update.txt',
        contentBase64: Buffer.from('allowed', 'utf8').toString('base64'),
      },
    ]);

    assert.deepEqual(res.createdPaths, ['safe/update.txt']);
    assert.equal(res.skipped.length, 4);
    assert.equal(fs.existsSync(path.join(outsideDir, 'pwn.txt')), false);
    assert.equal(fs.existsSync(path.join(tmpRoot, '.env')), false);
    assert.equal(fs.readFileSync(path.join(tmpRoot, 'safe', 'update.txt'), 'utf8'), 'allowed');
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
    fs.rmSync(outsideDir, { recursive: true, force: true });
  }
});
