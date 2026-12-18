// ALL NUMBERS ARE SYNTHETIC GAMEPLAY VALUES. Halden is fictional; competitor stats are illustrative, not benchmarks.
const STATS=['speed','power','accuracy','cost'];
const LABEL={speed:'Speed',power:'Power',accuracy:'Accuracy',cost:'Cost'};
const SHORT={speed:'SPD',power:'EFF',accuracy:'ACC',cost:'$'};
const PLABEL={speed:'Speed',power:'Efficiency',accuracy:'Accuracy'};
// Everything the player sees is on one 0-100 points scale where higher is better (efficiency = low power).
const pts=(k,v)=>k==='speed'?v*5/3:k==='power'?100-5*v:(v-50)*2;
const PT=(k,v)=>Math.floor(Math.max(0,Math.min(100,pts(k,v))));
const TG=(k,cu)=>Math.round(pts(k,cu.req[k]));
const LBL=k=>k==='power'?'efficiency':LABEL[k].toLowerCase();
const SIGN={speed:'≥',power:'≤',accuracy:'≥',cost:'≤'};
const fmt=(k,v)=>k==='cost'?'$'+Math.round(v):k==='speed'?Math.round(v)+' TOPS':k==='power'?(+v).toFixed(1)+' W':(+v).toFixed(1)+'%';

const CUSTOMERS=[
{id:'axel',name:'Axel',company:'Axis Communications',biz:'Security cameras',care:'Accuracy',
 intro:'Our street cameras must recognise faces at night. A miss is a real problem.',
 req:{speed:30,power:10,accuracy:92,cost:190},w:{speed:.2,power:.2,accuracy:.4,cost:.2},
 look:{hair:'#5a3a1e',shirt:'#2f6fdb',pants:'#3b4a6b',cap:'#1d3b8b',skin:'#e0ac82',eye:'#6b4423'}},
{id:'hannah',name:'Hannah',company:'Hanwha Vision',biz:'Video surveillance',care:'Speed',
 intro:'One box handles many video streams at once. It has to keep up.',
 req:{speed:45,power:14,accuracy:90,cost:240},w:{speed:.45,power:.15,accuracy:.2,cost:.2},
 look:{hair:'#2a2a3a',long:1,shirt:'#d1495b',skin:'#f6d0b0',eye:'#2f6fdb'}},
{id:'connor',name:'Connor',company:'Cognex',biz:'Machine vision and scanning',care:'Accuracy',
 intro:'Our inspection line rejects bad parts. One wrong call costs us a lot.',
 req:{speed:36,power:12,accuracy:95,cost:220},w:{speed:.3,power:.1,accuracy:.45,cost:.15},
 look:{hair:'#c98b3a',glasses:1,shirt:'#2a9d8f',pants:'#5a4a3a',skin:'#f1c27d',eye:'#2a9d8f'}},
{id:'debra',name:'Debra',company:'Zebra Technologies',biz:'Handheld scanners and tracking',care:'Efficiency',
 intro:'Our handheld scanners run on a battery all shift. Every watt counts.',
 req:{speed:21,power:5,accuracy:90,cost:145},w:{speed:.15,power:.5,accuracy:.15,cost:.2},
 look:{hair:'#7a2e2e',long:1,shirt:'#f4f4f4',pants:'#3a3a4a',shoe:'#f4f4f4',zebra:1,skin:'#9a6a47',eye:'#5a3a22'}}
];

const CHIPS=[
{id:'core',name:'H1 Core',type:'Balanced',color:'#3b82f6',variant:'ant',mane:['#2fd0ff','#dff8ff','#d8ff4a'],blurb:'No big weakness.',stats:{speed:30,power:8,accuracy:91,cost:100}},
{id:'eco',name:'H1 Eco',type:'Efficient',color:'#3fb950',variant:'leaf',mane:['#27c768','#b8ffcf','#f5ff6a'],blurb:'Sips power. Slower.',stats:{speed:22,power:4,accuracy:90,cost:80}},
{id:'surge',name:'H1 Surge',type:'Performance',color:'#f2842b',variant:'flame',mane:['#ff5a1f','#ffd24a','#fff59a'],blurb:'Fast, hungry, pricey.',stats:{speed:48,power:13,accuracy:89,cost:150}}
];

// fx: speed/power = multiplier, accuracy/cost = flat add
const MOVES=[
{id:'spd',name:'NPU Clock Boost',cost:25,dim:'speed',desc:'Higher NPU clock speed',tip:'Faster inference, but more heat and a costlier power design.',fx:{speed:1.25,power:1.2,cost:10},anim:'streak'},
{id:'pwr',name:'Low-Power Mode',cost:20,dim:'power',desc:'Scales voltage and clock down',tip:'Voltage and clock scale down. Less energy, slightly slower.',fx:{power:.75,speed:.92},anim:'leaf'},
{id:'acc',name:'Mixed Precision',cost:25,dim:'accuracy',desc:'Key layers run at FP16',tip:'Key layers run at higher precision. Better results, more compute.',fx:{accuracy:4,speed:.95,power:1.1,cost:10},anim:'ring'},
{id:'lean',name:'Trim On-Chip Memory',cost:15,dim:'cost',desc:'Smaller SRAM, cheaper die',tip:'A smaller memory config. Cheaper, with a tiny accuracy dip.',fx:{cost:-15,accuracy:-1},anim:'coin'},
{id:'ada',name:'Compiler Tuning',cost:30,dim:'speed',desc:'Smarter model compiler',tip:'The compiler fits the model to the hardware. Small gains, plus an engineering fee.',fx:{speed:1.1,accuracy:2,power:1.05,cost:15},anim:'gear'}
];
// Rival tactics: neutral wording, each with a plain reason
const T={
 clock:{name:'Clock Up',cost:30,dim:'speed',fx:{speed:1.15,power:1.1,cost:8},anim:'streak',why:'turns up its clock for more speed'},
 lowp:{name:'Low-Power Mode',cost:25,dim:'power',fx:{power:.85,speed:.95},anim:'leaf',why:'switches to a low-power mode'},
 tune:{name:'Model Tuning',cost:30,dim:'accuracy',fx:{accuracy:2,power:1.04},anim:'ring',why:'tunes its models for better accuracy'},
 sale:{name:'Price Cut',cost:20,dim:'cost',fx:{cost:-12,accuracy:-.5},anim:'coin',why:'cuts its price to undercut Halden'}
};
const COMPETITORS=[
{id:'orinnx',name:'Jetson Orin NX',maker:'NVIDIA',color:'#76b900',skill:.8,stats:{speed:55,power:16,accuracy:93,cost:260},moves:['clock','tune','lowp','sale']},
{id:'orinnano',name:'Jetson Orin Nano',maker:'NVIDIA',color:'#76b900',skill:.8,stats:{speed:40,power:10,accuracy:91,cost:190},moves:['clock','tune','lowp','sale']},
{id:'hailo8',name:'Hailo-8',maker:'Hailo',color:'#e63946',skill:.8,stats:{speed:35,power:3.5,accuracy:89,cost:125},moves:['lowp','tune','sale']},
{id:'hailo10',name:'Hailo-10H',maker:'Hailo',color:'#e63946',skill:.8,stats:{speed:38,power:4.5,accuracy:90,cost:140},moves:['lowp','tune','sale']},
{id:'amba',name:'Ambarella CV',maker:'Ambarella',color:'#ffd23f',skill:.8,stats:{speed:32,power:5,accuracy:94,cost:170},moves:['tune','clock','lowp']},
{id:'dragon',name:'Dragonwing',maker:'Qualcomm',color:'#3a86ff',skill:.8,stats:{speed:42,power:9,accuracy:90,cost:170},moves:['clock','lowp','sale','tune']},
{id:'metis',name:'Axelera Metis',maker:'Axelera',color:'#b565f0',skill:.8,stats:{speed:50,power:8,accuracy:92,cost:220},moves:['clock','tune','sale']}
].map(c=>({...c,moves:c.moves.map(k=>T[k])}));
