import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import config from './api/meta-config.js';
import sandbox from './api/sandbox.js';

const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4','.txt':'text/plain'};
const allowed=/^\/(?:(?:index|quiz)\.html|(?:styles|quiz)\.css|(?:app|model|quiz)\.js|pawwer-mark\.png|assets\/[\w-]+\.(?:jpg|webp|png|woff2|mp4|txt))$/;
const port=Number(process.env.PORT)||4173;
createServer(async (req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/api/meta-config') return config(req,res);
    if(url.pathname==='/api/sandbox') return await sandbox(req,res);
    const file=({'/':'/index.html','/quiz':'/quiz.html','/quiz/':'/quiz.html'})[url.pathname]||url.pathname;
    if(!allowed.test(file)) return res.writeHead(404).end('Not found');
    const data=await readFile(new URL('.'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
    res.end(data);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(port,'127.0.0.1',()=>console.log('Local preview http://127.0.0.1:'+port));
