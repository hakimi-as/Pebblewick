// Pebblewick's story rules. No drawing here; state is plain JSON so it can be saved.
const PEOPLE = {
 odo:{n:'Odo',f:'Odo Marsh',job:'goose farmer',p:['he','him','his'],t:'proud',item:'prize goose',lost:'The geese are in charge of themselves',prank:'let six geese into B’s bedroom'},
 fenn:{n:'Fenn',f:'Fenn Crumb',job:'baker',p:['he','him','his'],t:'sneaky',item:'best rolling pin',lost:'There is no bread, and people are eyeing the ducks',prank:'sold B a loaf with a smaller loaf inside and refused to explain'},
 mira:{n:'Mira',f:'Mira Tide',job:'fisher',p:['she','her','her'],t:'dreamy',item:'lucky net',lost:'The town has no fish',prank:'posted a haddock through B’s letterbox'},
 bram:{n:'Bram',f:'Bram Holt',job:'blacksmith',p:['he','him','his'],t:'shy',item:'good hammer',lost:'Every hinge in town now squeaks',prank:'moved B’s door handle to the hinge side'},
 tilda:{n:'Tilda',f:'Tilda Brew',job:'innkeeper',p:['she','her','her'],t:'nosy',item:'silver ladle',lost:'The inn is self-service, and the self is not good at it',prank:'served B soup with a fork'},
 pim:{n:'Pim',f:'Pim Parcel',job:'postie',p:['they','them','their'],t:'trusting',item:'left boot',lost:'Nobody has had any post, and several people say they prefer it',prank:'delivered B’s letter one word at a time'},
 agnes:{n:'Agnes',f:'Agnes Inkwell',job:'newspaper editor',p:['she','her','her'],t:'sharp',item:'letter Q from the printing press',lost:'This page was laid out by a goose',prank:'printed B’s real age'},
 quill:{n:'Quill',f:'Mayor Quill',job:'mayor',p:['he','him','his'],t:'pompous',item:'ceremonial hat',lost:'The town has no mayor. It took two days for anyone to notice',prank:'named a puddle after B'},
 sorrel:{n:'Sorrel',f:'Sorrel Fennimore',job:'herbalist',p:['she','her','her'],t:'honest',item:'favourite fern',lost:'Everyone has the same cough',prank:'gave B a tea that turns the tongue blue'},
 wick:{n:'Wick',f:'Wick Lampley',job:'lighthouse keeper',p:['he','him','his'],t:'jealous',item:'brass telescope',lost:'With no light, two boats have parked in the turnips',prank:'aimed the lighthouse at B’s pillow all night'}
};
const IDS = Object.keys(PEOPLE);
const HOBBIES = [['poet','poetry','has written four poems, all about soup'],['magician','magic','has made one coin disappear and cannot get it back'],['detective','detective work','has solved nothing but bought a magnifying glass'],['opera singer','opera','rehearses at dawn'],['philosopher','philosophy','asked a gate why, for an hour']];
const LAWS = ['whistling after supper','hats taller than the mayor’s','sighing in public','soup without a licence','walking backwards downhill','waving at boats'];
const SMALL = [
 ['Turnip resembles mayor','A turnip on the market stall looks a great deal like Mayor Quill. The turnip has declined to comment.'],
 ['Clock now correct twice daily','The town hall clock has stopped. Bram says this makes it more accurate than before.'],
 ['Goose elected to nothing','Rumours that a goose has joined the council are false. It was only visiting.'],
 ['Fog arrives, leaves','Nobody saw it go.'],
 ['Bench now available','The bench by the stairs is free after Pim finally stood up.'],
 ['Boat renamed again','Mira’s boat is now called Probably Fine.'],
 ['Suspicious cheese','A cheese was found on the stairs. Tilda says to leave it where it is.'],
 ['Echo reported','Wick shouted hello from the lighthouse and got an answer. He is choosing not to look into it.'],
 ['Bread shaped like bread','After last week’s swan, Fenn has returned to classic shapes.'],
 ['Fern doing well','Sorrel’s second-favourite fern has a new leaf and a new attitude.'],
 ['Correction','Yesterday’s paper said Bram was “hot-headed”. This should have read “near the forge”.'],
 ['Duck returns library book','It was nine years late. The fine has been waived.']
];
const cap = s => s[0].toUpperCase()+s.slice(1);

function newTown(seed){
 const S={r:seed>>>0,day:0,wx:'clear',rel:{},why:{},mem:{},cd:{},crime:null,love:null,wed:[],off:null,law:null,mail:null,lastMail:-9,papers:[],used:[]};
 for(const a of IDS){S.rel[a]={};S.mem[a]=[];for(const b of IDS)if(a!=b)S.rel[a][b]=Math.round(rnd(S)*70-28)}
 return S;
}
function rnd(S){S.r=(S.r+0x6D2B79F5)>>>0;let t=S.r;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const pick=(S,a)=>a[Math.floor(rnd(S)*a.length)];
function bump(S,a,b,n,why){if(a==b)return;S.rel[a][b]=Math.max(-100,Math.min(100,S.rel[a][b]+n));if(why)S.why[a+'>'+b]={t:why,d:S.day,good:n>0}}
const others=(...x)=>IDS.filter(i=>!x.includes(i));
const best=(S,a,set=others(a))=>[...set].sort((x,y)=>S.rel[a][y]-S.rel[a][x])[0];
const worst=(S,a,set=others(a))=>[...set].sort((x,y)=>S.rel[a][x]-S.rel[a][y])[0];
const mutual=(S,a,b)=>(S.rel[a][b]+S.rel[b][a])/2;
const grudge=(S,a,b)=>{const w=S.why[a+'>'+b];return w&&!w.good?w.t:null};
const spouse=(S,a)=>{const w=S.wed.find(w=>w.includes(a));return w&&w.find(x=>x!=a)};
const wasOwn=i=>PEOPLE[i].n+'’s '+PEOPLE[i].item;

function solve(S,E,how){
 const c=S.crime,V=PEOPLE[c.v],C=PEOPLE[c.c];let b=`${how} It was ${C.n} all along, who ${c.motive}.`;
 if(c.accused&&c.accused!=c.c){const A=PEOPLE[c.accused];
  if(['proud','pompous','jealous'].includes(V.t)){b+=` ${V.n} has been asked to apologise to ${A.n} and is “looking into it”.`;bump(S,c.accused,c.v,-15,'the apology that never came')}
  else{b+=` ${V.n} has apologised to ${A.n}, twice, with cake.`;bump(S,c.accused,c.v,30,'the apology cake');bump(S,c.v,c.accused,30,'how well the apology was taken')}}
 bump(S,c.v,c.c,-35,`the stolen ${V.item}`);
 E.push({s:10,h:`${C.n} took ${wasOwn(c.v)}`,b,who:[c.c,c.v],m:{[c.c]:`Was caught with ${wasOwn(c.v)}`,[c.v]:`Got ${V.p[2]} ${V.item} back`}});
 S.crime=null;S.cd.crime=S.day;
}
function letter(S,E){
 const {to,about,kind}=S.mail,T=PEOPLE[to],A=PEOPLE[about];S.mail=null;
 const wary=['sharp','proud','jealous'].includes(T.t);
 if(kind=='admire'){
  if(wary){bump(S,about,to,-10,'being questioned about a letter');E.push({s:12,h:`${T.n} reads private letter aloud in square`,b:`An unsigned letter said that ${A.n} admires ${T.n}. ${T.n} asked ${A.n} to confirm this in front of everyone. ${A.n} has gone home.`,who:[to,about],m:{[to]:'Got an unsigned letter and made it public',[about]:`Was embarrassed by ${T.n} in the square`}})}
  else{bump(S,to,about,35,'a certain letter');bump(S,about,to,18,'surprise flowers');E.push({s:12,h:`${T.n} brings flowers to ${A.n}, blames “a letter”`,b:`${T.n} received an unsigned letter and has been smiling ever since. ${A.n} did not write it, but has decided to keep the flowers.`,who:[to,about],m:{[to]:`Took flowers to ${A.n}`,[about]:`Got flowers from ${T.n}`}})}
 }else if(kind=='blame'){
  bump(S,to,about,-20,'what the letter said');
  if(S.crime&&S.crime.c==about){solve(S,E,`Acting on an unsigned letter, ${T.n} looked in ${A.n}’s cellar and found the missing ${PEOPLE[S.crime.v].item}.`);E[E.length-1].s=13}
  else{if(S.crime&&to!=S.crime.c&&about!=S.crime.v)S.crime.bel[to]=about;bump(S,about,to,-25,'the cellar search');E.push({s:12,h:`${T.n} searches ${A.n}’s cellar, finds cellar`,b:`After an unsigned letter, ${T.n} spent two hours looking through ${A.n}’s cellar. ${T.p[0]=='they'?'They':cap(T.p[0])} found turnips, a chair and no crime. ${A.n} would like the turnips put back in order.`,who:[to,about],m:{[to]:`Searched ${A.n}’s cellar`,[about]:`Had a cellar searched by ${T.n}`}})}
 }else{bump(S,to,about,25,'the soup visit');bump(S,about,to,30,'the soup visit');E.push({s:12,h:`${T.n} turns up at ${A.n}’s door with soup`,b:`Nobody asked for the soup. An unsigned letter had said ${A.n} could use a friend. They talked until the candle went out, and ${A.n} has kept the bowl.`,who:[to,about],m:{[to]:`Took soup to ${A.n}`,[about]:`Had a good evening with ${T.n}`}})}
}
function dayPasses(S){
 S.day++;const E=[],D=S.day,due=(k,n)=>D-(S.cd[k]??-9)>=n;
 S.wx=pick(S,['clear','clear','clear','cloudy','cloudy','rain']);
 for(let i=0;i<8;i++){const a=pick(S,IDS),b=pick(S,others(a)),n=rnd(S)<.58?4:-4;bump(S,a,b,n);bump(S,b,a,n)}
 if(S.mail)letter(S,E);
 // theft, gossip, accusation, truth
 const c=S.crime;
 if(c){const age=D-c.d,V=PEOPLE[c.v];
  for(const x of IDS)if(!c.bel[x]&&x!=c.c&&rnd(S)<.38){const teller=pick(S,Object.keys(c.bel));let who=rnd(S)<.25?worst(S,x,others(x,c.v)):c.bel[teller];if(who==x)who=worst(S,x,others(x,c.v));c.bel[x]=who}
  const tally={};for(const x in c.bel)tally[c.bel[x]]=(tally[c.bel[x]]||0)+1;const top=Object.keys(tally).sort((a,b)=>tally[b]-tally[a])[0],n=tally[top],P=PEOPLE[top];
  if(age>=5&&(rnd(S)<.45||age>8)){const f=pick(S,others(c.c,c.v));solve(S,E,pick(S,[`${PEOPLE[f].n} found the missing ${V.item} under a blanket marked “not a ${V.item}”.`,`The mystery ended when ${PEOPLE[f].n} opened the wrong cupboard.`,`Unable to sleep, someone confessed to ${PEOPLE[f].n} at four in the morning.`]))}
  else if(age>=3&&!c.accused){const s=c.bel[c.v],Q=PEOPLE[s];c.accused=s;
   if(s==c.c&&rnd(S)<.5)solve(S,E,`${V.n} asked one direct question and got one very long answer.`);
   else{bump(S,c.v,s,-25);bump(S,s,c.v,-30,`being accused over the ${V.item}`);E.push({s:9,h:`${V.n} accuses ${Q.n} in front of everyone`,b:`${V.n} pointed at ${Q.n} for almost a minute. ${Q.n} denies taking the ${V.item} and says ${V.n} has “the manners of a wet sock”.`,who:[c.v,s],m:{[c.v]:`Accused ${Q.n} in public`,[s]:`Was accused by ${V.n}`}})}}
  else if(age>=1&&n>1&&age!=c.said){c.said=age;const tale=[`was seen near the scene “looking like ${P.n}”`,`was seen carrying something ${V.item.split(' ').pop()}-shaped`,`owns a whole room of stolen things`,`has done this before, in another town, under another name`,`may in fact be three people`][Math.min(4,c.twist++)];
   E.push({s:6+n/3,h:`${n} villagers now blame ${P.n}`,b:`The search for ${wasOwn(c.v)} goes on. The latest version of the story is that ${P.n} ${tale}. ${['This paper has checked, and found the story very enjoyable.','Three people swear to it. None of them were there.','It was better than yesterday’s version, so we printed it.'][D%3]}`,who:[top,c.v],m:{[top]:`Heard a rumour about ${top==c.c?'the theft. It was true':P.p[2]==='their'?'themself':P.p[1]+'self'}`}})}
 }else if(due('crime',3)&&rnd(S)<.5){const v=pick(S,IDS.filter(i=>i!=S.lastV));let set=others(v),x=rnd(S)<.6?worst(S,pick(S,[v]),set):pick(S,set);const angry=[...set].sort((a,b)=>S.rel[a][v]-S.rel[b][v])[0];x=rnd(S)<.5?angry:x;
  const g=grudge(S,x,v),V=PEOPLE[v];let s=rnd(S)<.7?worst(S,v):pick(S,set);const r=grudge(S,v,s);S.lastV=v;
  S.crime={v,c:x,d:D,bel:{[v]:s},twist:0,accused:null,motive:g?`was still upset about ${g}`:pick(S,['only meant to borrow it, and then it got awkward','wanted to see if anyone would notice','thought it looked lonely'])};
  E.push({s:9,h:`${wasOwn(v)} is missing`,b:`It was there at bedtime and gone by breakfast. ${V.n} suspects ${PEOPLE[s].n}, ${r?`mainly because of ${r}`:`mainly because of ${PEOPLE[s].p[2]} walk`}. ${PEOPLE[s].n} says ${PEOPLE[s].p[0]} ${PEOPLE[s].p[0]=='they'?'were':'was'} asleep, “and good at it”.`,who:[v,s],m:{[v]:`Lost ${V.p[2]} ${V.item}`,[s]:`Became ${V.n}’s main suspect`}})}
 // love
 if(S.love){const l=S.love,[a,b]=l.p,A=PEOPLE[a],B=PEOPLE[b],age=D-l.d;
  if(mutual(S,a,b)<0){E.push({s:8,h:`${A.n} and ${B.n} part ways`,b:`The two now walk on opposite sides of the street, which is difficult, as there is only one street. ${grudge(S,a,b)?`Friends say it began with ${grudge(S,a,b)}.`:'Neither will say why.'}`,who:[a,b],m:{[a]:`Parted from ${B.n}`,[b]:`Parted from ${A.n}`}});S.love=null;S.cd.love=D}
  else if(age>=9){S.wed.push([a,b]);bump(S,a,b,30,'the wedding');bump(S,b,a,30,'the wedding');const w=worst(S,a,others(a,b));E.push({s:11,h:`${A.n} and ${B.n} are married`,b:`The whole town came. ${PEOPLE[w].n} was seated behind a pillar by request. The geese sang, or at least did not stop.`,who:[a,b],m:{[a]:`Married ${B.n}`,[b]:`Married ${A.n}`}});S.love=null;S.cd.love=D}
  else if(age>=4&&!l.j){l.j=1;const j=a!='wick'&&b!='wick'?'wick':pick(S,others(a,b)),J=PEOPLE[j];bump(S,j,b,-22,`${B.n} walking with ${A.n}`);E.push({s:7,h:`${J.n} “completely fine” about ${A.n} and ${B.n}`,b:`${J.n} said so nine times without being asked, then went to look at the sea.`,who:[j,a],m:{[j]:`Felt left out by ${A.n} and ${B.n}`}})}
  else{bump(S,a,b,5);bump(S,b,a,5)}
 }else if(S.wed.length<2&&due('love',6)&&rnd(S)<.45){let m=null;for(const a of IDS)for(const b of IDS)if(a<b&&!spouse(S,a)&&!spouse(S,b)&&(!m||mutual(S,a,b)>mutual(S,...m)))m=[a,b];
  if(m&&mutual(S,...m)>12){const[a,b]=m,A=PEOPLE[a],B=PEOPLE[b];S.love={p:m,d:D};bump(S,a,b,15,'a slow walk home');bump(S,b,a,15,'a slow walk home');E.push({s:8,h:`${A.n} and ${B.n} seen walking slowly`,b:`The walk from the inn takes four minutes. Last night it took ${A.n} and ${B.n} an hour and a half. They say there were “a lot of stars to get through”.`,who:[a,b],m:{[a]:`Walked home slowly with ${B.n}`,[b]:`Walked home slowly with ${A.n}`}})}}
 // a villager tries another life
 if(S.off){const o=S.off,X=PEOPLE[o.x],h=HOBBIES[o.h],age=D-o.d;
  if(age==2){const y=pick(S,others(o.x));bump(S,y,o.x,-14,`${X.n}’s ${h[1]} phase`);E.push({s:7,h:`${X.n} still ${/^[aeiou]/.test(h[0])?'an':'a'} ${h[0]}. Town suffering`,b:`${X.lost}. ${PEOPLE[y].n} has asked ${X.n} to come back to work. ${X.n} ${h[2]}.`,who:[o.x,y],m:{[o.x]:`Ignored a complaint from ${PEOPLE[y].n}`}})}
  else if(age>=5){E.push({s:7,h:`${X.n} gives up ${h[1]}, returns to work`,b:`“It was always inside me,” said ${X.n}, “and I think it should stay there.” The town has agreed to say it was good.`,who:[o.x],m:{[o.x]:`Gave up ${h[1]}`}});S.off=null;S.cd.off=D}
 }else if(due('off',6)&&rnd(S)<.3){const x=rnd(S)<.35?'mira':pick(S,IDS),h=Math.floor(rnd(S)*HOBBIES.length),X=PEOPLE[x];S.off={x,h,d:D};E.push({s:8,h:`${X.n} quits to become ${/^[aeiou]/.test(HOBBIES[h][0])?'an':'a'} ${HOBBIES[h][0]}`,b:`The former ${X.job} made the announcement from a barrel. ${X.lost}.`,who:[x],m:{[x]:`Quit to try ${HOBBIES[h][1]}`}})}
 // weekly contest, judged unfairly
 if(D%7==0){const k=pick(S,['pie contest','big vegetable show','goose race','hat competition']),j=pick(S,IDS),r=others(j).map(x=>[rnd(S),x]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]),w=best(S,j,r),l=pick(S,r.filter(x=>x!=w)),J=PEOPLE[j],W=PEOPLE[w],L=PEOPLE[l];bump(S,l,j,-20,`the ${k}`);bump(S,l,w,-12,`the ${k}`);bump(S,w,j,12,`the ${k}`);
  E.push({s:8,h:`${W.n} wins ${k}; ${L.n} demands recount`,b:`The judge, ${J.n}, ${S.rel[j][w]>30?`is a close friend of ${W.n} and says this “barely came up”`:`says it was fair and will not be taking questions`}. ${L.n} came last and has asked for the result to be weighed again.`,who:[w,l],m:{[w]:`Won the ${k}`,[l]:`Lost the ${k}`,[j]:`Judged the ${k}`}})}
 // storm
 if(due('storm',9)&&rnd(S)<.16){S.cd.storm=D;S.wx='storm';const v=pick(S,IDS),f=best(S,v),V=PEOPLE[v],F=PEOPLE[f],z=pick(S,others(v,f));bump(S,v,f,20,'the night of the storm');bump(S,v,z,-15,'the night of the storm');E.push({s:9,h:`Storm takes ${V.n}’s roof as far as the pier`,b:`${F.n} was there before the rain stopped, holding a ladder. ${PEOPLE[z].n} watched from a window and waved. ${V.n} has noted both of these things.`,who:[v,f],m:{[v]:'Lost a roof in the storm',[f]:`Helped ${V.n} after the storm`,[z]:`Waved at ${V.n} during the storm`}})}
 // law
 if(S.law){if(D-S.law.d>=3){E.push({s:5,h:`Mayor breaks own law, repeals it`,b:`Quill was caught ${S.law.t.startsWith('hats')?'wearing a taller hat than himself':S.law.t.startsWith('soup')?'with an unlicensed bowl':'in the act of '+S.law.t}. The law “has done its work” and is no more.`,who:['quill'],m:{quill:'Broke his own law'}});S.law=null;S.cd.law=D}}
 else if(due('law',8)&&rnd(S)<.2&&S.off?.x!='quill'){const t=pick(S,LAWS),x=pick(S,others('quill')),X=PEOPLE[x];S.law={t,d:D};bump(S,x,'quill',-18,'the ridiculous law');E.push({s:7,h:`Mayor bans ${t}`,b:`${X.n} was fined within the hour, and calls it “aimed at me, personally, by a small man”. The mayor says he is a normal height for a mayor.`,who:['quill',x],m:{quill:`Banned ${t}`,[x]:'Was fined by the mayor'}})}
 // feuds boil over or end
 if(due('feud',2)&&rnd(S)<.65){let m=null;for(const a of IDS)for(const b of IDS)if(a!=b&&a+b!=S.lastF&&grudge(S,a,b)&&(!m||S.rel[a][b]<S.rel[m[0]][m[1]]))m=[a,b];
  if(m&&S.rel[m[0]][m[1]]<-28){const[a,b]=m,A=PEOPLE[a],B=PEOPLE[b],g=grudge(S,a,b);S.cd.feud=D;S.lastF=a+b;const z=best(S,a,others(a,b).filter(x=>S.rel[b][x]>0));
   if(z&&S.rel[a][z]>10&&rnd(S)<.4){bump(S,a,b,55,'the long talk on the bench');bump(S,b,a,45,'the long talk on the bench');E.push({s:8,h:`${A.n} and ${B.n} share a bench`,b:`They had not spoken since ${g}. ${PEOPLE[z].n} sat them down, handed over one sandwich and left. It took an hour, but the sandwich was divided.`,who:[a,b],m:{[a]:`Made peace with ${B.n}`,[b]:`Made peace with ${A.n}`,[z]:`Got ${A.n} and ${B.n} talking`}})}
   else{const pr=A.prank.replace(/\bB\b/g,B.n);bump(S,b,a,-14,pr.startsWith('let')?'the goose incident':'the prank');bump(S,a,b,12);E.push({s:7.5,h:pick(S,[`${B.n} calls for calm after ${A.n} strikes`,`${A.n} v. ${B.n}: it’s getting worse`,`${B.n} “not laughing” at ${A.n}`]),b:`${A.n} ${pr}. The trouble goes back to ${g}. ${B.n} is said to be planning something.`,who:[a,b],m:{[a]:cap(pr),[b]:`Was the target of ${A.n}’s prank`}})}}}
 while(E.length<3){let i;if(S.used.length>=SMALL.length)S.used=S.used.slice(-3);do i=Math.floor(rnd(S)*SMALL.length);while(S.used.includes(i));S.used.push(i);E.push({s:rnd(S)*3,h:SMALL[i][0],b:SMALL[i][1],who:[],m:{}})}
 E.sort((a,b)=>b.s-a.s);
 for(const e of E)for(const x in e.m){S.mem[x].unshift({d:D,t:e.m[x]});S.mem[x].length=Math.min(S.mem[x].length,6)}
 const ads=[];if(S.crime)ads.push(`Lost: one ${PEOPLE[S.crime.v].item}. Reward: ${PEOPLE[S.crime.v].n} will stop talking about it.`);
 if(S.off)ads.push(`Wanted: ${PEOPLE[S.off.x].job}. Must not own a cape.`);if(S.law)ads.push(`Reminder: ${S.law.t} ${S.law.t.startsWith('hats')?'are':'is'} illegal.`);
 for(const t of ['For sale: goose. Reason: goose.','Free to a good home: opinions. Ask Tilda.','For hire: ladder. Bram not included.','Swap: two turnips for one honest answer.'])if(ads.length<2&&(D+t.length)%2==0)ads.push(t);
 if(!ads.length)ads.push('For sale: goose. Reason: goose.');
 const P={d:D,wx:S.wx,e:E.slice(0,4).map(({h,b,who,s})=>({h,b,who,s})),ads};S.papers.push(P);if(S.papers.length>90)S.papers.shift();
 return P;
}
if(typeof module!='undefined')module.exports={newTown,dayPasses,PEOPLE,IDS};
