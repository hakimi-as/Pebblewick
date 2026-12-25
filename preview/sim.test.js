// node sim.test.js : every seed must run cleanly; node sim.test.js 7 prints that seed's papers
const assert=require('assert'),{newTown,dayPasses,IDS}=require('./sim.js');
const kinds=new Set();
for(let s=1;s<=300;s++){const S=newTown(s);for(let d=0;d<120;d++){
 if(d%7==3)S.mail={to:IDS[(s+d)%10],about:IDS[(s+d+1+d%9)%10],kind:['admire','blame','kind'][(s+d)%3]};
 if(S.mail&&S.mail.to==S.mail.about)S.mail=null;
 const p=dayPasses(S);assert(p.e.length>=3);assert(!/undefined|null|NaN|\[object/.test(JSON.stringify(p)),JSON.stringify(p));
 for(const e of p.e){assert(new Set(e.who).size==e.who.length,e.h);kinds.add(e.h.split(' ').slice(1,3).join(' '))}
 assert(!/\bB\b/.test(p.e.map(e=>e.b).join()),'unfilled name');}
 for(const a of IDS)for(const b of IDS)if(a!=b)assert(Math.abs(S.rel[a][b])<=100);}
const a=newTown(5),b=newTown(5);for(let i=0;i<30;i++){dayPasses(a);dayPasses(b)}assert.deepEqual(a,b);
console.log('ok');
if(process.argv[2]){const S=newTown(+process.argv[2]);for(let i=0;i<41;i++){const p=dayPasses(S);if(i>=22)console.log('D'+p.d,p.e.filter(e=>e.s>3).map(e=>e.h+' :: '+e.b).join('\n    '))}}
