// Headless check of full battle flow through the real logic (no DOM): node tests/smoke.js
const vm=require('vm'),fs=require('fs');
for(const f of['data','battle'])vm.runInThisContext(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8'));
let wins=0,n=0;
for(let i=0;i<2000;i++){
 const cu=CUSTOMERS[i%4],chip=CHIPS.filter(c=>c.stats.cost<=cu.req.cost)[i%3%CHIPS.filter(c=>c.stats.cost<=cu.req.cost).length],comp=Battle.match(cu),b=Battle.newBattle(cu,chip,comp);
 while(Battle.anyUsable(b)&&Math.random()<.8){const u=MOVES.filter(m=>!Battle.why(b,m));Battle.playerMove(b,u[Math.floor(Math.random()*u.length)]);Battle.foeMove(b)}
 if(b.credits<0||b.me.cost>cu.req.cost||b.foe.cost>cu.req.cost||b.turn>Battle.MAX_TURNS||b.fcr<0)throw new Error('invariant broken');
 const r=Battle.finish(b);n++;wins+=r.win;if(!r.why||/undefined|NaN/.test(r.why))throw new Error('bad why: '+r.why);
}
console.log(`ok: ${n} random battles, Halden win rate ${(100*wins/n).toFixed(0)}%, budget/credit invariants held`);
