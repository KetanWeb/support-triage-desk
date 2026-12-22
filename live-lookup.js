/* Public, unauthenticated GitHub REST search. Only sends deliberately entered public keywords. */
const repos = {'encode/django-rest-framework':'Django REST Framework','fastapi/fastapi':'FastAPI','pallets/flask':'Flask','python/cpython':'Python'};
function lookupURL(repo,keywords){
  if(!Object.hasOwn(repos,repo))throw Error('Choose a supported repository.');
  const clean=String(keywords).trim().replace(/\s+/g,' ');
  if(!clean||clean.length>120)throw Error('Enter 2–120 characters of public technical keywords.');
  if(clean.length<2)throw Error('Enter at least two characters.');
  if(/\b\S+@\S+\.\S+\b|\b\d{7,}\b|\b(?:password|secret|token|api[ -]?key)\s*[:=]/i.test(clean))throw Error('Remove personal information, account numbers and credentials before searching.');
  // Preserve words and phrases, do not accept injected GitHub query qualifiers.
  const words=clean.replace(/[^\p{L}\p{N}\s._-]/gu,' ').trim().replace(/\s+/g,' ');
  if(words.length<2)throw Error('Enter public technical keywords.');
  const p = new URLSearchParams({q:words+' repo:'+repo+' is:issue',per_page:'6',sort:'best-match'});
  p.delete('sort'); // GitHub defaults to best match.
  return 'https://api.github.com/search/issues?'+p.toString();
}
function normalizeResults(data){
  if(!data||!Array.isArray(data.items))throw Error('Unexpected response from GitHub.');
  return data.items.filter(x=>!x.pull_request&&typeof x.title==='string'&&typeof x.html_url==='string'&&/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/\d+$/.test(x.html_url)).slice(0,6).map(x=>({title:x.title,state:x.state==='closed'?'Closed':'Open',link:x.html_url,number:x.number,updated:typeof x.updated_at==='string'?x.updated_at.slice(0,10):'',comments:Number.isFinite(x.comments)?x.comments:0}));
}
async function searchPublicIssues(repo,keywords,fetcher=fetch){
  const url=lookupURL(repo,keywords);
  const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),12000);
  try{
    const response=await fetcher(url,{headers:{Accept:'application/vnd.github+json'},signal:ctl.signal,credentials:'omit'});
    if(response.status===403||response.status===429)throw Error('GitHub’s public search limit has been reached. Wait briefly and retry.');
    if(response.status===422)throw Error('GitHub did not accept that query. Try fewer words.');
    if(!response.ok)throw Error('GitHub returned HTTP '+response.status+'. Try again later.');
    const data=await response.json();
    return {items:normalizeResults(data),total:Number.isFinite(data.total_count)?data.total_count:null,partial:!!data.incomplete_results,checked:new Date().toISOString()};
  }catch(e){if(e.name==='AbortError')throw Error('GitHub did not respond within 12 seconds. Try again.');if(e instanceof TypeError)throw Error('Could not reach GitHub. Check your internet connection and try again.');throw e;}finally{clearTimeout(timer);}
}
function initLookup(){
  const el=id=>document.getElementById(id), go=el('live-search'), query=el('live-query'), repo=el('live-repo'), status=el('live-status'), list=el('live-results');
  function render(result){
    list.replaceChildren();
    if(!result.items.length){status.textContent='No matching public issues returned. Try a different keyword or repository.';status.className='lookup-status neutral';return;}
    status.className='lookup-status success';status.textContent='Live GitHub response: '+result.items.length+' shown'+(result.total===null?'':' · '+result.total+' matching issues')+(result.partial?' · Partial search response':'')+' · Checked '+new Date(result.checked).toLocaleTimeString();
    for(const it of result.items){
      const box=document.createElement('article');box.className='issue-row';
      const details=document.createElement('div');details.className='issue-body';
      const a=document.createElement('a');a.textContent=it.title;a.href=it.link;a.target='_blank';a.rel='noopener noreferrer';
      const meta=document.createElement('p');meta.className='small';meta.textContent='#'+it.number+' · '+(it.updated?'Updated '+it.updated+' · ':'')+it.comments+' comments';
      details.append(a,meta);const badge=document.createElement('span');badge.className='issue-tag '+it.state.toLowerCase();badge.textContent=it.state;
      box.append(details,badge);list.append(box);
    }
  }
  go.onclick=async function(){
    list.replaceChildren();status.className='lookup-status neutral';status.textContent='Contacting the public GitHub API…';go.disabled=true;go.textContent='Searching…';
    try{render(await searchPublicIssues(repo.value,query.value));}catch(e){status.className='lookup-status error';status.textContent=e.message+' No results are fabricated.';}finally{go.disabled=false;go.textContent='Search live issues';}
  };
  query.onkeydown=function(e){if(e.key==='Enter'&&!go.disabled){e.preventDefault();go.onclick();}};
  el('live-example').onclick=function(){query.value='authentication';repo.value='encode/django-rest-framework';go.onclick();};
}
if(typeof document!=='undefined')initLookup();
if(typeof module!=='undefined')module.exports={lookupURL,normalizeResults,searchPublicIssues};
