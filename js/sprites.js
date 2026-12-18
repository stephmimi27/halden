// Original pixel art, drawn pixel by pixel from shapes: shaded fills, dithered shadows, hard outlines. No smoothing anywhere.
const Spr=(()=>{
 const O='#1b2540',cache={};
 const hex=(c,f)=>{const n=parseInt(c.slice(1),16),r=v=>Math.max(0,Math.min(255,Math.round(v*f))).toString(16).padStart(2,'0');return'#'+r(n>>16)+r(n>>8&255)+r(n&255)};
 const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
 function grid(w,h,fn){
  const g=new Array(w*h).fill(null),I=(x,y)=>x<0||y<0||x>=w||y>=h?-1:y*w+x;
  const A={
   raw(x,y,c){const i=I(Math.round(x),Math.round(y));if(i>=0)g[i]=c},
   empty(x,y){const i=I(x,y);return i>=0&&!g[i]},
   each(m,f){m.forEach(i=>f(i%w,(i/w)|0))},
   part(draw,col,o={}){
    const m=new Set(),sp={
     px(x,y){const i=I(Math.round(x),Math.round(y));if(i>=0)m.add(i)},
     rect(x,y,a,b){for(let j=0;j<b;j++)for(let i=0;i<a;i++)sp.px(x+i,y+j)},
     rr(x,y,a,b,r){for(let j=0;j<b;j++)for(let i=0;i<a;i++){const cx=i<r?r-1-i:i>=a-r?i-(a-r):0,cy=j<r?r-1-j:j>=b-r?j-(b-r):0;if(cx*cx+cy*cy<=(r-.4)*(r-.4))sp.px(x+i,y+j)}},
     ell(cx,cy,rx,ry){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/(rx+.4))**2+((y-cy)/(ry+.4))**2<=1)sp.px(x,y)},
     poly(p){const ys=p.map(a=>a[1]),xs=p.map(a=>a[0]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(inPoly(x+.5,y+.5,p))sp.px(x,y)}
    };
    draw(sp);if(!m.size)return m;
    let x0=1e9,x1=-1,y0=1e9,y1=-1;m.forEach(i=>{const x=i%w,y=(i/w)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});
    const fun=typeof col==='function',Lc=fun?0:hex(col,1.3),Dc=fun?0:hex(col,.7);
    m.forEach(i=>{const x=i%w,y=(i/w)|0,tx=(x-x0)/(x1-x0+1),ty=(y-y0)/(y1-y0+1);let c;
     if(fun)c=col(x,y,tx,ty);
     else{const t=(tx+ty)/2,k=(x+y)%2;c=o.flat?col:t<.2?Lc:t<.27?(k?Lc:col):t>.84?Dc:t>.77?(k?Dc:col):col;if(!o.flat&&!m.has(i-w))c=Lc;if(!o.flat&&!m.has(i+w))c=Dc}
     g[i]=c});
    if(o.outline!==0)m.forEach(i=>{const x=i%w,y=(i/w)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=I(x+dx,y+dy);if(j>=0&&!m.has(j))g[j]=O}});
    return m;
   }
  };
  fn(A);return{w,h,g};
 }
 const url=gr=>{const c=document.createElement('canvas');c.width=gr.w;c.height=gr.h;const x=c.getContext('2d');gr.g.forEach((col,i)=>{if(col){x.fillStyle=col;x.fillRect(i%gr.w,(i/gr.w)|0,1,1)}});return c.toDataURL()};
 const mir=p=>p.map(([x,y])=>[63-x,y]);
 // 64x64 cute chip character: square body, pin "hair", kawaii face. Upgrades add accessories (u = counts, n = total).
 function chipG(col,o){
  const u=o.u||{},n=o.n||0,foe=o.foe,acc=o.acc||'#ffd23f',m=o.mane,S=hex(col,.72),pin='#d5dbea',gold='#ffd23f',tip=foe?acc:m[1];
  return grid(64,64,A=>{
   if(n>=4)for(let a=0;a<360;a+=2){const x=Math.round(32+31*Math.cos(a*Math.PI/180)),y=Math.round(34+29*Math.sin(a*Math.PI/180));if((x+y)%2==0&&A.empty(x,y))A.raw(x,y,tip)}
   if(u.spd)[24,39].forEach(cx=>{const L=2+Math.min(u.spd,3)*2;A.part(s=>s.poly([[cx-3,55],[cx,55+L],[cx+3,55]]),(x,y,tx,ty)=>ty>.6?'#fff3a0':ty>.3?'#ffb000':'#ff5a1f',{flat:1})});
   if(u.pwr){const g=Math.min(u.pwr,3),lf=[[31,10],[23-g*2,4-g],[21-g*2,9-g],[29,12]];A.part(s=>s.poly(lf),'#2fbf4a');A.part(s=>s.poly(mir(lf)),'#2fbf4a');for(let x=18;x<46;x++)if(x%2)A.raw(x,63,'#7dff8a')}
   if(foe)A.part(s=>s.poly([[29,12],[32,3],[35,12]]),acc);
   else{A.part(s=>s.rect(31,6,2,8),pin,{flat:1});if(n>=2){[[32,4],[31,4],[33,4],[32,3],[32,5],[32,2]].forEach(([x,y])=>A.raw(x,y,gold))}else A.part(s=>s.ell(32,4,2.6,2.6),tip)}
   for(let i=0;i<6;i++)A.part(s=>s.rect(15+i*7,8,4,6),pin,{flat:1});
   for(let j=0;j<4;j++){const pc=foe&&n>=1?acc:pin;A.part(s=>s.rect(4,18+j*8,8,4),pc,{flat:1});A.part(s=>s.rect(52,18+j*8,8,4),pc,{flat:1})}
   A.part(s=>{s.rr(19,49,10,6,2);s.rr(35,49,10,6,2)},S);
   A.part(s=>s.rr(10,12,44,38,9),col);
   for(let x=13;x<=18;x++){A.raw(x,16,S);A.raw(63-x,16,S);A.raw(x,45,S);A.raw(63-x,45,S)}
   for(let y=16;y<=20;y++){A.raw(18,y,S);A.raw(45,y,S)}for(let y=41;y<=45;y++){A.raw(18,y,S);A.raw(45,y,S)}
   if(u.ada)A.part(s=>{for(let y=11;y<=25;y++)for(let x=26;x<=38;x++){const dx=x-32,dy=y-18,d=Math.hypot(dx,dy);if(d<=3.4||(d<=5.4&&Math.cos(Math.atan2(dy,dx)*8)>0))s.px(x,y)}},'#27e0ff');
   else A.part(s=>s.rect(28,15,8,6),hex(col,1.55),{flat:1});
   if(u.lean){for(let x=12;x<=51;x++){A.raw(x,14,gold);A.raw(x,47,gold)}for(let y=14;y<=47;y++){A.raw(12,y,gold);A.raw(51,y,gold)}}
   A.part(s=>s.ell(16,39,3,2),'#ff8aa0',{flat:1,outline:0});A.part(s=>s.ell(48,39,3,2),'#ff8aa0',{flat:1,outline:0});
   [23,41].forEach(cx=>{
    if(foe){A.part(s=>s.ell(cx,30,4,5),'#ffffff',{flat:1});A.part(s=>s.rect(cx-1,30,3,3),'#14142b',{flat:1,outline:0});for(let x=cx-4;x<=cx+4;x++){for(let y=25;y<=27;y++)A.raw(x,y,S);A.raw(x,28,O)}}
    else{A.part(s=>s.ell(cx,30,4,5),u.acc?'#4b2bb0':'#14142b',{flat:1,outline:0});[[-2,27],[-1,27],[-2,28],[1,33]].forEach(([dx,y])=>A.raw(cx+dx,y,'#fff'))}
   });
   if(u.acc)(u.acc>1?[23,41]:[41]).forEach(cx=>{for(let y=21;y<=39;y++)for(let x=cx-9;x<=cx+9;x++){const d=Math.hypot(x-cx,y-30);if(d>=6.4&&d<=7.8)A.raw(x,y,'#a855f7');else if((x==cx||y==30)&&d>4.5&&d<6.4)A.raw(x,y,'#a855f7')}});
   if(foe&&n>=2){A.part(s=>s.rect(14,26,36,9),'#14142b',{flat:1});[19,20,37,38].forEach(x=>A.raw(x,28,'#fff'));for(let x=15;x<=48;x++)A.raw(x,34,acc)}
   (foe?[[29,40],[30,40],[31,40],[32,39],[33,38],[34,38],[35,37]]:[[29,38],[30,39],[31,40],[32,40],[33,40],[34,39],[35,38]]).forEach(([x,y])=>A.raw(x,y,'#14142b'));
   if(n>=3)[[5,8],[59,12],[3,50],[61,46],[32,1]].forEach(([x,y])=>{A.raw(x,y,'#fff');A.raw(x-1,y,'#fff');A.raw(x+1,y,'#fff');A.raw(x,y-1,'#fff');A.raw(x,y+1,'#fff')});
  });
 }
 // 48x72 portrait
 function personG(l){
  const sk=l.skin||'#f6c9a0',H=l.hair,sh=l.shirt,eye=l.eye||'#5a7bd8',Hd=hex(H,.55);
  const mr=p=>p.map(([x,y])=>[47-x,y]);
  return grid(48,72,A=>{
   if(l.long)A.part(s=>s.poly([[13,26],[13,10],[17,3],[24,2],[31,3],[35,10],[35,26],[38,52],[10,52]]),H);
   const af=l.coat?'#f4f4ff':sh;
   A.part(s=>{s.rect(16,54,6,13);s.rect(26,54,6,13)},l.pants||'#2b2d42');A.part(s=>{s.rr(13,66,9,5,2);s.rr(26,66,9,5,2)},l.shoe||'#1b1b2b');
   A.part(s=>s.rr(7,41,7,17,3),af);A.part(s=>s.rr(34,41,7,17,3),af);A.part(s=>s.ell(10,58,3.5,2.5),sk);A.part(s=>s.ell(37,58,3.5,2.5),sk);
   const tm=A.part(s=>s.poly([[11,57],[12,42],[14,37],[21,35],[27,35],[34,37],[36,42],[37,57]]),sh);
   if(l.zebra)A.each(tm,(x,y)=>{if(y>44&&(y-45)%5<2)A.raw(x,y,'#1b1b2b')});
   if(l.coat){const c=[[11,62],[12,42],[14,38],[21,36],[22,62]];A.part(s=>s.poly(c),'#f4f4ff');A.part(s=>s.poly(mr(c)),'#f4f4ff');A.raw(14,52,'#9b8cff');A.raw(15,52,'#9b8cff')}
   A.part(s=>s.rect(21,29,6,8),sk);A.part(s=>s.poly([[20,35],[24,40],[28,35]]),sk,{outline:0});
   A.part(s=>s.ell(24,20,9,11),sk);A.raw(14,22,hex(sk,.8));A.raw(34,22,hex(sk,.8));
   [17,27].forEach((ex,k)=>{
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)A.raw(ex+i,20+j,'#ffffff');
    for(let i=1;i<4;i++)for(let j=0;j<4;j++)A.raw(ex+i,20+j,eye);
    A.raw(ex+2,21,'#14142b');A.raw(ex+2,22,'#14142b');A.raw(ex+1,20,'#ffffff');
    for(let i=0;i<5;i++){A.raw(ex+i,19,'#14142b');A.raw(ex+i,17,Hd)}
    A.raw(k?ex+5:ex-1,20,'#14142b');
   });
   A.raw(24,25,hex(sk,.78));for(let x=22;x<=26;x++)A.raw(x,28,'#b5523b');A.raw(21,27,'#b5523b');A.raw(27,27,'#b5523b');
   [16,17,31,32].forEach(x=>A.raw(x,25,'#ff9aae'));
   A.part(s=>s.poly([[14,23],[14,12],[17,6],[24,4],[31,6],[34,12],[34,23],[31,15],[27,11],[24,15],[21,11],[17,15]]),H);
   [19,20,21,22,26,27,28].forEach(x=>A.raw(x,6+(x>24?1:0),hex(H,1.55)));
   if(l.long){const sd=[[13,22],[10,50],[15,49],[16,24]];A.part(s=>s.poly(sd),H);A.part(s=>s.poly(mr(sd)),H)}
   if(l.cap){A.part(s=>s.poly([[14,14],[15,8],[20,4],[28,4],[33,8],[34,14],[24,12]]),l.cap);A.part(s=>s.poly([[12,13],[36,13],[40,16],[10,16]]),hex(l.cap,.75))}
   if(l.glasses){[[19.5,21.5],[29.5,21.5]].forEach(([cx,cy])=>{for(let y=17;y<=26;y++)for(let x=cx-6;x<=cx+6;x++){const d=((x-cx)/4.6)**2+((y-cy)/3.6)**2;if(d>=.78&&d<=1.25)A.raw(x,y,'#2a2a3a')}});A.raw(24,21,'#2a2a3a')}
   if(l.coat)[[33,8],[32,8],[34,8],[33,7],[33,9]].forEach(([x,y])=>A.raw(x,y,'#ffd23f'));
  });
 }
 const treeG=()=>grid(24,32,A=>{A.part(s=>s.rect(10,20,4,11),'#8a5a2b');A.part(s=>s.ell(12,12,10.5,10.5),'#3fa23a');A.raw(7,8,'#a6ec8c');A.raw(8,8,'#a6ec8c');A.raw(7,9,'#a6ec8c')});
 const memo=(k,f)=>cache[k]||(cache[k]=url(f()));
 const fm=c=>[hex(c.color,.8),hex(c.color,1.2),hex(c.color,1.5)];
 const cG=(h,u)=>chipG(h.color,{mane:h.mane,u,n:Object.values(u||{}).reduce((a,b)=>a+b,0)}),fG=(c,n=0)=>chipG('#5b6485',{mane:fm(c),foe:1,n,acc:c.color});
 const yl={hair:'#ff7eb6',long:1,shirt:'#9b8cff',coat:1,eye:'#c64ad8'},ok=()=>Promise.resolve();
 return{
  chip:(h,u)=>memo('h'+h.id+JSON.stringify(u||{}),()=>cG(h,u)),foe:(c,n=0)=>memo('f'+c.id+n,()=>fG(c,n)),
  cust:c=>memo('p'+c.id,()=>personG(c.look)),yumi:()=>memo('yumi',()=>personG(yl)),tree:()=>memo('tree',treeG),
  warmChip:ok,warmFoe:ok,preload:ok,g:{chip:cG,foe:fG,cust:c=>personG(c.look),yumi:()=>personG(yl),tree:treeG}
 };
})();
