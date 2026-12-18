import { NPS_BY_CLIENT, rowsFor, stats, periods } from './operational-context.mjs';

const fold=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');

export function localAnswer(question,period='week') {
  const rows=rowsFor(period),s=stats(rows),q=fold(question),asksPeriod=/periodo|semana|mes|trimestre/.test(q);
  const mentionedClients=[...new Set([...rows.map(row=>row.client),...NPS_BY_CLIENT.map(row=>row.client)])].filter(name=>q.includes(fold(name).replace(/^cliente /,'')));
  const client=mentionedClients[0];
  const clientRows=client?rows.filter(row=>row.client===client):[];
  const list=entries=>entries.map(([name,count])=>`${name}: ${count}`).join('; ');
  if (/nps|satisf|promotor|detrator/.test(q)) {
    if (client) {
      const item=NPS_BY_CLIENT.find(row=>row.client===client);
      return `O NPS demonstrativo do ${client} é ${item.score}, com ${item.responses} avaliações simuladas.${asksPeriod?' A pesquisa não registra datas, portanto não há NPS específico para o período selecionado.':''}`;
    }
    if (/top|ranking|maior|melhor|cliente/.test(q)) return `NPS demonstrativo por cliente: ${NPS_BY_CLIENT.map(x=>`${x.client}: ${x.score}`).join('; ')}. Cada cliente tem 20 avaliações simuladas.`;
    return `O NPS geral demonstrativo é ${s.nps}, com ${s.responses} avaliações simuladas (${s.promoters} promotores, ${s.detractors} detrator e ${s.neutrals} neutros). As avaliações não têm data, portanto o NPS não pode ser atribuído ao período selecionado.`;
  }
  if (/sla|prazo/.test(q)) {
    if (/fora|atras/.test(q)) return `${s.eligible.length-s.ontime} das ${s.eligible.length} demandas concluídas ficaram fora do SLA.`;
    if (/dentro|no prazo/.test(q) && /quant|conclu/.test(q)) return `${s.ontime} das ${s.eligible.length} demandas concluídas ficaram dentro do SLA.`;
    if (client) {
      const closed=clientRows.filter(row=>row.status==='closed');
      const onTime=closed.filter(row=>row.sla).length;
      const openCount=clientRows.length-closed.length;
      return closed.length?`O SLA do ${client} é ${Math.round(onTime/closed.length*100)}% (${onTime} de ${closed.length} demandas concluídas no prazo). ${openCount===0?'Não há demandas abertas para excluir do cálculo.':openCount===1?'A demanda aberta não entra no cálculo.':`As ${openCount} demandas abertas não entram no cálculo.`}`:`Não há demandas concluídas do ${client} no período para calcular o SLA.`;
    }
    return `O SLA é ${s.rate}%: ${s.ontime} demandas concluídas no prazo divididas por ${s.eligible.length} demandas concluídas elegíveis. As ${s.open} demandas abertas não entram no cálculo.`;
  }
  if (/analista|atendeu|atendidos|atendimento por/.test(q)) {
    if (/maior|mais/.test(q)) {
      const top=s.analystRank.filter(([,count])=>count===s.analystRank[0]?.[1]);
      return `Maior volume atribuído: ${top.map(([name])=>name).join(', ')}, com ${top[0]?.[1]||0} chamados fictícios cada.`;
    }
    return `Chamados atribuídos por analista: ${list(s.analystRank)}. A base registra atribuição fictícia; não comprova quem efetivamente atendeu.`;
  }
  if (client) {
    if (mentionedClients.length>1 && /compar|versus| vs /.test(q)) {
      const [a,b]=mentionedClients.map(name=>({name,count:rows.filter(row=>row.client===name).length}));
      return `${a.name}: ${a.count} demandas; ${b.name}: ${b.count}. Diferença absoluta: ${Math.abs(a.count-b.count)}.`;
    }
    if (/participa|percentual|porcentagem/.test(q)) return `O ${client} representa ${rows.length?(clientRows.length/rows.length*100).toLocaleString('pt-BR',{maximumFractionDigits:1}):0}% do volume (${clientRows.length} de ${rows.length} demandas).`;
    if (/abert|penden|fila/.test(q)) return `O ${client} tem ${clientRows.filter(row=>row.status==='open').length} demandas em aberto no período.`;
    if (/conclu|fechad/.test(q)) return `O ${client} tem ${clientRows.filter(row=>row.status==='closed').length} demandas concluídas no período.`;
    return `O ${client} tem ${clientRows.length} demandas no período.`;
  }
  if (/abert|penden|fila/.test(q)) return `Há ${s.open} demandas em aberto entre ${rows.length} registradas no período.`;
  if (/conclu|fechad/.test(q)) return `Há ${s.eligible.length} demandas concluídas no período.`;
  if (/cliente|ranking|maior|mais|volume|demanda|chamad|quant/.test(q)) {
    if (/concentrad|concentracao/.test(q)) { const top2=s.rank.slice(0,2).reduce((sum,[,count])=>sum+count,0); return `Os dois clientes com mais demandas somam ${top2} de ${rows.length} registros (${rows.length?(top2/rows.length*100).toLocaleString('pt-BR',{maximumFractionDigits:1}):0}%). A base não define um limite para chamar isso de concentração alta.`; }
    if (/menos|menor/.test(q)) {
      const min=s.rank.at(-1)?.[1];
      return `Menor volume: ${list(s.rank.filter(([,count])=>count===min))}.`;
    }
    if (/tres|3/.test(q) && /cliente|ranking|mais/.test(q)) { const cutoff=s.rank[Math.min(2,s.rank.length-1)]?.[1]; return `Três maiores posições por cliente, incluindo empates: ${list(s.rank.filter(([,count])=>count>=cutoff))}.`; }
    if (/cliente|ranking|maior|mais/.test(q)) return `Demandas por cliente: ${list(s.rank)}.`;
    return `Há ${rows.length} demandas no período.`;
  }
  return `A base demonstrativa não permite responder a essa pergunta. Posso informar volume, demandas em aberto, SLA, NPS e chamados por analista em ${periods[period].label.toLowerCase()}.`;
}
