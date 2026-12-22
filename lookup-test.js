const assert=require('node:assert/strict');
const {lookupURL,normalizeResults,searchPublicIssues}=require('./live-lookup.js');
(async()=>{
 const url=new URL(lookupURL('encode/django-rest-framework','authentication'));
 assert.equal(url.origin,'https://api.github.com');
 assert.equal(url.searchParams.get('q'),'authentication repo:encode/django-rest-framework is:issue');
 assert.throws(()=>lookupURL('evil/repo','authentication'));assert.throws(()=>lookupURL('fastapi/fastapi',''));assert.throws(()=>lookupURL('fastapi/fastapi','test@example.com'));assert.throws(()=>lookupURL('fastapi/fastapi','token: abc'));
 const data={total_count:2,items:[{title:'Authentication question',html_url:'https://github.com/encode/django-rest-framework/issues/123',state:'closed',number:123,updated_at:'2026-12-01T00:00:00Z',comments:2},{title:'unsafe',html_url:'javascript:alert(1)'}]};
 assert.equal(normalizeResults(data).length,1);
 const good=await searchPublicIssues('encode/django-rest-framework','authentication',async(u,o)=>{assert.equal(u,url.href);assert.equal(o.credentials,'omit');return {ok:true,status:200,json:async()=>data}});assert.equal(good.items[0].state,'Closed');
 const empty=await searchPublicIssues('fastapi/fastapi','nonexistent',async()=>({ok:true,status:200,json:async()=>({items:[],total_count:0})}));assert.equal(empty.items.length,0);
 await assert.rejects(()=>searchPublicIssues('fastapi/fastapi','test',async()=>({ok:false,status:429})),/limit/);
 await assert.rejects(()=>searchPublicIssues('fastapi/fastapi','test',async()=>({ok:false,status:503})),/503/);
 console.log('PASS: real API request construction, allowlisted repositories, privacy checks, safe result links, success, empty result and rate/error handling.');
})().catch(e=>{console.error(e);process.exit(1)});
