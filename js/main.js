let deck=[]; // shuffled so all four customers appear before any repeats
function nextCustomer(last){
 if(!deck.length){deck=[...CUSTOMERS].sort(()=>Math.random()-.5);if(deck[deck.length-1]===last)[deck[0],deck[deck.length-1]]=[deck[deck.length-1],deck[0]]}
 return deck.pop();
}
async function main(){
 G.textContent='Loading...';await Spr.preload();
 for(;;){
  await titleScreen();await intro();
  let last=null,again=true;
  while(again){
   const cu=last=nextCustomer(last);
   if(!await meetCustomer(cu))continue;
   const chip=await selectChip(cu),comp=Battle.match(cu),b=Battle.newBattle(cu,chip,comp);
   screen('',`<div class="scene arena"><div class="wipe"></div></div>${dock}`);SPK='';
   say(`A rival chip appears: ${comp.name}!`,false);beep(220,.3);await sleep(1500);
   const res=await fight(b);
   again=(await showResult(b,res))==='again';
  }
 }
}
// toolbar: sound toggle
let MUTED=false;try{MUTED=localStorage.getItem('hcb-muted')==='1'}catch(e){}
const snd=document.getElementById('snd');
const syncSnd=()=>{snd.textContent=MUTED?'SOUND OFF':'SOUND ON';snd.setAttribute('aria-pressed',MUTED?'false':'true')};syncSnd();
snd.onclick=()=>{MUTED=!MUTED;try{localStorage.setItem('hcb-muted',MUTED?'1':'0')}catch(e){}syncSnd()};
document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();G.click()}});
main().catch(e=>{console.error(e);G.className='';G.innerHTML='<div class="fatal">Something went wrong.<br><br><button class="btn" onclick="location.reload()">RESTART</button></div>'});
