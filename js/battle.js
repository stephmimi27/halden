// Pure game logic. No DOM access.
const Battle={
 MAX_TURNS:8,
 sat(k,v,r){
  if(k==='cost'){const sl=1-v/r;return v>r?0:Math.min(1.15,.75+sl*1.2)}
  const x=k==='speed'?v/r:k==='power'?r/v:(v-70)/(r-70);
  return x>=1?1+Math.min(.15,(x-1)*.3):x;
 },
 score(s,cu){
  const parts={},met={};let sum=0;
  for(const k of STATS){const sat=this.sat(k,s[k],cu.req[k]);parts[k]=cu.w[k]*sat;sum+=parts[k];met[k]=k==='cost'?s.cost<=cu.req.cost:sat>=1}
  const slack=1-s.cost/cu.req.cost, disq=s.cost>cu.req.cost;
  const bonus=!disq&&met.speed&&met.power&&met.accuracy&&slack>=.15?8:0;
  const raw=sum*85;
  return{total:disq?Math.min(raw,20):raw+bonus,parts,met,bonus,disq,slack};
 },
 apply(s,fx,d){
  const o={...s};
  if(fx.speed)o.speed=s.speed*(1+(fx.speed-1)*d);
  if(fx.power)o.power=s.power*(1+(fx.power-1)*d);
  if(fx.accuracy)o.accuracy=Math.min(99,s.accuracy+fx.accuracy*d);
  if(fx.cost)o.cost=s.cost+fx.cost*d;
  return o;
 },
 match(cu){ // top-2 relevant competitors within budget, one picked at random
  const c=COMPETITORS.filter(x=>x.stats.cost<=cu.req.cost).map(x=>({x,s:this.score(x.stats,cu).total})).sort((a,b)=>b.s-a.s).slice(0,3);
  return c[Math.floor(Math.random()*c.length)].x;
 },
 newBattle(cu,chip,comp){const credits=cu.req.cost;return{cu,chip,comp,base:{...chip.stats},me:{...chip.stats},foe:{...comp.stats},creditLimit:credits,credits,fcr:credits,spent:0,turn:0,uses:{},fu:{},foeTurns:0,log:[]}},
 decay(n){return Math.pow(.65,n||0)}, // repeating a move gives less each time
 why(b,m){ // null if usable, else reason
  if(b.turn>=this.MAX_TURNS)return'No turns';
  if(b.credits<m.cost)return'No credits';
  if(this.apply(b.me,m.fx,this.decay(b.uses[m.id])).cost>b.cu.req.cost)return'Over budget';
  return null;
 },
 anyUsable(b){return MOVES.some(m=>!this.why(b,m))},
 playerMove(b,m){
  const before=this.score(b.me,b.cu).total,old=b.me;
  b.me=this.apply(b.me,m.fx,this.decay(b.uses[m.id]));
  b.uses[m.id]=(b.uses[m.id]||0)+1;b.credits-=m.cost;b.spent+=m.cost;b.turn++;b.log.push({m,old});
  return{before,after:this.score(b.me,b.cu).total,old};
 },
 foeMove(b){
  if(b.foeTurns>=b.turn)return null;
  const cur=this.score(b.foe,b.cu).total;
  const opts=b.comp.moves.filter(m=>m.cost<=b.fcr).map(m=>{const ns=this.apply(b.foe,m.fx,this.decay(b.fu[m.name]));return{m,ns,g:this.score(ns,b.cu).total-cur}})
   .filter(o=>o.ns.cost<=b.cu.req.cost).sort((a,c)=>c.g-a.g);
  if(!opts.length||opts[0].g<=.3)return null;
  const p=opts.length>1&&Math.random()>b.comp.skill&&opts[1].g>0?opts[1]:opts[0];
  const old=b.foe;b.foe=p.ns;b.fu[p.m.name]=(b.fu[p.m.name]||0)+1;b.foeTurns++;b.fcr-=p.m.cost;
  return{m:p.m,before:cur,after:cur+p.g,old};
 },
 finish(b){
  const sp=this.score(b.me,b.cu),sf=this.score(b.foe,b.cu);
  const win=sp.total>sf.total||(sp.total===sf.total&&b.me.cost<=b.foe.cost);
  const res={sp,sf,win};res.why=this.explain(b,res);return res;
 },
 explain(b,r){
  const {cu,me,foe,chip,comp}=b,W=r.win?r.sp:r.sf,L=r.win?r.sf:r.sp,ws=r.win?me:foe,ls=r.win?foe:me;
  const top=STATS.map(k=>({k,d:W.parts[k]-L.parts[k]})).sort((a,c)=>c.d-a.d)[0].k;
  const det=k=>k==='cost'?`price (${fmt(k,ws[k])} against ${fmt(k,ls[k])})`:`${LBL(k)} (${PT(k,ws[k])} points against ${PT(k,ls[k])})`;
  let s=r.win?`You won the order! ${cu.name} cares most about ${cu.care.toLowerCase()}, and your edge came from ${det(top)}.`
             :`${comp.name} won the order. Its edge came from ${det(top)}.`;
  const miss=STATS.filter(k=>!r.sp.met[k]);
  if(miss.length)s+=` Your chip missed ${miss.map(LBL).join(' and ')}.`;
  if(W.bonus)s+=` It met every essential need and stayed comfortably under budget.`;
  const lo=r.win?foe:me,wi=r.win?me:foe,loName=r.win?comp.name:'Your chip';
  if(lo.speed>wi.speed&&cu.w.speed<=.2)s+=` ${loName} was faster, but ${cu.name} did not value that speed enough to pay for it.`;
  if(lo.power<wi.power&&cu.w.power>=.4)s+=` ${loName} drew less power, which mattered a lot for ${cu.company}.`;
  const waste=b.log.filter(l=>cu.w[l.m.dim]<=.2);
  if(waste.length)s+=` You spent ${waste.reduce((a,l)=>a+l.m.cost,0)} credits on ${[...new Set(waste.map(l=>l.m.name))].join(' and ')}, which ${cu.name} barely cares about.`;
  return s;
 }
};
