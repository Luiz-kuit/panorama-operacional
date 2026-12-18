import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { askGemini, MODEL } from '../src/gemini.mjs';
import { buildContext } from '../src/operational-context.mjs';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const tests=JSON.parse(await readFile(resolve(root,'tests','perguntas-teste.json'),'utf8'));
const limitArg=process.argv.find(arg=>arg.startsWith('--limit='));
const limit=limitArg?Number(limitArg.split('=')[1]):tests.length;
if (!Number.isInteger(limit) || limit<1 || limit>tests.length) throw new Error('Use --limit=1 até --limit=20.');
const idsArg=process.argv.find(arg=>arg.startsWith('--ids='));
const ids=idsArg?new Set(idsArg.split('=')[1].split(',').map(Number)):null;
if (ids && ([...ids].some(id=>!Number.isInteger(id)||id<1||id>tests.length))) throw new Error('Use --ids com números de 1 a 20, separados por vírgula.');
const runArg=process.argv.find(arg=>arg.startsWith('--run='));
const run=runArg?runArg.split('=')[1]:'rascunho';
if (!/^[a-z0-9-]+$/i.test(run)) throw new Error('Use --run com letras, números ou hífen.');
const outputDir=resolve(root,'output','avaliacao');
await mkdir(outputDir,{recursive:true});
const file=resolve(outputDir,`respostas-gemini-${run}.json`);
let results=[];
if (process.argv.includes('--resume')) {
  try { results=JSON.parse(await readFile(file,'utf8')).results.filter(row=>row.observed.status==='ok'); }
  catch(error) { if (error.code!=='ENOENT') throw error; }
}
for (const test of tests.slice(0,limit).filter(test=>!ids||ids.has(test.id))) {
  if (results.some(row=>row.id===test.id)) continue;
  let observed;
  for (let attempt=1;attempt<=3;attempt++) {
    try {
      const result=await askGemini(test.pergunta,buildContext('week'));
      observed={status:'ok',answer:result.answer,model:result.model,usage:result.usage};
      break;
    } catch(error) {
      observed={status:'error',error:String(error.message||error)};
      if (!/high demand|temporar|503|unavailable/i.test(observed.error) || attempt===3) break;
      await new Promise(done=>setTimeout(done,5000*attempt));
    }
  }
  results.push({id:test.id,question:test.pergunta,expected:test.esperado,observed});
  results.sort((a,b)=>a.id-b.id);
  await writeFile(file,JSON.stringify({model:MODEL,period:'week',updatedAt:new Date().toISOString(),results},null,2)+'\n');
  const tokens=observed.usage?.total_tokens;
  console.log(`${test.id.toString().padStart(2,'0')}: ${observed.status}${tokens==null?'':` · ${tokens} tokens`}`);
  if (observed.status==='error') { process.exitCode=1; break; }
  if (test.id<limit) await new Promise(done=>setTimeout(done,1000));
}
console.log(`Resultado salvo em ${file}`);
