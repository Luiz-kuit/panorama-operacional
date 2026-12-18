import assert from 'node:assert/strict';
import { once } from 'node:events';
import { server } from '../src/server.mjs';
import { buildContext } from '../src/operational-context.mjs';
import { localAnswer } from '../src/local-answer.mjs';

server.listen(0,'127.0.0.1');
try{
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  const page=await fetch(base+'/');
  assert.equal(page.status,200);
  assert.match(await page.text(),/Panorama Operacional/);
  for(const path of ['/styles.css','/app.js','/operational-context.mjs']){
    const response=await fetch(base+path);
    assert.equal(response.status,200,path);
  }
  const status=await fetch(base+'/api/status');
  assert.equal(status.status,200);
  const invalid=await fetch(base+'/api/ask',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({question:'Qual o SLA?',period:'invalido'})
  });
  assert.ok([400,503].includes(invalid.status));
  const context=buildContext('week');
  assert.equal(context.totals.demands,16);
  assert.equal(context.totals.nps,85);
  assert.match(localAnswer('Qual é o NPS?','week'),/85/);
  console.log('OK: servidor, interface, API local e dados fictícios. Nenhuma chamada ao Gemini.');
}finally{
  await new Promise((done,reject)=>server.close(error=>error?reject(error):done()));
}
