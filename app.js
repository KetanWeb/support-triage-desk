const model=train(), $=id=>document.getElementById(id);
const samples=[
['Billing','My card was charged twice. Please refund the duplicate payment.'],
['Technical','The mobile app crashes when I open the dashboard, giving a server error.'],
['Account','I forgot my password and the login reset link has expired.'],
['Delivery','My shipment is late and the courier tracking says parcel missing.'],
['Product','Which product size is compatible with this accessory? Are there other models?'],
['Needs review','I need help with something unusual. Please contact me.']
];
const next={
 Billing:'Review invoice and transaction history. Confirm duplicate charge before applying a refund.',
 Technical:'Collect reproducible steps, platform and error details. Route to technical support.',
 Account:'Route to account support and follow approved identity verification. Do not request passwords.',
 Delivery:'Review order tracking and shipping status. Route missing parcel to logistics.',
 Product:'Review the current product specifications or stock information before responding.'
};
let latest=null;
function updateCount(){ $('count').textContent=$('ticket').value.length+'/1500 characters · processing stays in this browser';}
function addChips(target,vals){target.replaceChildren(...vals.map(v=>{const e=document.createElement('span');e.textContent=v;return e;}));}
function analyze(){let t=$('ticket').value.trim();updateCount();if(!t){$('result').hidden=true;$('empty').hidden=false;latest=null;return;}
 const r=classify(t,model); latest={summary:t,model:'Multinomial Naive Bayes (synthetic training)',...r};$('result').hidden=false;$('empty').hidden=true;
 $('status').className='status'+(r.uncertain?' warning':'');$('decision').textContent=r.uncertain?'Human review required':r.category+' support';$('recommendation').textContent=r.uncertain?'Weak or ambiguous evidence. Tentative category: '+r.category+'.':'Suggested route based on the learned text pattern. Human approval remains required.';
 $('scores').replaceChildren(...r.ranked.map(item=>{const row=document.createElement('div');row.className='scoreline';const name=document.createElement('span');name.textContent=item.category;const track=document.createElement('div');track.className='track';const fill=document.createElement('div');fill.className='fill';fill.style.width=(item.score*100).toFixed(2)+'%';track.append(fill);const value=document.createElement('span');value.className='scorevalue';value.textContent=(item.score*100).toFixed(1)+'%';row.append(name,track,value);return row;}));
 $('coverage').textContent=r.known+' of '+r.total+' processed words recognized ('+Math.round(r.coverage*100)+'%).';addChips($('signals'),r.signals.length?r.signals:['No distinguishing known terms']);
 $('action').textContent=r.uncertain?'Do not auto-route. Ask for clarification or have a reviewer assign a category.':next[r.category];
}
samples.forEach(([label,t])=>{let b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{$('ticket').value=t;analyze()};$('samples').append(b)});
$('ticket').oninput=()=>{updateCount();latest=null;$('result').hidden=true;$('empty').hidden=false;};
$('analyze').onclick=analyze;$('clear').onclick=()=>{$('ticket').value='';analyze();$('ticket').focus();};
$('export').onclick=()=>{if(!latest)return;const r=latest;const lines=['Support Triage Desk — prototype report','Category: '+r.category,'Routing: '+(r.uncertain?'Human review required':'Suggested category; approve manually'),'Ticket: '+r.summary,'Relative model scores (not calibrated):',...r.ranked.map(s=>s.category+': '+(s.score*100).toFixed(1)+'%'),'Evidence: '+r.signals.join(', '),'Known words: '+r.known+'/'+r.total,'Next action: '+$('action').textContent,'Synthetic training only; no actual routing or sending took place.'];const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='support-triage-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),500);};
$('ticket').value=samples[0][1];analyze();
