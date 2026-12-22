# Pronto pra Prova

**Hevy Labs, primeira edição — categoria principal: Best Niche Solution (€1.000)**
(também concorre automaticamente a Community Choice €1.500 e Staff Favorite €2.500)

Prontidão pra **qualquer prova ou meta**, a partir do histórico no Hevy — com o **TAF brasileiro como modo principal** (o nicho: quem treina pra teste de aptidão física de ferrovia, segurança e forças armadas) e **presets internacionais agrupados por país** ao lado dele. Feedback do Lucas em 22/12/2026: não ser exclusivo de TAF, fugir do visual genérico, pesquisar as provas equivalentes na Europa/EUA, separar por países, manter o TAF — e depois: visual mais no estilo do próprio Hevy e idiomas focados nos países das provas (PT/EN/ES).

## O problema
Quem treina para uma prova — um TAF, uma meta de força, uma corrida de 5 km — registra os treinos no Hevy, mas o app não responde à única pergunta que importa: **"estou pronto para o dia da prova?"**

## Modos (o seletor muda o comportamento, não só o rótulo)
Cada modo troca campos/metas do simulador, itens do semáforo, exercícios em destaque, próxima sessão sugerida, gráfico e cor de faixa:

**Provas, agrupadas por país no seletor:**
- **Brasil — TAF** (principal, faixa amarela de sinalização): barra, abdominal e corrida de 12 min contra as metas do edital, com calculadora de pontos.
- **Estados Unidos — FBI** (barra, sprint 300 m, flexões, corrida 2,41 km), **Polícia–Cooper** (abdominal/flexões 1 min, sprint 300 m, 2,41 km), **Exército–AFT** (terra 3RM, flexões 2 min, prancha, 3,22 km; circuito sprint-arrastar-carregar só como item manual autodeclarado) e **Marines PFT** (barra, prancha, 4,83 km).
- **Espanha — Policía Nacional**: barra (H) / suspensão (M) e corrida de 1.000 m; circuito de agilidade manual.
- **Portugal — PSP/GNR**: flexões, abdominais 45s e 1.000 m (PSP); salto e circuito Illinois manuais.
Presets com metas padrão oficiais homem/mulher (seletor H/M no simulador), sempre editáveis — variam por idade/edital. Fontes e tabelas em `PROVAS-INTERNACIONAIS.md`. Itens que o Hevy não mede nunca são fingidos: entram marcados como manuais/autodeclarados.

**Treino:**
- **Força** (laranja): supino, agachamento e levantamento terra — melhor carga de cada um, **total somado** e o que falta em kg.
- **Corrida** (verde): maior distância registrada, sessões de corrida em 8 semanas e meta de distância (ex.: 5.000m).
- **Calistenia** (azul): máximas de barra, flexão e abdominal contra metas de reps.
- **Constância** (rosa): meta de treinos/semana, semanas batendo a meta, sequência atual e média semanal.

Em todos: **índice de prontidão 0–100** com fórmula aberta (desempenho vs. metas 60% + constância 25% + recência 15%), **simulador** com data + metas editáveis e veredito passa/faltam com ritmo por semana, **onde o ponto vem mais fácil**, semáforo onde cada cor mostra o número que a gerou, e honestidade: sem registro no Hevy é "sem dados", nunca nota zero disfarçada. A corrida do TAF só conta séries de ~12 min; o longão conta no modo Corrida e estima os tempos das corridas dos presets pela distância registrada.

## Visual
Estilo irmão do Hevy (feedback do Lucas): fundo quase preto azulado, azul único como cor de ação (botão principal, aba/modo ativo, títulos de exercício, gráfico e barra do índice), cards arredondados discretos em cinza-azulado, linhas de exercício limpas tipo lista de treino, números grandes tabulares e segmented controls (idioma, homem/mulher) como os do Hevy. Identidade própria sem copiar logo/marca: seletor de provas por país, cor de cada modo só como detalhe e carimbo discreto no veredito (PRONTO / QUASE LÁ / EM PREPARO / COMEÇANDO). Responsivo no celular.

## Idiomas
**PT / EN / ES**, focados nos países das provas: clicar numa prova troca o idioma pro país dela (TAF e PSP/GNR → português, provas dos EUA → inglês, Policía Nacional → espanhol); o seletor manual no topo permite trocar depois e vale até clicar em outra prova. Modos de Treino não forçam idioma. Idioma e modo ficam salvos no navegador (localStorage), e números são formatados por idioma.

## Como rodar
```bash
npm start          # http://localhost:3000
```
Sem dependências: só Node 18+. Sem conta? **Três perfis de demonstração** (iniciante, quase lá, pronto) funcionam em todos os modos — qualquer jurado testa em segundos, mesmo com a conta Hevy vazia. **PT/EN/ES** no topo (com troca automática pelo país da prova). Atalhos: `/?demo=almost&mode=fbi&lang=en`, `/?demo=almost&mode=espanha&lang=es`.

## Deploy na Cloudflare (Workers, plano Free, sem cartão)
O mesmo app roda como **Cloudflare Worker com static assets** (`src/worker.js` + `wrangler.toml`): as rotas `/api/status`, `/auth/hevy`, `/oauth/callback`, `/api/workouts` e `/api/logout` são as mesmas do `server.js`, e os arquivos de `public/` são servidos via binding `ASSETS`. Como o Worker não tem memória confiável entre requisições, os tokens da sessão ficam num cookie HttpOnly **criptografado** (AES-GCM) — nunca expostos ao JavaScript do navegador. O `server.js` (Node/Render) continua no repo como alternativa.

Publicação pelo **Workers Builds**, conectado ao repositório GitHub `lucasjoaqwim/test-ready`:
1. No dashboard da Cloudflare: **Workers & Pages → Create → Import a repository** (ou **Connect to Git**), autorize o GitHub e selecione `lucasjoaqwim/test-ready` (branch de produção: `main`).
2. Nome do Worker: `test-ready` (igual ao `name` do `wrangler.toml`). **Build command: vazio** (sem build). **Deploy command: `npx wrangler deploy`**. Root directory: `/`.
3. **Save and Deploy.** A URL pública fica `https://test-ready.<subdominio-da-conta>.workers.dev` — sem OAuth configurado, os perfis de demonstração já funcionam nela.
4. Segredos (nunca no repo nem no `wrangler.toml`): em **Workers & Pages → test-ready → Settings → Variables and Secrets**, adicione como *Secret*:
   - `HEVY_CLIENT_ID` e `HEVY_CLIENT_SECRET` — do OAuth app criado em https://developers.hevy.com (escopo somente leitura `read-workout`);
   - `HEVY_REDIRECT_URI` — `https://test-ready.<subdominio-da-conta>.workers.dev/oauth/callback` (o mesmo cadastrado no app do Hevy; se omitir, o Worker deriva da própria origem);
   - `SESSION_SECRET` — texto aleatório longo qualquer, usado só pra criptografar o cookie de sessão (sem ele, a chave deriva do `HEVY_CLIENT_SECRET`).
5. Depois de salvar os segredos, faça um novo deploy (push na `main` ou **Retry deployment**) pra eles valerem.

Localmente, dá pra testar o Worker com `npx wrangler dev` (segredos locais num arquivo `.dev.vars`, fora do git).

## Conectar de verdade (OAuth)
1. Crie um OAuth app em https://developers.hevy.com (escopo somente leitura `read-workout`).
2. Cadastre o redirect URI `https://SEU-DOMINIO/oauth/callback` (na Cloudflare: `https://test-ready.<subdominio-da-conta>.workers.dev/oauth/callback`).
3. Configure as variáveis (veja `.env.example`; na Cloudflare, como segredos no dashboard — seção acima):
   `HEVY_CLIENT_ID`, `HEVY_CLIENT_SECRET`, `HEVY_REDIRECT_URI` (e `SESSION_SECRET` no Worker).
O segredo fica só no servidor; tokens ficam em cookie de sessão HttpOnly (criptografado no Worker) e o refresh segue a rotação oficial (cada refresh token vale uma vez). O app nunca escreve na conta do usuário.

## Privacidade
Somente leitura. Nenhum dado é gravado em disco, vendido ou usado para treinar modelos. Desconectar apaga a sessão.

## Testes
```bash
npm test
```
