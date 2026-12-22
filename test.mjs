import test from 'node:test';import assert from 'node:assert';import {readFile} from 'node:fs/promises';
const read=f=>readFile(new URL(f,import.meta.url),'utf8');

test('arquivos do app existem, novo nome e demo ligada',async()=>{
 const html=await read('./public/index.html');const js=await read('./public/app.js');
 assert.match(html,/Pronto pra Prova/);assert.doesNotMatch(html,/Pronto pro TAF/);
 assert.match(js,/APP_NAME=\{pt:'Pronto pra Prova',en:'Test Ready',es:'Listo para la Prueba'\}/);
 assert.match(js,/function demo/);assert.match(js,/function analyze/);
});
test('servidor usa OAuth oficial e não grava segredo',async()=>{
 const s=await read('./server.js');
 assert.match(s,/hevy\.com\/oauth\/authorize/);assert.match(s,/api\.hevyapp\.com\/v1\/workouts/);
 assert.doesNotMatch(s,/client_secret=[A-Za-z0-9]/);
});
test('combo: simulador, pontos, PT/EN e três perfis demo',async()=>{
 const html=await read('./public/index.html');const js=await read('./public/app.js');
 assert.match(html,/data-profile="beginner"/);assert.match(html,/data-profile="almost"/);
 assert.match(html,/data-profile="ready"/);assert.match(html,/id="langEn"/);
 assert.match(js,/function simulate/);assert.match(js,/Calculadora de pontos/);
 assert.match(js,/sem dados registrados/);assert.match(js,/distance_meters/);
});
test('cinco modos com seletor e comportamento próprio',async()=>{
 const html=await read('./public/index.html');const js=await read('./public/app.js');const css=await read('./public/style.css');
 for(const m of ['taf','forca','corrida','calistenia','constancia']){
  assert.match(html,new RegExp(`data-mode="${m}"`),`botão do modo ${m}`);
  assert.match(js,new RegExp(`\\b${m}:\\{color:`),`config do modo ${m}`);
 }
 // Campos/metas de cada modo
 assert.match(js,/key:'bench'/);assert.match(js,/key:'squat'/);assert.match(js,/key:'dead'/);
 assert.match(js,/key:'runDist'/);assert.match(js,/key:'push'/);assert.match(js,/key:'perWeek'/);
 // Total dos três grandes, sessões de corrida, semanas na meta
 assert.match(js,/TOTAL DOS TRÊS/);assert.match(js,/runSessions8/);assert.match(js,/weeksHit/);
 // Cor de faixa por modo + carimbo
 assert.match(js,/setProperty\('--mode'/);assert.match(html,/id="stamp"/);assert.match(css,/\.stamp\{[^}]*rotate\(-6deg\)/);
 // Demo tem os exercícios de todos os modos
 assert.match(js,/Supino reto \(Bench Press\)/);assert.match(js,/Levantamento terra \(Deadlift\)/);
 assert.match(js,/runLong/);
});
test('presets internacionais agrupados por país, TAF mantido',async()=>{
 const html=await read('./public/index.html');const js=await read('./public/app.js');
 // TAF continua presente e principal
 assert.match(html,/data-mode="taf"/);assert.match(js,/taf:\{color:/);
 assert.match(html,/BRASIL/);assert.match(html,/ESTADOS UNIDOS/);
 assert.match(html,/ESPANHA/);assert.match(html,/PORTUGAL/);
 assert.match(html,/PROVAS · POR PAÍS/);assert.match(html,/data-pt="TREINO"/);
 for(const m of ['fbi','cooper','aft','marines','espanha','portugal']){
  assert.match(html,new RegExp(`data-mode="${m}"`),`botão preset ${m}`);
  assert.match(js,new RegExp(`\\b${m}:\\{color:`),`config preset ${m}`);
 }
 // Metas H/M, itens manuais honestos, métricas novas
 assert.match(js,/defH:52\.4,defM:64\.9/);assert.match(js,/data-sex/);
 assert.match(js,/manual:\[\{name:/);assert.match(js,/não medido pelo Hevy/);
 assert.match(js,/bestRunTime/);assert.match(js,/sprint300/);assert.match(js,/Prancha \(Plank\)/);
 assert.match(js,/Sprint 300m/);
});

test('idiomas PT/EN/ES por país da prova + visual estilo Hevy',async()=>{
 const html=await read('./public/index.html');const js=await read('./public/app.js');const css=await read('./public/style.css');
 // Seletor de idiomas completo
 assert.match(html,/id="langPt" data-lang="pt"/);assert.match(html,/id="langEn" data-lang="en"/);
 assert.match(html,/id="langEs" data-lang="es"/);
 // Espanhol de verdade na interface (HTML e JS), não fallback
 assert.match(html,/data-es="PRUEBAS · POR PAÍS"/);assert.match(html,/data-es="Conectar mi Hevy"/);
 assert.match(js,/es:'SIMULADOR ESPAÑA'/);assert.match(js,/es:'Dominadas'/);
 assert.match(js,/'SIN DATOS'/);assert.match(js,/'CASI LISTO'/);
 assert.match(js,/no medido por Hevy/);
 // Idioma automático pelo país da prova; treino não força
 assert.match(js,/MODE_LANG=\{taf:'pt',portugal:'pt',fbi:'en',cooper:'en',aft:'en',marines:'en',espanha:'es'\}/);
 assert.match(js,/opts\.autoLang!==false&&ml&&ml!==LANG/);
 assert.match(js,/localStorage\.setItem\('pp-lang'/);assert.match(js,/localStorage\.setItem\('pp-mode'/);
 assert.match(js,/LOCALES=\{pt:'pt-BR',en:'en-US',es:'es-ES'\}/);
 // Visual irmão do Hevy: fundo quase preto, azul único de ação, sem roxo genérico
 assert.match(css,/--bg:#0e1116/);assert.match(css,/--blue:#1e6fff/);
 assert.match(css,/\.btn\.primary\{background:var\(--blue\)/);
 assert.doesNotMatch(css,/hazard|repeating-linear-gradient\(45deg/);
});
