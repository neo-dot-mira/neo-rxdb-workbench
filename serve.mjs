import {createServer} from 'node:http';
import {readFile, realpath, stat} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

// This is an intentionally loopback-only development server, not a deployment server.
const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const mime = {'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.wasm':'application/wasm'};
const allowed = new Set(['apps','src','dist','resources','node_modules','ServiceWorker.mjs']);
createServer(async (req,res) => {
    try {
        if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405);res.end();return;}
        const path = decodeURIComponent(new URL(req.url,'http://127.0.0.1:39774').pathname);
        if (path === '/') {res.writeHead(302,{Location:'/apps/rxdbInventory/index.html'});res.end();return;}
        const parts = path.split('/').filter(Boolean);
        if (!allowed.has(parts[0]) || parts.some(p => p === '..' || p.startsWith('.') || p.includes('\\'))) {res.writeHead(404);res.end();return;}
        const candidate = await realpath(resolve(root,...parts));
        if (!candidate.startsWith(root+sep) || !(await stat(candidate)).isFile()) {res.writeHead(404);res.end();return;}
        const bytes = await readFile(candidate);
        res.writeHead(200,{'Content-Type':mime[extname(candidate)] || 'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
        res.end(req.method === 'HEAD' ? undefined : bytes);
    } catch {res.writeHead(404);res.end();}
}).listen(39774,'127.0.0.1',()=>console.log('Neo × RxDB: http://127.0.0.1:39774'));
