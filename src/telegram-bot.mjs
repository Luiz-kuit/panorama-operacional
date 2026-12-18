import { askGemini, hasGeminiKey, MODEL } from './gemini.mjs';
import { buildContext, periods } from './operational-context.mjs';
import { localAnswer } from './local-answer.mjs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const token=process.env.TELEGRAM_BOT_TOKEN;
const allowedChatIds=new Set((process.env.TELEGRAM_ALLOWED_CHAT_IDS||'').split(',').map(x=>x.trim()).filter(Boolean));
const selectedPeriods=new Map();
const apiBase=token?`https://api.telegram.org/bot${token}/`:'';

async function telegram(method,payload={},timeout=40000) {
  const response=await fetch(apiBase+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(timeout)});
  const result=await response.json();
  if (!response.ok || !result.ok) throw new Error(`Telegram ${method}: ${result.description||`HTTP ${response.status}`}`);
  return result.result;
}

export async function handleMessage(message,send,ask=askGemini) {
  const chatId=message?.chat?.id;
  if (chatId==null || message.chat.type!=='private') return;
  if (allowedChatIds.size && !allowedChatIds.has(String(chatId))) return;
  const text=message.text?.trim();
  if (!text) return send(chatId,'Envie uma pergunta em texto sobre volume, SLA, NPS ou analistas.');
  const command=text.match(/^\/(\w+)(?:@\w+)?(?:\s+(.*))?$/s);
  if (command) {
    const name=command[1].toLowerCase(),argument=(command[2]||'').trim().toLowerCase();
    if (name==='start'||name==='ajuda'||name==='help') return send(chatId,'Olá! Consulte os dados fictícios do Panorama Operacional. Exemplos: “Quantas demandas estão em aberto?”, “Qual o SLA?” ou “Qual o NPS?”. Use /periodo semana, /periodo mes ou /periodo trimestre.');
    if (name==='periodo') {
      const key={semana:'week',mes:'month','mês':'month',trimestre:'quarter'}[argument];
      if (!key) return send(chatId,'Escolha /periodo semana, /periodo mes ou /periodo trimestre.');
      selectedPeriods.set(chatId,key);
      return send(chatId,`Período selecionado: ${periods[key].label}. Os dados são fictícios.`);
    }
    return send(chatId,'Comando desconhecido. Use /ajuda.');
  }
  if (text.length>500) return send(chatId,'A pergunta deve ter até 500 caracteres.');
  const period=selectedPeriods.get(chatId)||'week';
  if (!hasGeminiKey()) return send(chatId,`${localAnswer(text,period)}\n\nResposta local · Gemini não configurado · dados fictícios · ${periods[period].label}.`);
  try {
    const result=await ask(text,buildContext(period));
    return send(chatId,`${result.answer}\n\nResposta gerada por ${result.model} · dados fictícios · ${periods[period].label}.`);
  } catch(error) {
    console.error('Gemini indisponível; usando resposta local:',error.message);
    return send(chatId,`${localAnswer(text,period)}\n\nResposta local (Gemini indisponível) · dados fictícios · ${periods[period].label}.`);
  }
}

export async function startBot() {
  if (!token) throw new Error('Preencha TELEGRAM_BOT_TOKEN no arquivo .env.');
  const me=await telegram('getMe');
  const webhook=await telegram('getWebhookInfo');
  if (webhook.url) throw new Error('Este bot tem um webhook ativo. Remova-o no Telegram antes de usar long polling.');
  console.log(`Bot @${me.username} conectado · Gemini ${MODEL}${hasGeminiKey()?' configurado':' sem chave; respostas locais'}`);
  let offset;
  while (true) {
    try {
      const updates=await telegram('getUpdates',{offset,timeout:25,allowed_updates:['message']},35000);
      for (const update of updates) {
        await handleMessage(update.message,(chatId,text)=>telegram('sendMessage',{chat_id:chatId,text}));
        offset=update.update_id+1;
      }
    } catch(error) {
      console.error('Falha no polling:',error.message);
      await new Promise(resolve=>setTimeout(resolve,5000));
    }
  }
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  startBot().catch(error=>{console.error(error.message);process.exitCode=1});
}
