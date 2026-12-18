// Headless end-to-end bot: plays the real bundled game in jsdom (npm i jsdom). Usage: node tests/e2e.js [path-to-html] [battles]
const {JSDOM}=require('jsdom'),fs=require('fs');
const file=process.argv[2]||'/mnt/user-data/outputs/halden-chip-battle.html',N=+process.argv[3]||12;
const html=fs.readFileSync(file,'utf8'),errors=[];
process.on('unhandledRejection',e=>errors.push('rejection: '+(e&&e.stack||e)));
const dom=new JSDOM(html.replace(/<link[^>]*fonts[^>]*>/,''),{runScripts:'outside-only',pretendToBeVisual:true,url:'https://x.test/'});
const w=dom.window,rt=w.setTimeout.bind(w),ri=w.setInterval.bind(w);
w.setTimeout=(f,ms,...a)=>rt(f,(ms||0)*.04,...a);w.setInterval=(f,ms,...a)=>ri(f,(ms||0)*.04,...a);
w.HTMLCanvasElement.prototype.getContext=()=>({fillRect(){},fillStyle:''});w.HTMLCanvasElement.prototype.toDataURL=()=>'data:image/png;base64,AA==';
w.addEventListener('error',e=>errors.push('error: '+e.message));
const res=[],customers=new Set(),rivals=new Set();let stage='',moves=0,limit=0,debriefed=false;
w.eval(html.match(/<script>([\s\S]*)<\/script>/)[1]);
const $=s=>w.document.querySelector(s),$$=s=>[...w.document.querySelectorAll(s)],txt=e=>e.textContent;
const tick=ri(()=>{try{
 if(res.length>=N)return;
 const go=$('#go');if(go)return go.click();
 const mx=$('#mx');if(mx)return mx.click();
 const btns=$$('#menu button').filter(b=>!b.disabled),L=t=>btns.find(b=>txt(b).includes(t));
 const slip=$('.slip h4');if(slip)customers.add(txt(slip));
 if(L('FULL DEBRIEF')){if(!debriefed){debriefed=true;res.push(txt($('.banner')));return L('FULL DEBRIEF').click()}debriefed=false;return L('NEXT CUSTOMER').click()}
 if(L('YES'))return L('YES').click();
 if(L('ACCEPT ORDER'))return L('ACCEPT ORDER').click();
 if($('.cards')){const ok=$('#ok');if(ok)return ok.click();const c=$$('.card').filter(c=>!c.disabled);return c[Math.floor(Math.random()*c.length)].click()}
 if(L('CLOSE THE DEAL')){rivals.add(txt($('.plate.foe .nm')));if(!limit)limit=1+Math.floor(Math.random()*6);
  if(Math.random()<.1&&L('TARGETS'))return L('TARGETS').click();
  const mv=btns.filter(b=>!/TARGETS|CLOSE/.test(txt(b)));if(moves>=limit||!mv.length){moves=0;limit=0;return L('CLOSE THE DEAL').click()}moves++;return mv[Math.floor(Math.random()*mv.length)].click()}
 const m=$('#msg');if(m&&m.classList.contains('wait'))return $('#game').click();
}catch(e){errors.push('bot: '+e.stack)}},15);
const t0=Date.now();
const done=setInterval(()=>{if(res.length>=N||Date.now()-t0>110000||errors.length){clearInterval(done);clearInterval(tick);
 const wins=res.filter(r=>/WON/.test(r)).length;
 console.log(`battles completed: ${res.length}, wins ${wins}, losses ${res.length-wins}`);console.log('customers seen:',[...customers].join(' | '));console.log('rivals seen:',[...rivals].join(' | '));
 console.log(errors.length?'ERRORS:\n'+errors.join('\n'):'no runtime errors');process.exit(errors.length?1:0)}},500);
