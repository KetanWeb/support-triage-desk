/* Lightweight supervised multinomial Naive Bayes; no external requests. */
const categories = ['Billing','Technical','Account','Delivery','Product'];
const examples = [
['Billing','charged twice duplicate payment card refund invoice'],
['Billing','subscription renewal invoice payment receipt wrong amount'],
['Billing','refund requested because payment failed but card debited'],
['Billing','incorrect bill charged extra tax invoice amount'],
['Billing','cancel subscription billing refund credit card'],
['Billing','payment transaction charged twice please reimburse'],
['Billing','invoice receipt for purchase billing statement'],
['Billing','credit card payment declined checkout charged'],
['Billing','request refund of duplicate debit and transaction'],
['Billing','unexpected subscription charge on bank statement'],
['Technical','website app crash error loading screen not working'],
['Technical','dashboard fails to load server timeout page error'],
['Technical','mobile app freezes after update crash bug'],
['Technical','integration API request returns error code'],
['Technical','cannot upload attachment file server error'],
['Technical','notifications broken after software update bug'],
['Technical','slow website page loading timeout performance'],
['Technical','app crashes screen blank after launch'],
['Technical','button not working browser console error'],
['Technical','service outage application unavailable server down'],
['Account','forgot password login reset account locked'],
['Account','cannot sign in username authentication password'],
['Account','change email address on account profile'],
['Account','two factor verification code login not received'],
['Account','reset password email link expired'],
['Account','account access locked credentials sign in'],
['Account','update profile name email and account settings'],
['Account','delete my account and personal information'],
['Account','login authentication verification problem password'],
['Account','recover account username forgotten credentials'],
['Delivery','package shipment delayed tracking order has not arrived'],
['Delivery','delivery courier tracking number parcel location'],
['Delivery','order shipped but parcel missing delivery address'],
['Delivery','wrong delivery address change shipping shipment'],
['Delivery','package delivered to wrong address missing parcel'],
['Delivery','track my order courier shipping status'],
['Delivery','delivery delayed expected arrival date shipment'],
['Delivery','parcel damaged during transit courier shipping'],
['Delivery','shipment returned sender unsuccessful delivery'],
['Delivery','where is package order tracking courier'],
['Product','product availability stock colors size specifications'],
['Product','does this item support feature compatibility'],
['Product','recommend product model accessories material specifications'],
['Product','how to use purchased product instructions'],
['Product','which size fits product dimensions and material'],
['Product','when will item restock availability variants'],
['Product','difference between models product feature comparison'],
['Product','product ingredients specifications details warranty'],
['Product','item color sizes available stock catalogue'],
['Product','can this product be used with compatible accessory']
];
const stop = new Set('i my me the a an this that it is are was were to for and or of on in with from by at be been please can could would should has have had will do does did not but after before as us you your'.split(' '));
function tokens(text) { return (String(text).toLowerCase().match(/[a-z0-9]+/g)||[]).filter(w=>!stop.has(w)&&w.length>1).map(w=>w.length>4 && w.endsWith('s')?w.slice(0,-1):w); }
function train(rows=examples){
 const counts={},totals={},docs={},vocab=new Set();
 categories.forEach(cat=>{counts[cat]={};totals[cat]=0;docs[cat]=0;});
 rows.forEach(([cat,text])=>{docs[cat]++;tokens(text).forEach(w=>{vocab.add(w);counts[cat][w]=(counts[cat][w]||0)+1;totals[cat]++;});});
 return {counts,totals,docs,vocab,n:rows.length};
}
function classify(text, model=train()){
 const all=tokens(text), known=all.filter(w=>model.vocab.has(w));
 const scores=categories.map(cat=>{let log=Math.log((model.docs[cat]+1)/(model.n+categories.length));known.forEach(w=>log+=Math.log(((model.counts[cat][w]||0)+1)/(model.totals[cat]+model.vocab.size)));return {category:cat,log};});
 const max=Math.max(...scores.map(x=>x.log)), denom=scores.reduce((n,x)=>n+Math.exp(x.log-max),0);
 const ranked=scores.map(x=>({category:x.category,score:Math.exp(x.log-max)/denom})).sort((a,b)=>b.score-a.score);
 const leader=ranked[0],margin=leader.score-ranked[1].score;
 const coverage=all.length?known.length/all.length:0;
 const uncertain=known.length<3 || coverage<.25 || leader.score<.65 || margin<.2;
 const signals=[...new Set(known)].map(w=>({word:w,weight:Math.log(((model.counts[leader.category][w]||0)+1)/(model.totals[leader.category]+model.vocab.size))-Math.log(((model.counts[ranked[1].category][w]||0)+1)/(model.totals[ranked[1].category]+model.vocab.size))})).filter(x=>x.weight>0).sort((a,b)=>b.weight-a.weight).slice(0,6).map(x=>x.word);
 return {ranked,category:leader.category,uncertain,coverage,known:known.length,total:all.length,signals,margin};
}
const modelAPI={categories,examples,tokens,train,classify};
if(typeof module!=='undefined')module.exports=modelAPI;
