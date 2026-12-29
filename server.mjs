import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {plan,getIssues} from './agent.mjs';
const dir=new URL('./public/',import.meta.url);
const staticFiles={'/':['index.html','text/html; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8']};
let lastLive=0,liveCache=null,inFlight=null;
async function loadSource(mode){
 if(mode!=='live')return getIssues({mode});
 if(liveCache&&Date.now()-lastLive<120000)return {...liveCache,cached:true};
 if(inFlight)return inFlight;
 inFlight=getIssues({mode}).then(result=>{liveCache=result;lastLive=Date.now();return result;}).finally(()=>{inFlight=null;});
 return inFlight;
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'");
 const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
 const u=new URL(req.url,'http://localhost');
 if(req.method!=='GET')return send(405,{error:'Read-only application.'});
 if(u.pathname==='/health')return send(200,{ok:true,app:'Frame Goblin'});
 if(u.pathname==='/api/plan'){
  const mode=u.searchParams.get('mode')==='live'?'live':'demo';
  const budget=Number(u.searchParams.get('budget'))||30;
  if(![15,30,60].includes(budget))return send(400,{error:'Choose a 15, 30 or 60 minute focus block.'});
  if(mode==='live'&&process.env.FRAME_GOBLIN_ENABLE_LIVE!=='1')return send(403,{error:'Live connector requests are disabled until owner approves the repository.'});
  try{const {issues,...source}=await loadSource(mode);return send(200,{...source,...plan(issues,budget),checkedAt:new Date().toISOString()});}
  catch(e){return send(503,{error:e.message});}
 }
 if(staticFiles[u.pathname]){const [name,type]=staticFiles[u.pathname];res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});return res.end(await readFile(new URL(name,dir)));}
 return send(404,{error:'Not found'});
});
server.listen(Number(process.env.PORT||8080),'0.0.0.0',()=>console.log('Frame Goblin ready on 8080'));
