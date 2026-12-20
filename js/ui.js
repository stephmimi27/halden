// Shared UI helpers + title, marketplace, chip select and result screens.
const $=s=>document.querySelector(s),G=$('#game'),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let SPK='';const SEEN=new Set(); // SPK = speaker name above dialogue
function screen(cls,html){G.className=cls;G.innerHTML=html}
function beep(f=440,d=.08){if(typeof MUTED!=='undefined'&&MUTED)return;try{const a=beep.c||(beep.c=new AudioContext()),o=a.createOscillator(),g=a.createGain();o.type='square';o.frequency.value=f;g.gain.value=.03;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
const dock='<div class="panel"><div id="msg" class="msg" role="status"></div><div id="menu" class="menu"></div></div>';
function say(t,wait=true){return new Promise(res=>{
 const m=$('#msg');m.dataset.who=SPK;m.classList.remove('wait');m.textContent='';let i=0,done=false;
 const iv=setInterval(()=>{m.textContent=t.slice(0,++i);if(i>=t.length){clearInterval(iv);done=true;if(!wait)res();else m.classList.add('wait')}},14);
 if(wait){const h=()=>{if(!done){clearInterval(iv);m.textContent=t;done=true;m.classList.add('wait');return}G.removeEventListener('click',h);m.classList.remove('wait');res()};G.addEventListener('click',h)}
})}
function choose(labels,cls=''){return new Promise(res=>{const m=$('#menu');m.className='menu '+cls;
 m.innerHTML=labels.map((l,i)=>`<button class="btn" data-i="${i}">${l}</button>`).join('');
 m.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;beep(660);m.innerHTML='';res(+b.dataset.i)}})}

const stars=w=>w>=.4?'★★★':w>=.2?'★★☆':'★☆☆';
// One simple bar out of 100. The gold tick is the customer's target; the bar turns green once it passes it.
function pb(k,cu,v,cls=''){const p=PT(k,v),t=TG(k,cu),met=p>=t;return`<div class="pb ${cls}${met?' met':''}"><i style="width:${p}%"></i><u style="left:${t}%"></u><em>${p}${met?' ✓':''}</em></div>`}
const gap=(k,cu,v)=>{const g=TG(k,cu)-PT(k,v);return g<=0?'MET ✓':g+' to go'};
function slip(cu,flat){
 return`<div class="slip${flat?' flat':''}"><h4>ORDER FROM ${cu.name.toUpperCase()}</h4><div class="biz">${cu.company}: ${cu.biz}</div>${['speed','power','accuracy'].map(k=>`<div class="rq"><span>${PLABEL[k]}</span><div class="sb"><i style="width:${TG(k,cu)}%"></i><em>needs ${TG(k,cu)}</em></div><span class="st">${stars(cu.w[k])}</span></div>`).join('')}<div class="bud" id="bud">BUDGET <b>$${cu.req.cost}</b><span class="st">${stars(cu.w.cost)}</span></div><div class="key">Scores are out of 100, higher is better. ★ = how much they care.</div></div>`;
}

async function titleScreen(){
 SPK='';
 screen('tsc',`<div class="sky"><div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div></div><div class="hill h1"></div><div class="hill h2"></div><div class="grass"></div><div class="path"></div>
 <img class="spr tree t1" src="${Spr.tree()}"><img class="spr tree t2" src="${Spr.tree()}">
 <div class="logo"><div class="sign"><div class="brand-mark" aria-label="Halden Microsystems and Intercept"><img class="halden-mark" src="assets/halden-mark.svg" alt="Halden chip emblem"><span class="brand-halden">HALDEN</span><span class="brand-x" aria-hidden="true">×</span><img class="intercept-lockup" src="assets/intercept-lockup-ink.svg" alt="Intercept"></div><div class="ban">CHIP BATTLE</div></div></div>
 <div class="crit"><img class="spr c" src="${Spr.chip(CHIPS[1])}"><img class="spr" src="${Spr.yumi()}"><img class="spr c" src="${Spr.chip(CHIPS[0])}"><img class="spr c" src="${Spr.chip(CHIPS[2])}"></div>
 <div class="tbtn"><button class="plank" id="go">START GAME</button></div>
 <i class="leaf l1"></i><i class="leaf l2"></i><i class="leaf l3"></i><div class="tfine">Synthetic gameplay data. Halden is fictional.</div>`);
 await new Promise(r=>$('#go').onclick=()=>{beep(520);r()});
}
const market=(p,info)=>`<div class="scene market"><div class="awn a1"></div><div class="awn a2"></div><div class="tiles"></div>${p}<div class="info">${info}</div></div>${dock}`;
const roster=cu=>`<div class="roster">${CUSTOMERS.map(c=>`<img class="spr ${c===cu?'now':SEEN.has(c.id)?'':'dim'}" src="${Spr.cust(c)}" title="${c.name}">`).join('')}</div>`;
async function intro(){
 screen('',market(`<div class="person bob"><img class="spr" src="${Spr.yumi()}"></div>`,'<div class="np"><b>YUMI</b> Sales guide<br><small>She brings you the customers</small></div>'));SPK='Yumi (sales)';
 await say('Hi! My name is Yumi, your UCP sprite, and I need your help deciding which chips to offer my customers. Can you help me?',false);
 for(;;){
  if(await choose(['YES','NO'],'row')===0)break;
  await say('Oh... Please? Customers are lining up and I only know the basics!',false);
 }
 await say('Amazing! Let’s get started.');
 await say('You are the chip designer at Halden Microsystems. I bring you customers, and you design the chip that fits their order.');
 await say('Each customer has needs and a budget. Pick a base chip, then upgrade it in a head-to-head against a rival chip. Never go over budget!');
}
async function meetCustomer(cu){
 SPK='';SEEN.add(cu.id);
 screen('',market(`<div class="person walk" id="cp"><img class="spr" src="${Spr.cust(cu)}"></div><div id="slipbox"></div>`,`<div class="np"><b>CUSTOMER</b> ${cu.name}<br><small>${cu.company}</small></div>${roster(cu)}`));
 await say(`A customer walks up to your stall: ${cu.name} from ${cu.company}.`,false);await sleep(1400);$('#cp').classList.add('bob');
 SPK=`${cu.name} (customer)`;await say(`“${cu.intro}”`);
 $('#cp').classList.add('side');$('#slipbox').innerHTML=slip(cu);
 SPK='';await say('Here is their order. Take it on as the chip designer, or wait for another customer?',false);
 return (await choose(['ACCEPT ORDER','NEXT CUSTOMER'],'row'))===0;
}
function modal(html,btn='CLOSE'){return new Promise(res=>{const d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="mbox">${html}<button class="btn" id="mx">${btn}</button></div>`;G.appendChild(d);$('#mx').onclick=()=>{d.remove();res()}})}
async function selectChip(cu){
 return new Promise(res=>{
  SPK='';screen('',`<div class="scene sel"><div class="cards">${CHIPS.map((h,i)=>{const over=h.stats.cost>cu.req.cost;return`<button class="card" data-i="${i}" ${over?'disabled':''}><img class="spr" src="${Spr.chip(h)}"><b>${h.name}</b><span class="tag" style="background:${h.color}">${h.type}</span>${['speed','power','accuracy'].map(k=>`<div class="rb"><span>${SHORT[k]}</span>${pb(k,cu,h.stats[k])}</div>`).join('')}<div class="cp ${over?'no':''}">${fmt('cost',h.stats.cost)}${over?'<br>OVER BUDGET':''}</div></button>`}).join('')}</div></div>${dock}`);
  const menu=html=>{const m=$('#menu');m.className='menu row';m.innerHTML=html;const v=$('#vo');if(v)v.onclick=()=>modal(slip(cu,1),'BACK')};
  const idle=()=>{say(`You’re in the Halden design lab. Pick a Halden base chip for ${cu.name}’s order. Tap a chip to inspect it. Tip: a good base chip already reaches some targets (green bars).`,false);menu('<button class="btn wide" id="vo">VIEW ORDER</button>')};idle();
  $('.cards').onclick=e=>{const b=e.target.closest('.card');if(!b||b.disabled)return;const h=CHIPS[+b.dataset.i],left=cu.req.cost-h.stats.cost;beep(700);
   document.querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',c===b));
   say(`${h.name} (${h.type}): ${h.blurb} Budget $${cu.req.cost} minus chip $${h.stats.cost} leaves $${left} for upgrades. Use this chip?`,false);
   menu('<button class="btn" id="ok">CONFIRM</button><button class="btn" id="no">CHOOSE AGAIN</button><button class="btn wide" id="vo">VIEW ORDER</button>');
   $('#ok').onclick=()=>{beep(880);res(h)};
   $('#no').onclick=()=>{document.querySelectorAll('.card').forEach(c=>c.classList.remove('sel'));idle()};
  };
 });
}
async function showResult(b,res){
 const{cu,chip,comp}=b,w=res.win;beep(w?880:180,.4);
 const row=k=>{const a=res.sp.met[k],c=res.sf.met[k],f=(s,m)=>k==='cost'?`${fmt(k,s[k])} ${m?'OK':'OVER'}`:`${PT(k,s[k])} (${fmt(k,s[k])}) ${m?'OK':'MISS'}`;
  return`<tr><th>${k==='cost'?'Budget $'+cu.req.cost:PLABEL[k]+' (needs '+TG(k,cu)+')'}</th><td class="${a?'ok':'no'}">${f(b.me,a)}</td><td class="${c?'ok':'no'}">${f(b.foe,c)}</td></tr>`};
 const trade=STATS.filter(k=>Math.abs(b.me[k]-b.base[k])>.05).map(k=>k==='cost'?`Cost ${fmt(k,b.base[k])} to ${fmt(k,b.me[k])}`:`${PLABEL[k]} ${PT(k,b.base[k])} to ${PT(k,b.me[k])}`).join(', ');
 const detail=`<div class="debrief"><h3>${cu.name} at ${cu.company}: ${cu.biz}</h3><table><tr><th></th><th>Your ${chip.name}</th><th>Rival ${comp.name}</th></tr>${STATS.map(row).join('')}</table>
 <p>Credits spent: ${b.spent} of ${Battle.CREDITS}. Your chip costs ${fmt('cost',b.me.cost)} against a ${fmt('cost',cu.req.cost)} budget (${Math.round(res.sp.slack*100)}% to spare).</p>
 <p>Your trade-offs: ${trade||'none. You used the stock chip.'}</p>
 <div class="lesson">The best chip is not the fastest. It balances speed, efficiency, accuracy and cost for the customer’s workload.</div>
 <p class="fine">Synthetic gameplay figures, not real benchmarks.</p></div>`;
 SPK='';screen('',`<div class="scene resscene"><div class="banner ${w?'win':'lose'}">${w?'ORDER WON!':'ORDER LOST'}</div>
 <div class="duel">${w?'<div class="conf"></div>':''}<div class="${w?'w':'l'}"><img class="spr" src="${Spr.chip(chip,b.uses)}"></div><div class="${w?'l':'w'}"><img class="spr" src="${Spr.foe(comp,b.foeTurns)}"></div></div></div>${dock}`);
 $('#msg').textContent=res.why;
 for(;;){const i=await choose(['FULL DEBRIEF','NEXT CUSTOMER','TITLE SCREEN'],'row');if(i===0){await modal(detail);continue}return i===1?'again':'home'}
}
