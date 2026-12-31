// Turn an Expo web export into a single file for an offline desktop playtest.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';

const folder = process.argv[2] || 'dist';
const html = readFileSync(join(folder, 'index.html'), 'utf8');
const script = html.match(/<script src="([^"]+)" defer><\/script>/);
if (!script) throw new Error('Run the Expo web export before this script.');
let js = readFileSync(join(folder, script[1]), 'utf8');
const types = { '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
const data = file => 'data:' + types[extname(file)] + ';base64,' + readFileSync(file, 'base64');
for (const path of readdirSync(join(folder, 'assets'), { recursive: true })) {
  if (!types[extname(path)]) continue;
  const uri = '/assets/' + path.replaceAll('\\', '/');
  if (!js.includes(uri)) throw new Error('No asset reference for ' + uri);
  js = js.replaceAll(uri, data(join(folder, 'assets', path)));
}
const page = html
  .replace('/favicon.ico', data(join(folder, 'favicon.ico')))
  .replace(script[0], () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>');
writeFileSync(join(folder, 'HarusLittleHome.html'), page);
