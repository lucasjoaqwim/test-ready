const $=id=>document.getElementById(id);
const DAY=86400000, WEEK=7*DAY;
// Nome do app num lugar só — trocar aqui muda título, cabeçalho e carimbo.
const APP_NAME={pt:'Pronto pra Prova',en:'Test Ready',es:'Listo para la Prueba'};
let LANG='pt', MODE='taf', CURRENT=null, SEX='male';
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
 const weeks=Array.from({length:12},(_,i)=>({label:`S-${11-i}`,count:0,volume:0,runDist:0}));
 const exMap=new Map();
 const best={pull:0,push:0,sit:0,bench:0,squat:0,dead:0,run12:0,runDist:0,plank:0,hang:0,sprint300:0};const runSets=[];
 let runSessions=0,runSessions8=0;
 for(const w of ws){const age=Math.floor((now-w.date)/WEEK);let vol=0,runDistW=0,hasRun=false;
  for(const e of w.exercises||[]){const title=e.title||e.name||'Exercício';const cat=catOf(title);
   let bestReps=0,bestKg=0,bestDist=0,bestDur=0;
   for(const s of e.sets||[]){const kg=+s.weight_kg||+s.weightKg||0,reps=+s.reps||0;
    const dist=+s.distance_meters||+s.distanceMeters||0, dur=+s.duration_seconds||+s.durationSeconds||0;
    vol+=kg*reps;bestReps=Math.max(bestReps,reps);bestKg=Math.max(bestKg,kg);bestDist=Math.max(bestDist,dist);bestDur=Math.max(bestDur,dur);
    if(cat==='run'&&dist>0&&dur>0)runSets.push({dist,dur});
    if(cat==='sprint'&&dist>=250&&dist<=350&&dur>0)best.sprint300=best.sprint300?Math.min(best.sprint300,dur*300/dist):dur*300/dist;
    if(cat==='run'&&dist>0){hasRun=true;runDistW+=dist;best.runDist=Math.max(best.runDist,dist);
     // TAF é corrida de 12 min: só conta série curta (ou sem duração registrada).
     if(!dur||dur<=780)best.run12=Math.max(best.run12,dist);}}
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
  if(hasRun){runSessions++;if(age>=0&&age<8)runSessions8++}
  if(age>=0&&age<12){weeks[11-age].count++;weeks[11-age].volume+=vol;weeks[11-age].runDist+=runDistW}}
 const last8=weeks.slice(4);const sessions8=last8.reduce((a,w)=>a+w.count,0);
 const volNow=weeks.slice(-2).reduce((a,w)=>a+w.volume,0)/2, volBefore=weeks.slice(-6,-2).reduce((a,w)=>a+w.volume,0)/4;
 const trend=volBefore?Math.round((volNow/volBefore-1)*100):0;
 const daysSince=ws[0]?Math.floor((now-ws[0].date)/DAY):999;
 const recency=daysSince<=3?100:daysSince<=7?70:daysSince<=14?40:10;
 return{ws,weeks,last8,sessions8,volNow,trend,daysSince,recency,best,runSets,runSessions,runSessions8,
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
 const item=(key,name,cur,target,unit,step,stepLabel,extra={})=>({key,name,cur,target,unit,step,stepLabel,hasData:cur>0,...extra});
 const cfg=MODES[MODE];
 if(cfg.items)return cfg.items.map(d=>{
  let cur=0;
  if(d.src.startsWith('runTime:'))cur=bestRunTime(a,+d.src.slice(8));
  else if(d.src==='pullHang')cur=SEX==='male'?b.pull:b.hang;
  else cur=b[d.src]||0;
  return item(d.key,d.name[LANG],cur,T[d.key],d.key==='pullHang'?(SEX==='male'?'':'s'):d.unit,
   d.key==='pullHang'&&SEX!=='male'?5:d.step,d.stepLabel[LANG],{kind:d.kind});});
 if(MODE==='taf')return[
  item('pull',t('Barra fixa','Pull-ups','Dominadas'),b.pull,T.pull,'',1,t('+1 barra','+1 pull-up','+1 dominada')),
  item('sit',t('Abdominal','Sit-ups','Abdominales'),b.sit,T.sit,'',5,t('+5 abdominais','+5 sit-ups','+5 abdominales')),
  item('run',t('Corrida 12 min','12-min run','Carrera 12 min'),b.run12,T.run,'m',100,t('+100m de corrida','+100m run','+100 m de carrera'))];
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
function render(workouts,profile){
 const a=analyze(workouts);CURRENT={workouts,profile,a};
 const items=modeItems(a);
 const goal=MODE==='constancia'?TARGETS.constancia.perWeek:3;
 const cons=consistencyPct(a,goal);
 const scored=items.filter(it=>it.hasData);
 const perf=scored.length?scored.reduce((s,it)=>s+pctOf(it),0)/scored.length:0;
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
 $('simDate').addEventListener('input',e=>{SIM_DATE=e.target.value;if(CURRENT)simulate(CURRENT.a,modeItems(CURRENT.a))});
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
 else{$('simVerdict').innerHTML=`<p class="note">${t('Conecte seu Hevy ou escolha um perfil de demonstração pra ver o veredito deste modo.','Connect your Hevy or pick a demo profile to see this mode\'s verdict.','Conecta tu Hevy o elige un perfil de demostración para ver el veredicto de este modo.')}</p>`;$('simPoints').innerHTML=''}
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
