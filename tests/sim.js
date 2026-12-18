// (* = stock chip wins, NONE = no winning sequence)
// node tests/sim.js : enumerates every legal move sequence per customer x chip x competitor (deterministic foe)
const vm=require('vm'),fs=require('fs');
for(const f of['data','battle'])vm.runInThisContext(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8'));
function run(cu,chip,comp){
 let w=0,n=0,wins0=null;
 (function dfs(b,st){
  const f=JSON.parse(JSON.stringify(b)); // evaluate "close deal" here, foe replays same turn count
  const c={...f,comp:{...comp,skill:1}};for(let i=0;i<b.turn;i++)Battle.foeMove(c);
  const r=Battle.finish(c);n++;if(r.win)w++;if(b.turn===0)wins0=r.win;
  for(let i=st;i<MOVES.length;i++){const m=MOVES[i];if(!Battle.why(b,m)){const nb=JSON.parse(JSON.stringify(b));Battle.playerMove(nb,m);dfs(nb,i)}} // order does not change the outcome, so multisets
 })(Battle.newBattle(cu,chip,comp),0);
 return{w,n,wins0};
}
for(const cu of CUSTOMERS){
 console.log(`\n${cu.name} (${cu.care}) budget $${cu.req.cost}`);
 for(const comp of COMPETITORS.filter(c=>c.stats.cost<=cu.req.cost))
  console.log('  vs '+comp.name.padEnd(18)+CHIPS.filter(h=>h.stats.cost<=cu.req.cost).map(h=>{const r=run(cu,h,comp);return `${h.id}: ${r.w?(100*r.w/r.n).toFixed(0)+'%':'NONE'}${r.wins0?'*':''}`}).join('  '));
}
