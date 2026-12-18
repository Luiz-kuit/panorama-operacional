# Panorama Operacional

Protótipo acadêmico com painel web e bot do Telegram para perguntas sobre demandas, SLA, NPS e analistas. **Todos os dados e nomes são fictícios.** O servidor calcula indicadores; o Gemini redige respostas a partir do contexto enviado.

## Estrutura

- `public/`: interface web.
- `src/`: servidor, base sintética, cálculos e integração com Gemini e Telegram.
- `scripts/`: inicializadores PowerShell, teste local e avaliador do golden set.
- `tests/`: 20 perguntas e respostas esperadas para avaliação.

## Requisitos

Node.js 20 ou superior, com npm. Confirme com `node --version` e `npm --version`. A aplicação usa apenas módulos nativos do Node.js, portanto não exige `npm install`. Para respostas do Gemini, crie uma chave no Google AI Studio. O painel também funciona em modo demonstrativo local sem chave.

## Baixar e executar (Windows ou macOS)

1. No GitHub, use **Code → Download ZIP** e extraia o conteúdo, ou clone o repositório com `git clone <URL-DO-REPOSITORIO>`.
2. Abra o terminal na pasta extraída ou clonada que contém `package.json`.
3. Se quiser respostas do Gemini, copie `.env.example` para `.env`: no **PowerShell**, `Copy-Item .env.example .env`; no **Terminal do macOS**, `cp .env.example .env`. Edite `.env` e preencha `GEMINI_API_KEY`. Mantenha esse arquivo só no computador; ele está no `.gitignore`.
4. Execute `npm start` em qualquer um dos sistemas. No Windows, `.\scripts\iniciar-prototipo.ps1` é uma alternativa.
5. Deixe o terminal aberto e acesse `http://127.0.0.1:8765` ou `http://localhost:8765` **no mesmo computador**.

O endereço local é igual no Windows e no macOS; `127.0.0.1` sempre aponta para o computador que está executando o servidor. A porta padrão é `8765`. Se estiver ocupada, use outra: no PowerShell, `$env:PORT=8766; npm start`; no macOS, `PORT=8766 npm start`. Nesse caso, abra `http://127.0.0.1:8766`.

Sem chave, o painel exibe respostas locais identificadas como tal. Para conferir que o Gemini está ativo, observe a indicação “Gemini disponível” na página e faça uma pergunta; a resposta deve mostrar “GEMINI”. Cada pergunta enviada à API consome tokens da cota disponível.

## Bot do Telegram

Preencha também `TELEGRAM_BOT_TOKEN` em `.env` e execute `npm run bot` em outro terminal, tanto no Windows quanto no macOS. O script `.\scripts\iniciar-bot.ps1` é uma alternativa no Windows. O bot usa long polling. Pode configurar `TELEGRAM_ALLOWED_CHAT_IDS` para limitar o acesso. Não inicie duas instâncias com o mesmo token.

## Verificação e avaliação

Execute `npm test` para verificar servidor, interface, API local e resposta demonstrativa. O teste **não chama o Gemini** e não consome tokens.

O gabarito está em `tests/perguntas-teste.json`. Para repetir a avaliação com o Gemini configurado, execute `npm run evaluate -- --run=novo-teste`. O avaliador salva os resultados em `output/avaliacao/`; cada pergunta faz uma chamada à API. Na rodada final apresentada, 20 de 20 respostas ficaram conformes na revisão manual dos fatos essenciais. Esse resultado vale apenas para o conjunto e a execução avaliados. O placar e a matriz de riscos constam nos slides em PDF entregues pelo Teams.

## Limites

Os períodos e registros são fixos para a demonstração. A pesquisa NPS não tem datas e sua nota não deve ser atribuída a uma semana específica. O protótipo não acessa sistemas da empresa. Para uso real seriam necessários fontes oficiais, autenticação, controle de acesso e avaliação mais ampla.
