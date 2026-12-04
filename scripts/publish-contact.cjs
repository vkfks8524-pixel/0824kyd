'use strict';
// Run by the site owner after setting KYD_CONTACT_EMAIL in their own terminal.
const { execFileSync } = require('node:child_process'), path = require('node:path');
const cwd = path.resolve(__dirname, '..'), run = (c, a, env) => execFileSync(c, a, { cwd, stdio: 'inherit', env: { ...process.env, ...env } }), out = a => execFileSync('git', a, { cwd, encoding: 'utf8' }).trim();
if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test((process.env.KYD_CONTACT_EMAIL || '').trim())) { console.error('KYD_CONTACT_EMAIL 값을 먼저 설정해 주세요.'); process.exit(1); }
// Keep the repository's existing commit identity (a GitHub noreply address).
const name = out(['log', '-1', '--format=%an']), mail = out(['log', '-1', '--format=%ae']);
run(process.execPath, ['scripts/build-site.cjs']);
run(process.execPath, ['scripts/test-site.cjs']);
run('git', ['add', '-A']);
run('git', ['commit', '-m', 'Publish contact address and document how messages are handled\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>'], { GIT_AUTHOR_NAME: name, GIT_AUTHOR_EMAIL: mail, GIT_COMMITTER_NAME: name, GIT_COMMITTER_EMAIL: mail });
run('git', ['push', 'origin', 'main']);
console.log('올렸습니다. 1~2분 뒤 공개 사이트에 반영됩니다.');
