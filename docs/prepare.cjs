const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const releases = 'https://github.com/Tama-gon/Ekvumo-Calculator-Releases/releases';
const setup = /^Ekvumo\.Calculator(?:-(?:beta|rc|stable|win|release))?-Setup\.exe$/;
const tag = /^v?\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/;

function selectInstaller(feed) {
  // Include public pre-releases. Ignore drafts, incomplete uploads and unrelated assets.
  for (const item of feed.filter(r => !r.draft && r.published_at && tag.test(r.tag_name))
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at))) {
    for (const asset of item.assets) {
      if (!setup.test(asset.name) || asset.state !== 'uploaded' || !(asset.size > 0)) continue;
      const url = releases + '/download/' + item.tag_name + '/' + asset.name;
      if (asset.browser_download_url === url) return { url, tag: item.tag_name };
    }
  }
  throw new Error('No published Ekvumo installer found. Keeping the last successful deployment.');
}

function build(feed, output) {
  const installer = selectInstaller(feed);
  fs.mkdirSync(output, { recursive: true });
  for (const name of ['ekvumo.css', 'ekvumo.js', 'images']) {
    fs.cpSync(path.join(__dirname, name), path.join(output, name), { recursive: true });
  }
  for (const page of ['index.html', 'index-en.html']) {
    const source = fs.readFileSync(path.join(__dirname, page), 'utf8');
    const original = 'class="download" href="' + releases + '"';
    assert.equal(source.split(original).length, 2);
    let html = source.replace(original, 'class="download" href="' + installer.url + '"');
    if (!/-beta/i.test(installer.tag)) {
      const badge = /-rc/i.test(installer.tag) ? '<span>RC</span>' : '';
      html = html.replace(/<span>(Бета|Beta)<\/span>/, badge);
    }
    fs.writeFileSync(path.join(output, page), html);
  }
  fs.writeFileSync(path.join(output, 'installer.json'), JSON.stringify(installer) + '\n');
  console.log('Selected ' + installer.url);
}

if (require.main === module) build(JSON.parse(fs.readFileSync(0, 'utf8')), '_site');
module.exports = { selectInstaller, build };
