// Dados inteiramente sintéticos, compartilhados pelo painel e pelo bot.
export const DATA = [
  {client:'Cliente Aurora',date:'2026-12-01',status:'open',sla:true},
  {client:'Cliente Horizonte',date:'2026-12-01',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-12-02',status:'closed',sla:true},
  {client:'Cliente Atlântico',date:'2026-12-02',status:'open',sla:false},
  {client:'Cliente Ipê',date:'2026-12-03',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-12-03',status:'open',sla:true},
  {client:'Cliente Horizonte',date:'2026-12-04',status:'open',sla:true},
  {client:'Cliente Atlântico',date:'2026-12-04',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-12-05',status:'closed',sla:false},
  {client:'Cliente Horizonte',date:'2026-12-05',status:'closed',sla:true},
  {client:'Cliente Ipê',date:'2026-12-06',status:'open',sla:true},
  {client:'Cliente Aurora',date:'2026-12-07',status:'closed',sla:true},
  {client:'Cliente Horizonte',date:'2026-11-24',status:'closed',sla:true},
  {client:'Cliente Atlântico',date:'2026-11-27',status:'open',sla:true},
  {client:'Cliente Ipê',date:'2026-11-30',status:'closed',sla:false},
  {client:'Cliente Aurora',date:'2026-11-18',status:'closed',sla:true},
  {client:'Cliente Horizonte',date:'2026-10-19',status:'open',sla:true},
  {client:'Cliente Atlântico',date:'2026-10-22',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-10-29',status:'open',sla:false},
  {client:'Cliente Ipê',date:'2026-11-04',status:'closed',sla:true},
  {client:'Cliente Horizonte',date:'2026-11-09',status:'closed',sla:true},
  {client:'Cliente Atlântico',date:'2026-11-16',status:'open',sla:true},
  {client:'Cliente Aurora',date:'2026-11-20',status:'closed',sla:true},
  {client:'Cliente Ipê',date:'2026-11-25',status:'open',sla:true},
  {client:'Cliente Horizonte',date:'2026-11-28',status:'closed',sla:false},
  {client:'Cliente Atlântico',date:'2026-12-02',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-12-04',status:'open',sla:true},
  {client:'Cliente Ipê',date:'2026-12-05',status:'closed',sla:true},
  {client:'Cliente Horizonte',date:'2026-12-06',status:'open',sla:true},
  {client:'Cliente Aurora',date:'2026-11-30',status:'closed',sla:true},
  {client:'Cliente Atlântico',date:'2026-11-29',status:'closed',sla:true},
  {client:'Cliente Ipê',date:'2026-11-22',status:'open',sla:false},
  {client:'Cliente Horizonte',date:'2026-11-19',status:'closed',sla:true},
  {client:'Cliente Aurora',date:'2026-11-14',status:'open',sla:true},
  {client:'Cliente Atlântico',date:'2026-11-11',status:'closed',sla:true},
  {client:'Cliente Ipê',date:'2026-10-30',status:'closed',sla:true},
  {client:'Cliente Horizonte',date:'2026-10-20',status:'open',sla:true},
  {client:'Cliente Aurora',date:'2026-10-10',status:'closed',sla:true},
  {client:'Cliente Atlântico',date:'2026-10-15',status:'closed',sla:false},
  {client:'Cliente Ipê',date:'2026-10-05',status:'open',sla:true}
];

const analysts=['Ana Lima','Bruno Costa','Camila Souza','Diego Martins'];
const ratings=[10,9,8,7,6,5,10,9,8,7,6,4];
DATA.forEach((row,i)=>{row.analyst=analysts[i%analysts.length];row.rating=ratings[(i*7)%ratings.length]});
export const NPS_BY_CLIENT=[
  {client:'Cliente Aurora',score:100,responses:20,promoters:20,detractors:0,neutrals:0},
  {client:'Cliente Horizonte',score:95,responses:20,promoters:19,detractors:0,neutrals:1},
  {client:'Cliente Atlântico',score:90,responses:20,promoters:18,detractors:0,neutrals:2},
  {client:'Cliente Ipê',score:85,responses:20,promoters:17,detractors:0,neutrals:3},
  {client:'Cliente Jatobá',score:55,responses:20,promoters:12,detractors:1,neutrals:7}
];

// Base de conhecimento textual enviada ao LLM junto com os indicadores calculados.
// Equivale ao dicionário CONHECIMENTO_RECIFE do exemplo da disciplina.
export const CONHECIMENTO_OPERACIONAL={
  demanda:'Cada linha da base fictícia representa uma demanda de um cliente fictício.',
  status:'Uma demanda pode estar aberta (open) ou concluída (closed).',
  sla:'SLA = demandas concluídas dentro do prazo divididas por todas as demandas concluídas elegíveis. Demandas abertas não entram no cálculo.',
  nps:'NPS = percentual de promotores (notas 9 e 10) menos percentual de detratores (notas de 0 a 6). As avaliações são fictícias e formam uma pesquisa separada, com 20 respostas por cliente. As avaliações não têm data; o NPS não pode ser atribuído ao período selecionado.',
  analista:'Cada demanda tem um analista fictício atribuído. O volume por analista conta essas atribuições e não mede qualidade ou esforço.',
  ranking:'O ranking por cliente conta as demandas de cada cliente no período selecionado.',
  periodo:'Os períodos usam datas fixas de outubro a dezembro de 2026 para a demonstração; não acompanham o calendário real.',
  limites:'Não existem dados de área, causa de atraso, receita, margem ou impacto financeiro. Não inferir fatos ausentes nem tratar os dados como reais.'
};
export const periods={week:{label:'Esta semana',from:'2026-12-01'},month:{label:'Este mês',from:'2026-12-01'},quarter:{label:'Últimos 90 dias',from:'2026-10-01'}};

export function rowsFor(period='week') { return DATA.filter(row=>row.date>=periods[period].from); }
export function stats(rows) {
  const open=rows.filter(x=>x.status==='open').length;
  const eligible=rows.filter(x=>x.status==='closed');
  const ontime=eligible.filter(x=>x.sla).length;
  const groups={},byAnalyst={};
  rows.forEach(x=>{groups[x.client]=(groups[x.client]||0)+1;byAnalyst[x.analyst]=(byAnalyst[x.analyst]||0)+1});
  const responses=NPS_BY_CLIENT.reduce((a,x)=>a+x.responses,0);
  const promoters=NPS_BY_CLIENT.reduce((a,x)=>a+x.promoters,0);
  const detractors=NPS_BY_CLIENT.reduce((a,x)=>a+x.detractors,0);
  const neutrals=NPS_BY_CLIENT.reduce((a,x)=>a+x.neutrals,0);
  return {open,eligible,ontime,rate:eligible.length?Math.round(ontime/eligible.length*100):0,groups,byAnalyst,nps:Math.round((promoters-detractors)/responses*100),promoters,detractors,neutrals,responses,npsByClient:NPS_BY_CLIENT,rank:Object.entries(groups).sort((a,b)=>b[1]-a[1]),analystRank:Object.entries(byAnalyst).sort((a,b)=>b[1]-a[1])};
}
export function buildContext(period='week') {
  const rows=rowsFor(period),s=stats(rows),label=periods[period].label;
  return {period:label,totals:{demands:rows.length,open:s.open,closed:s.eligible.length,slaOnTime:s.ontime,slaPercent:s.rate,nps:s.nps,npsResponses:s.responses,npsPromoters:s.promoters,npsDetractors:s.detractors,npsNeutrals:s.neutrals},npsByClient:s.npsByClient,demandsByClient:s.rank.map(([client,count])=>{const clientRows=rows.filter(row=>row.client===client),closedRows=clientRows.filter(row=>row.status==='closed'),onTime=closedRows.filter(row=>row.sla).length;return {client,count,open:count-closedRows.length,closed:closedRows.length,slaOnTime:onTime,slaPercent:closedRows.length?Math.round(onTime/closedRows.length*100):null}}),demandsByAnalyst:s.analystRank.map(([analyst,count])=>({analyst,count})),definitions:CONHECIMENTO_OPERACIONAL,limitations:['Base inteiramente fictícia, pequena e criada apenas para demonstração.','Não há campos de área, causa de atraso, receita, margem ou impacto financeiro.','Não inferir dados ausentes nem descrever os dados como reais.','Período selecionado: '+label+'.']};
}
