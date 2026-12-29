import test from 'node:test';
import assert from 'node:assert/strict';
import {plan,getIssues,issuePhase} from '../agent.mjs';
test('fixture source is clearly synthetic',async()=>{const r=await getIssues();assert.equal(r.live,false);assert.equal(r.issues.length,6);});
test('15 min block chooses story with priority, skips blocked approvals',async()=>{const r=plan((await getIssues()).issues,15);assert.equal(r.chosen.id,11);assert.equal(r.chosen.estimate,15);assert.ok(r.items.find(x=>x.id===15).blocked);});
test('no ready task is honest',()=>assert.equal(plan([{number:1,title:'Render',labels:[{name:'blocked'}]}],60).chosen,null));
test('pull requests and closed items excluded',()=>assert.equal(plan([{number:1,pull_request:{}},{number:2,state:'closed'}],60).items.length,0));
test('sound and motion routing',()=>{assert.equal(issuePhase({title:'Fix SFX timing'}),'Sound');assert.equal(issuePhase({title:'Animate camera'}),'Motion');});

test('irrelevant emoji or unmapped tasks are not recommended',()=>{const p=plan([{number:1,title:'😜',labels:[{name:'priority'}]}],30);assert.equal(p.chosen,null);assert.equal(p.items[0].stage,'Unsorted');});
test('session fits budget and excludes blocked tasks',async()=>{const r=plan((await getIssues()).issues,60);assert.ok(r.session.length>1);assert.equal(r.session.reduce((n,x)=>n+x.estimate,0)+r.remaining,60);assert.ok(r.session.every(x=>!x.blocked));});
