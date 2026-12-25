// All pixel art is drawn in code. World is 640 x 270; the camera adds hills and sea on either side.
const UP=128,LOW=208,WH=270,STA=[222,UP],STB=[268,LOW];
const LOOK={
 odo:{s:'#e8b08a',h:'#c9c3b8',c:'#5d8f4a',a:'#f2d27a',hat:'straw'},fenn:{s:'#f3c9a5',h:'#8a4b2a',c:'#f7f1e6',a:'#ffffff',hat:'chef'},
 mira:{s:'#a86b45',h:'#2b2233',c:'#f2b52e',a:'#f2b52e',hat:'hood'},bram:{s:'#7a4a33',h:'#2a1d1d',c:'#6b4a3a',a:'#2a1d1d',hat:'beard'},
 tilda:{s:'#f0bd98',h:'#d0532f',c:'#a63d57',a:'#d0532f',hat:'bun'},pim:{s:'#f5d0b0',h:'#e0a83c',c:'#2f6fb5',a:'#2f6fb5',hat:'cap'},
 agnes:{s:'#c98c62',h:'#e9e4ee',c:'#39335c',a:'#57c3a4',hat:'visor'},quill:{s:'#f1b9a0',h:'#7a6a63',c:'#7b2f4d',a:'#26203a',hat:'top'},
 sorrel:{s:'#8d5a3c',h:'#4a2f55',c:'#3f9c7f',a:'#ff8fa0',hat:'flower'},wick:{s:'#edc4a8',h:'#55606e',c:'#27506b',a:'#e4523b',hat:'beanie'}};
const PLACE={ // x, street, door x
 odo:[52,UP],sorrel:[148,UP],quill:[318,UP],agnes:[418,UP],pim:[498,UP],wick:[590,UP],bram:[48,LOW],tilda:[150,LOW],fenn:[326,LOW],mira:[490,LOW],square:[372,UP],market:[408,LOW],pier:[572,LOW]};
let NIGHT=0; // 0 to 1: tints moving things so they match the dark town
const R=(g,c,x,y,w,h)=>{g.fillStyle=NIGHT&&c[0]=='#'&&c.length==7?mix(c,'#141c4c',NIGHT):c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const shade=(c,k)=>{const n=parseInt(c.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return'#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')};
const WINS=[]; // lit at night: x,y,w,h
function win(g,x,y,w=8,h=10,sh){R(g,'#4a3040',x-1,y-1,w+2,h+2);R(g,'#8fd0d8',x,y,w,h);R(g,'#c9f0ec',x,y,w,2);R(g,'#4a3040',x+w/2-.5,y,1,h);R(g,'#fff3dc',x-2,y+h+1,w+4,2);
 if(sh){R(g,sh,x-5,y-1,3,h+2);R(g,sh,x+w+2,y-1,3,h+2)}WINS.push([x,y,w,h])}
function door(g,x,b,c,w=11,h=20){R(g,'#4a3040',x-1,b-h-1,w+2,h+1);R(g,c,x,b-h,w,h);R(g,shade(c,-.25),x+w-3,b-h,3,h);R(g,'#ffe08a',x+w-4,b-9,2,2)}
function wall(g,x,b,w,h,c,tex){R(g,c,x,b-h,w,h);R(g,shade(c,.3),x,b-h,3,h);R(g,shade(c,-.2),x+w-6,b-h,6,h);R(g,shade(c,-.32),x,b-4,w,4);
 if(tex=='brick')for(let j=0;j<h-6;j+=5)for(let i=(j%2)*5+3;i<w-9;i+=13)R(g,shade(c,-.12),x+i,b-h+j+2,5,1);
 if(tex=='wood')for(let j=6;j<h;j+=6)R(g,shade(c,-.16),x,b-h+j,w,1);
 if(tex=='beam'){for(const i of[0,w/2-1,w-3])R(g,'#5b3a34',x+i,b-h,3,h);R(g,'#5b3a34',x,b-h/2-1,w,3)}}
function roof(g,x,y,w,h,c){for(let i=0;i<h;i++){const k=Math.round(i*(w/2-7)/h),r=i%4==3;R(g,r?shade(c,-.2):c,x-4+(h-i)*0+((w/2-7)-k)*.55,y+i,w+8-((w/2-7)-k)*1.1,1)}
 for(let j=0;j<h;j+=4)for(let i=6+(j%8);i<w-2;i+=9)R(g,shade(c,-.28),x+i,y+j+1,1,3);R(g,shade(c,.35),x+w*.14,y,w*.6,1);R(g,shade(c,-.45),x-4,y+h,w+8,2)}
function chimney(g,x,y,h=14){R(g,'#8b5a55',x,y,8,h);R(g,'#6c4248',x+5,y,3,h);R(g,'#d9a79a',x-1,y,10,3)}
function sign(g,x,y,f){R(g,'#4a3040',x,y,12,1);R(g,'#4a3040',x+10,y,1,3);R(g,'#4a3040',x+3,y+3,13,12);R(g,'#ffe9b8',x+4,y+4,11,10);f(x+5,y+5)}
function tree(g,x,b,c='#3f8f5a',s=1){R(g,'#6b4338',x-2,b-14*s,4,14*s);for(const[a,y,w,h]of[[-11,-34,22,16],[-14,-28,28,9],[-7,-39,14,8]])R(g,shade(c,-.22),x+a*s,b+y*s+2,w*s,h*s);for(const[a,y,w,h]of[[-11,-34,18,13],[-13,-28,20,6],[-7,-39,11,7]])R(g,c,x+a*s,b+y*s,w*s,h*s);for(const[a,y]of[[-7,-32],[1,-36],[-2,-26],[5,-29]])R(g,shade(c,.3),x+a*s,b+y*s,3,2)}
function lamp(g,x,b){R(g,'#3a3148',x,b-26,2,26);R(g,'#3a3148',x-2,b-2,6,2);R(g,'#3a3148',x-3,b-34,8,2);R(g,'#ffe9a8',x-2,b-32,6,6);WINS.push([x-2,b-32,6,6,1])}
function town(g){ // everything that never moves
 for(let x=-420;x<1060;x+=1){const y=78+Math.round(14*Math.sin(x/71)+7*Math.sin(x/29+2));R(g,'#7fc08a',x,y,1,60);if(x%23==0)R(g,'#62a878',x,y+6,9,3);if(x%37==0)R(g,'#a5d79a',x,y+3,12,2)}
 for(let x=-410;x<1060;x+=1){const y=100+Math.round(6*Math.sin(x/43+1)+4*Math.sin(x/17));R(g,'#4f9f73',x,y,1,40)}
 for(const x of[-380,-330,-270,-215,-160,-104,-52,-14,664,712,770,826,890,960,1020])tree(g,x,UP,x%4?'#3f8f5a':'#2f7f62',x%3?1:.8);
 // upper street and stone terrace
 R(g,'#e8c9a0',-420,UP,1480,6);R(g,'#fbe6c2',-420,UP,1480,2);R(g,'#8d7f98',-420,UP+6,1480,LOW-UP-6);R(g,'#6f6280',-420,UP+6,1480,4);
 for(let j=0;j<9;j++)for(let i=-420+(j%2)*9;i<1060;i+=19){R(g,(i*7+j*13)%5<2?'#9a8ca4':'#83758f',i,UP+11+j*8,17,6);R(g,'#aa9db2',i,UP+11+j*8,17,1)}
 for(const[x,y,w]of[[-90,140,40],[84,136,18],[276,142,16],[440,138,30],[640,144,60],[-250,150,50],[820,138,40]])for(let i=0;i<w;i+=3){const l=6+(i*13+x*x)%22;R(g,'#3f8f5a',x+i,y-6,3,l);R(g,'#62b173',x+i,y-6,2,3)}
 // goose farm
 wall(g,22,UP,54,30,'#d9563f','wood');roof(g,22,UP-52,54,22,'#7a4a55');R(g,'#fff3dc',38,UP-24,22,24);R(g,'#8d3230',40,UP-22,18,22);for(let i=0;i<18;i++){R(g,'#fff3dc',40+i,UP-22+i*1.2,2,2);R(g,'#fff3dc',57-i,UP-22+i*1.2,2,2)}win(g,45,UP-40,8,7);for(let x=78;x<112;x+=7){R(g,'#fff3dc',x,UP-10,3,10)}R(g,'#fff3dc',78,UP-7,34,2);
 // herbalist
 wall(g,124,UP,34,32,'#f0dcb4','beam');roof(g,124,UP-50,34,18,'#4d9a86');door(g,143,UP,'#7a4a7a');win(g,129,UP-25,8,10);R(g,'#dff5ee',158,UP-26,30,26);for(let i=158;i<190;i+=7)R(g,'#ffffff',i,UP-26,1,26);R(g,'#8cc9b8',158,UP-13,30,1);for(let i=0;i<13;i++)R(g,i%4?'#c3ebe2':'#fff',158+i,UP-26-i*.7,30-i*1.6,1);for(const[a,c]of[[161,'#ff8fa0'],[168,'#ffd35c'],[175,'#ff8fa0'],[182,'#c78be0']]){R(g,'#3f8f5a',a,UP-9,3,9);R(g,c,a-1,UP-12,5,4)}
 // town hall
 wall(g,286,UP,66,40,'#f6d9cf');roof(g,286,UP-56,66,16,'#d9563f');wall(g,308,UP-40,22,36,'#ffe9dc');for(let i=0;i<16;i++)R(g,i%4==3?'#a63d3a':'#d9563f',306+i*.75,UP-76-16+(16-i)-0,26-i*1.5,1);R(g,'#4a3040',318,UP-104,1,12);R(g,'#ffd35c',319,UP-104,7,4);
 R(g,'#4a3040',313,UP-70,12,12);R(g,'#fffaf0',314,UP-69,10,10);R(g,'#4a3040',318,UP-67,1,5);R(g,'#4a3040',318,UP-63,4,1);door(g,312,UP,'#2f7f8a',14,22);R(g,'#fff',308,UP-24,2,24);R(g,'#fff',328,UP-24,2,24);R(g,'#fff',306,UP-27,26,3);for(const x of[292,336])win(g,x,UP-28,8,14);
 // square: fountain and tree
 tree(g,364,UP,'#f08a7a');R(g,'#cfc3d8',374,UP-6,22,6);R(g,'#ebe3f0',373,UP-8,24,2);R(g,'#bfeaf0',376,UP-7,18,2);R(g,'#cfc3d8',384,UP-16,3,10);R(g,'#ebe3f0',380,UP-17,11,2);
 // newspaper
 wall(g,402,UP,48,42,'#c97f8f','brick');R(g,'#7b3f58',399,UP-46,54,5);R(g,'#96526b',402,UP-49,48,3);door(g,433,UP,'#39335c');win(g,407,UP-20,18,12);win(g,407,UP-37,8,9);win(g,421,UP-37,8,9);win(g,436,UP-37,8,9);sign(g,449,UP-32,(x,y)=>{R(g,'#4a3040',x,y,9,1);R(g,'#4a3040',x,y+2,4,5);R(g,'#4a3040',x+5,y+2,4,1);R(g,'#4a3040',x+5,y+4,4,1);R(g,'#4a3040',x+5,y+6,4,1)});
 // post office
 wall(g,480,UP,42,30,'#8fc4e0','wood');roof(g,480,UP-48,42,18,'#2f6fb5');door(g,493,UP,'#e4523b');win(g,508,UP-22,8,10);R(g,'#e4523b',483,UP-14,7,14);R(g,'#ff8468',483,UP-14,7,3);R(g,'#4a3040',484,UP-10,5,1);sign(g,521,UP-28,(x,y)=>{R(g,'#fff',x,y+1,9,7);R(g,'#e4523b',x,y+1,1,1);R(g,'#e4523b',x+8,y+1,1,1);R(g,'#e4523b',x+2,y+3,5,1);R(g,'#e4523b',x+4,y+4,1,1)});
 // lighthouse
 for(let i=0;i<78;i++){const w=22-i*.12;R(g,Math.floor(i/13)%2?'#fff6ea':'#e4523b',604-w/2,UP-i,w,1);R(g,Math.floor(i/13)%2?'#d9c5c9':'#a93436',604+w/2-6,UP-i,6,1)}R(g,'#3a3148',594,UP-81,21,3);R(g,'#ffe9a8',598,UP-92,13,11);R(g,'#3a3148',604,UP-92,1,11);R(g,'#3a3148',596,UP-95,17,3);R(g,'#e4523b',599,UP-99,11,4);R(g,'#e4523b',603,UP-102,3,3);WINS.push([598,UP-92,13,11,1]);door(g,599,UP,'#3a3148',10,17);win(g,601,UP-50,5,7);wall(g,574,UP,20,20,'#fff0dc');R(g,'#e4523b',571,UP-24,25,4);win(g,580,UP-14,8,8);
 lamp(g,204,UP);lamp(g,466,UP);lamp(g,548,UP);
 // stairs
 for(let i=0;i<16;i++){const x=STA[0]+i*2.9,y=UP+i*5;R(g,'#5f5270',x-9,y+5,24,WH);}R(g,'#8d7f98',STA[0]-9,LOW-1,70,1);for(let i=0;i<16;i++){const x=STA[0]+i*2.9,y=UP+i*5;R(g,'#f3dcc0',x-9,y,22,3);R(g,'#b99aa6',x-9,y+3,22,2)}
 // lower street, quay wall
 R(g,'#d8b492',-420,LOW,1480,9);R(g,'#f6d9b4',-420,LOW,1480,2);for(let i=-420;i<1060;i+=11)R(g,'#c09a80',i+(i%3),LOW+4,6,1);R(g,'#6f6280',-420,LOW+9,1480,9);R(g,'#8d7f98',-420,LOW+9,1480,2);for(let i=-420;i<1060;i+=16)R(g,'#564a68',i,LOW+11,1,7);
 // forge
 wall(g,18,LOW,60,36,'#8a7f95','brick');roof(g,18,LOW-58,60,22,'#4a4560');chimney(g,60,LOW-72,22);R(g,'#2d2438',24,LOW-24,24,24);R(g,'#ff8a3c',28,LOW-9,16,6);R(g,'#ffd35c',32,LOW-8,8,4);WINS.push([28,LOW-12,16,9,1]);win(g,58,LOW-26,9,10);R(g,'#3a3148',82,LOW-10,12,4);R(g,'#3a3148',86,LOW-6,4,6);
 // inn
 wall(g,108,LOW,84,56,'#ffe3b0','beam');roof(g,108,LOW-80,84,24,'#a63d57');chimney(g,122,LOW-92,20);door(g,144,LOW,'#7a3f3a',13,22);for(const x of[118,172])win(g,x,LOW-23,10,13,'#a63d57');for(const x of[116,145,173])win(g,x,LOW-49,9,12);R(g,'#ff8fa0',115,LOW-35,12,2);R(g,'#ff8fa0',172,LOW-35,12,2);sign(g,191,LOW-38,(x,y)=>{R(g,'#e0902c',x+1,y+2,5,6);R(g,'#fff',x+1,y,5,2);R(g,'#e0902c',x+6,y+3,2,3)});
 // bakery
 wall(g,296,LOW,58,38,'#ffc3a8');roof(g,296,LOW-60,58,22,'#e07a4a');chimney(g,338,LOW-73,20);door(g,336,LOW,'#8a4b2a');win(g,302,LOW-22,26,13);for(let i=0;i<32;i++)R(g,Math.floor(i/4)%2?'#fff':'#e4523b',299+i,LOW-28,1,6);for(const x of[304,312,320]){R(g,'#c97a35',x,LOW-13,6,4);R(g,'#eeb064',x+1,LOW-13,4,1)}sign(g,353,LOW-32,(x,y)=>{R(g,'#c97a35',x+1,y+3,7,4);R(g,'#eeb064',x+1,y+2,7,2)});
 // market stall
 R(g,'#6b4338',390,LOW-24,2,24);R(g,'#6b4338',424,LOW-24,2,24);for(let i=0;i<42;i++)R(g,Math.floor(i/6)%2?'#fff6ea':'#2fa39a',387+i,LOW-31,1,8+(Math.floor(i/6)%2));R(g,'#9a6248',388,LOW-11,40,11);R(g,'#7c4b3c',388,LOW-3,40,3);for(let i=0;i<6;i++)R(g,['#e4523b','#f2b52e','#8fbf4a'][i%3],390+i*6,LOW-14,5,3);
 // fish shack and pier
 wall(g,462,LOW,52,30,'#5fb0b8','wood');roof(g,462,LOW-46,52,16,'#e8dccb');door(g,484,LOW,'#f2b52e');win(g,468,LOW-22,9,9);win(g,500,LOW-22,8,9);sign(g,513,LOW-28,(x,y)=>{R(g,'#2f7f8a',x+1,y+2,6,4);R(g,'#2f7f8a',x+7,y+1,2,6);R(g,'#fff',x+2,y+3,1,1)});
 R(g,'#9a6248',530,LOW+1,112,5);R(g,'#c98a5e',530,LOW,112,2);for(let x=534;x<642;x+=18)R(g,'#6b4338',x,LOW+6,4,34);for(let x=530;x<642;x+=8)R(g,'#7c4b3c',x,LOW+2,1,4);
 for(const[x,w]of[[524,10],[618,9]]){R(g,'#a86b45',x,LOW-9,w,9);R(g,'#7c4b3c',x,LOW-6,w,1)}
 lamp(g,98,LOW);lamp(g,284,LOW);lamp(g,444,LOW);lamp(g,606,LOW);
 for(const x of[-390,-345,-260,-170,-90,-40,660,740,850,960])tree(g,x,LOW,x%4?'#3f9466':'#f08a7a',1);
 for(const x of[-300,-120,700,900])lamp(g,x,LOW);
}
function hat(g,t,L,x,y,w){const u=w/6,r=(c,a,b,d,e)=>R(g,c,x+a*u,y+b*u,Math.max(1,d*u),Math.max(1,e*u)),{h,a}=L; // x,y is the head's top-left
 r(h,0,0,6,1.4);r(h,0,0,1,3);
 if(t=='straw'){r(a,-1.6,0,9.2,1);r(a,.6,-1.7,4.8,1.8);r('#d0532f',.6,-.4,4.8,.6)}
 if(t=='chef'){r(a,.2,-1.2,5.6,1.6);r(a,-.5,-3.2,7,2.3);r('#e3dbe6',4.6,-2.8,1.6,3)}
 if(t=='hood'){r(a,-.8,-1,7.6,1.8);r(a,-.8,0,1.4,5);r(a,5.4,0,1.2,5);r(shade(a,-.18),5.6,-.6,1.1,5.6)}
 if(t=='beard'){r(h,0,3.7,6,2.6);r(h,.8,6.2,4.4,1)}
 if(t=='bun'){r(h,1.4,-2.2,3.2,2.3);r(h,-.5,.6,1.2,3.6);r(h,5.4,.6,1.1,3.6)}
 if(t=='cap'){r(a,0,-1.1,6,1.7);r(shade(a,-.3),2.6,.5,5,.7);r('#ffd35c',2.6,-.8,1,.9)}
 if(t=='visor'){r(h,-.4,-.7,6.8,1.6);r(h,-.5,.7,1.1,4.2);r(h,5.5,.7,1,4.2);r(a,.2,.9,7,.9)}
 if(t=='top'){r(a,-1,-.4,8,1);r(a,.5,-4,5,3.8);r('#d0532f',.5,-1.3,5,.8)}
 if(t=='flower'){r(h,-.7,-.4,7.4,1.8);r(h,-.8,1,1.4,5);r(h,5.4,1,1.3,5);r(a,4.6,-1.1,2,2);r('#ffd35c',5.2,-.5,.8,.8)}
 if(t=='beanie'){r(a,0,-1.3,6,1.8);r(shade(a,-.25),-.2,.1,6.4,.8);r('#fff',2.4,-2.3,1.3,1.1)}}
function person(g,id,x,y,f,dir,sel){const L=LOOK[id],b=f%2;x=Math.round(x)-4;y=Math.round(y);
 R(g,'rgba(40,20,60,.28)',x-1,y-1,10,2);R(g,'#3a2a3a',x+(b?0:1),y-4,3,4);R(g,'#3a2a3a',x+(b?5:4),y-4,3,b?3:4);
 const o=b?1:0;R(g,L.c,x,y-11-o,8,8);R(g,shade(L.c,-.22),dir>0?x:x+6,y-11-o,2,8);R(g,shade(L.c,.25),x+2,y-11-o,3,1);R(g,L.s,dir>0?x+6:x,y-6-o,2,2);
 if(id=='fenn')R(g,'#d9cfd8',x+2,y-9-o,4,6);if(id=='pim')R(g,'#a86b45',x+(dir>0?-1:6),y-8-o,4,5);if(id=='bram')R(g,'#d9a066',x+2,y-8-o,4,5);
 R(g,L.s,x+1,y-17-o,6,6);hat(g,L.hat,L,x+1,y-17-o,6);R(g,'#2b1a2e',x+(dir>0?4:2),y-14-o,1,1);R(g,'#2b1a2e',x+(dir>0?6:4),y-14-o,1,1);
 if(sel){const a=y-31;R(g,'#fff',x+1,a,7,2);R(g,'#fff',x+2,a+2,5,1);R(g,'#fff',x+3,a+3,3,1);R(g,'#fff',x+4,a+4,1,1)}}
function portrait(g,id,bg,mood=0,X=0,flip){const L=LOOK[id];g.save();g.translate(X,0);if(flip){g.translate(32,0);g.scale(-1,1)}
 if(bg)R(g,bg,0,0,32,32);R(g,L.c,5,25,22,7);R(g,shade(L.c,.22),5,25,22,1);R(g,shade(L.c,-.2),22,25,5,7);R(g,shade(L.s,-.2),13,22,6,4);R(g,L.s,9,10,14,14);R(g,shade(L.s,-.12),20,10,3,14);R(g,shade(L.s,.2),10,14,2,3);
 R(g,L.s,7,16,2,4);hat(g,L.hat,L,9,10,14);R(g,'#2b1a2e',13,16,2,3);R(g,'#2b1a2e',18,16,2,3);R(g,shade(L.s,-.28),16,18,2,2);
 if(mood<0){R(g,shade(L.h,-.5),12,14,3,1);R(g,shade(L.h,-.5),18,14,3,1);R(g,'#8d3a3a',14,22,5,1);R(g,'#8d3a3a',13,23,1,1);R(g,'#8d3a3a',19,23,1,1)}else if(mood>0){R(g,'#8d3a3a',13,21,1,1);R(g,'#8d3a3a',19,21,1,1);R(g,'#8d3a3a',14,22,5,1);R(g,'#ff9a8a',10,20,2,1);R(g,'#ff9a8a',20,20,2,1)}else R(g,'#8d3a3a',14,22,5,1);
 g.restore()}
function goose(g,x,y,f,dir){R(g,'#fffaf2',x,y-6,8,4);R(g,'#dcd3e0',x+1,y-3,6,1);const h=dir>0?x+7:x-1;R(g,'#fffaf2',h,y-10,2,6);R(g,'#f08a2c',dir>0?h+2:h-2,y-9,2,1);R(g,'#2b1a2e',h+(dir>0?1:0),y-10,1,1);R(g,'#f08a2c',x+2+(f%2),y-2,1,2);R(g,'#f08a2c',x+5-(f%2),y-2,1,2)}
const EMO={love:['.x.x.','xxxxx','xxxxx','.xxx.','..x..'],mad:['x...x','.x.x.','..x..','.x.x.','x...x'],talk:['.....','.....','x.x.x','.....','.....'],ask:['.xxx.','...x.','..x..','.....','..x..'],note:['..xxx','..x.x','..x.x','xxx.x','xx.xx']};
function emote(g,k,x,y){x=Math.round(x)-5;y=Math.round(y)-34;R(g,'#4a3040',x-1,y,12,9);R(g,'#4a3040',x,y-1,10,11);R(g,'#fff',x,y,10,9);R(g,'#fff',x+4,y+9,2,2);g.fillStyle=k=='love'?'#e4523b':k=='mad'?'#7b2f8d':'#2b1a2e';EMO[k].forEach((r,j)=>[...r].forEach((c,i)=>c=='x'&&g.fillRect(x+2.5+i|0,y+2+j,1,1)))}
const SKY=[[0,'#14204a','#3b4a86',.62],[5,'#2a2f66','#7a5f96',.5],[6.5,'#6f8fd0','#ffc2a0',.12],[9,'#5cbce6','#cdeff0',0],[16,'#58b4e2','#d6f0e4',0],[18.5,'#7a78c4','#ffb07c',.1],[20,'#3b3677','#e0708a',.36],[21.5,'#1c2556','#4d4a8c',.58],[24,'#14204a','#3b4a86',.62]];
const mix=(a,b,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function skyAt(h,wx){let i=0;while(SKY[i+1][0]<h)i++;const a=SKY[i],b=SKY[i+1],t=(h-a[0])/(b[0]-a[0]),g=wx=='storm'?.6:wx=='rain'?.45:wx=='cloudy'?.2:0;return{top:mix(mix(a[1],b[1],t),'#59657f',g),low:mix(mix(a[2],b[2],t),'#8c97a8',g),dark:Math.min(.66,a[3]+(b[3]-a[3])*t+g*.25)}}
