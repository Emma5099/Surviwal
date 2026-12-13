/* Surviwal — game engine (map, sprites, movement, dialogue, voice, items).
   Text lives in js/lang.js. */
{
/* ---------- places on the map (same in every language) ---------- */
const P=[
 {id:'market',bx:2,by:4,col:'#2d6cb5',icon:'cart',pal:{h:'#1b1b2f',s:'#d9a07a',c:'#2d6cb5',p:'#3b3b4f',b:'#1b1b2f'}},
 {id:'bakery',bx:8,by:4,col:'#d98b2b',icon:'bread',hat:'toque',pal:{h:'#7a7a7a',s:'#e8b48a',c:'#f4ecd8',p:'#5a4632',b:'#1b1b2f'}},
 {id:'post',bx:18,by:4,col:'#e8b923',icon:'mail',hat:'cap',pal:{h:'#5a2e1a',s:'#e8b48a',c:'#2b3a67',p:'#2b3a67',b:'#1b1b2f',hc:'#2b3a67'}},
 {id:'cafe',bx:2,by:13,col:'#7a4a2a',icon:'cup',pal:{h:'#2a1a12',s:'#f0c39a',c:'#c0453a',p:'#1b1b2f',b:'#1b1b2f'}},
 {id:'resto',bx:8,by:13,col:'#c0392b',icon:'fork',pal:{h:'#1b1b2f',s:'#d9a07a',c:'#1b1b2f',p:'#1b1b2f',b:'#1b1b2f'}},
 {id:'pharma',bx:24,by:13,col:'#1e9e4a',icon:'cross',pal:{h:'#3b2417',s:'#f0c39a',c:'#f4ecd8',p:'#4a6fa5',b:'#1b1b2f'}}
];

/* ---------- state + language switch ---------- */
const $=id=>document.getElementById(id);
const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}};
let lang=store('village-lang')=='ar'?'ar':'fr';
const L=()=>TEXT[lang],U=()=>TEXT[lang].ui,txt=p=>TEXT[lang].places[p.id];

/* ---------- understanding what the player said ---------- */
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[ً-ٰٟـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const PRE=['وال','بال','لل','ال','و','ب','ل','ف'];
function understand(p,said){
 const t=norm(said),pad=' '+t+' ',toks=new Set();
 t.split(' ').forEach(w=>{toks.add(w);if(w.length>3)for(const x of PRE)if(w.startsWith(x)){toks.add(w.slice(x.length));break}});
 const hit=k=>{const n=norm(k);
  if(/[a-z]/.test(n))return pad.includes(' '+n+' ')||pad.includes(' '+n+'s ')||pad.includes(' '+n+'x ');   // Latin: whole words (+ plural)
  return n.includes(' ')||n.length>2?t.includes(n):toks.has(n)};                                           // Arabic: roots inside words
 let best=null,bs=0;
 [...txt(p).intents.map((i,ix)=>({...i,w:2,ix})),...L().common].forEach(i=>{const n=i.k.filter(hit).length;if(!n)return;const s=n*(i.w||1);if(s>bs){bs=s;best=i}});
 return best;
}
const pick=a=>a[Math.random()*a.length|0];

/* ---------- pixel art ---------- */
const T=16,W=240,H=160,MW=32,MH=26;
const cv=$('scr'),g0=cv.getContext('2d',{willReadFrequently:true});g0.imageSmoothingEnabled=false;
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g,w,h);return c};
const px=(g,x,y,c,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};

const grass=[0,1,2].map(v=>mk(T,T,g=>{px(g,0,0,'#5fae3e',T,T);for(let i=0;i<14;i++)px(g,rnd()*T|0,rnd()*T|0,'#4f9832');
 for(let i=0;i<3;i++){const x=rnd()*13|0,y=1+rnd()*12|0;px(g,x,y+1,'#86cf5a');px(g,x+1,y,'#86cf5a');px(g,x+2,y+1,'#86cf5a')}
 if(v==2)for(let i=0;i<3;i++){const x=2+rnd()*11|0,y=2+rnd()*11|0,c=['#f25c54','#fff4e0','#f25c54'][i];px(g,x-1,y,c,3,1);px(g,x,y-1,c,1,3);px(g,x,y,'#ffd23f')}}));
const path=mk(T,T,g=>{px(g,0,0,'#b48e58',T,T);for(let r=0;r<4;r++)for(let c=-1;c<2;c++){const x=c*8+(r%2)*4+1,y=r*4;px(g,x,y+1,'#d8b880',6,2);px(g,x,y+3,'#c3a06a',6,1)}});
const sand=mk(T,T,g=>{px(g,0,0,'#efd79a',T,T);for(let i=0;i<10;i++)px(g,rnd()*T|0,rnd()*T|0,i%2?'#e0c27c':'#fbeabb')});
const sea=[0,1].map(f=>mk(T,T,g=>{px(g,0,0,'#2e7dc4',T,T);px(g,0,8,'#2a72b5',T,8);for(let r=0;r<4;r++){const x=(r*5+f*4)%16;px(g,x,r*4+1,'#6cb4ec',4,1);px(g,(x+9)%16,r*4+3,'#4f9be0',3,1)}}));
const shore=[0,1].map(f=>mk(T,T,g=>{g.drawImage(sea[f],0,0);px(g,0,0,'#efd79a',T,3+f);for(let x=0;x<T;x+=4)px(g,x+f*2,3+f,'#ffffff',3,1);px(g,0,5+f,'#bfe3ff',T,1)}));
const tree=mk(T,T,g=>{g.drawImage(grass[0],0,0);g.fillStyle='#3e7f2a';g.beginPath();g.ellipse(8,14,6,2,0,0,7);g.fill();px(g,7,11,'#6b4423',2,5);
 [[1,9,14],[2,6,12],[4,3,8],[6,1,4]].forEach(([x,y,w])=>{px(g,x,y,'#24572a',w,3);px(g,x+1,y,'#4f9a47',w-2,1);px(g,x,y+2,'#183f1d',w,1)})});
const TILE=[grass[0],grass[1],grass[2],path,sand];

const ICON={bread:['.#####.','#######','#.#.#.#','#######','.#####.'],cup:['#####..','#####.#','#####.#','#####..','.###...'],
 cart:['#......','.#####.','.#####.','.#...#.','..#.#..'],mail:['#######','##...##','#.#.#.#','#..#..#','#######'],
 cross:['..###..','#######','#######','..###..','..###..'],fork:['#.#.#.#','#.#.#.#','.#..#.#','.#..##.','.#..#..']};
function building(p){return mk(5*T,4*T,g=>{const w=5*T,h=4*T,wy=32,dx=2*T;
 px(g,0,4,'#7a2620',w,28);for(let y=6;y<30;y+=4){px(g,1,y,'#c8503f',w-2,2);for(let x=(y/4%2)*3;x<w;x+=6)px(g,x,y+2,'#8e2f28',1,2)}
 px(g,0,4,'#e0705a',w,1);px(g,0,30,'#5a1c18',w,2);
 px(g,0,wy,'#ead7ab',w,h-wy);for(let y=wy+4;y<h;y+=5){px(g,0,y,'#d2b987',w,1);for(let x=((y-wy)/5%2)*4;x<w;x+=8)px(g,x,y-4,'#d2b987',1,4)}
 px(g,0,wy,'#b89b6a',w,2);
 for(const wx of[8,60]){px(g,wx-4,wy+5,'#3f7d5a',3,11);px(g,wx+13,wy+5,'#3f7d5a',3,11);px(g,wx-1,wy+5,'#f7ecd0',14,11);
  for(let i=0;i<3;i++){px(g,wx+i*4,wy+8,'#2b3a67',3,7);px(g,wx+i*4+1,wy+7,'#2b3a67',1,1);px(g,wx+i*4,wy+9,'#6f8fd6')}}
 px(g,dx+3,h-14,'#4a2a16',10,14);px(g,dx+4,h-13,'#7d4a29',8,13);px(g,dx+5,h-15,'#4a2a16',6,1);px(g,dx+8,h-13,'#4a2a16',1,13);px(g,dx+10,h-7,'#f2c14e');
 for(let i=0;i<6;i++)px(g,dx-4+i*4,wy+12,i%2?'#f4ecd8':p.col,4,5);for(let i=0;i<6;i++)px(g,dx-3+i*4,wy+17,i%2?'#f4ecd8':p.col,2,1);px(g,dx-4,wy+11,'#3a2a1a',24,1);
 for(const ox of[dx-9,dx+20]){px(g,ox+1,h-5,'#b8573a',5,5);px(g,ox+1,h-5,'#d9774f',5,1);[[3,-9],[1,-8],[5,-8],[2,-11],[4,-11],[3,-7]].forEach(([u,v],j)=>leaf(g,ox+u,h+v,LEAF[2+j%2]))}
 signBoard(g,p,w/2,wy)})}
// shop sign: the store's name in crisp pixel letters (re-drawn when the language changes)
function signBoard(g,p,cx,wy){const name=txt(p).sign,ar=lang=='ar',TW=160,TH=22;
 const t=mk(TW,TH,h=>{h.font=ar?'600 11px "Noto Kufi Arabic",sans-serif':'bold 8px monospace';h.fillStyle='#fff';h.textAlign='center';h.textBaseline='middle';h.direction=ar?'rtl':'ltr';h.fillText(name,TW/2,TH/2);
  const d=h.getImageData(0,0,TW,TH);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>(ar?80:100)?255:0;h.putImageData(d,0,0)});
 const a=t.getContext('2d').getImageData(0,0,TW,TH).data;let x0=TW,x1=0,y0=TH,y1=0;
 for(let y=0;y<TH;y++)for(let x=0;x<TW;x++)if(a[(y*TW+x)*4+3]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1<x0)return;const tw=Math.min(x1-x0+1,70),th=y1-y0+1,bw=tw+8,bh=th+4,bx=Math.round(cx-bw/2),by=wy+11-bh;
 px(g,bx,by,'#2a1a10',bw,bh);px(g,bx+1,by+1,p.col,bw-2,bh-2);px(g,bx+1,by+1,'#ffffff33',bw-2,1);
 g.drawImage(t,x0,y0,tw,th,bx+4,by+2,tw,th)}

const BODY={down:['..hhhhhh..','.hhhhhhhh.','.hssssssh.','.sesssses.','.ssssssss.','..ssssss..','..cccccc..','.cccccccc.','sccccccccs','sccccccccs','.cccccccc.'],
 up:['..hhhhhh..','.hhhhhhhh.','.hhhhhhhh.','.hhhhhhhh.','.shhhhhhs.','..ssssss..','..cccccc..','.cccccccc.','sccccccccs','sccccccccs','.cccccccc.'],
 side:['..hhhhhh..','.hhhhhhhh.','.ssshhhhh.','.esshhhhh.','.sssssshh.','..sssss...','..cccccc..','..cccccc..','..ccsccc..','..ccsccc..','..cccccc..']};
const LEGS={front:[['.pp....pp.','.pp....pp.','.bb....bb.'],['.pp....pp.','.pp....bb.','.bb.......'],['.pp....pp.','.bb....pp.','.......bb.']],
 side:[['..pp..pp..','..pp..pp..','.bb..bb...'],['..pp..pp..','.pp....pp.','bb......bb'],['..pp..pp..','..pp..pp..','.bb..bb...']]};
function outline(g,w,h){const d=g.getImageData(0,0,w,h),a=d.data,o=new Uint8ClampedArray(a);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(a[i+3])continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>{const X=x+u,Y=y+v;return X>=0&&Y>=0&&X<w&&Y<h&&a[(Y*w+X)*4+3]})){o[i]=27;o[i+1]=27;o[i+2]=47;o[i+3]=255}}
 d.data.set(o);g.putImageData(d,0,0)}
function sprites(pal,hat){const P2={...pal,e:'#1b1b2f'},out={};
 for(const dir of['down','up','left','right']){const side=dir=='left'||dir=='right',rows=BODY[side?'side':dir],legs=LEGS[side?'side':'front'];
  out[dir]=legs.map(l=>mk(12,18,g=>{[...rows,...l].forEach((r,y)=>[...r].forEach((ch,x)=>{const c=P2[ch];if(c)px(g,(dir=='right'?9-x:x)+1,y+3,c)}));
   if(hat=='toque'){px(g,3,0,'#ffffff',6,4);px(g,2,3,'#e6e6e6',8,1)}
   if(hat=='cap'){px(g,2,2,pal.hc,8,2);if(dir=='down')px(g,2,4,pal.hc,8,1);if(dir=='left')px(g,0,4,pal.hc,3,1);if(dir=='right')px(g,9,4,pal.hc,3,1)}
   outline(g,12,18)}))}
 return out}

/* ---------- golden-hour look: leafy trees, foreground canopy, warm light ---------- */
const LEAF=['#2c4a2e','#3d6a38','#5a8f45','#86b85a','#b5d36e'];
const leaf=(g,x,y,c)=>{px(g,x-2,y,c,5,2);px(g,x-1,y-1,c,3,4)};
const bigTrees=[0,1,2].map(()=>mk(44,52,g=>{
 px(g,19,30,'#4a2e1c',6,20);px(g,20,30,'#7a4e2c',2,18);px(g,15,48,'#4a2e1c',14,2);
 [44,36,26,14,6].forEach((n,l)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,r=rnd()*(17-l*3),x=22+Math.cos(a)*r*1.2-l,y=19+Math.sin(a)*r*.85-l*1.6;leaf(g,x|0,y|0,LEAF[l])}})}));
const trees=[];
const fg=mk(W,H,g=>{const clump=(cx,cy,n,rad)=>{for(let l=0;l<3;l++)for(let i=0;i<n;i++){const a=rnd()*6.28,r=rnd()*rad;leaf(g,(cx+Math.cos(a)*r*1.3)|0,(cy+Math.sin(a)*r)|0,['#16261a','#223a24','#2f5232'][l])}};
 clump(4,2,70,26);clump(W-6,4,70,28);clump(60,-6,30,14);clump(W-70,-8,28,14);clump(-4,H-6,40,18);clump(W+2,H-4,40,20)});
function warm(){const im=g0.getImageData(0,0,W,H),a=im.data;
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const dx=x/W-.5,dy=y/H-.42,v=1-(dx*dx+dy*dy)*.8;
  a[i]=(a[i]*1.02+16)*v;a[i+1]=(a[i+1]*.93+6)*v;a[i+2]=(a[i+2]*.82+16)*v}
 g0.putImageData(im,0,0)}
function rays(){g0.save();g0.globalCompositeOperation='lighter';
 [[150,40],[195,30],[230,22]].forEach(([x,w],i)=>{const gr=g0.createLinearGradient(x,0,x-90,H);gr.addColorStop(0,'rgba(255,214,140,.16)');gr.addColorStop(1,'rgba(255,214,140,0)');
  g0.fillStyle=gr;g0.beginPath();g0.moveTo(x+Math.sin(anim*.5+i)*3,0);g0.lineTo(x+w,0);g0.lineTo(x+w-110,H);g0.lineTo(x-110,H);g0.fill()});g0.restore()}

/* ---------- items villagers hand over (pixel sprites) ---------- */
// GIVE[place][n] = item given when the n-th intent of that place (in lang.js) is understood
const GIVE={market:['water','milk','apple'],bakery:['manouche','bread'],post:[null,'stamp'],cafe:['coffee','tea','coffee','water'],resto:['plate'],pharma:['pills','pills','syrup','pills']};
const ITEM_ART={
 manouche:[{a:'#b07a3c',b:'#e8c27a',g:'#4f7a2a'},'..aaaa..','.abbbba.','abgbbgba','abbbgbba','abgbbbba','abbgbgba','.abbbba.','..aaaa..'],
 bread:[{a:'#8a5426',b:'#d99a4e',c:'#f0c27a'},'........','..aaaa..','.abbbba.','abcbcbca','abbbbbba','.aaaaaa.','........','........'],
 water:[{k:'#2d6cb5',w:'#7fb8e8',l:'#d8eefc',b:'#2d6cb5'},'...kk...','...ww...','..wllw..','..wllw..','..wbbw..','..wbbw..','..wllw..','..wwww..'],
 milk:[{a:'#555555',b:'#2d6cb5',w:'#ffffff'},'...aa...','..abba..','.abbbba.','.awwwwa.','.awbbwa.','.awwwwa.','.awwwwa.','.aaaaaa.'],
 apple:[{g:'#3f7d2a',r:'#d23a2a',w:'#ffb0a0'},'....g...','...g....','.rrrrrr.','rrrrrrwr','rrrrrrrr','rrrrrrrr','.rrrrrr.','..r..r..'],
 tea:[{w:'#dfe9ee',t:'#c0602a'},'........','.wwwwww.','.wttttw.','.wttttw.','..wttw..','..wttw..','.wwwwww.','........'],
 coffee:[{s:'#d8d8d8',c:'#5a341c',w:'#ffffff'},'..s..s..','...ss...','.wwwww..','.wcccwww','.wwwww.w','.wwwwwww','..www...','wwwwwww.'],
 stamp:[{y:'#e8b923',r:'#c0392b',w:'#ffffff',g:'#3f7d5a'},'.y.y.y..','yrrrrry.','.rwwwr..','yrwgwry.','.rwwwr..','yrrrrry.','.y.y.y..','........'],
 plate:[{w:'#ffffff',y:'#e8d3a0',o:'#7a9a3a',h:'#c0453a'},'........','........','.wwwwww.','wyyyyyyw','wyhoohyw','wyyyyyyw','.wwwwww.','........'],
 pills:[{w:'#ffffff',g:'#1e9e4a',b:'#bbbbbb'},'.wwwwww.','.wwggww.','.wggggw.','.wggggw.','.wwggww.','.wwwwww.','.bbbbbb.','........'],
 syrup:[{b:'#7a3e1a',w:'#ffffff',r:'#c0392b'},'...ww...','...ww...','..bbbb..','.bbbbbb.','.bwwwwb.','.bwrrwb.','.bwwwwb.','.bbbbbb.']};
const ITEM={};for(const k in ITEM_ART){const[pal,...rows]=ITEM_ART[k];ITEM[k]=mk(10,10,g=>{rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(pal[c])px(g,x+1,y+1,pal[c])}));outline(g,10,10)})}
let give=null,bag=[];try{bag=JSON.parse(store('surviwal-bag')||'[]').filter(k=>ITEM[k])}catch(e){}
function startGive(p,it){const id=it&&it.ix!=null&&GIVE[p.id]&&GIVE[p.id][it.ix];if(id)give={id,p,t:0}}
function drawGive(cx,cy){
 if(give){const t=give.t,s=ITEM[give.id];let x,y;
  if(t<.6){const k=t/.6,ax=give.p.x,ay=give.p.y-12,bx=player.x,by=player.y-14;x=ax+(bx-ax)*k;y=ay+(by-ay)*k-Math.sin(k*Math.PI)*16}
  else{x=player.x;y=player.y-24-Math.min(1,(t-.6)/.2)*6;
   for(let i=0;i<4;i++){const a=anim*5+i*Math.PI/2;px(g0,Math.round(x-cx+Math.cos(a)*10),Math.round(y-cy+Math.sin(a)*10),i%2?'#fff':'#ffd23f')}}
  g0.drawImage(s,Math.round(x-cx)-5,Math.round(y-cy)-5)}
 if(bag.length){const w=bag.length*11+5,x0=(W-w)>>1;px(g0,x0,H-19,'#111',w,15);px(g0,x0+1,H-18,'#fff',w-2,13);bag.forEach((k,i)=>g0.drawImage(ITEM[k],x0+3+i*11,H-17))}}

/* ---------- world ---------- */
const map=[];
for(let y=0;y<MH;y++){map[y]=[];for(let x=0;x<MW;x++){const r=rnd();map[y][x]=r<.1?2:r<.55?0:1;
 if(x==0||x==MW-1||y<2)map[y][x]=7;if(y==2&&rnd()<.35)map[y][x]=7;
 if(y>=20)map[y][x]=y<22?4:y==22?6:5}}
const set=(x0,y0,x1,y1,v)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)map[y][x]=v};
set(1,10,MW-2,11,3);set(1,18,MW-2,19,3);set(15,2,16,19,3);set(18,13,22,17,3);set(19,14,20,15,9);
P.forEach(p=>{set(p.bx,p.by,p.bx+4,p.by+3,8);if(p.by==4)set(p.bx+2,8,p.bx+2,9,3);else set(p.bx+2,17,p.bx+2,17,3)});
[[24,3],[27,4],[29,3],[25,7],[28,8],[23,5],[13,5],[13,14],[29,14],[29,16],[1,14],[22,4]].forEach(([x,y])=>map[y][x]=7);
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(map[y][x]==7)trees.push({x:x*T+8,y:y*T+15,i:(x*7+y*3)%3});
P.forEach(p=>{p.img=building(p);p.spr=sprites(p.pal,p.hat);p.x=(p.bx+2)*T+8;p.y=(p.by+4)*T+12;p.dir='down'});
const player={x:16*T,y:11*T+10,dir:'down',f:0,spr:sprites({h:'#3b2417',s:'#e8b48a',c:'#e94f37',p:'#2b3a67',b:'#1b1b2f'})};
const solid=(x,y)=>{const tx=Math.floor(x/T),ty=Math.floor(y/T);return tx<0||ty<0||tx>=MW||ty>=MH||map[ty][tx]>=5};
const blocked=(x,y)=>solid(x-4,y-4)||solid(x+4,y-4)||solid(x-4,y)||solid(x+4,y)||P.some(p=>Math.abs(p.x-x)<10&&Math.abs(p.y-y)<7);

/* ---------- UI ---------- */
let done={};try{done=JSON.parse(store('daye3a-v1')||'{}')}catch(e){}
const save=()=>store('daye3a-v1',JSON.stringify(done));
let started=false,talking=null,near=null,anim=0,last=0;const keys={};
function renderMissions(){const n=P.filter(p=>done[p.id]).length;
 $('ms').innerHTML=P.map(p=>`<li class="${done[p.id]?'d':''}"><span>${txt(p).mission}</span></li>`).join('');
 $('prog').textContent=U().prog(n,P.length);$('mbtn').textContent=U().missions+' '+(lang=='ar'?ar(n)+'/'+ar(P.length):n+'/'+P.length);$('bar').firstElementChild.style.width=n/P.length*100+'%'}
function applyLang(){const l=L(),u=l.ui;close();
 document.documentElement.lang=lang;document.documentElement.dir=l.dir;document.title=u.title;
 document.querySelectorAll('[data-t]').forEach(el=>{if(u[el.dataset.t]!=null)el.innerHTML=u[el.dataset.t]});
 P.forEach(p=>p.img=building(p));$('in').placeholder=u.ph;document.querySelectorAll('.lg').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==lang));$('latL').hidden=lang!='ar'||!textMode;
 if(rec)rec.lang=l.rec;renderMissions()}
document.querySelectorAll('.lg').forEach(b=>b.onclick=()=>{lang=b.dataset.l;store('village-lang',lang);applyLang()});
const menu=$('menu'),setMenu=o=>{menu.hidden=!o;$('menuBtn').setAttribute('aria-expanded',o)};
$('menuBtn').onclick=e=>{e.stopPropagation();setMenu(menu.hidden)};
document.addEventListener('click',e=>{if(!menu.hidden&&!menu.contains(e.target))setMenu(false)});
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),3000)}

/* ---------- voice: Claude dictation (or browser speech) + read-aloud ---------- */
let tts=null,dict=null,rec=null,listening=false,heard='',partial='',speakOn=true,speakUntil=0,micOK=false,micDenied=false;
let textMode=store('surviwal-text')=='1',conv=null;
const C=window.claude;
const showHeard=()=>{if(textMode&&talking)$('in').value=(heard+partial).trim()};
function setListen(on){listening=on;$('mic').classList.toggle('on',on);$('st').textContent=on?U().listen:''}
function finishHeard(){const t=(heard+partial).trim();heard='';partial='';if(!t)return;
 if(textMode){if(talking){$('in').value=t;send()}}else if(conv)voiceSend(t)}
function micReady(){micOK=true;micDenied=false;$('mic').hidden=false}
function micFail(){micOK=false;micDenied=true;setListen(false);heard='';partial='';$('mic').hidden=false;toast(U().nomic)}
function webSpeech(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return null;rec=new R();rec.lang=L().rec;rec.interimResults=true;rec.continuous=false;
 rec.onresult=e=>{heard='';partial=[...e.results].map(r=>r[0].transcript).join(' ');showHeard()};
 rec.onstart=()=>{micDenied=false;setListen(true)};
 rec.onend=()=>{setListen(false);finishHeard()};
 rec.onerror=e=>{setListen(false);if(e.error=='not-allowed'||e.error=='service-not-allowed')micFail()};
 micReady();return rec}
if(C&&C.use){
 C.use('tts').then(t=>tts=t).catch(()=>{});
 C.use('dictation').then(d=>{if(!d)return webSpeech();dict=d;micReady();
  d.onPartial(({text})=>{partial=text;showHeard()});
  d.onFinal(({text})=>{heard+=text+' ';partial='';showHeard()});
  d.onState(({state})=>{const was=listening;setListen(state=='listening');if(was&&!listening)finishHeard()})}).catch(webSpeech);
}else webSpeech();
function startListen(){if(listening)return;heard='';partial='';if(textMode)$('in').value='';
 if(dict)dict.start().then(()=>{micDenied=false}).catch(e=>{const c=e&&(e.code||e.message||e);if(String(c).includes('not_granted'))micFail();else toast(U().nomic)});
 else{if(!rec||micDenied)webSpeech();if(rec){try{rec.lang=L().rec;rec.start()}catch(e){try{webSpeech();rec&&rec.start()}catch(e2){toast(U().nomic)}}}
 else toast(U().nomic)}}
function stopListen(){if(!listening)return;if(dict)dict.stop().catch(()=>{});else if(rec){try{rec.stop()}catch(e){}}}
$('mic').onclick=()=>listening?stopListen():startListen();
function say(text){speakUntil=performance.now()+700+text.length*65;if(!speakOn)return;
 if(tts)tts.speak(text,{language:L().voice}).catch(()=>{});
 else if(window.speechSynthesis){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=L().rec;
  const v=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(L().voice));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}}
$('spk').onchange=()=>{speakOn=$('spk').checked;if(!speakOn){tts&&tts.stop&&tts.stop();window.speechSynthesis&&speechSynthesis.cancel()}};
$('txtmode').checked=textMode;
$('txtmode').onchange=()=>{textMode=$('txtmode').checked;store('surviwal-text',textMode?'1':'0');endConv();close();applyLang()};

/* ---------- dialogue ---------- */
const face=p=>{const dx=player.x-p.x,dy=player.y-p.y;p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')};
const reply=(p,it)=>it?pick(typeof it.r=='function'?it.r(txt(p)):it.r):pick(L().fall);
function reward(p,it){if(it&&it.m&&!done[p.id]){done[p.id]=1;save();renderMissions();toast(P.every(q=>done[q.id])?U().all:U().done)}}
// voice mode: nothing on screen, you only talk
function greet(p){conv=p;face(p);say(pick(txt(p).hello))}
function endConv(){if(!conv)return;stopListen();conv.dir='down';conv=null}
function voiceSend(said){const p=conv,it=understand(p,said),r=reply(p,it);setTimeout(()=>{if(conv!==p)return;say(r);reward(p,it);startGive(p,it)},250)}
// text mode (help): the old dialogue box
function line(t,cls){const d=document.createElement('div');d.className=cls;d.textContent=t;$('log').append(d);$('log').scrollTop=1e5}
function chips(p){$('chips').innerHTML=txt(p).hints.map(([a,l],i)=>`<button type="button" class="chip" data-i="${i}">${a}<i>${l||''}</i></button>`).join('')}
$('chips').onclick=e=>{const b=e.target.closest('.chip');if(!b||!talking)return;$('in').value=txt(talking).hints[b.dataset.i][0];$('in').focus()};
$('lat').onchange=()=>$('talk').classList.toggle('nolat',!$('lat').checked);
function open(p){talking=p;const t=txt(p);face(p);
 $('tn').textContent=t.npc;$('tp').textContent=t.full;$('log').innerHTML='';chips(p);
 $('missions').hidden=true;setMenu(false);$('talk').hidden=false;const h=pick(t.hello);line(h,'m n');say(h);
 if(!matchMedia('(pointer:coarse)').matches)$('in').focus()}
function close(){if(!talking)return;talking.dir='down';talking=null;$('talk').hidden=true;stopListen();cv.focus()}
function send(){const v=$('in').value.trim();if(!v||!talking)return;$('in').value='';const p=talking;line(v,'m u');
 const it=understand(p,v),r=reply(p,it);line(it?U().ok:U().ko,it?'tag y':'tag no');
 setTimeout(()=>{line(r,'m n');say(r);reward(p,it);startGive(p,it);if(it&&it.end)setTimeout(close,1600)},350)}
$('f').onsubmit=e=>{e.preventDefault();send()};
$('x').onclick=close;
$('mbtn').onclick=()=>{const m=$('missions');m.hidden=!m.hidden;$('mbtn').setAttribute('aria-expanded',!m.hidden)};
$('reset').onclick=()=>{done={};save();bag=[];store('surviwal-bag','[]');renderMissions()};

/* ---------- controls ---------- */
const KM={arrowup:'up',w:'up',z:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',q:'left',arrowright:'right',d:'right'};
addEventListener('keydown',e=>{const typing=e.target.tagName=='INPUT'&&e.target.type!='checkbox';
 if(e.key=='Escape'){close();setMenu(false);return}if(typing)return;
 const k=KM[e.key.toLowerCase()];if(k&&started&&!talking){keys[k]=true;e.preventDefault()}
 if(e.key==' '&&started&&e.target.tagName!='BUTTON'){e.preventDefault();
  if(textMode){if(!talking&&near)open(near)}else if(conv&&!e.repeat)startListen()}
 if(e.key=='Enter'&&textMode&&started&&!talking&&near&&e.target.tagName!='BUTTON'){e.preventDefault();open(near)}});
addEventListener('keyup',e=>{const k=KM[e.key.toLowerCase()];if(k)keys[k]=false;if(e.key==' '&&!textMode)stopListen()});
addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
document.querySelectorAll('.dp button').forEach(b=>{const k=b.dataset.k;
 b.onpointerdown=e=>{e.preventDefault();keys[k]=true};['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>keys[k]=false))});
$('a').onpointerdown=e=>{if(!textMode&&conv){e.preventDefault();startListen()}};
['pointerup','pointerleave','pointercancel'].forEach(n=>$('a').addEventListener(n,()=>{if(!textMode)stopListen()}));
$('a').onclick=()=>{if(textMode&&started&&!talking&&near)open(near)};
$('start').onclick=()=>{started=true;$('start').remove();cv.tabIndex=0;cv.focus()};

/* ---------- game loop ---------- */
function update(dt){
 if(give){give.t+=dt;if(give.t>2.2){if(!bag.includes(give.id)){bag.push(give.id);store('surviwal-bag',JSON.stringify(bag))}give=null}
  else if(give.t>.6){player.dir='down';player.f=0;return}}
 if(!started||talking)return;
 let vx=(keys.right?1:0)-(keys.left?1:0),vy=(keys.down?1:0)-(keys.up?1:0);
 if(vx||vy){const s=62*dt/(vx&&vy?1.41:1);if(vx){player.dir=vx>0?'right':'left';if(!blocked(player.x+vx*s,player.y))player.x+=vx*s}
  if(vy){if(!vx)player.dir=vy>0?'down':'up';if(!blocked(player.x,player.y+vy*s))player.y+=vy*s}
  player.f=1+(Math.floor(anim*7)%2)}else player.f=0;
 near=P.find(p=>Math.hypot(p.x-player.x,p.y-player.y)<24)||null;
 if(!textMode){if(near&&near!==conv){endConv();greet(near)}else if(conv&&Math.hypot(conv.x-player.x,conv.y-player.y)>40)endConv()}
 $('hud').textContent=textMode&&near?`${txt(near).name} · ${U().near}`:''}
function draw(){const cx=Math.round(Math.max(0,Math.min(player.x-W/2,MW*T-W))),cy=Math.round(Math.max(0,Math.min(player.y-H/2,MH*T-H))),f=Math.floor(anim*2)%2;
 for(let ty=cy/T|0;ty<=(cy+H)/T&&ty<MH;ty++)for(let tx=cx/T|0;tx<=(cx+W)/T&&tx<MW;tx++){const t=map[ty][tx],X=tx*T-cx,Y=ty*T-cy;
  g0.drawImage(t==5?sea[f]:t==6?shore[f]:t==7?grass[1]:t==8?grass[0]:t==9?path:TILE[t],X,Y)}
 const by=24*T-cy+Math.round(Math.sin(anim*2)*1.5),bx=7*T-cx;px(g0,bx,by,'#f4ecd8',26,6);px(g0,bx+2,by+6,'#f4ecd8',22,2);px(g0,bx,by+3,'#2e5aa8',26,2);px(g0,bx+11,by-12,'#6b4423',2,12);px(g0,bx+13,by-11,'#fff4e0',8,9);
 const fx=19*T-cx,fy=14*T-cy;g0.fillStyle='#8c836f';g0.beginPath();g0.ellipse(fx+16,fy+18,15,11,0,0,7);g0.fill();g0.fillStyle='#4aa3e0';g0.beginPath();g0.ellipse(fx+16,fy+17,12,8,0,0,7);g0.fill();
 px(g0,fx+14,fy+6,'#bfb6a3',4,11);for(let i=0;i<4;i++)px(g0,fx+10+i*3+(f*2),fy+3+(i%2)*2,'#e6f6ff');
 const objs=[...P.map(p=>({y:(p.by+4)*T,d:()=>g0.drawImage(p.img,p.bx*T-cx,p.by*T-cy)})),
  ...P.map(p=>({y:p.y,d:()=>chr(p.spr[p.dir][0],p.x-cx,p.y-cy)})),{y:player.y,d:()=>chr(player.spr[player.dir][player.f],player.x-cx,player.y-cy)}];
 trees.forEach(t=>{if(t.x-cx>-30&&t.x-cx<W+30&&t.y-cy>-4&&t.y-cy<H+52)objs.push({y:t.y,d:()=>{const X=t.x-cx,Y=t.y-cy;g0.fillStyle='#0000002e';g0.beginPath();g0.ellipse(X+6,Y,16,5,0,0,7);g0.fill();g0.drawImage(bigTrees[t.i],X-22,Y-50)}})});
 P.forEach(p=>{const X=p.bx*T-cx,Y=p.by*T-cy;g0.fillStyle='#00000026';g0.fillRect(X+5*T,Y+10,6,4*T-10);g0.fillRect(X+6,Y+4*T,5*T,4)});
 objs.sort((a,b)=>a.y-b.y).forEach(o=>o.d());
 g0.drawImage(fg,Math.round(Math.sin(anim*.8)),0);warm();rays();
 drawGive(cx,cy);
 if(textMode&&near&&!talking){const x=Math.round(near.x-cx),y=Math.round(near.y-cy)-24-(f?1:0);px(g0,x-4,y,'#111',9,10);px(g0,x-3,y+1,'#fff',7,8);px(g0,x,y+2,'#111',1,4);px(g0,x,y+7,'#111');px(g0,x-1,y+10,'#111',3,1)}
 // voice mode: tiny cues only — dots while a villager speaks, a mic while you talk
 if(!textMode&&conv&&performance.now()<speakUntil){const x=Math.round(conv.x-cx),y=Math.round(conv.y-cy)-27;px(g0,x-7,y,'#111',15,8);px(g0,x-6,y+1,'#fff',13,6);for(let i=0;i<3;i++)if(Math.floor(anim*4)%4>i)px(g0,x-4+i*4,y+3,'#111',2,2);px(g0,x-1,y+8,'#111',3,2)}
 if(listening&&!textMode){const x=Math.round(player.x-cx),y=Math.round(player.y-cy)-28;px(g0,x-5,y,'#111',11,11);px(g0,x-4,y+1,f?'#e33':'#fff',9,9);px(g0,x-1,y+2,'#111',3,5);px(g0,x-2,y+6,'#111',5,1);px(g0,x,y+7,'#111',1,2)}}
function chr(s,x,y){x=Math.round(x);y=Math.round(y);g0.fillStyle='#0000003a';g0.beginPath();g0.ellipse(x,y,5,2,0,0,7);g0.fill();g0.drawImage(s,x-6,y-17)}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;anim+=dt;update(dt);draw();requestAnimationFrame(loop)}
applyLang();
if(document.fonts)document.fonts.ready.then(()=>P.forEach(p=>p.img=building(p)));
requestAnimationFrame(loop);
}
