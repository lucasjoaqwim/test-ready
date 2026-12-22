import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {randomUUID, timingSafeEqual} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const PORT=process.env.PORT||3000;
const CLIENT_ID=process.env.HEVY_CLIENT_ID||'';
const CLIENT_SECRET=process.env.HEVY_CLIENT_SECRET||'';
const REDIRECT_URI=process.env.HEVY_REDIRECT_URI||`http://localhost:${PORT}/oauth/callback`;
const sessions=new Map(); const states=new Map();
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
function send(res,code,body,type='application/json'){res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(typeof body==='string'?body:JSON.stringify(body))}
function cookies(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(s=>s.trim().split('=').map(decodeURIComponent)).filter(a=>a[0]))}
async function hevy(token,url){const r=await fetch(url,{headers:{Authorization:`Bearer ${token}`}});if(!r.ok)throw new Error(`Hevy API ${r.status}`);return r.json()}
async function allWorkouts(s){
 if(s.access_expires<Date.now()+30000&&s.refresh_token){
  const r=await fetch('https://hevy.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.refresh_token,client_id:CLIENT_ID,client_secret:CLIENT_SECRET})});
  if(r.ok){const t=await r.json();s.access_token=t.access_token;s.refresh_token=t.refresh_token;s.access_expires=Date.now()+t.expires_in*1000}
 }
 let page=1,out=[],pages=1;
 while(page<=pages&&page<=30){const d=await hevy(s.access_token,`https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=10`);out.push(...(d.workouts||[]));pages=d.page_count||1;page++}
 return out;
}
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,`http://${req.headers.host}`);
 try{
  if(u.pathname==='/api/status')return send(res,200,{oauthConfigured:Boolean(CLIENT_ID&&CLIENT_SECRET),connected:Boolean(sessions.get(cookies(req).sid))});
  if(u.pathname==='/auth/hevy'){
   if(!CLIENT_ID)return send(res,503,{error:'Configure HEVY_CLIENT_ID e HEVY_CLIENT_SECRET no servidor. Use o modo demonstração enquanto isso.'});
   const state=randomUUID();states.set(state,Date.now()+600000);
   const q=new URLSearchParams({client_id:CLIENT_ID,redirect_uri:REDIRECT_URI,state});
   res.writeHead(302,{Location:`https://hevy.com/oauth/authorize?${q}`});return res.end();
  }
  if(u.pathname==='/oauth/callback'){
   const state=u.searchParams.get('state'),code=u.searchParams.get('code');
   if(!code||!states.has(state)||states.get(state)<Date.now())return send(res,400,'Estado OAuth inválido ou expirado. <a href="/">Voltar</a>','text/html; charset=utf-8');
   states.delete(state);
   const r=await fetch('https://hevy.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,client_id:CLIENT_ID,client_secret:CLIENT_SECRET})});
   if(!r.ok)return send(res,502,'Não foi possível conectar ao Hevy. <a href="/">Voltar</a>','text/html; charset=utf-8');
   const t=await r.json();const sid=randomUUID();
   sessions.set(sid,{access_token:t.access_token,refresh_token:t.refresh_token,access_expires:Date.now()+t.expires_in*1000,username:t.username,profile_pic:t.profile_pic});
   res.writeHead(302,{Location:'/?connected=1','Set-Cookie':`sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`});return res.end();
  }
  if(u.pathname==='/api/workouts'){
   const s=sessions.get(cookies(req).sid);if(!s)return send(res,401,{error:'Não conectado'});
   return send(res,200,{username:s.username,workouts:await allWorkouts(s)});
  }
  if(u.pathname==='/api/logout'){sessions.delete(cookies(req).sid);res.writeHead(200,{'Set-Cookie':'sid=; HttpOnly; Path=/; Max-Age=0','Content-Type':'application/json'});return res.end('{"ok":true}')}
  const file=u.pathname==='/'?'index.html':u.pathname.slice(1);
  if(!/^[a-zA-Z0-9._-]+$/.test(file))return send(res,404,{error:'not found'});
  const data=await readFile(path.join(root,'public',file));
  return send(res,200,data.toString(),mime[path.extname(file)]||'text/plain');
 }catch(e){return send(res,500,{error:e.message})}
});
server.listen(PORT,()=>console.log(`Pronto pra Prova em http://localhost:${PORT}`));
