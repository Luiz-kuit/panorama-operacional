import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { askGemini, hasGeminiKey, MODEL } from './gemini.mjs';
import { buildContext, periods } from './operational-context.mjs';

const ROOT=resolve(fileURLToPath(new URL('..',import.meta.url)));
const PORT=Number(process.env.PORT||8765);
const HOST=process.env.HOST||'127.0.0.1';
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8'};
function send(res,status,body,type='application/json; charset=utf-8') {
  res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(type.startsWith('application/json')?JSON.stringify(body):body);
}
async function bodyJson(req,maxBytes=12000) {
  let data='';
  for await (const chunk of req) { data+=chunk; if (Buffer.byteLength(data)>maxBytes) throw new Error('REQUEST_TOO_LARGE'); }
  return JSON.parse(data||'{}');
}
export const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if (req.method==='GET' && url.pathname==='/api/status') return send(res,200,{gemini:hasGeminiKey(),model:MODEL});
  if (req.method==='POST' && url.pathname==='/api/ask') {
    if (!hasGeminiKey()) return send(res,503,{error:'Gemini ainda não está configurado. Preencha GEMINI_API_KEY no arquivo .env.'});
    try {
      const {question,period}=await bodyJson(req);
      if (!Object.hasOwn(periods,period)) return send(res,400,{error:'Período inválido.'});
      return send(res,200,await askGemini(question,buildContext(period)));
    } catch(error) {
      const status=error.message==='REQUEST_TOO_LARGE'?413:/pergunta|incompleto/i.test(error.message)?400:502;
      return send(res,status,{error:error.name==='TimeoutError'?'Gemini demorou demais. Tente novamente.':error.message==='REQUEST_TOO_LARGE'?'Pedido muito grande.':error.message});
    }
  }
  if (req.method!=='GET' && req.method!=='HEAD') return send(res,405,{error:'Método não permitido.'});
  const pathname=url.pathname==='/'?'/index.html':url.pathname;
  if (!['/index.html','/app.js','/styles.css','/operational-context.mjs'].includes(pathname)) return send(res,404,{error:'Arquivo não encontrado.'});
  const file=pathname==='/operational-context.mjs'?resolve(ROOT,'src','operational-context.mjs'):resolve(ROOT,'public',`.${pathname}`);
  if (!file.startsWith(ROOT+sep) || !existsSync(file)) return send(res,404,{error:'Arquivo não encontrado.'});
  try { const body=await readFile(file);send(res,200,req.method==='HEAD'?'':body,mime[extname(file)]); }
  catch { send(res,404,{error:'Arquivo não encontrado.'}); }
});
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) server.listen(PORT,HOST,()=>console.log(`Panorama Operacional ouvindo em ${HOST}:${server.address().port} · Gemini ${hasGeminiKey()?'configurado':'não configurado'}`));
