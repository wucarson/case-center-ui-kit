// 本機檢視已建置的下載包；不啟動或修改案管中心產品。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const targets = [
  [4340, 'tools/out/batch-zero/angular/apps/angular-demo/dist'],
  [4341, 'tools/out/batch-zero/current/react/apps/react-demo/dist'],
  [4342, 'tools/out/batch-zero/current/vue/apps/vue-demo/dist'],
];
for (const [port, dir] of targets) {
  const root = path.resolve(dir);
  http.createServer((request, response) => {
    let name;
    try { name = path.resolve(root, '.' + decodeURIComponent(new URL(request.url, 'http://localhost').pathname)); }
    catch { response.writeHead(400).end(); return; }
    if (name !== root && !name.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
    if (fs.existsSync(name) && fs.statSync(name).isDirectory()) name = path.join(name, 'index.html');
    const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml' }[path.extname(name)] || 'application/octet-stream';
    response.setHeader('Content-Type', type + '; charset=utf-8');
    fs.createReadStream(name).on('error', () => response.writeHead(404).end()).pipe(response);
  }).listen(port, '127.0.0.1');
  console.log('http://127.0.0.1:' + port + '/ → ' + dir);
}
