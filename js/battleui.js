// Pokemon-style battle screen. Logic lives in battle.js; this file only renders and animates.
const pillsHTML=(s,cu)=>{const sc=Battle.score(s,cu);return['speed','power','accuracy'].map(k=>`<span class="pill ${sc.met[k]?'':'no'}">${SHORT[k]} ${PT(k,s[k])}/${TG(k,cu)}</span>`).join('')+`<span class="pill ${s.cost<=cu.req.cost?'':'no'}">$${Math.round(s.cost)}/${cu.req.cost}</span>`+(sc.bonus?'<span class="pill">VALUE BONUS</span>':'')};
const bcls=v=>v>55?'hi':v>30?'mid':'lo'; // order score colour, like a Pokemon HP bar
function tgtHTML(b){
 const cu=b.cu,me=b.me,fo=b.foe;
 const rows=['speed','power','accuracy'].map(k=>`<div class="tr"><b>${PLABEL[k]} <small>${stars(cu.w[k])}</small></b>${pb(k,cu,me[k])}<span class="tt">${gap(k,cu,me[k])}<small>target ${TG(k,cu)} · rival ${PT(k,fo[k])}</small></span></div>`).join('');
 return`<div class="th"><img class="spr" src="${Spr.cust(cu)}"><span>${cu.name} (customer) needs each bar past the gold tick. Red = not yet, green = reached.</span></div>${rows}
 <div class="tr"><b>Budget <small>${stars(cu.w.cost)}</small></b><div class="pb cost"><i style="width:${me.cost/cu.req.cost*100}%"></i><em>$${Math.round(me.cost)}</em></div><span class="tt">$${Math.round(cu.req.cost-me.cost)} left<small>of $${cu.req.cost} · rival $${Math.round(fo.cost)}</small></span></div>`;
}
function updateBattle(b){
 for(const[id,s]of[['m',b.me],['f',b.foe]]){const t=Battle.score(s,b.cu).total,bar=$('#b'+id);bar.style.width=Math.max(4,Math.min(100,t))+'%';bar.className=bcls(t);$('#p'+id).innerHTML=pillsHTML(s,b.cu)}
 $('#tgt').innerHTML=tgtHTML(b);
 $('#sm').src=Spr.chip(b.chip,b.uses);$('#sf').src=Spr.foe(b.comp,b.foeTurns);
 $('#cr').textContent=b.credits;$('#rd').textContent=Math.min(b.turn+1,Battle.MAX_TURNS)+' of '+Battle.MAX_TURNS;
}
function renderBattle(b){
 screen('battle',`<div class="scene arena" id="arena">
 <div class="plate foe"><div class="nm"><b>RIVAL ${b.comp.name}</b></div><div class="bar"><span>FIT</span><div class="track"><i id="bf"></i></div></div><div class="pills" id="pf"></div></div>
 <div class="plat pf"></div><img class="spr slidein-f" id="sf" src="${Spr.foe(b.comp)}">
 <div class="plat pm"></div><img class="spr slidein-m" id="sm" src="${Spr.chip(b.chip)}">
 <div class="plate me"><div class="nm"><b>${b.chip.name}</b><small>YOUR DESIGN</small></div><div class="bar"><span>FIT</span><div class="track"><i id="bm"></i></div></div><div class="pills" id="pm"></div><div class="cr">CREDITS <b id="cr"></b> · ROUND <b id="rd"></b></div></div></div>
 <div class="panel bp"><div class="tgt tgtbox" id="tgt"></div><div id="msg" class="msg" role="status"></div><div id="menu" class="menu"></div></div>`);
 updateBattle(b);
}
function fx(kind,id){const t=$('#'+id),a=$('#arena'),e=document.createElement('div');e.className='fx fx-'+kind;e.style.left=t.offsetLeft+t.offsetWidth*.33+'px';e.style.top=t.offsetTop+t.offsetHeight*.2+'px';a.appendChild(e);setTimeout(()=>e.remove(),950)}
function pops(id,old,now){
 const t=$('#'+id),a=$('#arena');let n=0;
 for(const k of STATS){const d=now[k]-old[k];if(Math.abs(d)<.05)continue;const good=(k==='power'||k==='cost')?d<0:d>0;
  const e=document.createElement('div');e.className='pop';e.style.left=t.offsetLeft+t.offsetWidth*(.1+.3*(n%3))+'px';e.style.top=t.offsetTop-6+(n++*14)+'px';e.style.color=good?'#8dff9e':'#ff9a8d';
  e.textContent=SHORT[k]+(good?'+':'-');a.appendChild(e);setTimeout(()=>e.remove(),1250)}
}
async function act(b,side,m,r){
 const id=side==='me'?'sm':'sf',s=side==='me'?b.me:b.foe,el=$('#'+id);
 el.classList.remove('slidein-f','slidein-m');void el.offsetWidth;
 el.classList.add(side==='me'?'lunge':'lungef');fx(m.anim,id);beep(side==='me'?500:300);
 await Promise.all([sleep(600),Spr.warmChip(b.chip,b.uses),Spr.warmFoe(b.comp,b.foeTurns)]);pops(id,r.old,s);updateBattle(b);el.classList.remove('lunge','lungef');void el.offsetWidth;el.classList.add('evolve');
 await sleep(900);el.classList.remove('evolve');
}
const arrows=fx=>{const g=(v,good)=>`<span class="${good?'up':'dn'}">${v}</span>`;return[fx.speed&&g(`SPD${fx.speed>1?'▲':'▼'}`,fx.speed>1),fx.power&&g(`EFF${fx.power<1?'▲':'▼'}`,fx.power<1),fx.accuracy&&g(`ACC${fx.accuracy>0?'▲':'▼'}`,fx.accuracy>0),fx.cost&&g(`$${fx.cost>0?'▲':'▼'}`,fx.cost<0)].filter(Boolean).join(' ')};
async function pickMove(b){
 for(;;){
  const labels=MOVES.map(m=>{const w=Battle.why(b,m);return`${m.name}<small class="d">${m.desc}</small><small class="c">${m.cost} cr ${w?'· '+w:''} ${arrows(m.fx)}</small>`}).concat(['TARGETS<small class="c">see your bars</small>','<b>CLOSE THE DEAL</b><small class="c">Let the customer decide</small>']);
  const menu=choose(labels),ch=$('#menu').children;
  MOVES.forEach((m,i)=>{if(Battle.why(b,m))ch[i].disabled=true});ch[5].classList.add('only-m');ch[6].classList.add('wide');
  const i=await menu;
  if(i===5){await modal(`<div class="tgtm">${tgtHTML(b)}</div>`);continue}
  return i;
 }
}
async function fight(b){
 SPK='';renderBattle(b);await sleep(900);
 await say(`${b.comp.name} is also bidding for ${b.cu.name}’s order! Halden’s design team, this is our moment!`);await say(`Go, ${b.chip.name}! Upgrade Halden’s chip until it hits ${b.cu.name}’s targets. Tip: spend credits on what ${b.cu.name} cares about most (★★★).`,false);await sleep(700);
 for(;;){
  await say(`Round ${b.turn+1}. What should ${b.chip.name} do?`,false);
  const i=await pickMove(b);if(i===6)break;
  const m=MOVES[i];await say(`${b.chip.name} used ${m.name}! ${m.tip}`,false);
  const r=Battle.playerMove(b,m);await act(b,'me',m,r);
  const d=r.after-r.before;
  await say(d>=8?`Halden nailed it! That’s super effective for ${b.cu.name}’s needs!`:d>=3?`A strong fit for ${b.cu.name}. Halden’s tuning is paying off.`:d>.5?`A small gain for Halden’s design.`:d<-.5?`That hurt Halden’s order score!`:`${b.cu.name} barely cares about that.`);
  const f=Battle.foeMove(b);
  if(f){
   await say(`The rival ${b.comp.name} fires back with ${f.m.name}!`,false);await act(b,'foe',f.m,f);
   const dm=f.m.dim;
   await say(`It ${f.m.why}. ${b.cu.w[dm]>=.3?`That aims at ${b.cu.name}’s top need.`:`${b.cu.name} cares less about that, so it is a long shot.`}`);
  }else await say(`The rival ${b.comp.name} holds its position.`);
  if(!Battle.anyUsable(b)){await say('No upgrades left. Time to close the deal!');break}
 }
 await say(`${b.cu.name} is weighing both offers...`,false);await sleep(1800);
 const res=Battle.finish(b);
 $(res.win?'#sf':'#sm').style.opacity='.3';$(res.win?'#sm':'#sf').classList.add('flash');
 await say(res.win?`${b.cu.name} chose ${b.chip.name}! Another order won for Halden!`:`${b.cu.name} chose the rival ${b.comp.name}... Halden will learn from this one.`);
 return res;
}
