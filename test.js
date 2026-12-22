const assert=require('node:assert/strict'),m=require('./model');
const model=m.train();
const cases=[
['My card was charged twice. Please refund the duplicate payment.','Billing'],
['The mobile app crashes when I open the dashboard, giving a server error.','Technical'],
['I forgot my password and the login reset link has expired.','Account'],
['My shipment is late and the courier tracking says parcel missing.','Delivery'],
['Which product size is compatible with this accessory? Are there other models?','Product'],
];
for(const [text,cat] of cases){let r=m.classify(text,model);assert.equal(r.category,cat);assert.equal(r.uncertain,false);assert.ok(Math.abs(r.ranked.reduce((a,b)=>a+b.score,0)-1)<1e-10);console.log(cat, r.ranked[0].score.toFixed(3), 'PASS');}
for(const text of ['', 'hello there','banana music sky','charge account'])assert.equal(m.classify(text,model).uncertain,true);
let correct=0; for(let i=0;i<m.examples.length;i++){const [c,t]=m.examples[i]; if(m.classify(t,m.train(m.examples.filter((_,j)=>i!==j))).category===c)correct++;}
console.log('Leave-one-out on synthetic data:',correct+'/'+m.examples.length,'(not real-world validation)');
console.log('All model tests passed');
