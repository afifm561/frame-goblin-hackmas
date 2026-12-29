import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const phases = ['Story','Design','Motion','Sound','Delivery'];
const templates = {
 Story:['Review the narration and mark the exact visual beat for each phrase.','A timestamped beat sheet with one observable action per shot.'],
 Design:['Lock character proportions, prop scale, palette and the continuity reference.','A comparison sheet showing the same silhouette and proportions in three poses.'],
 Motion:['Build a short representative animation in real poses; check contact, easing and camera motion.','One playable preview with correct hands, no jumps and a clean settling action.'],
 Sound:['Match each sound cue to the visible action; verify narration stays intelligible.','A decoded audio review with no unmatched footsteps or clipped peaks.'],
 Delivery:['Render a phone-safe MP4, verify runtime and playback, then prepare the master.','A playable compressed preview and clearly named master; no public post without approval.']
};
const fixture = JSON.parse(readFileSync(new URL('./fixture.json', import.meta.url),'utf8'));
function clean(s,max=160){return String(s??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max)}
export function issuePhase(issue){
 const tags = (issue.labels??[]).map(x=>String(x.name??x).toLowerCase());
 const explicit = {story:'Story',design:'Design',motion:'Motion',sound:'Sound',delivery:'Delivery'};
 for (const tag of tags) if(explicit[tag]) return explicit[tag];
 const text = [issue.title,...tags].join(' ').toLowerCase();
 if(/audio|sound|voice|sfx|music/.test(text))return 'Sound';
 if(/render|export|deliver|encode|publish|release/.test(text))return 'Delivery';
 if(/motion|animat|rig|camera|pose|eas(e|ing)|glitch/.test(text))return 'Motion';
 if(/design|character|lighting|asset|prop|color|style/.test(text))return 'Design';
 if(/story|script|narrat|hook|storyboard|shot|scene|beat sheet|screenplay/.test(text))return 'Story';
 return 'Unsorted';
}
export function plan(issues,budget=30){
 const items=issues.filter(x=>!x.pull_request&&x.state!=='closed').slice(0,50).map(x=>{
  const tags=(x.labels??[]).map(l=>String(l.name??l).toLowerCase());
  const stage=issuePhase(x);
  const blocked=stage==='Unsorted'||tags.some(l=>/blocked|waiting|needs[- ]approval|needs[- ]input/.test(l));
  const urgent=tags.some(l=>/priority|urgent|critical|regression|bug/.test(l));
  const estimate=Number(tags.map(l=>l.match(/^estimate[: -]?(\d+)m$/)).find(Boolean)?.[1]??({Story:15,Design:20,Motion:30,Sound:15,Delivery:20,Unsorted:15}[stage]));
  const score=(urgent?25:0)+(stage==='Unsorted'?0:(5-phases.indexOf(stage))*3)+(x.comments?Math.min(5,x.comments):0);
  return {id:x.number,title:clean(x.title),stage,blocked,urgent,estimate:Math.max(5,Math.min(120,estimate)),score,link:/^https:\/\/github\.com\//.test(x.html_url??'')?x.html_url:null,labels:tags.map(l=>clean(l,35)).slice(0,6)};
 }).sort((a,b)=>Number(a.blocked)-Number(b.blocked)||b.score-a.score||a.id-b.id);
 let remaining=budget; const session=[]; for (const item of items){if(!item.blocked&&item.estimate<=remaining){session.push(item);remaining-=item.estimate;}}
 const chosen=session[0]??null; const stage=chosen?.stage;
 return {items,chosen,session,remaining,action:stage?'Work on “'+chosen.title+'”. '+templates[stage][0]:'No ready production issue fits this session. Classify an unmapped issue, resolve a dependency, or choose a longer focus block.',acceptance:stage?templates[stage][1]:'Do not pretend blocked work is ready.',reason:chosen?((chosen.urgent?'Priority label + ':'')+'estimated '+chosen.estimate+' minutes + '+stage.toLowerCase()+' stage.'): 'No feasible unblocked issue.',budget};
}
export async function getIssues({mode='demo'}={}){
 if(mode==='demo')return {source:'Synthetic demo board',issues:fixture,live:false,notice:'Demo issues are fictional. No connector request.'};
 const repo=process.env.FRAME_GOBLIN_REPO;
 if(!repo||!/^[-\w.]+\/[-\w.]+$/.test(repo))throw Error('Owner must configure one approved public demo repository first.');
 let info;
 try {info=JSON.parse(execFileSync('sprite-env',['connectors','find','github'],{encoding:'utf8',timeout:7000,maxBuffer:1000000}));} catch {throw Error('GitHub Sprites connector is not available in this environment.');}
 if(info.match!=='connected')throw Error('GitHub connector is not connected or permitted for this Sprite. Owner approval is required.');
 const gateway=info.connector?.gateway_base_url;
 if(typeof gateway!=='string'||!/^https?:\/\//.test(gateway))throw Error('Connector gateway unavailable.');
 const url=new URL(gateway.replace(/\/$/,'')+'/repos/'+repo+'/issues?state=open&per_page=50');
 const resp=await fetch(url,{headers:{Accept:'application/vnd.github+json'},redirect:'error',signal:AbortSignal.timeout(12000)});
 if(!resp.ok)throw Error('Connector returned HTTP '+resp.status+'. No direct API fallback was used.');
 const issues=await resp.json();
 if(!Array.isArray(issues))throw Error('Unexpected GitHub response.');
 return {source:'GitHub via Sprites connector: '+repo,issues,live:true,notice:'Read-only issue metadata from a public source. No repository writes or external postings.'};
}
