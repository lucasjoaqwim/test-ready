const $=id=>document.getElementById(id);
const DAY=86400000, WEEK=7*DAY;
// Nome do app num lugar só — trocar aqui muda título, cabeçalho e carimbo.
const APP_NAME={pt:'Pronto pra Prova',en:'Test Ready',es:'Listo para la Prueba'};
let LANG='pt', MODE='taf', CURRENT=null, SEX='male', TAB_KEY=null;
const PROVA_MODES=['taf','fbi','cooper','aft','marines','espanha','portugal'];
let SIM_DATE=new Date(Date.now()+45*DAY).toISOString().slice(0,10);
const LOCALES={pt:'pt-BR',en:'en-US',es:'es-ES'};
// Idioma do país de cada prova: clicar na prova troca o idioma (seletor manual vale até a próxima prova).
const MODE_LANG={taf:'pt',portugal:'pt',fbi:'en',cooper:'en',aft:'en',marines:'en',espanha:'es'};
const t=(pt,en,es)=>LANG==='es'?(es??en):LANG==='en'?en:pt;
const fmt=(v,u='')=>(Math.round(v*10)/10).toLocaleString(LOCALES[LANG])+u;

// ---------- Modos: cada um muda metas, semáforo, destaque, sessão e cor ----------
const MODES={
 taf:{color:'#ffd21f',name:{pt:'TAF',en:'TAF',es:'TAF'},kicker:{pt:'MODO TAF · PROVA FÍSICA',en:'TAF MODE · PHYSICAL TEST',es:'MODO TAF · PRUEBA FÍSICA'},
  hero:{pt:'Você treina. Mas passa no dia da prova?',en:'You train. But do you pass on test day?',es:'Entrenas. Pero ¿apruebas el día de la prueba?'},
  heroText:{pt:'Quem presta TAF não precisa de mais um gráfico bonito: precisa saber se barra, abdominal e corrida chegam juntos no dia — e o que ajustar na próxima sessão.',en:'A physical-test candidate does not need another pretty chart: they need to know if pull-ups, sit-ups and the run arrive together on the day — and what to adjust next session.',es:'Quien se presenta al TAF no necesita otro gráfico bonito: necesita saber si dominadas, abdominales y carrera llegan juntos el día de la prueba, y qué ajustar en la próxima sesión.'},
  simTitle:{pt:'SIMULADOR DO DIA DA PROVA',en:'TEST-DAY SIMULATOR',es:'SIMULADOR DEL DÍA DE LA PRUEBA'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'pull',label:{pt:'Meta: barras',en:'Target: pull-ups',es:'Objetivo: dominadas'},def:7,min:1,step:1},
   {key:'sit',label:{pt:'Meta: abdominais',en:'Target: sit-ups',es:'Objetivo: abdominales'},def:38,min:1,step:1},
   {key:'run',label:{pt:'Meta: corrida em 12 min (m)',en:'Target: 12-min run (m)',es:'Objetivo: carrera en 12 min (m)'},def:2700,min:100,step:50}]},
 // ---------- Presets internacionais (fontes/metas: PROVAS-INTERNACIONAIS.md) ----------
 // Metas padrão = mínimo oficial (H/M), editáveis; variam por sexo/idade/edital.
 fbi:{color:'#4da3ff',cats:['pull','sprint','push','run'],name:{pt:'FBI',en:'FBI',es:'FBI'},kicker:{pt:'ESTADOS UNIDOS · FBI SPECIAL AGENT PFT',en:'UNITED STATES · FBI SPECIAL AGENT PFT',es:'ESTADOS UNIDOS · FBI SPECIAL AGENT PFT'},
  hero:{pt:'Você passaria no teste do FBI?',en:'Would you pass the FBI fitness test?',es:'¿Aprobarías la prueba del FBI?'},
  heroText:{pt:'Barra fixa, sprint de 300 m, flexões e corrida de 2,41 km — a prova de agente especial do FBI, comparada com seus melhores registros no Hevy.',en:'Pull-ups, 300 m sprint, push-ups and a 2.41 km run — the FBI Special Agent test, compared with your best Hevy records.',es:'Dominadas, sprint de 300 m, flexiones y carrera de 2,41 km: la prueba de agente especial del FBI, comparada con tus mejores registros en Hevy.'},
  simTitle:{pt:'SIMULADOR FBI',en:'FBI SIMULATOR',es:'SIMULADOR FBI'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'pull',label:{pt:'Meta: barras',en:'Target: pull-ups',es:'Objetivo: dominadas'},defH:2,defM:1,min:1,step:1},
   {key:'sprint300',label:{pt:'Meta: sprint 300 m (s)',en:'Target: 300 m sprint (s)',es:'Objetivo: sprint 300 m (s)'},defH:52.4,defM:64.9,min:30,step:0.1},
   {key:'push',label:{pt:'Meta: flexões',en:'Target: push-ups',es:'Objetivo: flexiones'},defH:30,defM:14,min:1,step:1},
   {key:'run2410',label:{pt:'Meta: corrida 2,41 km (s)',en:'Target: 2.41 km run (s)',es:'Objetivo: carrera 2,41 km (s)'},defH:744,defM:839,min:300,step:1}],
  items:[
   {key:'pull',src:'pull',name:{pt:'Barra fixa',en:'Pull-ups',es:'Dominadas'},unit:'',step:1,stepLabel:{pt:'+1 barra',en:'+1 pull-up',es:'+1 dominada'}},
   {key:'sprint300',src:'sprint300',kind:'time',name:{pt:'Sprint 300 m',en:'300 m sprint',es:'Sprint 300 m'},unit:'s',step:1,stepLabel:{pt:'−1s no sprint',en:'−1s on the sprint',es:'−1 s en el sprint'}},
   {key:'push',src:'push',name:{pt:'Flexões',en:'Push-ups',es:'Flexiones'},unit:'',step:5,stepLabel:{pt:'+5 flexões',en:'+5 push-ups',es:'+5 flexiones'}},
   {key:'run2410',src:'runTime:2410',kind:'time',name:{pt:'Corrida 2,41 km',en:'2.41 km run',es:'Carrera 2,41 km'},unit:'s',step:10,stepLabel:{pt:'−10s na corrida',en:'−10s on the run',es:'−10 s en la carrera'}}]},
 cooper:{color:'#7dd0ff',cats:['sit','push','sprint','run'],name:{pt:'POLÍCIA EUA · COOPER',en:'US POLICE · COOPER',es:'POLICÍA EE. UU. · COOPER'},kicker:{pt:'ESTADOS UNIDOS · POLÍCIA (PADRÃO COOPER)',en:'UNITED STATES · POLICE (COOPER STANDARDS)',es:'ESTADOS UNIDOS · POLICÍA (ESTÁNDAR COOPER)'},
  hero:{pt:'Você passaria no teste da polícia americana?',en:'Would you pass a US police fitness test?',es:'¿Aprobarías la prueba de la policía estadounidense?'},
  heroText:{pt:'O modelo Cooper usado por polícias estaduais dos EUA: abdominal e flexões em 1 min, sprint de 300 m e corrida de 2,41 km (30º percentil, 18–29 anos).',en:'The Cooper model used by US state police: 1-min sit-ups and push-ups, 300 m sprint and 2.41 km run (30th percentile, ages 18–29).',es:'El modelo Cooper que usan las policías estatales de EE. UU.: abdominales y flexiones en 1 min, sprint de 300 m y carrera de 2,41 km (percentil 30, 18–29 años).'},
  simTitle:{pt:'SIMULADOR POLÍCIA EUA',en:'US POLICE SIMULATOR',es:'SIMULADOR POLICÍA EE. UU.'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'sit',label:{pt:'Meta: abdominais 1 min',en:'Target: sit-ups 1 min',es:'Objetivo: abdominales 1 min'},defH:35,defM:30,min:1,step:1},
   {key:'push',label:{pt:'Meta: flexões 1 min',en:'Target: push-ups 1 min',es:'Objetivo: flexiones 1 min'},defH:26,defM:13,min:1,step:1},
   {key:'sprint300',label:{pt:'Meta: sprint 300 m (s)',en:'Target: 300 m sprint (s)',es:'Objetivo: sprint 300 m (s)'},defH:62.1,defM:75,min:30,step:0.1},
   {key:'run2410',label:{pt:'Meta: corrida 2,41 km (s)',en:'Target: 2.41 km run (s)',es:'Objetivo: carrera 2,41 km (s)'},defH:796,defM:952,min:300,step:1}],
  items:[
   {key:'sit',src:'sit',name:{pt:'Abdominal 1 min',en:'Sit-ups 1 min',es:'Abdominales 1 min'},unit:'',step:5,stepLabel:{pt:'+5 abdominais',en:'+5 sit-ups',es:'+5 abdominales'}},
   {key:'push',src:'push',name:{pt:'Flexões 1 min',en:'Push-ups 1 min',es:'Flexiones 1 min'},unit:'',step:5,stepLabel:{pt:'+5 flexões',en:'+5 push-ups',es:'+5 flexiones'}},
   {key:'sprint300',src:'sprint300',kind:'time',name:{pt:'Sprint 300 m',en:'300 m sprint',es:'Sprint 300 m'},unit:'s',step:1,stepLabel:{pt:'−1s no sprint',en:'−1s on the sprint',es:'−1 s en el sprint'}},
   {key:'run2410',src:'runTime:2410',kind:'time',name:{pt:'Corrida 2,41 km',en:'2.41 km run',es:'Carrera 2,41 km'},unit:'s',step:10,stepLabel:{pt:'−10s na corrida',en:'−10s on the run',es:'−10 s en la carrera'}}]},
 aft:{color:'#8fd14f',cats:['dead','push','plank','run'],name:{pt:'EXÉRCITO EUA · AFT',en:'US ARMY · AFT',es:'EJÉRCITO EE. UU. · AFT'},kicker:{pt:'ESTADOS UNIDOS · ARMY FITNESS TEST',en:'UNITED STATES · ARMY FITNESS TEST',es:'ESTADOS UNIDOS · ARMY FITNESS TEST'},
  hero:{pt:'Você passaria no teste do Exército dos EUA?',en:'Would you pass the US Army fitness test?',es:'¿Aprobarías la prueba del Ejército de EE. UU.?'},
  heroText:{pt:'O AFT atual: terra 3RM, flexões em 2 min, prancha e corrida de 3,22 km medidos pelo Hevy; o circuito sprint-arrastar-carregar não é medido pelo app.',en:'The current AFT: 3RM deadlift, 2-min push-ups, plank and 3.22 km run measured from Hevy; the sprint-drag-carry circuit is not measured by the app.',es:'El AFT actual: peso muerto 3RM, flexiones en 2 min, plancha y carrera de 3,22 km medidos desde Hevy; el circuito sprint-arrastre-transporte no lo mide la app.'},
  simTitle:{pt:'SIMULADOR EXÉRCITO EUA',en:'US ARMY SIMULATOR',es:'SIMULADOR EJÉRCITO EE. UU.'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'dead',label:{pt:'Meta: terra 3RM (kg)',en:'Target: deadlift 3RM (kg)',es:'Objetivo: peso muerto 3RM (kg)'},defH:68,defM:54,min:10,step:1},
   {key:'push',label:{pt:'Meta: flexões 2 min',en:'Target: push-ups 2 min',es:'Objetivo: flexiones 2 min'},defH:15,defM:11,min:1,step:1},
   {key:'plank',label:{pt:'Meta: prancha (s)',en:'Target: plank (s)',es:'Objetivo: plancha (s)'},defH:90,defM:90,min:10,step:5},
   {key:'run3220',label:{pt:'Meta: corrida 3,22 km (s)',en:'Target: 3.22 km run (s)',es:'Objetivo: carrera 3,22 km (s)'},defH:1197,defM:1375,min:300,step:1}],
  items:[
   {key:'dead',src:'dead',name:{pt:'Terra 3RM',en:'Deadlift 3RM',es:'Peso muerto 3RM'},unit:' kg',step:2.5,stepLabel:{pt:'+2,5 kg no terra',en:'+2.5 kg deadlift',es:'+2,5 kg en peso muerto'}},
   {key:'push',src:'push',name:{pt:'Flexões 2 min',en:'Push-ups 2 min',es:'Flexiones 2 min'},unit:'',step:5,stepLabel:{pt:'+5 flexões',en:'+5 push-ups',es:'+5 flexiones'}},
   {key:'plank',src:'plank',name:{pt:'Prancha',en:'Plank',es:'Plancha'},unit:'s',step:10,stepLabel:{pt:'+10s de prancha',en:'+10s plank',es:'+10 s de plancha'}},
   {key:'run3220',src:'runTime:3220',kind:'time',name:{pt:'Corrida 3,22 km',en:'3.22 km run',es:'Carrera 3,22 km'},unit:'s',step:10,stepLabel:{pt:'−10s na corrida',en:'−10s on the run',es:'−10 s en la carrera'}}],
  manual:[{name:{pt:'Sprint-arrastar-carregar (circuito)',en:'Sprint-drag-carry (circuit)',es:'Sprint-arrastre-transporte (circuito)'},ref:{pt:'referência mínima H 2:28 · M 3:15 — resultado autodeclarado, não medido pelo Hevy',en:'minimum reference M 2:28 · F 3:15 — self-reported, not measured by Hevy',es:'referencia mínima H 2:28 · M 3:15: resultado autodeclarado, no medido por Hevy'}}]},
 marines:{color:'#ff8a5c',cats:['pull','plank','run'],name:{pt:'MARINES PFT',en:'MARINES PFT',es:'MARINES PFT'},kicker:{pt:'ESTADOS UNIDOS · MARINE CORPS PFT',en:'UNITED STATES · MARINE CORPS PFT',es:'ESTADOS UNIDOS · MARINE CORPS PFT'},
  hero:{pt:'Você passaria no PFT dos Marines?',en:'Would you pass the Marines PFT?',es:'¿Aprobarías el PFT de los Marines?'},
  heroText:{pt:'Barra fixa, prancha e corrida de 4,83 km — a prova física dos Fuzileiros Navais dos EUA, toda mensurável pelo Hevy.',en:'Pull-ups, plank and a 4.83 km run — the US Marine Corps physical fitness test, fully measurable from Hevy.',es:'Dominadas, plancha y carrera de 4,83 km: la prueba física de los Marines de EE. UU., totalmente medible desde Hevy.'},
  simTitle:{pt:'SIMULADOR MARINES',en:'MARINES SIMULATOR',es:'SIMULADOR MARINES'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'pull',label:{pt:'Meta: barras',en:'Target: pull-ups',es:'Objetivo: dominadas'},defH:4,defM:1,min:1,step:1},
   {key:'plank',label:{pt:'Meta: prancha (s)',en:'Target: plank (s)',es:'Objetivo: plancha (s)'},defH:70,defM:70,min:10,step:5},
   {key:'run4830',label:{pt:'Meta: corrida 4,83 km (s)',en:'Target: 4.83 km run (s)',es:'Objetivo: carrera 4,83 km (s)'},defH:1660,defM:1850,min:300,step:1}],
  items:[
   {key:'pull',src:'pull',name:{pt:'Barra fixa',en:'Pull-ups',es:'Dominadas'},unit:'',step:1,stepLabel:{pt:'+1 barra',en:'+1 pull-up',es:'+1 dominada'}},
   {key:'plank',src:'plank',name:{pt:'Prancha',en:'Plank',es:'Plancha'},unit:'s',step:10,stepLabel:{pt:'+10s de prancha',en:'+10s plank',es:'+10 s de plancha'}},
   {key:'run4830',src:'runTime:4830',kind:'time',name:{pt:'Corrida 4,83 km',en:'4.83 km run',es:'Carrera 4,83 km'},unit:'s',step:15,stepLabel:{pt:'−15s na corrida',en:'−15s on the run',es:'−15 s en la carrera'}}]},
 espanha:{color:'#ffcf3f',cats:['pull','hang','run'],name:{pt:'ESPANHA · POLICÍA',en:'SPAIN · POLICÍA NACIONAL',es:'ESPAÑA · POLICÍA NACIONAL'},kicker:{pt:'ESPANHA · POLICÍA NACIONAL',en:'SPAIN · NATIONAL POLICE',es:'ESPAÑA · POLICÍA NACIONAL'},
  hero:{pt:'Você passaria nas pruebas da Policía Nacional?',en:'Would you pass Spain\'s National Police tests?',es:'¿Aprobarías las pruebas de la Policía Nacional?'},
  heroText:{pt:'Barra (homens) ou suspensão (mulheres) e corrida de 1.000 m medidos pelo Hevy; o circuito de agilidade não é medido pelo app.',en:'Pull-ups (men) or dead hang (women) and a 1,000 m run measured from Hevy; the agility circuit is not measured by the app.',es:'Dominadas (hombres) o suspensión (mujeres) y carrera de 1.000 m medidos desde Hevy; el circuito de agilidad no lo mide la app.'},
  simTitle:{pt:'SIMULADOR ESPANHA',en:'SPAIN SIMULATOR',es:'SIMULADOR ESPAÑA'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'pullHang',label:{pt:'Meta: barra (H reps) / suspensão (M s)',en:'Target: pull-ups (M reps) / hang (F s)',es:'Objetivo: dominadas (H reps) / suspensión (M s)'},defH:5,defM:36,min:1,step:1},
   {key:'run1000',label:{pt:'Meta: corrida 1.000 m (s)',en:'Target: 1,000 m run (s)',es:'Objetivo: carrera 1.000 m (s)'},defH:204,defM:249,min:120,step:1}],
  items:[
   {key:'pullHang',src:'pullHang',name:{pt:'Barra / suspensão',en:'Pull-ups / dead hang',es:'Dominadas / suspensión'},unit:'',step:1,stepLabel:{pt:'+1 rep ou +5s de suspensão',en:'+1 rep or +5s hang',es:'+1 rep o +5 s de suspensión'}},
   {key:'run1000',src:'runTime:1000',kind:'time',name:{pt:'Corrida 1.000 m',en:'1,000 m run',es:'Carrera 1.000 m'},unit:'s',step:5,stepLabel:{pt:'−5s na corrida',en:'−5s on the run',es:'−5 s en la carrera'}}],
  manual:[{name:{pt:'Circuito de agilidade',en:'Agility circuit',es:'Circuito de agilidad'},ref:{pt:'elimina acima de H 11,7s · M 12,8s — resultado autodeclarado, não medido pelo Hevy',en:'eliminates above M 11.7s · F 12.8s — self-reported, not measured by Hevy',es:'elimina por encima de H 11,7 s · M 12,8 s: resultado autodeclarado, no medido por Hevy'}}]},
 portugal:{color:'#3fd68f',cats:['push','sit','run'],name:{pt:'PORTUGAL · PSP/GNR',en:'PORTUGAL · PSP/GNR',es:'PORTUGAL · PSP/GNR'},kicker:{pt:'PORTUGAL · PSP / GNR',en:'PORTUGAL · PSP / GNR',es:'PORTUGAL · PSP / GNR'},
  hero:{pt:'Você passaria nas provas da PSP?',en:'Would you pass Portugal\'s PSP tests?',es:'¿Aprobarías las pruebas de la PSP?'},
  heroText:{pt:'Flexões, abdominais em 45s e corrida de 1.000 m da PSP medidos pelo Hevy; salto e circuito Illinois não são medidos pelo app. A GNR usa Cooper de 12 min (H 2.400 m · M 2.000 m).',en:'PSP push-ups, 45s sit-ups and 1,000 m run measured from Hevy; jump and Illinois circuit are not measured by the app. GNR uses a 12-min Cooper (M 2,400 m · F 2,000 m).',es:'Flexiones, abdominales en 45 s y carrera de 1.000 m de la PSP medidos desde Hevy; el salto y el circuito Illinois no los mide la app. La GNR usa Cooper de 12 min (H 2.400 m · M 2.000 m).'},
  simTitle:{pt:'SIMULADOR PORTUGAL',en:'PORTUGAL SIMULATOR',es:'SIMULADOR PORTUGAL'},dateLabel:{pt:'Data da prova',en:'Test date',es:'Fecha de la prueba'},
  fields:[
   {key:'push',label:{pt:'Meta: flexões',en:'Target: push-ups',es:'Objetivo: flexiones'},defH:18,defM:10,min:1,step:1},
   {key:'sit',label:{pt:'Meta: abdominais 45s',en:'Target: sit-ups 45s',es:'Objetivo: abdominales 45 s'},defH:28,defM:23,min:1,step:1},
   {key:'run1000',label:{pt:'Meta: corrida 1.000 m (s)',en:'Target: 1,000 m run (s)',es:'Objetivo: carrera 1.000 m (s)'},defH:250,defM:310,min:120,step:1}],
  items:[
   {key:'push',src:'push',name:{pt:'Flexões',en:'Push-ups',es:'Flexiones'},unit:'',step:5,stepLabel:{pt:'+5 flexões',en:'+5 push-ups',es:'+5 flexiones'}},
   {key:'sit',src:'sit',name:{pt:'Abdominais 45s',en:'Sit-ups 45s',es:'Abdominales 45 s'},unit:'',step:5,stepLabel:{pt:'+5 abdominais',en:'+5 sit-ups',es:'+5 abdominales'}},
   {key:'run1000',src:'runTime:1000',kind:'time',name:{pt:'Corrida 1.000 m',en:'1,000 m run',es:'Carrera 1.000 m'},unit:'s',step:5,stepLabel:{pt:'−5s na corrida',en:'−5s on the run',es:'−5 s en la carrera'}}],
  manual:[
   {name:{pt:'Salto horizontal',en:'Standing long jump',es:'Salto horizontal'},ref:{pt:'mínimo H 1,80 m · M 1,60 m — autodeclarado, não medido pelo Hevy',en:'minimum M 1.80 m · F 1.60 m — self-reported, not measured by Hevy',es:'mínimo H 1,80 m · M 1,60 m: autodeclarado, no medido por Hevy'}},
   {name:{pt:'Circuito Illinois 60 m',en:'Illinois agility circuit 60 m',es:'Circuito Illinois 60 m'},ref:{pt:'mínimo H 20s · M 22s — autodeclarado, não medido pelo Hevy',en:'minimum M 20s · F 22s — self-reported, not measured by Hevy',es:'mínimo H 20 s · M 22 s: autodeclarado, no medido por Hevy'}}]},
 forca:{color:'#ff6a2b',name:{pt:'FORÇA',en:'STRENGTH',es:'FUERZA'},kicker:{pt:'MODO FORÇA · OS TRÊS GRANDES',en:'STRENGTH MODE · THE BIG THREE',es:'MODO FUERZA · LOS TRES GRANDES'},
  hero:{pt:'Quanto somam seus três grandes?',en:'What do your big three add up to?',es:'¿Cuánto suman tus tres grandes?'},
  heroText:{pt:'Supino, agachamento e levantamento terra: sua melhor carga registrada de cada um, o total somado e o que falta pra meta que você colocar.',en:'Bench, squat and deadlift: your best recorded load on each, the combined total, and what is missing for the target you set.',es:'Press de banca, sentadilla y peso muerto: tu mejor carga registrada en cada uno, el total sumado y qué falta para el objetivo que pongas.'},
  simTitle:{pt:'SIMULADOR DE FORÇA',en:'STRENGTH SIMULATOR',es:'SIMULADOR DE FUERZA'},dateLabel:{pt:'Data da meta',en:'Goal date',es:'Fecha del objetivo'},
  fields:[
   {key:'bench',label:{pt:'Meta: supino (kg)',en:'Target: bench (kg)',es:'Objetivo: press de banca (kg)'},def:80,min:10,step:2.5},
   {key:'squat',label:{pt:'Meta: agachamento (kg)',en:'Target: squat (kg)',es:'Objetivo: sentadilla (kg)'},def:100,min:10,step:2.5},
   {key:'dead',label:{pt:'Meta: terra (kg)',en:'Target: deadlift (kg)',es:'Objetivo: peso muerto (kg)'},def:140,min:10,step:2.5}]},
 corrida:{color:'#2ee6a8',name:{pt:'CORRIDA',en:'RUNNING',es:'CARRERA'},kicker:{pt:'MODO CORRIDA · DISTÂNCIA',en:'RUNNING MODE · DISTANCE',es:'MODO CARRERA · DISTANCIA'},
  hero:{pt:'Você aguenta a distância da sua meta?',en:'Can you cover your target distance?',es:'¿Aguantas la distancia de tu objetivo?'},
  heroText:{pt:'Sua maior distância registrada, quantas sessões de corrida você fez e o que falta pra meta — 5 km, 10 km ou a distância da sua prova.',en:'Your longest recorded distance, how many run sessions you logged, and what is missing for your goal — 5 km, 10 km or your race distance.',es:'Tu mayor distancia registrada, cuántas sesiones de carrera hiciste y qué falta para tu objetivo: 5 km, 10 km o la distancia de tu prueba.'},
  simTitle:{pt:'SIMULADOR DE CORRIDA',en:'RUNNING SIMULATOR',es:'SIMULADOR DE CARRERA'},dateLabel:{pt:'Data da meta',en:'Goal date',es:'Fecha del objetivo'},
  fields:[
   {key:'runDist',label:{pt:'Meta: distância (m)',en:'Target: distance (m)',es:'Objetivo: distancia (m)'},def:5000,min:500,step:250}]},
 calistenia:{color:'#45c8ff',name:{pt:'CALISTENIA',en:'CALISTHENICS',es:'CALISTENIA'},kicker:{pt:'MODO CALISTENIA · PESO DO CORPO',en:'CALISTHENICS MODE · BODYWEIGHT',es:'MODO CALISTENIA · PESO CORPORAL'},
  hero:{pt:'Quantas reps você faz de verdade?',en:'How many reps can you really do?',es:'¿Cuántas repeticiones haces de verdad?'},
  heroText:{pt:'Barra, flexão e abdominal: suas máximas registradas contra as metas que você colocar. Sem peso, sem máquina — só você e a barra.',en:'Pull-ups, push-ups and sit-ups: your recorded maxes against the targets you set. No weights, no machines — just you and the bar.',es:'Dominadas, flexiones y abdominales: tus máximos registrados contra los objetivos que pongas. Sin peso, sin máquinas: solo tú y la barra.'},
  simTitle:{pt:'SIMULADOR DE CALISTENIA',en:'CALISTHENICS SIMULATOR',es:'SIMULADOR DE CALISTENIA'},dateLabel:{pt:'Data da meta',en:'Goal date',es:'Fecha del objetivo'},
  fields:[
   {key:'pull',label:{pt:'Meta: barras',en:'Target: pull-ups',es:'Objetivo: dominadas'},def:10,min:1,step:1},
   {key:'push',label:{pt:'Meta: flexões',en:'Target: push-ups',es:'Objetivo: flexiones'},def:40,min:1,step:1},
   {key:'sit',label:{pt:'Meta: abdominais',en:'Target: sit-ups',es:'Objetivo: abdominales'},def:50,min:1,step:1}]},
 constancia:{color:'#ff4d8d',name:{pt:'CONSTÂNCIA',en:'CONSISTENCY',es:'CONSTANCIA'},kicker:{pt:'MODO CONSTÂNCIA · TODA SEMANA',en:'CONSISTENCY MODE · EVERY WEEK',es:'MODO CONSTANCIA · CADA SEMANA'},
  hero:{pt:'Você aparece toda semana?',en:'Do you show up every week?',es:'¿Apareces cada semana?'},
  heroText:{pt:'Nenhum exercício específico: só a meta de treinos por semana, quantas semanas você bateu e sua sequência atual. O modo de quem sabe que o segredo é não sumir.',en:'No specific exercise: just your workouts-per-week goal, how many weeks you hit it and your current streak. For people who know the secret is not disappearing.',es:'Ningún ejercicio específico: solo tu objetivo de entrenamientos por semana, cuántas semanas lo cumpliste y tu racha actual. El modo de quien sabe que el secreto es no desaparecer.'},
  simTitle:{pt:'SIMULADOR DE CONSTÂNCIA',en:'CONSISTENCY SIMULATOR',es:'SIMULADOR DE CONSTANCIA'},dateLabel:{pt:'Data da meta',en:'Goal date',es:'Fecha del objetivo'},
  fields:[
   {key:'perWeek',label:{pt:'Meta: treinos/semana',en:'Target: workouts/week',es:'Objetivo: entrenamientos/semana'},def:3,min:1,step:1}]},
};
const TARGETS={};
for(const [m,cfg] of Object.entries(MODES)){TARGETS[m]={};for(const f of cfg.fields)TARGETS[m][f.key]=f.def??f.defH}

// ---------- Perfis de demonstração (funcionam em todos os modos) ----------
const PROFILES={
 beginner:{sessions:[1,1,2,1],pull:[1,3],push:[6,12],sit:[10,20],run:[1200,1700],runLong:[2000,3200],squatKg:[20,35],benchKg:[20,35],deadKg:[40,60],sprint:[68,60],plank:[40,70],hang:[20,35],pace:[.40,.37],accessories:4,dayOffset:5},
 almost:{sessions:[2,3,2,3],pull:[2,5],push:[12,24],sit:[20,34],run:[1900,2400],runLong:[3000,4400],squatKg:[40,65],benchKg:[45,65],deadKg:[70,105],sprint:[58,50],plank:[70,110],hang:[40,65],pace:[.33,.31],accessories:1,dayOffset:0},
 ready:{sessions:[3,3,3,3],pull:[5,9],push:[20,34],sit:[30,46],run:[2400,2950],runLong:[3800,5600],squatKg:[70,105],benchKg:[60,85],deadKg:[100,150],sprint:[48,42],plank:[110,160],hang:[70,100],pace:[.28,.255],accessories:0,dayOffset:0},
};
function demo(profile='almost'){
 const p=PROFILES[profile]||PROFILES.almost;
 const out=[];const now=Date.now();
 const lerp=([a,b],f)=>Math.round(a+(b-a)*f);
 for(let w=11;w>=0;w--){
  const f=(11-w)/11, sessions=p.sessions[w%4];
  for(let s=0;s<sessions;s++){
   const d=new Date(now-w*WEEK-s*2*DAY-DAY-(p.dayOffset||0)*DAY);
   const reps=(range,drop=0)=>Math.max(1,lerp(range,f)-drop);
   const sets=(range)=>[0,1,2].map(i=>({weight_kg:0,reps:reps(range,i),type:'normal'}));
   const kgSets=(range)=>[0,1,2].map(()=>({weight_kg:lerp(range,f),reps:8,type:'normal'}));
   const longDist=lerp(p.runLong,f);
   out.push({title:s%2?t('Treino B — puxar e core','Workout B — pull and core','Entrenamiento B — tirón y core'):t('Treino A — empurrar e perna','Workout A — push and legs','Entrenamiento A — empuje y pierna'),
    start_time:d.toISOString(),end_time:new Date(d.getTime()+55*60000).toISOString(),
    exercises:[
     {title:'Barra fixa (Pull Up)',sets:sets(p.pull)},
     {title:'Flexão (Push Up)',sets:sets(p.push)},
     {title:'Abdominal remador',sets:sets(p.sit)},
     {title:'Supino reto (Bench Press)',sets:kgSets(p.benchKg)},
     {title:'Agachamento livre (Squat)',sets:kgSets(p.squatKg)},
     {title:'Levantamento terra (Deadlift)',sets:kgSets(p.deadKg)},
     {title:'Remada curvada (Barbell Row)',sets:[0,1,2].map(()=>({weight_kg:Math.round(lerp(p.squatKg,f)*.7),reps:10,type:'normal'}))},
     // Corrida curta de 12 min (TAF) +, 1x/semana, um longão (modo Corrida).
     {title:'Corrida (Run)',sets:[
       {weight_kg:0,reps:1,distance_meters:lerp(p.run,f),duration_seconds:720,type:'normal'},
       ...(s===0?[{weight_kg:0,reps:1,distance_meters:longDist,duration_seconds:Math.round(longDist*(p.pace[0]+(p.pace[1]-p.pace[0])*f)),type:'normal'}]:[])]},
     {title:'Sprint 300m',sets:[{weight_kg:0,reps:1,distance_meters:300,duration_seconds:lerp(p.sprint,f),type:'normal'}]},
     {title:'Prancha (Plank)',sets:[{weight_kg:0,reps:1,duration_seconds:lerp(p.plank,f),type:'normal'}]},
     {title:'Suspensão na barra (Dead Hang)',sets:[{weight_kg:0,reps:1,duration_seconds:lerp(p.hang,f),type:'normal'}]},
     ...['Rosca direta','Panturrilha em pé','Elevação lateral','Tríceps na polia'].slice(0,p.accessories||0)
       .map(title=>({title,sets:[0,1,2].map(()=>({weight_kg:12,reps:12,type:'normal'}))})),
    ]});
  }
 }
 return out;
}

// ---------- Análise do histórico ----------
function catOf(title){
 const low=(title||'').toLowerCase();
 if(/suspens|dead hang|hang/.test(low))return 'hang';
 if(/prancha|plank/.test(low))return 'plank';
 if(/sprint/.test(low))return 'sprint';
 if(/corrida|esteira|treadmill|running|\brun\b/.test(low))return 'run';
 if(/supino|bench/.test(low))return 'bench';
 if(/agachamento|squat/.test(low))return 'squat';
 if(/levantamento terra|deadlift/.test(low))return 'dead';
 if(/barra|chin|pull.?up/.test(low)&&!/pulldown|puxada/.test(low))return 'pull';
 if(/flex|push.?up/.test(low))return 'push';
 if(/abdominal|crunch|sit.?up|remador/.test(low))return 'sit';
 if(/remada|\brow\b/.test(low))return 'row';
 return 'other';
}
function analyze(workouts){
 const ws=workouts.map(w=>({...w,date:new Date(w.start_time||w.startTime||w.created_at)})).filter(w=>!isNaN(w.date)).sort((a,b)=>b.date-a.date);
 const now=Date.now();
 const weeks=Array.from({length:12},(_,i)=>({label:`S-${11-i}`,count:0,volume:0,runDist:0,runSessions:0}));
 const exMap=new Map();
 const best={pull:0,push:0,sit:0,bench:0,squat:0,dead:0,run12:0,runDist:0,plank:0,hang:0,sprint300:0};const runSets=[];
 // Histórico por categoria (melhor marca de cada treino) — alimenta as abas por exercício.
 const hist={pull:[],push:[],sit:[],bench:[],squat:[],dead:[],plank:[],hang:[],sprint300:[],run12:[],runDist:[]};
 let runSessions=0,runSessions8=0;
 for(const w of ws){const age=Math.floor((now-w.date)/WEEK);let vol=0,runDistW=0,hasRun=false;const agg={};
  for(const e of w.exercises||[]){const title=e.title||e.name||'Exercício';const cat=catOf(title);
   let bestReps=0,bestKg=0,bestDist=0,bestDur=0;
   for(const s of e.sets||[]){const kg=+s.weight_kg||+s.weightKg||0,reps=+s.reps||0;
    const dist=+s.distance_meters||+s.distanceMeters||0, dur=+s.duration_seconds||+s.durationSeconds||0;
    vol+=kg*reps;bestReps=Math.max(bestReps,reps);bestKg=Math.max(bestKg,kg);bestDist=Math.max(bestDist,dist);bestDur=Math.max(bestDur,dur);
    if(['pull','push','sit'].includes(cat)&&reps>0)agg[cat]=Math.max(agg[cat]||0,reps);
    if(['bench','squat','dead'].includes(cat)&&kg>0)agg[cat]=Math.max(agg[cat]||0,kg);
    if(['plank','hang'].includes(cat)&&dur>0)agg[cat]=Math.max(agg[cat]||0,dur);
    if(cat==='run'&&dist>0&&dur>0)runSets.push({dist,dur,date:w.date});
    if(cat==='sprint'&&dist>=250&&dist<=350&&dur>0){best.sprint300=best.sprint300?Math.min(best.sprint300,dur*300/dist):dur*300/dist;
     const norm=dur*300/dist;agg.sprint300=agg.sprint300?Math.min(agg.sprint300,norm):norm}
    if(cat==='run'&&dist>0){hasRun=true;runDistW+=dist;best.runDist=Math.max(best.runDist,dist);agg.runDist=Math.max(agg.runDist||0,dist);
     // TAF é corrida de 12 min: só conta série curta (ou sem duração registrada).
     if(!dur||dur<=780){best.run12=Math.max(best.run12,dist);agg.run12=Math.max(agg.run12||0,dist)}}}
   if(cat==='pull')best.pull=Math.max(best.pull,bestReps);
   if(cat==='push')best.push=Math.max(best.push,bestReps);
   if(cat==='sit')best.sit=Math.max(best.sit,bestReps);
   if(cat==='bench')best.bench=Math.max(best.bench,bestKg);
   if(cat==='squat')best.squat=Math.max(best.squat,bestKg);
   if(cat==='dead')best.dead=Math.max(best.dead,bestKg);
   if(cat==='plank')best.plank=Math.max(best.plank,bestDur);
   if(cat==='hang')best.hang=Math.max(best.hang,bestDur);
   const cur=exMap.get(title)||{title,cat,sessions:0,best:0,bestKg:0,bestDist:0,bestDur:0,last:w.date};
   cur.sessions++;cur.best=Math.max(cur.best,bestReps);cur.bestKg=Math.max(cur.bestKg,bestKg);cur.bestDist=Math.max(cur.bestDist,bestDist);cur.bestDur=cat==='sprint'?(cur.bestDur?Math.min(cur.bestDur,bestDur):bestDur):Math.max(cur.bestDur,bestDur);
   if(w.date>cur.last)cur.last=w.date;exMap.set(title,cur);}
  for(const [k,v] of Object.entries(agg))if(v>0)hist[k].push({date:w.date,value:v});
  if(hasRun){runSessions++;if(age>=0&&age<8)runSessions8++}
  if(age>=0&&age<12){weeks[11-age].count++;weeks[11-age].volume+=vol;weeks[11-age].runDist+=runDistW;if(hasRun)weeks[11-age].runSessions++}}
 const last8=weeks.slice(4);const sessions8=last8.reduce((a,w)=>a+w.count,0);
 const volNow=weeks.slice(-2).reduce((a,w)=>a+w.volume,0)/2, volBefore=weeks.slice(-6,-2).reduce((a,w)=>a+w.volume,0)/4;
 const trend=volBefore?Math.round((volNow/volBefore-1)*100):0;
 const daysSince=ws[0]?Math.floor((now-ws[0].date)/DAY):999;
 const recency=daysSince<=3?100:daysSince<=7?70:daysSince<=14?40:10;
 for(const k of Object.keys(hist))hist[k].sort((x,y)=>x.date-y.date);
 return{ws,weeks,last8,sessions8,volNow,trend,daysSince,recency,best,runSets,runSessions,runSessions8,hist,
  exercises:[...exMap.values()]};
}
const consistencyPct=(a,goal)=>Math.min(100,Math.round(a.sessions8/(8*goal)*100));
function bestRunTime(a,target){let m=0;for(const r of a.runSets||[]){if(r.dist>=target*.9){const est=r.dur*target/r.dist;m=m?Math.min(m,est):est}}return Math.round(m)}
const fmtTime=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const fmtVal=(it,v)=>it.kind==='time'?fmtTime(v):fmt(v,it.unit);
function streakOf(a,goal){let s=0;for(let i=a.weeks.length-1;i>=0;i--){if(a.weeks[i].count>=goal)s++;else if(i<a.weeks.length-1)break}return s}

// ---------- Itens avaliados de cada modo ----------
function modeItems(a){
 const T=TARGETS[MODE],b=a.best;
 const item=(key,name,cur,target,unit,step,stepLabel,extra={})=>({key,name,cur,target,unit,step,stepLabel,hasData:cur>0,src:key,...extra});
 const cfg=MODES[MODE];
 if(cfg.items)return cfg.items.map(d=>{
  let cur=0;
  if(d.src.startsWith('runTime:'))cur=bestRunTime(a,+d.src.slice(8));
  else if(d.src==='pullHang')cur=SEX==='male'?b.pull:b.hang;
  else cur=b[d.src]||0;
  return item(d.key,d.name[LANG],cur,T[d.key],d.key==='pullHang'?(SEX==='male'?'':'s'):d.unit,
   d.key==='pullHang'&&SEX!=='male'?5:d.step,d.stepLabel[LANG],{kind:d.kind,src:d.src});});
 if(MODE==='taf')return[
  item('pull',t('Barra fixa','Pull-ups','Dominadas'),b.pull,T.pull,'',1,t('+1 barra','+1 pull-up','+1 dominada')),
  item('sit',t('Abdominal','Sit-ups','Abdominales'),b.sit,T.sit,'',5,t('+5 abdominais','+5 sit-ups','+5 abdominales')),
  item('run',t('Corrida 12 min','12-min run','Carrera 12 min'),b.run12,T.run,'m',100,t('+100m de corrida','+100m run','+100 m de carrera'),{src:'run12'})];
 if(MODE==='forca')return[
  item('bench',t('Supino','Bench press','Press de banca'),b.bench,T.bench,' kg',2.5,t('+2,5 kg no supino','+2.5 kg bench','+2,5 kg en press de banca')),
  item('squat',t('Agachamento','Squat','Sentadilla'),b.squat,T.squat,' kg',2.5,t('+2,5 kg no agachamento','+2.5 kg squat','+2,5 kg en sentadilla')),
  item('dead',t('Levantamento terra','Deadlift','Peso muerto'),b.dead,T.dead,' kg',2.5,t('+2,5 kg no terra','+2.5 kg deadlift','+2,5 kg en peso muerto'))];
 if(MODE==='corrida')return[
  item('runDist',t('Maior distância','Longest distance','Mayor distancia'),b.runDist,T.runDist,'m',250,t('+250m no longão','+250m long run','+250 m en la tirada larga')),
  item('runSessions',t('Sessões de corrida · 8 sem.','Run sessions · 8 wks','Sesiones de carrera · 8 sem.'),a.runSessions8,16,'',2,t('+2 sessões de corrida','+2 run sessions','+2 sesiones de carrera'),{hasData:a.ws.length>0})];
 if(MODE==='calistenia')return[
  item('pull',t('Barra fixa','Pull-ups','Dominadas'),b.pull,T.pull,'',1,t('+1 barra','+1 pull-up','+1 dominada')),
  item('push',t('Flexão','Push-ups','Flexiones'),b.push,T.push,'',5,t('+5 flexões','+5 push-ups','+5 flexiones')),
  item('sit',t('Abdominal','Sit-ups','Abdominales'),b.sit,T.sit,'',5,t('+5 abdominais','+5 sit-ups','+5 abdominales'))];
 // constancia
 const goal=T.perWeek, hit=a.last8.filter(w=>w.count>=goal).length;
 return[
  item('weeksHit',t('Semanas batendo a meta','Weeks hitting the goal','Semanas cumpliendo el objetivo'),hit,6,t('/8 sem','/8 wks','/8 sem'),1,t('+1 semana na meta','+1 week on goal','+1 semana en el objetivo'),{hasData:a.ws.length>0,noPace:true}),
  item('streak',t('Sequência atual','Current streak','Racha actual'),streakOf(a,goal),4,t(' sem',' wks',' sem'),1,t('+1 semana de sequência','+1 streak week','+1 semana de racha'),{hasData:a.ws.length>0,noPace:true}),
  item('avg',t('Média de treinos','Average workouts','Media de entrenamientos'),Math.round(a.sessions8/8*10)/10,goal,t('/sem','/wk','/sem'),0.5,t('+0,5 treino/semana','+0.5 workout/week','+0,5 entrenamiento/semana'),{hasData:a.ws.length>0,noPace:true})];
}
const pctOf=it=>it.kind==='time'?(it.cur?Math.min(100,it.target/it.cur*100):0):Math.min(100,it.cur/it.target*100);

// ---------- Simulador + pontos / ganho mais fácil ----------
function simulate(a,items){
 const days=SIM_DATE?Math.ceil((new Date(SIM_DATE+'T12:00:00')-Date.now())/DAY):null;
 const rows=items.map(it=>{
  if(!it.hasData)return `<div class="simRow unknown"><span><b>${it.name}</b><br><small>${t('sem dados registrados — o app não finge que você é ruim nisso','no recorded data — the app does not pretend you are bad at this','sin datos registrados: la app no finge que seas malo en esto')}</small></span><strong>${t('SEM DADOS','NO DATA','SIN DATOS')}</strong></div>`;
  const gap=it.kind==='time'?it.cur-it.target:it.target-it.cur, pct=Math.round(pctOf(it));
  const pace=(gap>0&&days&&days>0&&!it.noPace)?` · ${t('ritmo','pace','ritmo')}: ${it.kind==='time'?'−':'+'}${fmt(Math.ceil(gap/(days/7)),it.unit)}/${t('semana','week','semana')}`:'';
  const verdict=gap<=0?`✓ ${t('BATE A META','TARGET HIT','OBJETIVO CUMPLIDO')}`:`${t('FALTAM','NEED','FALTAN')} ${it.kind==='time'?fmt(gap,'s'):fmt(gap,it.unit)}`;
  return `<div class="simRow ${gap<=0?'ok':'warn'}"><span><b>${it.name}</b><br><small>${t('melhor registrado','best recorded','mejor registrado')}: ${fmtVal(it,it.cur)} · ${t('meta','target','objetivo')}: ${fmtVal(it,it.target)}${pace}</small><span class="simBar"><i style="width:${pct}%"></i></span></span><strong>${verdict}</strong></div>`;
 }).join('');
 let totalRow='';
 if(MODE==='forca'){
  const cur=items.reduce((s,it)=>s+it.cur,0), target=items.reduce((s,it)=>s+it.target,0);
  totalRow=`<div class="simRow total"><span><b>${t('TOTAL DOS TRÊS','BIG-THREE TOTAL','TOTAL DE LOS TRES')}</b><br><small>${t('soma das melhores cargas','sum of best loads','suma de las mejores cargas')}</small></span><strong>${fmt(cur,' kg')} / ${fmt(target,' kg')}</strong></div>`;
 }
 const manualRows=(MODES[MODE].manual||[]).map(m=>`<div class="simRow manual"><span><b>${m.name[LANG]}</b><br><small>${m.ref[LANG]}</small></span><strong>${t('MANUAL','MANUAL','MANUAL')}</strong></div>`).join('');
 const daysTxt=days===null?'':days<0?t('Essa data já passou — escolha uma nova.','That date has passed — pick a new one.','Esa fecha ya pasó: elige una nueva.')
  :PROVA_MODES.includes(MODE)?t(`Faltam ${days} dias para a prova.`,`${days} days to test day.`,`Faltan ${days} días para la prueba.`)
  :t(`Faltam ${days} dias para a data da meta.`,`${days} days to your goal date.`,`Faltan ${days} días para la fecha del objetivo.`);
 $('simVerdict').innerHTML=`<p class="simDays">${daysTxt}</p>${rows}${manualRows}${totalRow}`;

 const scored=items.filter(it=>it.hasData);
 if(!scored.length){$('simPoints').innerHTML='';return}
 const total=Math.round(scored.reduce((s,it)=>s+pctOf(it),0)/scored.length);
 const gains=scored.filter(it=>(it.kind==='time'?it.cur>it.target:it.cur<it.target)).map(it=>({
   label:it.stepLabel,
   gain:((it.kind==='time'?Math.min(100,it.target/Math.max(1,it.cur-it.step)*100)
     :Math.min(100,(it.cur+it.step)/it.target*100))-pctOf(it))/scored.length,
  })).sort((x,y)=>y.gain-x.gain);
 const bestGain=gains[0];
 const title=PROVA_MODES.includes(MODE)?t('Calculadora de pontos','Points calculator','Calculadora de puntos'):t('Onde falta menos','Easiest gain','Dónde falta menos');
 $('simPoints').innerHTML=`<p><b>${title}:</b> ${total}/100 ${t('contra as suas metas','against your targets','contra tus objetivos')}.`+
  (bestGain?` ${t('Onde o ponto vem mais fácil agora','Easiest points right now','Dónde vienen más fácil los puntos ahora')}: <b>${bestGain.label}</b> ≈ +${bestGain.gain.toFixed(1)} ${t('pontos no total','total points','puntos en el total')}.`
           :` ${t('Você já bate todas as metas deste modo — agora é manter e chegar descansado.','You already hit every target in this mode — now maintain and arrive rested.','Ya cumples todos los objetivos de este modo: ahora toca mantener y llegar descansado.')}`)+
  `</p><p class="note">${t('Estimativa transparente a partir das metas que você colocou, não é a tabela oficial de nenhum edital.','Transparent estimate from the targets you set, not any official scoring table.','Estimación transparente a partir de los objetivos que pusiste; no es la tabla oficial de ninguna convocatoria.')}</p>`;
}

// ---------- Render ----------
function light(name,value,detail,ok,warn){const c=ok?'green':warn?'yellow':'red';return`<div class="light"><span><i class="signal ${c}"></i><b>${name}</b><br><small>${detail}</small></span><strong>${value}</strong></div>`}
const COACH_TIP=()=>({
 pull:t('Barra fixa: 5 séries curtas e limpas, longe da falha. Sem barra? Negativa lenta de 5s.','Pull-ups: 5 short clean sets, far from failure. No bar? 5s slow negatives.','Dominadas: 5 series cortas y limpias, lejos del fallo. ¿Sin barra? Negativas lentas de 5 s.'),
 push:t('Flexão: 5 séries deixando 2 reps de reserva, peito perto do chão.','Push-ups: 5 sets leaving 2 reps in reserve, chest close to the floor.','Flexiones: 5 series dejando 2 repeticiones en reserva, pecho cerca del suelo.'),
 sit:t('Abdominal remador em intervalos: 6×30s com 30s de pausa, ritmo de prova.','Sit-ups in intervals: 6×30s with 30s rest, test pace.','Abdominales en intervalos: 6×30 s con 30 s de pausa, ritmo de prueba.'),
 run:t('Intervalado de corrida: 6×1 min forte + 2 min leve. Registre a distância no Hevy.','Run intervals: 6×1 min hard + 2 min easy. Log the distance in Hevy.','Intervalos de carrera: 6×1 min fuerte + 2 min suave. Registra la distancia en Hevy.'),
 runDist:t('Longão leve: some 10% na maior distância, ritmo de conversa.','Easy long run: add 10% to your longest distance, conversational pace.','Tirada larga suave: suma un 10 % a tu mayor distancia, ritmo conversacional.'),
 runSessions:t('Encaixe 2 corridas curtas na semana, mesmo de 15 min. Frequência antes de distância.','Fit 2 short runs into the week, even 15 min. Frequency before distance.','Mete 2 carreras cortas en la semana, aunque sean de 15 min. Frecuencia antes que distancia.'),
 bench:t('Supino: 4×5 com 80% da sua melhor carga, pausa no peito.','Bench: 4×5 at 80% of your best load, pause on the chest.','Press de banca: 4×5 con el 80 % de tu mejor carga, pausa en el pecho.'),
 squat:t('Agachamento: 4×5 técnico, sem perder a postura na última rep.','Squat: 4×5 technical, no form breakdown on the last rep.','Sentadilla: 4×5 técnica, sin perder la postura en la última repetición.'),
 dead:t('Terra: 3×3 pesado e limpo, depois acessório de posterior.','Deadlift: 3×3 heavy and clean, then a hamstring accessory.','Peso muerto: 3×3 pesado y limpio, después un accesorio de femoral.'),
 weeksHit:t('Marque os treinos da semana na agenda como compromisso fixo — horário e dia certos.','Put this week\'s workouts in your calendar as fixed appointments.','Pon los entrenamientos de la semana en tu agenda como cita fija, con día y hora.'),
 streak:t('Proteja a sequência: na semana apertada, treino curto de 20 min conta.','Protect the streak: in a busy week, a short 20-min workout counts.','Protege la racha: en una semana apretada, un entrenamiento corto de 20 min cuenta.'),
 sprint300:t('Sprint 300 m: 6×60 m em velocidade máxima com pausa completa, 1x/semana. Registre o tempo no Hevy.','300 m sprint: 6×60 m at max speed with full rest, once a week. Log the time in Hevy.','Sprint 300 m: 6×60 m a máxima velocidad con pausa completa, 1 vez/semana. Registra el tiempo en Hevy.'),
 plank:t('Prancha: 3 séries até perto da falha, corpo reto e respiração firme.','Plank: 3 sets near failure, straight body, steady breathing.','Plancha: 3 series cerca del fallo, cuerpo recto y respiración firme.'),
 pullHang:t('Barra/suspensão: séries curtas e limpas; suspensão com queixo acima da barra.','Pull-ups/hang: short clean sets; hang with chin over the bar.','Dominadas/suspensión: series cortas y limpias; suspensión con la barbilla por encima de la barra.'),
 run2410:t('Ritmo de prova: tiros de 800 m no ritmo da meta, com pausa de 2 min.','Race pace: 800 m repeats at target pace, 2-min rest.','Ritmo de prueba: series de 800 m al ritmo objetivo, con 2 min de pausa.'),
 run3220:t('Ritmo de prova: tiros de 1 km no ritmo da meta, com pausa de 2 min.','Race pace: 1 km repeats at target pace, 2-min rest.','Ritmo de prueba: series de 1 km al ritmo objetivo, con 2 min de pausa.'),
 run4830:t('Longão leve + 1 sessão de ritmo de prova por semana.','Easy long run + 1 race-pace session per week.','Tirada larga suave + 1 sesión a ritmo de prueba por semana.'),
 run1000:t('Tiros de 400 m no ritmo da meta de 1.000 m, pausa completa.','400 m repeats at your 1,000 m target pace, full rest.','Series de 400 m al ritmo objetivo de 1.000 m, pausa completa.'),
 avg:t('Suba a média aos poucos: +1 sessão curta a cada duas semanas.','Raise the average gradually: +1 short session every two weeks.','Sube la media poco a poco: +1 sesión corta cada dos semanas.'),
});
function labelText(){
 if(!CURRENT)return'';
 const p=CURRENT.profile;
 if(p==='beginner')return t('perfil iniciante (demo)','beginner profile (demo)','perfil principiante (demo)');
 if(p==='almost')return t('perfil quase lá (demo)','almost-there profile (demo)','perfil casi listo (demo)');
 if(p==='ready')return t('perfil pronto (demo)','ready profile (demo)','perfil listo (demo)');
 if(p.startsWith('connected:'))return t('conectado como ','connected as ','conectado como ')+p.slice(10);
 return t('demonstração com dados de exemplo','demo with sample data','demostración con datos de ejemplo');
}
// ---------- Abas por exercício + calculadora "quanto treinar" ----------
// As DATAS dos treinos entram nos cálculos: data da melhor marca, último treino
// do exercício, tendência semanal (regressão das marcas com data), projeção até
// a prova e recência pesando no índice (marca antiga vale menos, à mostra).
const fmtDate=d=>d?new Intl.DateTimeFormat(LOCALES[LANG],{day:'2-digit',month:'short',year:'numeric'}).format(d):'—';
const daysAgo=d=>d?Math.max(0,Math.floor((Date.now()-d)/DAY)):null;
const agoTxt=d=>{const n=daysAgo(d);return n===null?'':n===0?t('hoje','today','hoy'):n===1?t('ontem','yesterday','ayer'):t(`há ${n} dias`,`${n} days ago`,`hace ${n} días`)};
function itemHistory(a,it){
 if(!a)return[];
 if(['weeksHit','streak','avg'].includes(it.key))
  return a.weeks.map((w,i)=>({date:new Date(Date.now()-(11-i)*WEEK),value:w.count,label:w.label}));
 if(it.key==='runSessions')
  return a.weeks.map((w,i)=>({date:new Date(Date.now()-(11-i)*WEEK),value:w.runSessions||0,label:w.label}));
 if(it.src&&it.src.startsWith('runTime:')){
  const target=+it.src.slice(8),byDay=new Map();
  for(const r of a.runSets||[]){if(r.dist>=target*.9&&r.date){
   const est=r.dur*target/r.dist,key=r.date.toISOString().slice(0,10);
   const cur=byDay.get(key);if(!cur||est<cur.value)byDay.set(key,{date:r.date,value:Math.round(est)});}}
  return[...byDay.values()].sort((x,y)=>x.date-y.date);}
 const src=it.key==='pullHang'?(SEX==='male'?'pull':'hang'):it.src;
 return((a.hist&&a.hist[src])||[]).filter(h=>h.value>0);
}
function trendOf(hist){
 if(!hist||hist.length<3)return null;
 const t0=hist[0].date.getTime();
 const xs=hist.map(h=>(h.date-t0)/WEEK),ys=hist.map(h=>h.value);
 const mx=xs.reduce((s,x)=>s+x,0)/xs.length,my=ys.reduce((s,y)=>s+y,0)/ys.length;
 let num=0,den=0;for(let i=0;i<xs.length;i++){num+=(xs[i]-mx)*(ys[i]-my);den+=(xs[i]-mx)**2}
 if(!den)return null;
 return{slope:num/den,weeks:Math.max(1,Math.round(xs[xs.length-1])),points:hist.length};
}
// Recência: melhor marca de até 28 dias vale 100% no índice; depois cai em degraus.
function recencyFactor(it){
 const n=daysAgo(it.bestDate);if(n===null)return 1;
 return n<=28?1:n<=56?.95:n<=84?.90:.85;
}
function effectiveCur(it){const f=recencyFactor(it);return it.kind==='time'?it.cur/f:it.cur*f}
function effectivePct(it){return it.kind==='time'?(it.cur?Math.min(100,it.target/effectiveCur(it)*100):0)
 :Math.min(100,effectiveCur(it)/it.target*100)}
function enrichItems(a,items){
 for(const it of items){
  const hist=itemHistory(a,it);it.hist=hist;
  if(hist.length){
   const bestEntry=it.kind==='time'?hist.reduce((m,h)=>h.value<m.value?h:m,hist[0])
    :hist.reduce((m,h)=>h.value>m.value?h:m,hist[0]);
   it.bestDate=bestEntry.date;it.lastDate=hist[hist.length-1].date;
  }else{it.bestDate=null;it.lastDate=null}
  it.trend=trendOf(hist);
 }
 return items;
}
const HOW_TO=()=>({
 pull:t('Registre no Hevy um exercício de barra fixa (ex.: “Barra fixa (Pull Up)”) com as repetições de cada série.','Log a pull-up exercise in Hevy (e.g. “Pull Up”) with the reps of each set.','Registra en Hevy un ejercicio de dominadas (ej.: «Dominadas (Pull Up)») con las repeticiones de cada serie.'),
 push:t('Registre no Hevy um exercício de flexão (ex.: “Flexão (Push Up)”) com as repetições de cada série.','Log a push-up exercise in Hevy (e.g. “Push Up”) with the reps of each set.','Registra en Hevy un ejercicio de flexiones (ej.: «Flexiones (Push Up)») con las repeticiones de cada serie.'),
 sit:t('Registre no Hevy um abdominal (ex.: “Abdominal remador”) com as repetições de cada série.','Log a sit-up exercise in Hevy (e.g. “Sit Up”) with the reps of each set.','Registra en Hevy un abdominal (ej.: «Abdominales») con las repeticiones de cada serie.'),
 bench:t('Registre no Hevy o supino com a carga (kg) de cada série.','Log bench press in Hevy with the load (kg) of each set.','Registra en Hevy el press de banca con la carga (kg) de cada serie.'),
 squat:t('Registre no Hevy o agachamento com a carga (kg) de cada série.','Log squats in Hevy with the load (kg) of each set.','Registra en Hevy la sentadilla con la carga (kg) de cada serie.'),
 dead:t('Registre no Hevy o levantamento terra com a carga (kg) de cada série.','Log deadlifts in Hevy with the load (kg) of each set.','Registra en Hevy el peso muerto con la carga (kg) de cada serie.'),
 plank:t('Registre no Hevy a prancha (Plank) com a duração de cada série.','Log plank in Hevy with the duration of each set.','Registra en Hevy la plancha (Plank) con la duración de cada serie.'),
 pullHang:t('Registre no Hevy barra fixa (repetições) ou suspensão na barra (Dead Hang, com duração).','Log pull-ups (reps) or dead hang (duration) in Hevy.','Registra en Hevy dominadas (repeticiones) o suspensión en barra (Dead Hang, con duración).'),
 sprint300:t('Registre no Hevy um sprint de 300 m com distância e tempo.','Log a 300 m sprint in Hevy with distance and time.','Registra en Hevy un sprint de 300 m con distancia y tiempo.'),
 run:t('Registre no Hevy uma corrida com distância e duração (a de 12 min conta pro TAF).','Log a run in Hevy with distance and duration (the 12-min one counts for TAF).','Registra en Hevy una carrera con distancia y duración (la de 12 min cuenta para el TAF).'),
 runDist:t('Registre no Hevy suas corridas com distância e duração.','Log your runs in Hevy with distance and duration.','Registra en Hevy tus carreras con distancia y duración.'),
 runSessions:t('Registre suas corridas no Hevy — cada treino com corrida conta como sessão.','Log your runs in Hevy — each workout with a run counts as a session.','Registra tus carreras en Hevy: cada entrenamiento con carrera cuenta como sesión.'),
 weeksHit:t('Registre seus treinos no Hevy — as semanas são contadas pelas datas dos treinos.','Log your workouts in Hevy — weeks are counted from workout dates.','Registra tus entrenamientos en Hevy: las semanas se cuentan por las fechas.'),
 streak:t('Registre seus treinos no Hevy — a sequência é contada pelas datas dos treinos.','Log your workouts in Hevy — the streak is counted from workout dates.','Registra tus entrenamientos en Hevy: la racha se cuenta por las fechas.'),
 avg:t('Registre seus treinos no Hevy — a média é contada pelas datas dos treinos.','Log your workouts in Hevy — the average is counted from workout dates.','Registra tus entrenamientos en Hevy: la media se cuenta por las fechas.'),
});
function howTo(it){
 const map=HOW_TO();
 if(map[it.key])return map[it.key];
 if(it.src&&it.src.startsWith('runTime:'))return t('Registre no Hevy uma corrida com distância e duração perto da distância da prova — o app estima seu tempo nela.','Log a run in Hevy with distance and duration near the test distance — the app estimates your time for it.','Registra en Hevy una carrera con distancia y duración cerca de la distancia de la prueba: la app estima tu tiempo en ella.');
 return t('Registre este exercício no Hevy para o app enxergar suas marcas.','Log this exercise in Hevy so the app can see your marks.','Registra este ejercicio en Hevy para que la app vea tus marcas.');
}
function statBox(label,value,sub=''){return`<div class="statBox"><span>${label}</span><strong>${value}</strong>${sub?`<small>${sub}</small>`:''}</div>`}
function renderTabs(a,items){
 enrichItems(a,items);
 const manual=(MODES[MODE].manual||[]).map((m,i)=>({key:'manual-'+i,manual:true,name:m.name[LANG],ref:m.ref[LANG]}));
 const all=[...items,...manual];
 if(!all.some(x=>x.key===TAB_KEY))TAB_KEY=all[0]?.key;
 $('tabsTitle').textContent=PROVA_MODES.includes(MODE)
  ?t('EXERCÍCIOS DA PROVA · UM POR ABA','TEST EXERCISES · ONE PER TAB','EJERCICIOS DE LA PRUEBA · UNO POR PESTAÑA')
  :t('ITENS DO MODO · UM POR ABA','MODE ITEMS · ONE PER TAB','ÍTEMS DEL MODO · UNO POR PESTAÑA');
 $('tabsNote').textContent=t('Toque num exercício para ver melhor marca (com a data), meta, tendência pelas datas dos treinos, projeção até a prova e o próximo treino focado nele.',
  'Tap an exercise to see your best mark (with its date), target, trend from workout dates, projection to test day and the next focused session.',
  'Toca un ejercicio para ver tu mejor marca (con la fecha), objetivo, tendencia según las fechas, proyección hasta la prueba y la próxima sesión enfocada en él.');
 $('exTabs').innerHTML=all.map(x=>{
  const st=x.manual?t('MANUAL','MANUAL','MANUAL'):!x.hasData?t('SEM DADOS','NO DATA','SIN DATOS')
   :(x.kind==='time'?x.cur<=x.target:x.cur>=x.target)?'✓ '+fmtVal(x,x.cur):fmtVal(x,x.cur);
  return`<button type="button" role="tab" aria-selected="${x.key===TAB_KEY}" class="exTab${x.key===TAB_KEY?' on':''}" data-tab="${x.key}"><b>${x.name}</b><small>${st}</small></button>`;
 }).join('');
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  TAB_KEY=b.dataset.tab;
  if(CURRENT)renderTabs(CURRENT.a,modeItems(CURRENT.a));else renderTabs(analyze([]),modeItems(analyze([])));
 });
 const sel=all.find(x=>x.key===TAB_KEY);if(!sel){$('tabDetail').innerHTML='';return}
 if(sel.manual){
  $('tabDetail').innerHTML=`<div class="tabHead"><h4>${sel.name}</h4><span class="chip manual">${t('MANUAL · AUTODECLARADO','MANUAL · SELF-REPORTED','MANUAL · AUTODECLARADO')}</span></div>
   <p class="note">${sel.ref}</p>
   <p>${t('O Hevy não mede este item, então ele fica fora da pontuação e do índice — o app não finge uma medição que não existe. Treine o item fora do app, cronometre um simulado e compare com a referência acima.',
    'Hevy cannot measure this item, so it stays out of the score and the index — the app never fakes a measurement. Train it outside the app, time a mock attempt and compare with the reference above.',
    'Hevy no mide este ítem, así que queda fuera de la puntuación y del índice: la app no finge una medición. Entrénalo fuera de la app, cronometra un simulacro y compáralo con la referencia de arriba.')}</p>
   <p class="note"><b>${t('Próximo treino focado','Next focused session','Próxima sesión enfocada')}:</b> ${t('simulado cronometrado do item, 3–5 tentativas com pausa completa, 1x por semana.','timed mock of the item, 3–5 attempts with full rest, once a week.','simulacro cronometrado del ítem, 3–5 intentos con pausa completa, 1 vez por semana.')}</p>`;
  return;
 }
 const it=sel,days=SIM_DATE?Math.ceil((new Date(SIM_DATE+'T12:00:00')-Date.now())/DAY):null;
 const weeksLeft=days&&days>0?days/7:null;
 const gap=it.kind==='time'?it.cur-it.target:it.target-it.cur;
 const pct=Math.round(pctOf(it)),effPct=Math.round(effectivePct(it)),f=recencyFactor(it);
 const scored=items.filter(x=>x.hasData);
 const gain=(it.hasData&&gap>0&&scored.length)
  ?(((it.kind==='time'?Math.min(100,it.target/Math.max(1,it.cur-it.step)*100)
     :Math.min(100,(it.cur+it.step)/it.target*100))-pctOf(it))/scored.length):null;
 const pace=(it.hasData&&gap>0&&weeksLeft&&!it.noPace)
  ?`${it.kind==='time'?'−':'+'}${fmt(Math.ceil(gap/weeksLeft*10)/10,it.unit)}/${t('semana','week','semana')}`
  :gap<=0&&it.hasData?t('meta batida — manter','target hit — maintain','objetivo cumplido: mantener'):'—';
 // Tendência real (regressão das marcas com data) e projeção até a prova.
 let trendTxt='—',projTxt='—';
 if(it.trend){
  const s=it.trend.slope,unit=it.kind==='time'?'s':it.unit;
  trendTxt=`${s>0?'+':''}${fmt(Math.round(s*10)/10,unit)}/${t('semana','week','semana')}`;
  if(weeksLeft&&it.hasData){
   const proj=it.kind==='time'?Math.max(1,it.cur+s*weeksLeft):Math.max(0,it.cur+s*weeksLeft);
   const hits=it.kind==='time'?proj<=it.target:proj>=it.target;
   projTxt=`${fmtVal(it,Math.round(proj*10)/10)} ${hits?'✓':''}`;
  }
 }
 const hist=(it.hist||[]).slice(-12);
 const maxV=Math.max(...hist.map(h=>h.value),1),minV=Math.min(...hist.map(h=>h.value),maxV);
 const bars=hist.map(h=>{
  const rel=it.kind==='time'?(maxV===minV?1:(maxV-h.value)/(maxV-minV||1)*.8+.2):h.value/maxV;
  return`<div class="histCol" title="${fmtDate(h.date)} · ${fmtVal(it,h.value)}"><i style="height:${Math.max(8,rel*72)}px"></i><span>${h.date?new Intl.DateTimeFormat(LOCALES[LANG],{day:'2-digit',month:'2-digit'}).format(h.date):''}</span></div>`;
 }).join('');
 const recent=[...(it.hist||[])].slice(-5).reverse().map(h=>
  `<div class="histRow"><span>${fmtDate(h.date)} <small>(${agoTxt(h.date)})</small></span><strong>${fmtVal(it,h.value)}</strong></div>`).join('');
 const chip=!it.hasData?`<span class="chip nodata">${t('SEM DADOS','NO DATA','SIN DATOS')}</span>`
  :gap<=0?`<span class="chip ok">✓ ${t('BATE A META','TARGET HIT','OBJETIVO CUMPLIDO')}</span>`
  :`<span class="chip warn">${t('FALTAM','NEED','FALTAN')} ${it.kind==='time'?fmt(gap,'s'):fmt(gap,it.unit)}</span>`;
 $('tabDetail').innerHTML=`
  <div class="tabHead"><h4>${it.name}</h4>${chip}</div>
  ${it.hasData?`<div class="simBar tabBar"><i style="width:${pct}%"></i></div>
  <div class="statGrid">
   ${statBox(t('MELHOR MARCA','BEST MARK','MEJOR MARCA'),fmtVal(it,it.cur),it.bestDate?fmtDate(it.bestDate)+' · '+agoTxt(it.bestDate):'')}
   ${statBox(t('META','TARGET','OBJETIVO'),fmtVal(it,it.target),pct+'% '+t('da meta','of target','del objetivo'))}
   ${statBox(t('FALTA','GAP','FALTA'),gap>0?(it.kind==='time'?fmt(gap,'s'):fmt(gap,it.unit)):'0',t('ritmo necessário','required pace','ritmo necesario')+': '+pace)}
   ${statBox(t('ÚLTIMO TREINO DESTE EXERCÍCIO','LAST SESSION OF THIS EXERCISE','ÚLTIMA SESIÓN DE ESTE EJERCICIO'),it.lastDate?fmtDate(it.lastDate):'—',it.lastDate?agoTxt(it.lastDate):'')}
   ${statBox(t('TENDÊNCIA (DATAS REAIS)','TREND (REAL DATES)','TENDENCIA (FECHAS REALES)'),trendTxt,it.trend?t(`regressão de ${it.trend.points} marcas em ${it.trend.weeks} sem.`,`regression of ${it.trend.points} marks over ${it.trend.weeks} wks`,`regresión de ${it.trend.points} marcas en ${it.trend.weeks} sem.`):t('poucas marcas para tendência','too few marks for a trend','pocas marcas para tendencia'))}
   ${statBox(t('PROJEÇÃO NO DIA DA PROVA','PROJECTION ON TEST DAY','PROYECCIÓN EL DÍA DE LA PRUEBA'),projTxt,weeksLeft?t(`mantendo a tendência por ${fmt(Math.round(weeksLeft*10)/10)} sem.`,`keeping the trend for ${fmt(Math.round(weeksLeft*10)/10)} wks`,`manteniendo la tendencia por ${fmt(Math.round(weeksLeft*10)/10)} sem.`):'')}
   ${statBox(t('PONTOS NESTE ITEM','POINTS ON THIS ITEM','PUNTOS EN ESTE ÍTEM'),pct+'/100',gain!==null?`${it.stepLabel} ≈ +${gain.toFixed(1)} ${t('pontos no total','total points','puntos en el total')}`:t('próximo ponto: manter','next point: maintain','próximo punto: mantener'))}
   ${statBox(t('RECÊNCIA NO ÍNDICE','RECENCY IN THE INDEX','RECENCIA EN EL ÍNDICE'),Math.round(f*100)+'%',f<1?t(`marca de ${agoTxt(it.bestDate)}: vale ${effPct}/100 no índice, não ${pct}`,`mark from ${agoTxt(it.bestDate)}: counts as ${effPct}/100 in the index, not ${pct}`,`marca de ${agoTxt(it.bestDate)}: vale ${effPct}/100 en el índice, no ${pct}`):t('marca recente: vale cheia no índice','recent mark: counts in full in the index','marca reciente: vale completa en el índice'))}
  </div>
  ${hist.length?`<p class="histTitle">${t('HISTÓRICO RECENTE (MELHOR MARCA DE CADA TREINO)','RECENT HISTORY (BEST MARK OF EACH WORKOUT)','HISTORIAL RECIENTE (MEJOR MARCA DE CADA ENTRENAMIENTO)')}</p>
  <div class="histChart">${bars}</div><div class="histList">${recent}</div>`:''}`
  :`<p>${t('Sem dados registrados deste exercício — o app não finge que você é ruim nisso, só não enxerga marca nenhuma ainda.',
     'No recorded data for this exercise — the app does not pretend you are bad at it, it just cannot see any mark yet.',
     'Sin datos registrados de este ejercicio: la app no finge que seas malo en esto, solo que aún no ve ninguna marca.')}</p>
    <p class="note"><b>${t('Como registrar no Hevy','How to log it in Hevy','Cómo registrarlo en Hevy')}:</b> ${howTo(it)}</p>
    <div class="statGrid">${statBox(t('META','TARGET','OBJETIVO'),fmtVal(it,it.target))}</div>`}
  <p class="note tabCoach"><b>${t('Próximo treino focado','Next focused session','Próxima sesión enfocada')}:</b> ${(COACH_TIP()[it.key]||t('Sessão curta e técnica deste exercício, registrando tudo no Hevy.','Short technical session of this exercise, logging everything in Hevy.','Sesión corta y técnica de este ejercicio, registrando todo en Hevy.'))}</p>`;
}

// ---------- Calculadora "quanto treinar" ----------
let CALC={weight:75,height:175,age:25,days:4};
try{const saved=JSON.parse(localStorage.getItem('pp-calc')||'null');if(saved)CALC={...CALC,...saved}}catch(e){}
function saveCalc(){try{localStorage.setItem('pp-calc',JSON.stringify(CALC))}catch(e){}}
function weeklyVolume(it,sessions){
 const ageF=CALC.age>=45,bmi=CALC.weight/((CALC.height/100)**2),heavy=bmi>=30;
 const base=it.hasData?it.cur:it.target*.5;
 if(it.key==='sprint300')return t('1x/semana · 6×60 m velocidade máxima, pausa completa','1x/week · 6×60 m max speed, full rest','1 vez/semana · 6×60 m velocidad máxima, pausa completa');
 if(it.src&&it.src.startsWith('runTime:')){
  const km=+it.src.slice(8)/1000;let vol=km*4*(heavy?.8:1)*(ageF?.85:1);
  return `${fmt(Math.round(vol*10)/10)} km/${t('semana','week','semana')} ${t('de corrida (fácil + 1 sessão no ritmo da prova)','of running (easy + 1 race-pace session)','de carrera (suave + 1 sesión a ritmo de prueba)')}`;}
 if(it.key==='run'||it.key==='runDist'){
  let vol=it.target/1000*4*(heavy?.8:1)*(ageF?.85:1);
  return `${fmt(Math.round(vol*10)/10)} km/${t('semana','week','semana')} ${t('de corrida (fácil + intervalado)','of running (easy + intervals)','de carrera (suave + intervalos)')}`;}
 if(['bench','squat','dead'].includes(it.key))
  return `2x/${t('semana','week','semana')} · 4×5 @ ${fmt(Math.round(base*.75/2.5)*2.5,' kg')} (75% ${t('da melhor marca','of best mark','de la mejor marca')})`;
 if(it.key==='runSessions')return t('2–3 corridas curtas/semana, frequência antes de distância','2–3 short runs/week, frequency before distance','2–3 carreras cortas/semana, frecuencia antes que distancia');
 if(['weeksHit','streak','avg'].includes(it.key))
  return `${sessions}x/${t('semana','week','semana')} ${t('em dias fixos na agenda','on fixed days in your calendar','en días fijos en tu agenda')}`;
 const freq=Math.min(sessions,(ageF||heavy)&&['pull','push'].includes(it.key)?2:3);
 const perSet=Math.max(1,Math.round(base*.6));
 const unit=it.key==='plank'||(it.key==='pullHang'&&SEX!=='male')?'s':' reps';
 return `${freq}x/${t('semana','week','semana')} · 4×${perSet}${unit} ≈ ${freq*4*perSet}${unit}/${t('semana','week','semana')}${it.hasData?'':' ('+t('estimativa sem marca registrada','estimate without a recorded mark','estimación sin marca registrada')+')'}`;
}
function renderCalc(a,items){
 enrichItems(a,items);
 $('calcTitle').textContent=t('QUANTO TREINAR','HOW MUCH TO TRAIN','CUÁNTO ENTRENAR');
 $('calcNote').textContent=t('Este app só pede ao Hevy a permissão de treinos (read-workout). Peso exigiria uma permissão extra de medidas corporais, e altura/idade a API do Hevy não compartilha — por isso você informa uma vez aqui e fica salvo neste aparelho. Sexo e data da prova vêm do simulador acima; nível atual vem das suas melhores marcas.',
  'This app only asks Hevy for the workout permission (read-workout). Weight would need an extra body-measurement permission, and Hevy\'s API does not share height/age — so you enter them once here and they stay saved on this device. Sex and test date come from the simulator above; current level comes from your best marks.',
  'Esta app solo pide a Hevy el permiso de entrenamientos (read-workout). El peso exigiría un permiso extra de medidas corporales, y la API de Hevy no comparte altura/edad: por eso los informas una vez aquí y quedan guardados en este dispositivo. El sexo y la fecha vienen del simulador de arriba; el nivel actual, de tus mejores marcas.');
 const bmi=CALC.weight/((CALC.height/100)**2);
 const bmiBand=bmi<18.5?t('abaixo do peso','underweight','bajo peso'):bmi<25?t('faixa saudável','healthy range','rango saludable'):bmi<30?t('sobrepeso','overweight','sobrepeso'):t('obesidade','obesity','obesidad');
 const days=SIM_DATE?Math.ceil((new Date(SIM_DATE+'T12:00:00')-Date.now())/DAY):null;
 const weeksLeft=days&&days>0?days/7:null;
 const scored=items.filter(it=>it.hasData);
 const perf=scored.length?scored.reduce((s,it)=>s+pctOf(it),0)/scored.length:0;
 // Frequência real recente pelas datas: ponto de partida, sem salto brusco.
 const recentFreq=a?a.weeks.slice(-4).reduce((s,w)=>s+w.count,0)/4:0;
 const freq8=a?a.sessions8/8:0;
 let ideal=perf>=95?3:perf>=50?4:3;
 if(CALC.age>=45)ideal=Math.min(ideal,4);
 let sessions=Math.max(2,Math.min(CALC.days,ideal));
 if(recentFreq>0)sessions=Math.max(2,Math.min(sessions,Math.ceil(recentFreq)+1,CALC.days));
 const duration=Math.min(75,40+items.length*8+(perf<75?10:0));
 const runProg=bmi>=30||CALC.age>=40?5:10;
 // Ritmo necessário x progressão segura: alerta honesto se apertado demais.
 const tight=[];
 if(weeksLeft)for(const it of scored){
  const gap=it.kind==='time'?it.cur-it.target:it.target-it.cur;if(gap<=0||it.noPace)continue;
  const perWeek=gap/weeksLeft;
  const safe=it.kind==='time'?it.cur*.015
   :['bench','squat','dead'].includes(it.key)?2.5
   :it.key==='run'||it.key==='runDist'?Math.max(100,it.cur*.10)
   :it.key==='plank'||(it.key==='pullHang'&&SEX!=='male')?10:2;
  if(perWeek>safe)tight.push(it.name);
 }
 const paceRows=scored.map(it=>{
  const gap=it.kind==='time'?it.cur-it.target:it.target-it.cur;
  const pace=gap>0&&weeksLeft&&!it.noPace?`${it.kind==='time'?'−':'+'}${fmt(Math.round(gap/weeksLeft*10)/10,it.unit)}/${t('semana','week','semana')}`
   :gap<=0?t('meta batida','target hit','objetivo cumplido'):'—';
  const trend=it.trend?`${it.trend.slope>0?'+':''}${fmt(Math.round(it.trend.slope*10)/10,it.kind==='time'?'s':it.unit)}/${t('sem','wk','sem')}`:'—';
  return`<div class="histRow"><span><b>${it.name}</b> <small>${t('necessário','needed','necesario')}: ${pace} · ${t('sua tendência','your trend','tu tendencia')}: ${trend}</small></span><strong>${weeklyVolume(it,sessions)}</strong></div>`;
 }).join('');
 const relLoad=[];
 if(items.some(it=>['pull','pullHang'].includes(it.key)))
  relLoad.push(t(`Barra fixa: cada repetição levanta ~${fmt(CALC.weight,' kg')} (seu peso).`,`Pull-ups: each rep lifts ~${fmt(CALC.weight,' kg')} (your body weight).`,`Dominadas: cada repetición levanta ~${fmt(CALC.weight,' kg')} (tu peso).`));
 if(items.some(it=>it.key==='push'))
  relLoad.push(t(`Flexão: cada repetição levanta ~${fmt(Math.round(CALC.weight*.65),' kg')} (≈65% de ${fmt(CALC.weight,' kg')}).`,`Push-ups: each rep lifts ~${fmt(Math.round(CALC.weight*.65),' kg')} (≈65% of ${fmt(CALC.weight,' kg')}).`,`Flexiones: cada repetición levanta ~${fmt(Math.round(CALC.weight*.65),' kg')} (≈65 % de ${fmt(CALC.weight,' kg')}).`));
 $('calcOut').innerHTML=`
  <div class="statGrid">
   ${statBox('IMC / BMI',fmt(Math.round(bmi*10)/10),`${fmt(CALC.weight,' kg')} ÷ (${fmt(CALC.height/100,' m')})² · ${bmiBand}`)}
   ${statBox(t('SESSÕES RECOMENDADAS','RECOMMENDED SESSIONS','SESIONES RECOMENDADAS'),sessions+'x/'+t('semana','week','semana'),
     t(`sua frequência real: ${fmt(Math.round(recentFreq*10)/10)}/sem. nas últimas 4 sem. (${fmt(Math.round(freq8*10)/10)}/sem. em 8) · você tem ${CALC.days} dias`,
       `your real frequency: ${fmt(Math.round(recentFreq*10)/10)}/wk in the last 4 wks (${fmt(Math.round(freq8*10)/10)}/wk over 8) · you have ${CALC.days} days`,
       `tu frecuencia real: ${fmt(Math.round(recentFreq*10)/10)}/sem. en las últimas 4 sem. (${fmt(Math.round(freq8*10)/10)}/sem. en 8) · tienes ${CALC.days} días`))}
   ${statBox(t('DURAÇÃO POR SESSÃO','SESSION LENGTH','DURACIÓN POR SESIÓN'),'≈ '+duration+' min',
     weeksLeft?t(`${fmt(Math.round(weeksLeft*10)/10)} semanas até a prova (${fmtDate(new Date(SIM_DATE+'T12:00:00'))})`,`${fmt(Math.round(weeksLeft*10)/10)} weeks to test day (${fmtDate(new Date(SIM_DATE+'T12:00:00'))})`,`${fmt(Math.round(weeksLeft*10)/10)} semanas hasta la prueba (${fmtDate(new Date(SIM_DATE+'T12:00:00'))})`):'')}
   ${statBox(t('PROGRESSÃO SEGURA','SAFE PROGRESSION','PROGRESIÓN SEGURA'),`+${runProg}%/${t('semana','week','semana')}`,
     t('corrida; reps +1–2/semana; carga +2,5 kg ao completar as séries','running; reps +1–2/week; load +2.5 kg when sets are completed','carrera; repeticiones +1–2/semana; carga +2,5 kg al completar las series'))}
  </div>
  ${tight.length?`<p class="calcAlert">⚠ ${t(`Meta apertada no prazo em: ${tight.join(', ')}. O ritmo necessário passa da progressão segura — considere mirar o mínimo da prova, ganhar semanas ou aceitar chegar perto sem se machucar.`,
    `Tight target for the deadline in: ${tight.join(', ')}. The required pace exceeds safe progression — consider aiming at the test minimum, gaining weeks, or arriving close without getting hurt.`,
    `Objetivo apretado en el plazo en: ${tight.join(', ')}. El ritmo necesario supera la progresión segura: considera apuntar al mínimo, ganar semanas o llegar cerca sin lesionarte.`)}</p>`
   :weeksLeft?`<p class="calcOk">✓ ${t('No ritmo necessário, a meta cabe no prazo com progressão segura — mantendo a constância.','At the required pace, the target fits the deadline with safe progression — if consistency holds.','Al ritmo necesario, el objetivo cabe en el plazo con progresión segura, manteniendo la constancia.')}</p>`:''}
  <p class="histTitle">${t('VOLUME SEMANAL POR EXERCÍCIO + RITMO ATÉ A PROVA','WEEKLY VOLUME PER EXERCISE + PACE TO TEST DAY','VOLUMEN SEMANAL POR EJERCICIO + RITMO HASTA LA PRUEBA')}</p>
  <div class="histList">${paceRows||`<p class="note">${t('Conecte seu Hevy ou veja a demo para calcular com suas marcas.','Connect your Hevy or try the demo to calculate with your marks.','Conecta tu Hevy o mira la demo para calcular con tus marcas.')}</p>`}</div>
  ${relLoad.length?`<p class="note">${relLoad.join(' ')}</p>`:''}
  <p class="note">${t('Idade e sexo: o sexo já ajusta as metas padrão oficiais do simulador quando o preset tem mínimo homem/mulher; a idade aqui só ajusta recuperação e progressão — não muda meta oficial nenhuma. Se o seu edital tiver faixa etária, ajuste as metas no simulador. Isto é estimativa de treino, não regra oficial da prova nem orientação médica.',
   'Age and sex: sex already adjusts the simulator\'s official default targets when the preset has male/female minimums; age here only adjusts recovery and progression — it changes no official target. If your exam notice has age brackets, adjust the targets in the simulator. This is a training estimate, not an official test rule or medical advice.',
   'Edad y sexo: el sexo ya ajusta los objetivos oficiales del simulador cuando la prueba tiene mínimo hombre/mujer; la edad aquí solo ajusta recuperación y progresión, no cambia ningún objetivo oficial. Si tu convocatoria tiene franjas de edad, ajusta los objetivos en el simulador. Esto es una estimación de entrenamiento, no una regla oficial ni consejo médico.')}</p>`;
}
function wireCalc(){
 const fields={calcWeight:'weight',calcHeight:'height',calcAge:'age',calcDays:'days'};
 for(const [id,key] of Object.entries(fields)){
  const el=$(id);if(!el)continue;el.value=CALC[key];
  el.addEventListener('input',()=>{const v=+el.value;if(v>0){CALC[key]=v;saveCalc();
   if(CURRENT)renderCalc(CURRENT.a,modeItems(CURRENT.a));else renderCalc(analyze([]),modeItems(analyze([])));}});
 }
}

function render(workouts,profile){
 const a=analyze(workouts);CURRENT={workouts,profile,a};
 const items=enrichItems(a,modeItems(a));
 const goal=MODE==='constancia'?TARGETS.constancia.perWeek:3;
 const cons=consistencyPct(a,goal);
 const scored=items.filter(it=>it.hasData);
 // Desempenho do índice pesa a recência: marca antiga vale menos (ver aba do exercício).
 const perf=scored.length?scored.reduce((s,it)=>s+effectivePct(it),0)/scored.length:0;
 const score=Math.round(perf*.6+cons*.25+a.recency*.15);
 $('score').textContent=score;$('scoreBar').style.width=score+'%';
 const stamp=score>=95?t('PRONTO','READY','LISTO'):score>=75?t('QUASE LÁ','ALMOST THERE','CASI LISTO'):score>=50?t('EM PREPARO','IN TRAINING','EN PREPARACIÓN'):t('COMEÇANDO','GETTING STARTED','EMPEZANDO');
 $('stamp').textContent=stamp;
 $('scoreLabel').textContent=stamp.charAt(0)+stamp.slice(1).toLowerCase()+' · '+labelText()+' · '+MODES[MODE].name[LANG];
 $('consistency').textContent=a.sessions8+' '+t('treinos','workouts','entrenamientos');
 $('consistencyNote').textContent=`${cons}% ${t('da meta de '+goal+'x/semana','of the '+goal+'x/week goal','del objetivo de '+goal+'x/semana')}`;
 const streak=streakOf(a,goal);
 $('streak').textContent=streak+' '+t('sem.','wks','sem.');
 $('streakNote').textContent=t('semanas com pelo menos '+goal+' treinos','weeks with at least '+goal+' workouts','semanas con al menos '+goal+' entrenamientos');
 if(MODE==='corrida'){
  $('card3Label').textContent=t('CORRIDA POR SEMANA','RUNNING PER WEEK','CARRERA POR SEMANA');
  const km=a.last8.reduce((s,w)=>s+w.runDist,0)/8/1000;
  $('volume').textContent=fmt(km)+' km';
  $('volumeNote').textContent=t('média das últimas 8 semanas · '+a.runSessions+' sessões no total','8-week average · '+a.runSessions+' sessions total','media de las últimas 8 semanas · '+a.runSessions+' sesiones en total');
 }else if(MODE==='constancia'){
  $('card3Label').textContent=t('MÉDIA SEMANAL','WEEKLY AVERAGE','MEDIA SEMANAL');
  $('volume').textContent=fmt(a.sessions8/8)+' '+t('treinos','workouts','entrenamientos');
  $('volumeNote').textContent=t('meta: '+goal+' por semana','goal: '+goal+' per week','objetivo: '+goal+' por semana');
 }else{
  $('card3Label').textContent=t('VOLUME SEMANAL','WEEKLY VOLUME','VOLUMEN SEMANAL');
  $('volume').textContent=Math.round(a.volNow).toLocaleString(LOCALES[LANG])+' kg';
  $('volumeNote').textContent=(a.trend>=0?'+':'')+a.trend+'% '+t('vs. mês anterior','vs. last month','vs. mes anterior');
 }
 $('last').textContent=a.daysSince===0?t('hoje','today','hoy'):a.daysSince===1?t('ontem','yesterday','ayer'):a.daysSince>900?'—':t('há '+a.daysSince+' dias',a.daysSince+' days ago','hace '+a.daysSince+' días');
 $('lastNote').textContent=a.ws[0]?.title||'';

 // Semáforo do modo + constância/recência
 let lights=items.map(it=>it.hasData
  ?light(it.name,fmtVal(it,it.cur),t('meta','target','objetivo')+' '+fmtVal(it,it.target)+' · '+Math.round(pctOf(it))+'%',pctOf(it)>=90,pctOf(it)>=55)
  :light(it.name,t('SEM DADOS','NO DATA','SIN DATOS'),t('nada registrado no Hevy ainda','nothing recorded in Hevy yet','nada registrado en Hevy todavía'),false,false)).join('');
 if(MODE==='forca'){const cur=items.reduce((s,it)=>s+it.cur,0),target=items.reduce((s,it)=>s+it.target,0);
  lights+=light(t('Total dos três','Big-three total','Total de los tres'),fmt(cur,' kg'),t('meta somada','combined target','objetivo sumado')+' '+fmt(target,' kg'),cur>=target,cur>=target*.75)}
 if(MODE!=='constancia')lights+=light(t('Constância','Consistency','Constancia'),cons+'%',t(`${a.sessions8} treinos em 8 semanas`,`${a.sessions8} workouts in 8 weeks`,`${a.sessions8} entrenamientos en 8 semanas`),cons>=80,cons>=55);
 lights+=light(t('Recência','Recency','Recencia'),a.daysSince>900?'—':a.daysSince+'d',t('desde o último treino registrado','since the last recorded workout','desde el último entrenamiento registrado'),a.daysSince<=3,a.daysSince<=7);
 $('lights').innerHTML=lights;

 // Gráfico: volume, distância de corrida ou treinos/semana, conforme o modo
 const chartCfg=MODE==='corrida'?{title:t('DISTÂNCIA DE CORRIDA POR SEMANA','RUNNING DISTANCE PER WEEK','DISTANCIA DE CARRERA POR SEMANA'),val:w=>w.runDist,fmt:v=>fmt(v/1000)+' km'}
  :MODE==='constancia'?{title:t('TREINOS POR SEMANA','WORKOUTS PER WEEK','ENTRENAMIENTOS POR SEMANA'),val:w=>w.count,fmt:v=>v+' '+t('treinos','workouts','entrenamientos')}
  :{title:t('VOLUME POR SEMANA (KG LEVANTADOS)','WEEKLY VOLUME (KG LIFTED)','VOLUMEN POR SEMANA (KG LEVANTADOS)'),val:w=>w.volume,fmt:v=>Math.round(v)+' kg'};
 $('chartTitle').textContent=chartCfg.title;
 const max=Math.max(...a.weeks.map(chartCfg.val),1);
 $('chart').innerHTML=a.weeks.map(w=>`<div class="col"><i style="height:${Math.max(3,chartCfg.val(w)/max*145)}px" title="${chartCfg.fmt(chartCfg.val(w))}"></i><span>${w.label}</span></div>`).join('');

 // Exercícios em destaque do modo
 const modeCats=MODES[MODE].cats||{taf:['pull','sit','run','push','squat','row'],forca:['bench','squat','dead'],
  corrida:['run'],calistenia:['pull','push','sit'],constancia:[]}[MODE];
 $('exTitle').textContent=MODE==='constancia'?t('EXERCÍCIOS MAIS FREQUENTES','MOST FREQUENT EXERCISES','EJERCICIOS MÁS FRECUENTES'):t('EXERCÍCIOS QUE CONTAM NESTE MODO','EXERCISES THAT COUNT IN THIS MODE','EJERCICIOS QUE CUENTAN EN ESTE MODO');
 const exs=(modeCats.length?a.exercises.filter(e=>modeCats.includes(e.cat)):a.exercises)
  .sort((x,y)=>(modeCats.indexOf(x.cat)-modeCats.indexOf(y.cat))||y.sessions-x.sessions).slice(0,6);
 $('exercises').innerHTML=exs.map(e=>{
  const val=['sprint','plank','hang'].includes(e.cat)?t('melhor tempo','best time','mejor tiempo')+': '+fmtTime(e.bestDur)
   :e.cat==='run'?t('maior distância','longest','mayor distancia')+': '+fmt(e.bestDist,'m')
   :['bench','squat','dead'].includes(e.cat)?t('melhor carga','best load','mejor carga')+': '+fmt(e.bestKg,' kg')
   :t('melhor série','best set','mejor serie')+': '+e.best+' reps';
  return `<div class="ex"><span><b>${e.title}</b><br><small>${e.sessions} ${t('sessões','sessions','sesiones')}</small></span><strong>${val}</strong></div>`}).join('')
  ||`<p class="note">${t('Sem exercícios deste modo registrados ainda.','No exercises for this mode recorded yet.','Aún no hay ejercicios de este modo registrados.')}</p>`;

 // Próxima sessão: gargalo do modo primeiro
 const weakest=scored.filter(it=>pctOf(it)<100).sort((x,y)=>pctOf(x)-pctOf(y))[0];
 const tips=[];
 const coachTips=COACH_TIP();
 if(weakest&&coachTips[weakest.key])tips.push(coachTips[weakest.key]);
 if(MODE!=='constancia'&&cons<80)tips.push(t('Agende '+goal+' sessões fixas nesta semana — constância é 25% do índice.','Schedule '+goal+' fixed sessions this week — consistency is 25% of the index.','Agenda '+goal+' sesiones fijas esta semana: la constancia es el 25 % del índice.'));
 if(a.daysSince>3&&a.daysSince<900)tips.push(t('Comece hoje com uma sessão curta de 30 min pra retomar o ritmo.','Start today with a short 30-min session to rebuild rhythm.','Empieza hoy con una sesión corta de 30 min para retomar el ritmo.'));
 if(!tips.length)tips.push(t('Mantenha o plano e faça um simulado leve no formato da sua meta.','Keep the plan and run a light mock in your goal format.','Mantén el plan y haz un simulacro ligero en el formato de tu objetivo.'));
 $('coach').textContent=weakest
  ?t('Seu gargalo neste modo é '+weakest.name.toLowerCase()+' ('+fmtVal(weakest,weakest.cur)+' de '+fmtVal(weakest,weakest.target)+'). Próxima sessão:','Your bottleneck in this mode is '+weakest.name.toLowerCase()+' ('+fmtVal(weakest,weakest.cur)+' of '+fmtVal(weakest,weakest.target)+'). Next session:','Tu cuello de botella en este modo es '+weakest.name.toLowerCase()+' ('+fmtVal(weakest,weakest.cur)+' de '+fmtVal(weakest,weakest.target)+'). Próxima sesión:')
  :t('Você bate as metas deste modo. O próximo passo é manter e chegar descansado.','You hit this mode\'s targets. Next step: maintain and arrive rested.','Cumples los objetivos de este modo. El siguiente paso es mantener y llegar descansado.');
 $('coachList').innerHTML=tips.map(x=>`<li>${x}</li>`).join('');
 simulate(a,items);
 renderTabs(a,items);
 renderCalc(a,items);
}

// ---------- Formulário do simulador (campos mudam por modo) ----------
function buildSimForm(){
 const cfg=MODES[MODE];
 const hasSex=cfg.fields.some(f=>f.defM!==undefined);
 $('simForm').innerHTML=
  `<label><span>${cfg.dateLabel[LANG]}</span><input type="date" id="simDate" value="${SIM_DATE}"></label>`+
  (hasSex?`<div class="sexField"><span>${t('Metas padrão','Default targets','Objetivos por defecto')}</span><div class="sexToggle" role="group" aria-label="Sexo / Sex">
    <button type="button" data-sex="male" class="${SEX==='male'?'on':''}">${t('Homem','Male','Hombre')}</button>
    <button type="button" data-sex="female" class="${SEX==='female'?'on':''}">${t('Mulher','Female','Mujer')}</button></div></div>`:'')+
  cfg.fields.map(f=>`<label><span>${f.label[LANG]}</span><input type="number" data-field="${f.key}" value="${TARGETS[MODE][f.key]}" min="${f.min}" step="${f.step}"></label>`).join('');
 $('simDate').addEventListener('input',e=>{SIM_DATE=e.target.value;
  if(CURRENT){const its=modeItems(CURRENT.a);simulate(CURRENT.a,its);renderTabs(CURRENT.a,its);renderCalc(CURRENT.a,its)}});
 document.querySelectorAll('[data-sex]').forEach(btn=>btn.onclick=()=>{
  SEX=btn.dataset.sex;
  for(const f of cfg.fields)if(f.defM!==undefined)TARGETS[MODE][f.key]=SEX==='male'?f.defH:f.defM;
  buildSimForm();if(CURRENT)render(CURRENT.workouts,CURRENT.profile);
 });
 document.querySelectorAll('[data-field]').forEach(inp=>inp.addEventListener('input',()=>{
  TARGETS[MODE][inp.dataset.field]=+inp.value||0;
  if(CURRENT)render(CURRENT.workouts,CURRENT.profile);
 }));
}
function refreshModeTexts(){
 const cfg=MODES[MODE];
 document.body.style.setProperty('--mode',cfg.color);
 document.querySelectorAll('.modeBtn').forEach(b=>b.classList.toggle('on',b.dataset.mode===MODE));
 $('modeKicker').textContent=cfg.kicker[LANG];
 $('heroTitle').textContent=cfg.hero[LANG];
 $('heroText').textContent=cfg.heroText[LANG];
 $('ticketMode').textContent=cfg.name[LANG];
 $('simTitle').textContent=cfg.simTitle[LANG];
 $('simNote').textContent=cfg.items
  ?t('Metas padrão oficiais (mínimo homem/mulher) — editáveis, porque variam por idade e edital. O app compara com seu melhor registro no Hevy; itens manuais são autodeclarados, nunca medidos pelo app.','Official default targets (male/female minimums) — editable, since they vary by age and exam notice. Compared with your best Hevy record; manual items are self-reported, never measured by the app.','Objetivos oficiales por defecto (mínimo hombre/mujer), editables porque varían por edad y convocatoria. La app los compara con tu mejor registro en Hevy; los ítems manuales son autodeclarados, nunca medidos por la app.')
  :MODE==='taf'
  ?t('Coloque a data e as metas do seu edital. O app compara com sua melhor série registrada no Hevy — sem inventar dado que não existe.','Set your test date and targets. The app compares them with your best recorded Hevy set — without inventing data that does not exist.','Pon la fecha y los objetivos de tu convocatoria. La app los compara con tu mejor serie registrada en Hevy, sin inventar datos que no existen.')
  :t('Coloque a data e as metas que você quer bater. O app compara com seu melhor registro no Hevy — sem inventar dado que não existe.','Set the date and the targets you want to hit. The app compares them with your best Hevy record — without inventing data that does not exist.','Pon la fecha y los objetivos que quieres alcanzar. La app los compara con tu mejor registro en Hevy, sin inventar datos que no existen.');
 $('lightsTitle').textContent=t('SEMÁFORO','TRAFFIC LIGHT','SEMÁFORO')+' · '+cfg.name[LANG];
 buildSimForm();
}
function setMode(mode,opts={}){
 MODE=mode;
 try{localStorage.setItem('pp-mode',mode)}catch(e){}
 // Prova tem país, país tem idioma: clicar na prova troca o idioma junto.
 const ml=MODE_LANG[mode];
 if(opts.autoLang!==false&&ml&&ml!==LANG){setLang(ml);return}
 refreshModeTexts();
 if(CURRENT)render(CURRENT.workouts,CURRENT.profile);
 else{$('simVerdict').innerHTML=`<p class="note">${t('Conecte seu Hevy ou escolha um perfil de demonstração pra ver o veredito deste modo.','Connect your Hevy or pick a demo profile to see this mode\'s verdict.','Conecta tu Hevy o elige un perfil de demostración para ver el veredicto de este modo.')}</p>`;$('simPoints').innerHTML='';
  const empty=analyze([]);renderTabs(empty,modeItems(empty));renderCalc(empty,modeItems(empty))}
}

// ---------- Privacidade (aviso exigido pelos termos de desenvolvedor) ----------
const PRIVACY={
 pt:{title:'Privacidade',items:[
  'Este app lê apenas seus treinos e histórico de exercícios no Hevy, com a permissão somente leitura <b>read-workout</b> que você aprova na tela do Hevy.',
  'Os dados são usados só para calcular sua prontidão durante a sua sessão, no seu navegador. Nada é gravado em servidor ou banco de dados, e nada é vendido ou compartilhado.',
  'Nada é alterado na sua conta do Hevy: o app nunca cria, edita ou apaga treinos.',
  'Para desconectar, use o botão “Desconectar meu Hevy” no topo desta página. Para revogar de vez o acesso, remova o app Test Ready nas configurações de aplicativos conectados da sua conta Hevy.',
  'Projeto independente, feito para o Hevy Labs, sem afiliação nem endosso da Hevy.']},
 en:{title:'Privacy',items:[
  'This app only reads your Hevy workouts and exercise history, with the read-only <b>read-workout</b> permission you approve on Hevy\'s screen.',
  'Your data is used only to calculate your readiness during your session, in your browser. Nothing is stored on a server or in a database, and nothing is sold or shared.',
  'Nothing in your Hevy account is changed: the app never creates, edits or deletes workouts.',
  'To disconnect, use the “Disconnect my Hevy” button at the top of this page. To fully revoke access, remove the Test Ready app in your Hevy account\'s connected-apps settings.',
  'Independent project, built for Hevy Labs, not affiliated with or endorsed by Hevy.']},
 es:{title:'Privacidad',items:[
  'Esta app solo lee tus entrenamientos e historial de ejercicios en Hevy, con el permiso de solo lectura <b>read-workout</b> que apruebas en la pantalla de Hevy.',
  'Los datos se usan solo para calcular tu preparación durante tu sesión, en tu navegador. Nada se guarda en un servidor ni en una base de datos, y nada se vende ni se comparte.',
  'Nada se modifica en tu cuenta de Hevy: la app nunca crea, edita ni borra entrenamientos.',
  'Para desconectar, usa el botón «Desconectar mi Hevy» en la parte superior de esta página. Para revocar el acceso por completo, elimina la app Test Ready en los ajustes de aplicaciones conectadas de tu cuenta de Hevy.',
  'Proyecto independiente, creado para Hevy Labs, sin afiliación ni respaldo de Hevy.']}};
function renderPrivacy(){const pv=PRIVACY[LANG]||PRIVACY.pt;$('privacyTitle').textContent=pv.title;$('privacyList').innerHTML=pv.items.map(i=>`<li>${i}</li>`).join('')}

function setLang(lang){
 LANG=lang;document.documentElement.lang=LOCALES[lang];
 try{localStorage.setItem('pp-lang',lang)}catch(e){}
 document.title=APP_NAME[lang]+' — Hevy Labs';
 $('appName').textContent=APP_NAME[lang];
 document.querySelectorAll('[data-pt]').forEach(el=>{el.textContent=el.dataset[lang]||el.dataset.pt});
 document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===lang));
 renderPrivacy();
 if(!CURRENT)$('stamp').textContent=t('SEM DADOS','NO DATA','SIN DATOS');
 refreshModeTexts();
 if(CURRENT)render(CURRENT.workouts,CURRENT.profile);
}

// ---------- Wiring ----------
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
document.querySelectorAll('.modeBtn').forEach(btn=>btn.onclick=()=>setMode(btn.dataset.mode));
document.querySelectorAll('.profile').forEach(btn=>{
 btn.onclick=()=>{
  document.querySelectorAll('.profile').forEach(b=>b.classList.toggle('on',b===btn));
  render(demo(btn.dataset.profile),btn.dataset.profile);
 };
});
$('disconnectBtn').onclick=async()=>{try{await fetch('/api/logout')}catch(e){}location.href='/'};
const params=new URLSearchParams(location.search);
try{
 const storedMode=localStorage.getItem('pp-mode'),storedLang=localStorage.getItem('pp-lang');
 if(MODES[storedMode])MODE=storedMode;
 if(LOCALES[storedLang])LANG=storedLang;else LANG=MODE_LANG[MODE]||'pt';
}catch(e){}
if(MODES[params.get('mode')]){MODE=params.get('mode');LANG=MODE_LANG[MODE]||LANG}
if(LOCALES[params.get('lang')])LANG=params.get('lang');
if(params.get('tab'))TAB_KEY=params.get('tab');
wireCalc();
// Na abertura vale o idioma salvo/manual; a troca automática é só ao clicar numa prova.
setLang(LANG);setMode(MODE,{autoLang:false});
if(params.get('demo')&&PROFILES[params.get('demo')]){
 document.querySelectorAll('.profile').forEach(b=>b.classList.toggle('on',b.dataset.profile===params.get('demo')));
 render(demo(params.get('demo')),params.get('demo'));
}
(async()=>{try{const s=await(await fetch('/api/status')).json();
 if(s.connected){$('disconnectBtn').hidden=false;const d=await(await fetch('/api/workouts')).json();render(d.workouts,'connected:'+(d.username||t('você','you','ti')));$('status').textContent=t('Conectado ao Hevy em modo somente leitura.','Connected to Hevy in read-only mode.','Conectado a Hevy en modo de solo lectura.')}
 else if(!s.oauthConfigured)$('status').textContent=t('OAuth ainda não configurado neste servidor — os perfis de demonstração funcionam sem conta, em todos os modos. Somente leitura quando conectado.','OAuth is not configured on this server yet — demo profiles work without an account, in every mode. Read-only once connected.','OAuth aún no está configurado en este servidor: los perfiles de demostración funcionan sin cuenta, en todos los modos. Solo lectura al conectar.');
}catch(e){}})();
