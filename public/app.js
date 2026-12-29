let budget=30,mode='demo';const $=id=>document.getElementById(id);const phases=['Story','Design','Motion','Sound','Delivery','Unsorted'];
const elt=(name,text,cls)=>{const e=document.createElement(name);e.textContent=text;if(cls)e.className=cls;return e;};
document.querySelectorAll('[data-budget]').forEach(b=>b.addEventListener('click',()=>{budget=Number(b.dataset.budget);document.querySelectorAll('[data-budget]').forEach(x=>x.classList.toggle('active',x===b));run();}));
document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));run();}));
$('run').addEventListener('click',run);
let requestId=0;
async function run(){
 const current=++requestId;$('status').textContent='Sorting the production queue…';$('run').disabled=true;
 try{const res=await fetch('/api/plan?budget='+budget+'&mode='+mode);const d=await res.json();if(current!==requestId)return;if(!res.ok)throw Error(d.error);
 $('source').textContent=d.source;$('lanes').replaceChildren();
 for(const phase of phases){if(phase==='Unsorted'&&!d.items.some(x=>x.stage===phase))continue;const lane=elt('div','','lane');lane.append(elt('h3',phase));for(const x of d.items.filter(v=>v.stage===phase)){const card=elt('div','','card'+(x.blocked?' blocked':'')+(x.id===d.chosen?.id?' selected':''));const title=elt(x.link?'a':'div','#'+x.id+' · '+x.title);if(x.link){title.href=x.link;title.target='_blank';title.rel='noreferrer noopener';}card.append(title,elt('small',(x.stage==='Unsorted'?'NEEDS TRIAGE':x.blocked?'BLOCKED':x.urgent?'PRIORITY':'READY')+' · '+x.estimate+'m'));lane.append(card);}if(lane.children.length===1)lane.append(elt('small','No open task'));$('lanes').append(lane);}
 $('pick').textContent=d.chosen?d.chosen.title:'No ready task';$('reason').textContent=d.reason;$('action').textContent=d.action;$('accept').textContent=d.acceptance;$('status').textContent=d.live?(d.cached?'✓ LIVE SOURCE · 2-minute cache':'✓ LIVE · Sprites GitHub connector'):'✓ DEMO · simulated project';$('checked').textContent='Sweep '+new Date(d.checkedAt).toLocaleTimeString();$('focus').replaceChildren(...d.session.map(x=>elt('li',x.estimate+'m · '+x.title)));if(!d.session.length)$('focus').append(elt('li','Nothing safe to start yet.'));$('focus').append(elt('li',d.remaining+'m remaining in your block.','remaining'));
 }catch(e){if(current===requestId){$('status').textContent=e.message;$('source').textContent='No live result';$('lanes').replaceChildren();$('focus').replaceChildren();$('pick').textContent='No verified plan';$('reason').textContent='The requested source could not be read.';$('action').textContent='Check the connector and retry.';$('accept').textContent='No result is presented as live.';}}
 finally{if(current===requestId)$('run').disabled=false;}
}
run();
