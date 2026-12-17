// GitHub web upload. Runs inside the Aside REPL with the user's signed-in GitHub session (no git needed).
// Body of: async function (openTab, closeTab, sleep, repo, dir, files, message) -> { ok, files, landed }
// Uploads the given local files into <repo>/<dir> on the main branch as one commit. Existing files with the same name are replaced.
const url = 'https://github.com/' + repo + '/upload/main' + (dir ? '/' + dir : '');
const tab = await openTab(url);
try {
  if (!/\/upload\//.test(tab.url())) throw new Error('GITHUB_LOGIN_NEEDED_OR_NO_ACCESS (landed on ' + tab.url() + ')');
  await tab.locator('input[type=file]').setInputFiles(files);
  let n = 0;
  for (let i = 0; i < 60; i++) {
    await sleep(1500);
    n = await tab.evaluate(() => [...document.querySelectorAll('.js-manifest-file-entry')].filter(e => e.innerText.trim()).length);
    if (n >= files.length) break;
  }
  if (n < files.length) throw new Error('only ' + n + ' of ' + files.length + ' files finished uploading');
  await tab.getByRole('textbox', { name: 'Commit summary' }).fill(message);
  await tab.getByRole('button', { name: 'Commit changes' }).click();
  // GitHub shows .../upload while it processes the commit, then moves to the folder page.
  for (let i = 0; i < 40; i++) { await sleep(1500); if (!/\/upload(\/|$)/.test(tab.url())) break; }
  if (/\/upload(\/|$)/.test(tab.url())) throw new Error('commit did not complete');
  return { ok: true, files: files.length, landed: tab.url() };
} finally { await closeTab(tab); }
