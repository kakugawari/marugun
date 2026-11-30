{
const TR={
  rapid:{n:'れんしゃ',c:'#ff9f1c',one:'マシンガン'},
  spread:{n:'さんだん',c:'#22b8a8',one:'ショットガン'},
  pierce:{n:'かんつう',c:'#9b5de5',one:'レーザーガン'},
  freeze:{n:'こおり',c:'#3fb6f0',one:'こおりガン'},
  homing:{n:'ついび',c:'#7cc522',one:'ついびガン'},
  explode:{n:'ばくはつ',c:'#ef3e6b',one:'バズーカ'},
  chain:{n:'いなずま',c:'#f2c200',one:'いなずまガン'},
  fire:{n:'ほのお',c:'#ff5e1a',one:'ファイアガン'},
  bounce:{n:'はねかえり',c:'#ff8fd1',one:'ピンボールガン'},
  big:{n:'でかだま',c:'#6c8cff',one:'でかだまキャノン'},
  split:{n:'ぶんれつ',c:'#c7f464',one:'ぶんれつガン'},
  back:{n:'うしろうち',c:'#94a3b8',one:'りょうめんガン'},
  boom:{n:'ブーメラン',c:'#d4a373',one:'ブーメランガン'},
  wave:{n:'くねくね',c:'#00f5d4',one:'くねくねガン'},
  knock:{n:'ふっとばし',c:'#f4f1de',one:'ふっとばしガン'},
  crit:{n:'クリティカル',c:'#ff006e',one:'クリティカルガン'}
};
const KEYS=Object.keys(TR);
const RATES=[[null,11],['rapid',9],['spread',9],['freeze',7],['back',7],['wave',7],['knock',7],['bounce',6],['big',6],['pierce',6],['fire',5],['homing',4],['boom',4],['split',3],['crit',3],['explode',3],['chain',3]];
const NK=KEYS.length;

// ---------- save ----------
let S={coins:300,guns:[{id:1,t:[],lv:1}],eq:1,nid:2,best:0,seen:[]};
try{const d=JSON.parse(localStorage.getItem('marugun')||'null');if(d&&d.guns)S=Object.assign(S,d)}catch(e){}
const save=()=>{try{localStorage.setItem('marugun',JSON.stringify(S))}catch(e){}};
const norm=t=>KEYS.filter(k=>t.includes(k));
const PAIR={'rapid+spread':'ガトリングショット','rapid+pierce':'ビームマシンガン','rapid+freeze':'ゆきだまマシンガン','rapid+homing':'ハチのすガン','rapid+explode':'はなびマシンガン','rapid+chain':'スパークガトリング',
 'spread+pierce':'トライデント','spread+freeze':'つららショット','spread+homing':'とりのむれガン','spread+explode':'クラスターボム','spread+chain':'いなずまのおうぎ',
 'pierce+freeze':'こおりのヤリ','pierce+homing':'ゆうどうレーザー','pierce+explode':'ドリルミサイル','pierce+chain':'プラズマレール',
 'freeze+homing':'ゆきだるまミサイル','freeze+explode':'ブリザードボム','freeze+chain':'オーロラガン','homing+explode':'ロケットランチャー','homing+chain':'カミナリぐも','explode+chain':'サンダーボム'};
const ADJ=['ギャラクシー','ドラゴン','フェニックス','メテオ','タイフーン','カオス','ミラクル','ネビュラ','ジャイアント','ファントム','クリムゾン','オメガ','シャドウ','スーパーノヴァ','サンダー','ブリザード','ライジング','ハイパー','ゴールデン','シルバー','ダーク','シャイニング','ロイヤル','ワイルド'];
const NOUN=n=>n<=2?['ガン','ブラスター','ランチャー','シューター']:n===3?['キャノン','ブラスター','バスター']:n===4?['ストーム','インパクト','ブレイカー']:n<=6?['ハリケーン','アルマゲドン','トルネード']:n<=9?['ゴッドハンド','ビッグバン','ラグナロク']:['インフィニティ','ユニバース','エターナル'];
const BODIES=['pistol','smg','shotgun','rifle','blaster','bazooka','gatling','coil','crossbow','wand'];
const BULLETS=['dot','star','shard','beam','orb','missile','bolt','ring','heart','diamond','flame'];
const MAINC=['#ff5577','#ffcf4a','#4ad6ff','#9d7bff','#5dff9a','#ff8a3d','#ff4ad8','#e8f0ff','#00e5c0','#ff3b3b'];
const SINGLE={'':['pistol','dot','#c9d1d9'],rapid:['smg','dot','#ff9f1c'],spread:['shotgun','shard','#22d8c4'],pierce:['rifle','beam','#b48cff'],freeze:['blaster','diamond','#5fd0ff'],homing:['crossbow','missile','#9be34a'],explode:['bazooka','orb','#ff4d7a'],chain:['coil','bolt','#ffd60a'],fire:['blaster','flame','#ff5e1a'],bounce:['pistol','ring','#ff8fd1'],big:['bazooka','orb','#6c8cff'],split:['shotgun','diamond','#c7f464'],back:['smg','dot','#94a3b8'],boom:['crossbow','star','#d4a373'],wave:['wand','heart','#00f5d4'],knock:['bazooka','ring','#f4f1de'],crit:['rifle','star','#ff006e']};
const mask=g=>g.t.reduce((m,k)=>m|1<<KEYS.indexOf(k),0);
const INFO={};
const grp=n=>n<=2?0:n===3?1:n===4?2:n<=6?3:n<=9?4:5;const Cn=(a,b)=>{let r=1;for(let i=0;i<b;i++)r=r*(a-i)/(i+1);return Math.round(r)};
function multiName(m,n){let i=0;for(let k=2;k<n;k++)if(grp(k)===grp(n))i+=Cn(NK,k);for(let k=1;k<m;k++){let c=0,q=k;while(q){c+=q&1;q>>=1}if(c===n)i++}const N=NOUN(n),tot=ADJ.length*N.length,idx=(i*5)%tot,round=Math.floor(i/tot);return ADJ[idx%ADJ.length]+N[Math.floor(idx/ADJ.length)]+(round?' '+(round+1)+'ごう':'')}
function info(g){if(g.ur){const key='u'+(g.sp||'')+mask(g);if(INFO[key])return INFO[key];const base=g.t.length||g.sp?info({t:g.t,sp:g.sp}):null;return INFO[key]={name:base?'かみなりさま・'+base.name:'かみなりさま',body:'wand',bul:'bolt',c:'#ffe14a',cols:['#ffe14a','#ffffff',...g.t.map(k=>TR[k].c)],ur:1,sp:g.sp}}if(g.sp){const key='s'+g.sp+mask(g);if(INFO[key])return INFO[key];const d=SPG[g.sp],base=g.t.length?info({t:g.t}):null;return INFO[key]={name:base?d.s+'・'+base.name:d.n,body:d.body,bul:'dot',c:d.c,cols:[d.c,...g.t.map(k=>TR[k].c)],sp:g.sp}}const m=mask(g);if(INFO[m])return INFO[m];const n=g.t.length,h=Math.imul(m+7,2654435761)>>>0,cols=g.t.map(k=>TR[k].c);let r;
  if(n<=1){const d=SINGLE[g.t[0]||''];r={name:n?TR[g.t[0]].one:'ピストル',body:d[0],bul:d[1],c:d[2]}}
  else if(n===NK)r={name:'ぜんぶのせガン',body:'wand',bul:'star',c:'rainbow'};
  else r={name:(n===2&&PAIR[g.t.join('+')])||multiName(m,n),body:BODIES[(h>>>4)%BODIES.length],bul:BULLETS[(h>>>12)%BULLETS.length],c:MAINC[(h>>>16)%MAINC.length]};
  r.cols=cols.length?cols:[r.c];return INFO[m]=r}
const gunName=g=>info(g).name;
const eqGun=()=>S.guns.find(g=>g.id===S.eq)||S.guns[0];
const markSeen=g=>{const k=(g.ur?'UR:':'')+(g.sp?g.sp+':':'')+(g.t.join('+')||'pistol');if(!S.seen.includes(k))S.seen.push(k)};
S.guns.forEach(markSeen);

// ---------- audio ----------
let AC=null;
const au=()=>{if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()};
function tone(f,d,type='square',v=.06,f2){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
function noise(d,v=.15){if(!AC)return;const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=v;s.buffer=b;s.connect(g).connect(AC.destination);s.start()}
let lastShot=0;

// ---------- gun icon ----------
function drawGun(cv,g){const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.save();x.translate(cv.width/2,cv.height/2);const s=Math.min(cv.width/120,cv.height/70);x.scale(s,s);gunShape(x,info(g));x.restore()}
function mainFill(x,inf,t){if(inf.c!=='rainbow')return inf.c;const gr=x.createLinearGradient(-50,0,50,0);['#ff5577','#ffcf4a','#5dff9a','#4ad6ff','#9d7bff'].forEach((c,i)=>gr.addColorStop(i/4,c));return gr}
function gunShape(x,inf){const M=mainFill(x,inf),D='#1c1a26',L='rgba(255,255,255,.45)',A=inf.cols;if(inf.sp){x.save();gunShape(x,Object.assign({},inf,{sp:0}));x.translate(40,-20);x.scale(1.1,1.1);spShape(x,inf.sp,0);x.restore();return}
  const R=(a,b,w,h,r,c)=>{x.fillStyle=c;rr(x,a,b,w,h,r);x.fill()},C=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
  x.save();x.translate(3,4);x.globalAlpha=.35;R(-46,-12,94,22,6,'#000');x.globalAlpha=1;x.restore();
  switch(inf.body){
  case'pistol':R(-28,-14,58,16,5,M);R(-24,0,16,26,5,D);R(-8,2,10,8,3,D);break;
  case'smg':R(-52,-8,14,10,3,D);R(-40,-14,78,16,4,M);R(-30,2,12,22,4,D);R(-2,2,10,24,2,D);R(38,-10,10,8,2,D);break;
  case'shotgun':R(-50,-16,100,9,4,M);R(-50,-6,100,9,4,M);R(-8,4,32,9,4,D);R(-52,-10,16,26,6,D);break;
  case'rifle':R(-56,-7,112,9,3,M);R(-18,-20,34,9,4,D);C(-18,-15.5,5,A[0]);R(-56,-4,22,18,4,D);R(-14,2,10,18,3,D);break;
  case'blaster':C(-8,-4,20,M);R(8,-10,34,12,6,M);for(let i=0;i<3;i++)R(16+i*9,-13,4,18,2,A[i%A.length]);R(-20,10,14,20,5,D);C(-14,-10,6,L);break;
  case'bazooka':R(-56,-16,104,24,10,M);R(42,-20,14,32,4,D);R(-14,8,12,20,4,D);R(12,8,10,14,3,D);R(-40,-20,22,6,3,A[0]);break;
  case'gatling':C(-24,-4,16,D);for(let i=0;i<3;i++)R(-14,-14+i*8,66,6,3,M);R(-2,-16,8,26,2,A[0]);R(30,-16,8,26,2,A[A.length-1]);R(-36,6,14,20,4,D);break;
  case'coil':R(-40,-12,92,14,7,D);for(let i=0;i<6;i++)R(-30+i*13,-17,7,24,3,i%2?M:A[i%A.length]);R(-36,2,14,22,4,D);break;
  case'crossbow':x.strokeStyle=M;x.lineWidth=6;x.beginPath();x.arc(26,-6,26,-1.9,1.9);x.stroke();x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.moveTo(26+26*Math.cos(-1.9),-6+26*Math.sin(-1.9));x.lineTo(-10,-6);x.lineTo(26+26*Math.cos(1.9),-6+26*Math.sin(1.9));x.stroke();R(-46,-10,92,9,3,D);R(-40,-2,12,22,4,D);R(30,-9,22,5,2,A[0]);break;
  case'wand':R(-52,-5,82,9,4,D);for(let i=0;i<A.length;i++)R(-48+i*10,-5,5,9,2,A[i]);x.save();x.translate(38,-2);x.fillStyle=M;star(x,0,0,18,8);x.fill();x.restore();C(38,-2,4,'#fff');break;}
  if(inf.body!=='crossbow'&&inf.body!=='wand'){x.fillStyle=L;rr(x,-38,-13,46,3,2);x.fill();if(A.length>1)A.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(-24+i*7,-4,2.6,0,7);x.fill()})}}
function star(x,a,b,R1,R2){x.beginPath();for(let i=0;i<10;i++){const r=i%2?R2:R1,t=i*Math.PI/5-Math.PI/2;x.lineTo(a+Math.cos(t)*r,b+Math.sin(t)*r)}x.closePath()}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)}
const dotsHTML=g=>(g.sp?`<span class="dot" style="background:${SPG[g.sp].c};color:#14121c">へんてこ: ${SPG[g.sp].tip}</span>`:'')+(g.ur?'<span class="dot" style="background:#ffe14a;color:#14121c">かみなり UR</span>':'')+(g.t.length||g.ur||g.sp?'':'<span class="dot" style="background:#6b6680">ふつう</span>')+(g.t.length?g.t.map(k=>`<span class="dot" style="background:${TR[k].c};color:#14121c">${TR[k].n}</span>`).join(''):'');

// ---------- へんてこ銃 ----------
const SPG={
 banana:{n:'バナナガン',s:'バナナ',c:'#ffe135',body:'pistol',rate:2.6,spd:330,dmg:1.6,life:1.4,pi:2,hr:12,tip:'カーブして飛ぶバナナ'},
 water:{n:'みずでっぽう',s:'みず',c:'#4ac2ff',body:'blaster',rate:16,spd:430,dmg:.45,life:.38,hr:9,tip:'みじかいけどずっと出る水'},
 bubble:{n:'シャボンだまガン',s:'シャボン',c:'#bfe9ff',body:'wand',rate:1.8,spd:150,dmg:.5,life:3,hr:14,tip:'あわにとじこめて2ばいダメージ'},
 suika:{n:'すいかキャノン',s:'すいか',c:'#3ba55c',body:'bazooka',rate:.9,spd:170,dmg:4,life:3,pi:999,hr:22,tip:'ごろごろころがって ぜんぶつぶす'},
 punch:{n:'ロケットパンチ',s:'パンチ',c:'#ff6b6b',body:'bazooka',rate:1.4,spd:520,dmg:3,life:2,pi:999,hr:14,tip:'とんでいって もどってくる'},
 donut:{n:'ドーナツリング',s:'ドーナツ',c:'#f7a8c8',body:'blaster',rate:.85,dmg:1.5,life:.55,tip:'まわりに広がる わっか',noaim:1},
 makibishi:{n:'まきびしガン',s:'まきびし',c:'#9aa1a8',body:'smg',rate:2.2,dmg:2.5,life:9,hr:16,tip:'足もとに まきびしを まく',noaim:1},
 blackhole:{n:'ブラックホールガン',s:'ブラックホール',c:'#7b2ff7',body:'coil',rate:.45,spd:110,dmg:5,life:2.4,hr:0,tip:'すいこんで ドカン'},
 mirror:{n:'かがみガン',s:'かがみ',c:'#d9e4ff',body:'rifle',rate:5,spd:480,dmg:1,life:3,hr:9,tip:'画面のはしで はねかえる'},
 himawari:{n:'ひまわりガン',s:'ひまわり',c:'#ffc300',body:'wand',rate:1.8,spd:380,dmg:1,life:1.2,hr:9,tip:'8ほうこうに いっせいはっしゃ'},
 tornado:{n:'たつまきガン',s:'たつまき',c:'#b8c4cc',body:'coil',rate:.6,spd:90,dmg:1.2,life:4,pi:999,hr:30,tip:'たつまきが まきこんで進む'},
 konran:{n:'こんらんガン',s:'こんらん',c:'#c77dff',body:'pistol',rate:3,spd:420,dmg:.8,life:1.6,hr:9,tip:'敵が目をまわして うろうろ'},
 chiisaku:{n:'ちいさくなるビーム',s:'ちいさく',c:'#ff77c8',body:'rifle',rate:3.5,spd:600,dmg:.6,life:1.2,hr:9,tip:'当たると敵が ちいさく弱く'},
 hanabi:{n:'はなびランチャー',s:'はなび',c:'#ff4d4d',body:'bazooka',rate:1.2,spd:300,dmg:1,life:.55,hr:10,tip:'とんで パーンと はじける'},
 mochi:{n:'おもちガン',s:'おもち',c:'#fff8e7',body:'shotgun',rate:3,spd:360,dmg:.8,life:1.4,hr:10,tip:'ぺたっとくっついて うごけない'},
 kaeru:{n:'カエルガン',s:'カエル',c:'#62c370',body:'crossbow',rate:3,spd:520,dmg:1.3,life:1.8,hr:11,tip:'ぴょんぴょん はねて進む'},
 meteor:{n:'いんせきガン',s:'いんせき',c:'#ff8a3d',body:'gatling',rate:2,dmg:3.5,life:.8,tip:'敵の上に いんせきが落ちる'}
};
const SPK=Object.keys(SPG);
function spShape(x,k,t){t=t||0;const C=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(a,b,r,0,7);x.fill()};x.lineWidth=2;x.strokeStyle='#14121c';
 switch(k){
 case'banana':x.fillStyle='#ffe135';x.beginPath();x.arc(0,-6,12,.3,2.85);x.arc(0,-11,10,2.6,.55,true);x.closePath();x.fill();x.stroke();C(-10,-2,2,'#6b4f1d');break;
 case'water':x.fillStyle='#4ac2ff';x.beginPath();x.moveTo(9,0);x.quadraticCurveTo(-2,9,-6,0);x.quadraticCurveTo(-2,-9,9,0);x.fill();C(-1,-2,2,'#e6f7ff');break;
 case'bubble':x.fillStyle='rgba(191,233,255,.35)';x.beginPath();x.arc(0,0,11,0,7);x.fill();x.strokeStyle='#bfe9ff';x.stroke();C(-4,-4,3,'rgba(255,255,255,.9)');x.strokeStyle='rgba(255,140,220,.7)';x.lineWidth=1.5;x.beginPath();x.arc(0,0,8,3.5,4.6);x.stroke();break;
 case'suika':C(0,0,12,'#2f8f4e');x.strokeStyle='#14361f';x.lineWidth=2.5;for(let i=-1;i<=1;i++){x.beginPath();x.moveTo(i*6,-11);x.quadraticCurveTo(i*6+3*Math.sin(t*6),0,i*6,11);x.stroke()}x.strokeStyle='#14121c';x.lineWidth=2;x.beginPath();x.arc(0,0,12,0,7);x.stroke();break;
 case'punch':x.fillStyle='#ff6b6b';rr(x,-8,-8,16,16,5);x.fill();x.stroke();x.fillStyle='#ffd0d0';for(let i=0;i<3;i++)x.fillRect(3,-6+i*5,4,3);x.fillStyle='#c94b4b';x.fillRect(-12,-5,5,10);break;
 case'donut':x.strokeStyle='#c98a5a';x.lineWidth=7;x.beginPath();x.arc(0,0,8,0,7);x.stroke();x.strokeStyle='#f7a8c8';x.lineWidth=4;x.beginPath();x.arc(0,0,8,3.4,6.6);x.stroke();break;
 case'makibishi':x.fillStyle='#6b7280';x.beginPath();for(let i=0;i<8;i++){const r=i%2?3:10,a=i*Math.PI/4+t;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();break;
 case'blackhole':C(0,0,12,'#1a0b33');x.strokeStyle='#b388ff';x.lineWidth=2.5;for(let i=0;i<3;i++){x.beginPath();x.arc(0,0,5+i*3,t*4+i*2,t*4+i*2+3.5);x.stroke()}C(0,0,4,'#000');break;
 case'mirror':x.fillStyle='#d9e4ff';x.beginPath();x.moveTo(0,-10);x.lineTo(8,0);x.lineTo(0,10);x.lineTo(-8,0);x.closePath();x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.moveTo(-2,-6);x.lineTo(2,-3);x.lineTo(-3,2);x.closePath();x.fill();break;
 case'himawari':x.fillStyle='#ffc300';for(let i=0;i<8;i++){x.save();x.rotate(i*Math.PI/4+t);x.beginPath();x.ellipse(7,0,5,2.6,0,0,7);x.fill();x.restore()}C(0,0,4.5,'#6b3e1d');break;
 case'tornado':x.strokeStyle='#dde3ea';x.lineWidth=3;for(let i=0;i<4;i++){const r=4+i*3;x.beginPath();x.ellipse(Math.sin(t*8+i)*2,-8+i*5,r,r*.35,0,0,7);x.stroke()}break;
 case'konran':C(0,0,10,'#c77dff');x.stroke();x.fillStyle='#fff';x.font='bold 14px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',0,1);x.textBaseline='alphabetic';break;
 case'chiisaku':x.fillStyle='#ff77c8';rr(x,-10,-3,20,6,3);x.fill();C(10,0,4,'#fff');C(10,0,2,'#ff77c8');break;
 case'hanabi':x.fillStyle='#ff4d4d';rr(x,-8,-4,14,8,3);x.fill();x.stroke();x.fillStyle='#ffe14a';x.beginPath();x.moveTo(6,-4);x.lineTo(11,0);x.lineTo(6,4);x.fill();x.fillStyle='#ffb347';x.beginPath();x.arc(-10,0,3+Math.random()*2,0,7);x.fill();break;
 case'mochi':x.fillStyle='#fff8e7';x.beginPath();x.ellipse(0,1,11,8,0,0,7);x.fill();x.stroke();C(-3,0,1.3,'#14121c');C(3,0,1.3,'#14121c');C(-6,3,1.8,'#ffb3c6');C(6,3,1.8,'#ffb3c6');break;
 case'kaeru':C(0,1,10,'#62c370');C(-5,-6,4,'#62c370');C(5,-6,4,'#62c370');C(-5,-6,2,'#fff');C(5,-6,2,'#fff');C(-5,-6,1,'#14121c');C(5,-6,1,'#14121c');x.strokeStyle='#14121c';x.lineWidth=1.5;x.beginPath();x.arc(0,2,4,.3,2.8);x.stroke();break;
 case'meteor':x.fillStyle='rgba(255,138,61,.6)';x.beginPath();x.moveTo(-6,-6);x.lineTo(-18,-18);x.lineTo(-2,-9);x.fill();C(0,0,9,'#7a5a44');C(-3,-2,3,'#5b4232');C(3,3,2,'#5b4232');break;
 }}
function spShoot(k,p,a,st,tg){const d=SPG[k],base=()=>({sp:k,d:st.dmg*d.dmg,pi:d.pi||0,hit:[],l:d.life,age:0,bn:st.t.has('bounce')?2:0,ph:Math.random()*6,hr:d.hr||8,rot:0});
 const mk=(ang,ex)=>G.bu.push(Object.assign(base(),{x:p.x+Math.cos(ang)*18,y:p.y+Math.sin(ang)*18,vx:Math.cos(ang)*d.spd,vy:Math.sin(ang)*d.spd},ex||{}));
 switch(k){
 case'himawari':for(let i=0;i<8;i++)mk(a+i*Math.PI/4);return;
 case'water':for(let i=0;i<2;i++)mk(a+(Math.random()-.5)*.3);return;
 case'donut':G.bu.push(Object.assign(base(),{x:p.x,y:p.y,vx:0,vy:0,fixed:1,ring:1,rad:0}));tone(500,.15,'sine',.05,900);return;
 case'makibishi':G.bu.push(Object.assign(base(),{x:p.x+(Math.random()-.5)*20,y:p.y+(Math.random()-.5)*20,vx:0,vy:0,fixed:1,keep:1}));return;
 case'meteor':{const vis=G.en.filter(e=>e.hp>0&&e.born<=0&&Math.abs(e.x-p.x)<W/2&&Math.abs(e.y-p.y)<H/2);if(!vis.length)return;const e=vis[Math.floor(Math.random()*vis.length)];G.bu.push(Object.assign(base(),{x:e.x,y:e.y,vx:0,vy:0,fixed:1,fall:.45,nohit:1,keep:1}));return}
 }
 const n=st.n;for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.25;mk(aa,k==='banana'?{turn:(i%2?-1:1)*1.9}:null)}if(st.t.has('back'))mk(a+Math.PI,k==='banana'?{turn:1.9}:null)}
function spBurst(b,n,sp){for(let i=0;i<n;i++){const a=i/n*6.28;G.bu.push({x:b.x,y:b.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,d:b.d*.6,pi:0,hit:[],l:.45,child:1,bn:0,age:0,ph:0,spark:1})}}
function spUpd(b,dt,p){switch(b.sp){
 case'banana':{const a=Math.atan2(b.vy,b.vx)+b.turn*dt,sp=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.rot+=dt*14;break}
 case'punch':if(b.age>.38&&!b.ret){b.ret=1;b.hit=[]}if(b.ret){const a=Math.atan2(p.y-b.y,p.x-b.x);b.vx=Math.cos(a)*600;b.vy=Math.sin(a)*600;if(Math.hypot(p.x-b.x,p.y-b.y)<18)b.l=0}break;
 case'donut':b.x=p.x;b.y=p.y;b.rad=b.age/.5*190;break;
 case'blackhole':b.vx*=.985;b.vy*=.985;b.rot+=dt;for(const e of G.en){const dx=b.x-e.x,dy=b.y-e.y,d=Math.hypot(dx,dy);if(d<170&&d>4){e.x+=dx/d*110*dt;e.y+=dy/d*110*dt}}
  if(b.l-dt<=0&&!b.end){b.end=1;G.fx.push({k:'ring',x:b.x,y:b.y,l:.4,r:110});G.shake=.25;noise(.4,.2);for(const e of G.en)if(Math.hypot(e.x-b.x,e.y-b.y)<100)hurt(e,b.d)}break;
 case'tornado':b.rot+=dt;if(Math.floor(b.age/.3)!==Math.floor((b.age-dt)/.3))b.hit=[];b.vx+=Math.cos(b.age*3)*20*dt;for(const e of G.en){const dx=b.x-e.x,dy=b.y-e.y,d=Math.hypot(dx,dy);if(d<95&&d>4){e.x+=dx/d*70*dt;e.y+=dy/d*70*dt}}break;
 case'mirror':b.keep=1;if(b.x<p.x-W/2){b.vx=Math.abs(b.vx)}if(b.x>p.x+W/2){b.vx=-Math.abs(b.vx)}if(b.y<p.y-(H-TOP)/2){b.vy=Math.abs(b.vy)}if(b.y>p.y+(H-TOP)/2){b.vy=-Math.abs(b.vy)}break;
 case'hanabi':if(b.l-dt<=0&&!b.end){b.end=1;spBurst(b,12,340);G.fx.push({k:'ring',x:b.x,y:b.y,l:.25,r:50});tone(1200,.2,'triangle',.05,300)}break;
 case'kaeru':b.mul=Math.max(.05,Math.sin(b.age*11))*1.6;break;
 case'meteor':if(b.fall>0){b.fall-=dt;if(b.fall<=0){G.fx.push({k:'ring',x:b.x,y:b.y,l:.3,r:60});G.shake=.15;noise(.25,.15);for(const e of G.en)if(Math.hypot(e.x-b.x,e.y-b.y)<55)hitE(b,e);b.l=.25}}break;
 case'suika':b.rot+=dt*8;break;
 default:b.rot+=dt*6}}
function spHit(b,e){switch(b.sp){
 case'bubble':e.trap=2.5;b.l=0;tone(900,.1,'sine',.05,1400);break;
 case'mochi':e.stick=2.5;break;
 case'konran':e.conf=3;e.ca=Math.random()*6.28;break;
 case'chiisaku':if(e.r>7){e.r*=.82;e.hp*=.7;e.sp*=.88}break;
 case'makibishi':G.fx.push({k:'ring',x:b.x,y:b.y,l:.2,r:40});for(const o of G.en)if(o!==e&&Math.hypot(o.x-b.x,o.y-b.y)<40)hurt(o,b.d*.6);b.l=0;break;
 case'hanabi':if(!b.end){b.end=1;spBurst(b,12,340)}b.l=0;break;
 case'punch':{const a=Math.atan2(e.y-b.y,e.x-b.x);e.x+=Math.cos(a)*55;e.y+=Math.sin(a)*55;break}
 case'water':{const a=Math.atan2(e.y-G.p.y,e.x-G.p.x);e.x+=Math.cos(a)*8;e.y+=Math.sin(a)*8;break}
 }}

// ---------- わざ(エフェクト) ----------
const EF={
 matsuri:{n:'神々の祭り',r:'神',c:'#ffcf4a',cd:45,dur:9,desc:'神さまの祭り。花火が敵を消しまくり、むてき、コイン2ばい'},
 ikazuchi:{n:'りゅうのいかずち',r:'UR',c:'#ffe14a',cd:30,dur:3,desc:'いなずまが何度も落ちる'},
 inseki:{n:'いんせきぐん',r:'UR',c:'#ff8a3d',cd:32,dur:3.2,desc:'いんせきが雨のようにふる'},
 amanogawa:{n:'天の川',r:'SSR',c:'#9db4ff',cd:28,dur:5,desc:'星がふりそそぐ'},
 hinotori:{n:'火の鳥',r:'SSR',c:'#ff5e1a',cd:30,dur:8,desc:'火の鳥がまわりを飛んで守る'},
 tsunami:{n:'大つなみ',r:'SSR',c:'#2f9bff',cd:30,dur:2.4,desc:'画面のはしからはしまで おしながす'},
 sakura:{n:'さくらふぶき',r:'SSR',c:'#ffb7d5',cd:28,dur:5,desc:'さくらの花びらで 画面の敵がよわっていく'},
 okane:{n:'お金の雨',r:'SSR',c:'#ffd447',cd:40,dur:4,desc:'空からコインがふってくる'},
 tokei:{n:'時よとまれ',r:'SR',c:'#c8b6ff',cd:25,dur:5,desc:'敵も玉も ぜんぶとまる'},
 kyodai:{n:'きょだい化',r:'SR',c:'#ff4d6a',cd:25,dur:6,desc:'大きくなって ふむだけで敵をたおす'},
 bunshin:{n:'ぶんしんの術',r:'SR',c:'#8cf0c0',cd:25,dur:8,desc:'ぶんしん4人が いっしょにうつ'},
 tenshi:{n:'天使の歌',r:'SR',c:'#fff3d6',cd:40,dur:8,desc:'ハートぜんかいふく+バリア'}
};
const EFK=Object.keys(EF),EFR={'神':1,'UR':9,'SSR':35,'SR':55};
if(!S.efs)S.efs={};
function efPull(){let r=Math.random()*100,tier='SR';for(const [t,w] of Object.entries(EFR)){if((r-=w)<0){tier=t;break}}const ks=EFK.filter(k=>EF[k].r===tier);return ks[Math.floor(Math.random()*ks.length)]}
const efLv=k=>S.efs[k]||1,efPow=k=>1+.3*(efLv(k)-1),efCd=k=>EF[k].cd*Math.max(.6,Math.pow(.9,efLv(k)-1));
function visEn(){const p=G.p;return G.en.filter(e=>e.hp>0&&e.born<=0&&Math.abs(e.x-p.x)<W/2+20&&Math.abs(e.y-p.y)<H/2+20)}
function strike(x,y,r,d,col){G.fx.push({k:'ring',x,y,l:.35,r:r*1.3,c:col});for(const e of G.en)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r+e.r)hurt(e,d)}
function sparks(x,y,n,cols){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=80+Math.random()*200;G.fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,c:cols[i%cols.length]})}}
function efStart(){const k=S.ef;if(!k||!G||G.efc>0||G.act)return;const e=EF[k],p=G.p;G.act={k,t:e.dur,acc:0,n:0};G.efc=efCd(k);
 G.ban={s:e.n,c:e.c,l:2};G.flash=.25;[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.25,'square',.08),i*70));
 if(k==='tenshi'){p.hp=p.mhp;hud()}if(k==='matsuri'||k==='kyodai'||k==='tenshi')G.shield=e.dur;if(k==='tokei')G.stop=e.dur;
 if(k==='tsunami'){G.act.wx=p.x-W/2-80;G.act.dir=1}if(k==='okane'){G.act.left=50+10*efLv(k)}}
function efStep(dt){if(!G.act)return;const A=G.act,k=A.k,p=G.p,pw=efPow(k),st=G.st;A.t-=dt;A.acc+=dt;
 const every=(iv,f)=>{while(A.acc>=iv){A.acc-=iv;f()}};
 switch(k){
 case'matsuri':every(.22,()=>{const v=visEn(),e=v.length?v[Math.floor(Math.random()*v.length)]:null,x=e?e.x:p.x+(Math.random()-.5)*W,y=e?e.y:p.y+(Math.random()-.5)*H;const cs=['#ff4d6a','#ffcf4a','#5dff9a','#4ad6ff','#ff4ad8'];strike(x,y,90,8*pw,'255,207,74');sparks(x,y,14,cs);if(A.n++%2===0)tone(110,.18,'sine',.12,60);else tone(1200+Math.random()*600,.1,'triangle',.05,400)});break;
 case'ikazuchi':every(.18,()=>{const v=visEn();if(!v.length)return;const e=v[Math.floor(Math.random()*v.length)];G.fx.push({k:'thunder',x:e.x,y:e.y,l:.4,seed:Math.random()*1000});strike(e.x,e.y,70,10*pw,'255,225,74');noise(.2,.15);G.shake=.2});break;
 case'inseki':every(.16,()=>{const x=p.x+(Math.random()-.5)*(W-40),y=p.y+(Math.random()-.5)*(H-TOP-40);G.bu.push({sp:'meteor',x,y,vx:0,vy:0,fixed:1,fall:.4,nohit:1,keep:1,d:6*pw,pi:0,hit:[],l:.8,age:0,hr:0,rot:0,ef:1})});break;
 case'amanogawa':every(.07,()=>{const x=p.x+(Math.random()-.5)*W,y=p.y+(Math.random()-.5)*(H-TOP);strike(x,y,38,4*pw,'200,215,255');sparks(x,y,4,['#ffffff','#9db4ff','#ffe9a8'])});break;
 case'hinotori':{A.ang=(A.ang||0)+dt*4;const hx=p.x+Math.cos(A.ang)*110,hy=p.y+Math.sin(A.ang)*110;A.hx=hx;A.hy=hy;for(const e of G.en)if(e.hp>0&&Math.hypot(e.x-hx,e.y-hy)<48+e.r){hurt(e,12*pw*dt,1);e.burn=2;e.bd=1*pw}if(Math.random()<.5)G.fx.push({k:'p',x:hx,y:hy,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,l:.4,c:Math.random()<.5?'#ff5e1a':'#ffcf4a'});break}
 case'tsunami':{A.wx+=(W+160)/EF.tsunami.dur*dt;for(const e of G.en)if(e.hp>0&&Math.abs(e.x-A.wx)<50)hurt(e,999);G.eb=G.eb.filter(b=>Math.abs(b.x-A.wx)>50);if(Math.random()<.3)noise(.1,.05);break}
 case'sakura':for(const e of visEn()){hurt(e,2.2*pw*dt,1);e.slow=.3}break;
 case'okane':every(.06,()=>{if(A.left-->0){const x=p.x+(Math.random()-.5)*(W-60),y=p.y+(Math.random()-.5)*(H-TOP-60);G.pk.push({k:'coin',x,y,vx:0,vy:0,l:12});G.fx.push({k:'p',x,y,vx:0,vy:-40,l:.3,c:'#ffd447'});if(A.left%4===0)tone(1300+Math.random()*300,.05,'square',.03)}});break;
 case'kyodai':for(const e of G.en)if(e.hp>0&&e.born<=0&&Math.hypot(e.x-p.x,e.y-p.y)<p.r*3+e.r){hurt(e,999);G.shake=.1}break;
 case'bunshin':{A.ang=(A.ang||0)+dt*2;every(.3,()=>{for(let i=0;i<4;i++){const a=A.ang+i*Math.PI/2,cx2=p.x+Math.cos(a)*60,cy2=p.y+Math.sin(a)*60,e=nearest(cx2,cy2,null,500);if(!e)continue;const aa=Math.atan2(e.y-cy2,e.x-cx2);G.bu.push({x:cx2,y:cy2,vx:Math.cos(aa)*st.spd,vy:Math.sin(aa)*st.spd,d:st.dmg*pw,pi:st.pierce,hit:[],l:1.6,bn:0,age:0,ph:0})}});break}
 }
 if(A.t<=0){if(k==='matsuri')G.coinX=0;G.act=null}}
function efDrawWorld(){if(!G.act)return;const A=G.act,p=G.p;
 if(A.k==='hinotori'&&A.hx!==undefined){glow(cx,A.hx,A.hy,60,'255,120,40',.6);cx.save();cx.translate(A.hx,A.hy);cx.rotate(A.ang+1.57);cx.fillStyle='#ff5e1a';cx.beginPath();cx.moveTo(0,-18);cx.quadraticCurveTo(26,-4,30,14);cx.quadraticCurveTo(10,4,0,16);cx.quadraticCurveTo(-10,4,-30,14);cx.quadraticCurveTo(-26,-4,0,-18);cx.fill();cx.fillStyle='#ffcf4a';cx.beginPath();cx.arc(0,-8,6,0,7);cx.fill();cx.restore()}
 if(A.k==='tsunami'){const x=A.wx;const g=cx.createLinearGradient(x-120,0,x+40,0);g.addColorStop(0,'rgba(47,155,255,0)');g.addColorStop(.7,'rgba(47,155,255,.75)');g.addColorStop(1,'rgba(220,245,255,.95)');cx.fillStyle=g;cx.fillRect(x-120,p.y-H,160,H*2);cx.fillStyle='#fff';for(let y=p.y-H/2;y<p.y+H/2;y+=26){cx.beginPath();cx.arc(x+30+Math.sin(y*.1+G.t*10)*8,y,8,0,7);cx.fill()}}
 if(A.k==='bunshin'){for(let i=0;i<4;i++){const a=A.ang+i*Math.PI/2,x=p.x+Math.cos(a)*60,y=p.y+Math.sin(a)*60;cx.globalAlpha=.6;cx.fillStyle='#ff4d3d';cx.beginPath();cx.arc(x,y,11,0,7);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,7,0,7);cx.fill();cx.fillStyle='#14121c';cx.beginPath();cx.arc(x-2.5,y,1.5,0,7);cx.arc(x+2.5,y,1.5,0,7);cx.fill();cx.globalAlpha=1}}
 if(G.shield>0){cx.strokeStyle=`rgba(255,243,214,${.5+.3*Math.sin(G.t*10)})`;cx.lineWidth=4;cx.beginPath();cx.arc(p.x,p.y,(G.act&&G.act.k==='kyodai'?p.r*3:p.r)+12,0,7);cx.stroke()}}
function efDrawScreen(){if(G.act){const k=G.act.k;
  if(k==='matsuri'){cx.fillStyle='rgba(255,190,60,.12)';cx.fillRect(0,0,W,H);for(let i=0;i<8;i++){const x=(i+.5)/8*W,y=TOP+18+Math.sin(G.t*3+i)*4;cx.strokeStyle='rgba(60,30,20,.8)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,TOP);cx.lineTo(x,y-10);cx.stroke();glow(cx,x,y,26,'255,120,60',.5);cx.fillStyle='#ff4d3d';cx.beginPath();cx.ellipse(x,y,9,12,0,0,7);cx.fill();cx.fillStyle='#ffcf4a';cx.fillRect(x-9,y-1,18,2)}}
  if(k==='tokei'){cx.fillStyle='rgba(120,110,170,.28)';cx.fillRect(0,0,W,H)}
  if(k==='sakura'){for(let i=0;i<60;i++){const x=((i*97+G.t*(40+i%5*12))%W),y=TOP+((i*53+G.t*(90+i%7*15))%(H-TOP));cx.save();cx.translate(x,y);cx.rotate(G.t*3+i);cx.fillStyle=i%3?'#ffb7d5':'#ffe0ec';cx.beginPath();cx.ellipse(0,0,6,3.5,0,0,7);cx.fill();cx.restore()}}
  if(k==='amanogawa'){cx.fillStyle='rgba(20,20,60,.18)';cx.fillRect(0,0,W,H)}}
 if(G.ban&&G.ban.l>0){const b=G.ban,al=Math.min(1,b.l*1.5),sc=1+Math.max(0,b.l-1.6)*1.5;cx.save();cx.globalAlpha=al;cx.translate(W/2,H*.32);cx.scale(sc,sc);cx.font='34px "Dela Gothic One",sans-serif';cx.textAlign='center';cx.lineWidth=7;cx.strokeStyle='#14121c';cx.strokeText(b.s,0,0);cx.fillStyle=b.c;cx.fillText(b.s,0,0);cx.restore()}}
function efBtn(){const b=$('efB');if(!G||!S.ef){b.style.display='none';return}const e=EF[S.ef],r=G.act?1:1-G.efc/efCd(S.ef);b.style.display='flex';b.classList.toggle('ready',!G.act&&G.efc<=0);
 b.style.background=`conic-gradient(${e.c} ${r*100}%, rgba(20,18,28,.75) 0)`;b.querySelector('b').textContent=G.act?'はつどう中':G.efc>0?Math.ceil(G.efc)+'':'わざ!';b.querySelector('small').textContent=e.n}
// わざガチャ画面
function openEf(){$('eCoins').textContent='コイン '+S.coins;$('eRes').innerHTML='';renderEf();scr('sEf')}
function renderEf(){$('eCoins').textContent='コイン '+S.coins;$('bE1').disabled=S.coins<150;$('bE10').disabled=S.coins<1350;
 const ks=EFK.filter(k=>S.efs[k]);$('eList').innerHTML=ks.length?ks.map(k=>`<button class="ef${S.ef===k?' on':''}" data-k="${k}" style="--c:${EF[k].c}"><b>${EF[k].n}</b><small>[${EF[k].r}] Lv${S.efs[k]} ・ ${EF[k].desc}</small></button>`).join(''):'<p class="hint">まだ わざがないよ。ガチャを引いてみよう</p>'}
function efDoPull(n,cost){if(S.coins<cost)return;au();S.coins-=cost;const got=[];for(let i=0;i<n;i++){const k=efPull();got.push(k);S.efs[k]=(S.efs[k]||0)+1}if(!S.ef)S.ef=got[0];save();
 const best=got.slice().sort((a,b)=>'SR SSR UR 神'.indexOf(EF[b].r)-'SR SSR UR 神'.indexOf(EF[a].r))[0],e=EF[best];
 const god=e.r==='神';[523,659,784,god?1047:0,god?1319:0,god?1568:0].forEach((f,i)=>f&&setTimeout(()=>tone(f,.25,'square',.08),i*90));if(god||e.r==='UR'){noise(.6,.25)}
 const cnt={};got.forEach(k=>{cnt[k]=(cnt[k]||0)+1});
 $('eRes').innerHTML=`<div class="pop" style="color:${e.c};font:400 ${god?30:24}px 'Dela Gothic One',sans-serif;text-shadow:0 2px 0 #000">${god?'★神★ ':''}${e.n}</div><div style="font-size:13px">${Object.entries(cnt).map(([k,c])=>`[${EF[k].r}] ${EF[k].n}${c>1?' ×'+c:''}`).join('、')}</div><p class="hint">同じわざが出るとレベルアップ(強く・はやく使える)</p>`;renderEf()}

// ---------- サバイバー要素 ----------
const SW={
 aura:{n:'バリア',c:'#7fe0ff',d:'まわりの敵にずっとダメージ'},
 knife:{n:'ナイフ',c:'#e8eef5',d:'すすむ方向に ナイフをなげる'},
 book:{n:'まほうの本',c:'#c77dff',d:'本が まわりをぐるぐる回る'},
 water:{n:'せいすい',c:'#4ac2ff',d:'敵のまわりに ダメージの水たまり'},
 whip:{n:'ムチ',c:'#ff9f1c',d:'よこに ムチをふる'},
 ring:{n:'いなずまリング',c:'#ffe14a',d:'ランダムな敵に いなずま'}};
const PS={
 power:{n:'パワー',c:'#ff4d6a',d:'こうげき力 +15%'},
 speed:{n:'くつ',c:'#5dff9a',d:'うごく速さ +10%'},
 magnet:{n:'じしゃく',c:'#4ad6ff',d:'ひろえる はんい +40%'},
 life:{n:'いのち',c:'#ff8fa3',d:'さいだいHP +20'},
 cool:{n:'すなどけい',c:'#c8b6ff',d:'クールタイム -8%'},
 amount:{n:'ふえる',c:'#ffcf4a',d:'サブ武器の数 +1'},
 area:{n:'ひろがる',c:'#9be34a',d:'はんい +15%'},
 regen:{n:'かいふく',c:'#ffb3c6',d:'HPが すこしずつ回復'}};
const META={power:{n:'パワー',m:5,d:'こうげき力 +8%'},life:{n:'いのち',m:5,d:'さいだいHP +15'},speed:{n:'くつ',m:3,d:'はやさ +5%'},magnet:{n:'じしゃく',m:3,d:'はんい +20%'},regen:{n:'かいふく',m:3,d:'すこし回復'},cool:{n:'すなどけい',m:3,d:'クール -4%'},xp:{n:'けいけん',m:3,d:'もらえる経験値 +10%'}};
if(!S.meta)S.meta={};
const ML=k=>S.meta[k]||0;
function mods(){const ps=G.ps,g=k=>ps[k]||0;return{might:(1+.15*g('power'))*(1+.08*ML('power')),spd:(1+.1*g('speed'))*(1+.05*ML('speed')),mag:(1+.4*g('magnet'))*(1+.2*ML('magnet')),mhp:100+20*g('life')+15*ML('life'),cd:Math.max(.4,(1-.08*g('cool'))*(1-.04*ML('cool'))),amt:g('amount'),area:(1+.15*g('area')),regen:.4*g('regen')+.2*ML('regen'),xpm:1+.1*ML('xp')}}
const xpNeed=l=>Math.floor(5+l*4.5+Math.pow(l,1.35));
function addXp(v){G.xp+=v*G.M.xpm;while(G.xp>=G.nx){G.xp-=G.nx;G.lv++;G.nx=xpNeed(G.lv);G.pendLv++}if(G.pendLv>0&&!G.lvOpen)openLvl()}
function lvOptions(){const opts=[],ownW=Object.keys(G.w).length,ownP=Object.keys(G.ps).length;const ev=Object.keys(EVO).filter(k=>G.w[k]>=5&&!G.evo[k]&&(G.ps[EVO[k].p]||0)>=1).map(k=>({t:'e',k}));
 for(const k in SW){const l=G.w[k]||0;if(l<5&&(l>0||ownW<6))opts.push({t:'w',k,l})}
 for(const k in PS){const l=G.ps[k]||0;if(l<5&&(l>0||ownP<6))opts.push({t:'p',k,l})}
 for(let i=opts.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}
 const pick=ev.concat(opts).slice(0,3);if(!pick.length)pick.push({t:'c'});return pick}
function openLvl(){G.lvOpen=true;paused=true;joy=null;const op=lvOptions();
 $('lvT').textContent='レベル '+G.lv+'!';
 $('lvList').innerHTML=op.map((o,i)=>{if(o.t==='e')return`<button class="ef lvo evo" data-i="${i}" style="--c:#ffcf4a"><b>★しんか!★ ${SW[o.k].n} → ${EVO[o.k].n}</b><small>${EVO[o.k].d}</small></button>`;if(o.t==='c')return`<button class="ef lvo" data-i="${i}" style="--c:#ffcf4a"><b>コイン +30 と HPかいふく</b><small>ぜんぶ さいだいレベル!</small></button>`;const D=o.t==='w'?SW[o.k]:PS[o.k];return`<button class="ef lvo" data-i="${i}" style="--c:${D.c}"><b>${o.l?'':'NEW! '}${D.n} ${o.l?'Lv'+o.l+' → '+(o.l+1):''}</b><small>${o.t==='w'?'サブ武器 ・ ':'パッシブ ・ '}${D.d}${o.t==='w'&&o.l>=2?' ・ Lv5と「'+PS[EVO[o.k].p].n+'」で しんか':''}${o.t==='p'?Object.keys(EVO).filter(k=>EVO[k].p===o.k&&G.w[k]).map(k=>' ・ '+SW[k].n+'の しんかに ひつよう').join(''):''}</small></button>`}).join('');
 const pick=i=>{const o=op[i]||op[0];if(o.t==='e'){G.evo[o.k]=1;G.ban={s:EVO[o.k].n+'!!',c:'#ffcf4a',l:2.6};G.flash=.4;G.shake=.4;[392,523,659,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>tone(f,.25,'square',.08),i*80))}else if(o.t==='w')G.w[o.k]=(G.w[o.k]||0)+1;else if(o.t==='p'){G.ps[o.k]=(G.ps[o.k]||0)+1;if(o.k==='life'){const M=mods();G.p.hp+=20}}else{G.coins+=30;G.p.hp=G.M.mhp}
   G.M=mods();G.p.mhp=G.M.mhp;G.p.hp=Math.min(G.p.hp,G.p.mhp);tone(880,.12,'square',.07);G.pendLv--;if(G.pendLv>0){openLvl()}else{G.lvOpen=false;paused=false;scr('');hud()}};G.lvPick=pick;$('lvList').onclick=e=>{const b=e.target.closest('.lvo');if(b)pick(+b.dataset.i)};
 [523,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.15,'triangle',.08),i*70));scr('sLvl')}
const EVO={aura:{p:'life',n:'ぜったいりょういき',d:'きょだいなバリア。たおすとHPかいふく'},knife:{p:'cool',n:'千本ナイフ',d:'ナイフが とまらない'},book:{p:'amount',n:'ほしのまどうしょ',d:'8さつの本が 大きく回る'},water:{p:'area',n:'せいなる大雨',d:'画面じゅうに 水たまり'},whip:{p:'power',n:'りゅうのムチ',d:'ぐるっと全方向をなぎはらう'},ring:{p:'magnet',n:'てんくうのいかずち',d:'いなずまが 雨のように落ちる'}};
function subStep(dt){const p=G.p,M=G.M,W2=G.w,E=G.evo,cd=M.cd,ar=M.area,mt=M.might;G.st2=G.st2||{};const T=G.st2,tick=(k,iv)=>{T[k]=(T[k]||0)-dt;if(T[k]<=0){T[k]=Math.max(T[k]+iv,0);return true}return false};
 if(W2.aura){const r=(55+12*W2.aura)*ar*(E.aura?1.9:1);G.auraR=r;if(tick('aura',(E.aura?.28:.45)*cd))for(const e of G.en)if(e.hp>0&&e.born<=0&&Math.hypot(e.x-p.x,e.y-p.y)<r+e.r){hurt(e,(.8+.6*W2.aura)*mt*(E.aura?3:1),1);e.fl=.08;if(E.aura&&e.hp<=0)p.hp=Math.min(p.mhp,p.hp+.6);const a=Math.atan2(e.y-p.y,e.x-p.x),kb=E.aura?9:4;e.x+=Math.cos(a)*kb;e.y+=Math.sin(a)*kb}}
 if(W2.knife){if(E.knife){if(tick('knife',.06*cd)){const a=p.mv??p.face;for(let i=0;i<1+M.amt;i++){const aa=a+(Math.random()-.5)*.5;G.bu.push({sub:'knife',x:p.x,y:p.y,vx:Math.cos(aa)*700,vy:Math.sin(aa)*700,d:(2+.8*5)*mt*1.3,pi:3,hit:[],l:1,age:0,bn:0})}}}
  else if(tick('knife',Math.max(.25,(1-.1*W2.knife))*cd)){const n=Math.ceil(W2.knife/2)+M.amt,a=p.mv??p.face;for(let i=0;i<n;i++)setTimeout(()=>{if(!G)return;const aa=a+(Math.random()-.5)*.12;G.bu.push({sub:'knife',x:G.p.x,y:G.p.y,vx:Math.cos(aa)*620,vy:Math.sin(aa)*620,d:(2+.8*W2.knife)*mt,pi:W2.knife>=3?1:0,hit:[],l:1.2,age:0,bn:0})},i*70)}}
 if(W2.book){const n=(E.book?8:W2.book)+M.amt,R=(E.book?120:80)*ar;G.bookA=(G.bookA||0)+dt*(E.book?4:2.6+.2*W2.book);G.books=[];for(let i=0;i<n;i++){const a=G.bookA+i/n*6.28,rr2=E.book?R*(1+.25*Math.sin(G.t*2+i)):R,bx=p.x+Math.cos(a)*rr2,by=p.y+Math.sin(a)*rr2;G.books.push([bx,by]);for(const e of G.en)if(e.hp>0&&e.born<=0&&Math.hypot(e.x-bx,e.y-by)<(E.book?22:16)+e.r&&(e.bk||0)<G.t){e.bk=G.t+(E.book?.3:.5);hurt(e,(2.5+1.2*W2.book)*mt*(E.book?2:1))}}}
 if(W2.water&&tick('water',E.water?.6*cd:Math.max(1.6,3.4-.3*W2.water)*cd)){const v=visEn(),cnt=(E.water?3:Math.ceil(W2.water/2))+M.amt;for(let i=0;i<cnt;i++){const e=v[Math.floor(Math.random()*v.length)],x=E.water||!e?p.x+(Math.random()-.5)*W*.9:e.x,y=E.water||!e?p.y+(Math.random()-.5)*H*.8:e.y;(G.pud=G.pud||[]).push({x,y,r:(36+5*W2.water)*ar*(E.water?1.8:1),t:E.water?3:2.4+.3*W2.water,tk:0})}}
 if(G.pud){for(const q of G.pud){q.t-=dt;q.tk-=dt;if(q.tk<=0){q.tk=.35;for(const e of G.en)if(e.hp>0&&Math.hypot(e.x-q.x,e.y-q.y)<q.r+e.r){hurt(e,(1.2+.7*W2.water)*mt*(E.water?1.6:1),1);if(E.water)e.slow=.5}}}G.pud=G.pud.filter(q=>q.t>0)}
 if(W2.whip){if(E.whip){if(tick('whip',.55*cd)){const R=170*ar;(G.whips=G.whips||[]).push({x:p.x,y:p.y,circ:R,t:.22});for(const e of G.en)if(e.hp>0&&e.born<=0&&Math.hypot(e.x-p.x,e.y-p.y)<R+e.r)hurt(e,(4+1.6*5)*mt*2.5);tone(220,.1,'sawtooth',.05,900)}}
  else if(tick('whip',Math.max(.6,1.3-.1*W2.whip)*cd)){const sides=W2.whip>=2?[1,-1]:[(G.whipS=-(G.whipS||-1))];for(const sd of sides){const w=(110+15*W2.whip)*ar,h=34*ar,cx0=p.x+sd*w/2;(G.whips=G.whips||[]).push({x:cx0,y:p.y,w,h,t:.18});for(const e of G.en)if(e.hp>0&&e.born<=0&&Math.abs(e.x-cx0)<w/2+e.r&&Math.abs(e.y-p.y)<h/2+e.r)hurt(e,(4+1.6*W2.whip)*mt)}tone(300,.06,'triangle',.04,700)}}
 if(G.whips){for(const q of G.whips)q.t-=dt;G.whips=G.whips.filter(q=>q.t>0)}
 if(W2.ring&&tick('ring',E.ring?.5*cd:Math.max(1.2,2.6-.25*W2.ring)*cd)){const v=visEn();for(let i=0;i<(E.ring?6:W2.ring)+M.amt&&v.length;i++){const e=v.splice(Math.floor(Math.random()*v.length),1)[0];G.fx.push({k:'thunder',x:e.x,y:e.y,l:.3,seed:Math.random()*1000});strike(e.x,e.y,(E.ring?70:30)*ar,(5+2*W2.ring)*mt*(E.ring?2:1),'255,225,74')}noise(.12,.08);if(E.ring)G.shake=Math.max(G.shake,.08)}
 if(M.regen>0)p.hp=Math.min(p.mhp,p.hp+M.regen*dt)}
function subDraw(){const p=G.p;
 if(G.w.aura&&G.auraR){cx.fillStyle='rgba(127,224,255,.12)';cx.beginPath();cx.arc(p.x,p.y,G.auraR,0,7);cx.fill();cx.strokeStyle=`rgba(127,224,255,${.35+.15*Math.sin(G.t*6)})`;cx.lineWidth=2;cx.stroke()}
 if(G.pud)for(const q of G.pud){cx.fillStyle=`rgba(74,194,255,${Math.min(.45,q.t)})`;cx.beginPath();cx.ellipse(q.x,q.y,q.r,q.r*.7,0,0,7);cx.fill();cx.strokeStyle='rgba(220,245,255,.6)';cx.lineWidth=2;cx.stroke()}
 if(G.whips)for(const q of G.whips){if(q.circ){cx.strokeStyle=`rgba(255,150,40,${q.t*4})`;cx.lineWidth=26;cx.beginPath();cx.arc(p.x,p.y,q.circ*(1.1-q.t*2),0,7);cx.stroke();continue}cx.fillStyle=`rgba(255,200,120,${q.t*4})`;cx.beginPath();cx.ellipse(q.x,q.y,q.w/2,q.h/2,0,0,7);cx.fill()}
 if(G.w.book&&G.books)for(const [bx,by] of G.books){cx.save();cx.translate(bx,by);cx.rotate(G.bookA*2);cx.fillStyle='#7b2ff7';rr(cx,-9,-11,18,22,3);cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();cx.fillStyle='#ffcf4a';cx.fillRect(-6,-8,3,16);cx.restore()}}
function drawSub(b){const a=Math.atan2(b.vy,b.vx);cx.save();cx.translate(b.x,b.y);cx.rotate(a);cx.fillStyle='#e8eef5';cx.beginPath();cx.moveTo(12,0);cx.lineTo(-4,-3.5);cx.lineTo(-4,3.5);cx.closePath();cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=1.5;cx.stroke();cx.fillStyle='#8b5a2b';cx.fillRect(-10,-2,6,4);cx.restore()}
function gemCol(v){return v>=20?'#ff4d6a':v>=5?'#5dff9a':'#4ad6ff'}

// ---------- stats ----------
function stats(g){
  const t=new Set(g.t);let dmg=1*(1+.45*(g.lv-1))*(1+.2*Math.max(0,g.t.length-1));let rate=4.5;
  if(t.has('rapid'))rate*=2.4;if(t.has('explode'))rate*=.8;if(t.has('big')){dmg*=1.3;rate*=.85}if(t.has('wave'))dmg*=1.1;
  if(g.sp){rate=SPG[g.sp].rate*(t.has('rapid')?1.8:1)}
  return{sp:g.sp,dmg,rate,n:t.has('spread')?3:1,pierce:t.has('pierce')?3:0,t,spd:t.has('pierce')?640:t.has('big')?380:460,
    inf:info(g),col:g.t.length?g.t.map(k=>TR[k].c):['#ffffff']};
}

// ---------- screens ----------
const $=id=>document.getElementById(id);
const scr=id=>{document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id===id))};
function refreshMenu(){$('eqEf').textContent=S.ef?'わざ: '+EF[S.ef].n+' Lv'+efLv(S.ef):'わざ: なし(わざガチャで手に入る)';const g=eqGun();drawGun($('eqCv'),g);$('eqName').textContent=gunName(g)+'  Lv'+g.lv;$('eqDots').innerHTML=dotsHTML(g);$('best').textContent=`さいこう ${S.best}たい ・ ${S.bestD||0}m ・ コイン ${S.coins}`}

// ---------- gacha ----------
function pull(){if(Math.random()<.004)return{id:S.nid++,t:[],lv:1,ur:true};if(Math.random()<.2)return{id:S.nid++,t:[],lv:1,sp:SPK[Math.floor(Math.random()*SPK.length)]};const q=Math.random();if(q<.095){const n=q<.015?3:2,t=[];while(t.length<n){const k=KEYS[Math.floor(Math.random()*NK)];if(!t.includes(k))t.push(k)}return{id:S.nid++,t:norm(t),lv:1}}
  let r=Math.random()*100;for(const [k,w] of RATES){if((r-=w)<0)return{id:S.nid++,t:k?[k]:[],lv:1}}return{id:S.nid++,t:[],lv:1}}
const rw=g=>g.ur?9999:g.sp?250:g.t.length>1?g.t.length*100:100-(RATES.find(r=>r[0]===(g.t[0]||null))||[0,50])[1];
const rank=g=>g.ur?'UR':g.sp?'へんてこ':g.t.length>=3?'SSR':g.t.length===2?'SR':rw(g)>=96?'R':'N';
let capAng=0,capCol='#ff4d3d';
function drawCap(open){const cv=$('capCv'),x=cv.getContext('2d');x.clearRect(0,0,300,300);x.save();x.translate(150,160);
  x.fillStyle='rgba(0,0,0,.15)';x.beginPath();x.ellipse(0,110,80,14,0,0,7);x.fill();
  x.fillStyle='#fff';x.beginPath();x.arc(0,open?30:0,90,0,Math.PI);x.fill();
  x.fillStyle=capCol;x.beginPath();x.arc(0,open?-40:0,90,Math.PI,0);x.fill();
  x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.ellipse(-35,open?-80:-40,22,12,-.5,0,7);x.fill();
  x.strokeStyle='#2b1d16';x.lineWidth=6;x.beginPath();x.arc(0,open?30:0,90,0,Math.PI);x.stroke();x.beginPath();x.arc(0,open?-40:0,90,Math.PI,0);x.stroke();
  x.restore()}
function openGacha(){$('gCoins').textContent='コイン '+S.coins;$('gRes').innerHTML='';capCol='#ff4d3d';drawCap(false);upPull();scr('sGacha')}
function upPull(){$('bPull1').disabled=S.coins<100;$('bPull10').disabled=S.coins<900;$('gCoins').textContent='コイン '+S.coins}
let pulling=false;
function doPull(n,cost){if(pulling||S.coins<cost)return;au();pulling=true;S.coins-=cost;upPull();
  const got=[];for(let i=0;i<n;i++)got.push(pull());
  const top=got.reduce((a,b)=>rw(b)>rw(a)?b:a);
  $('gRes').innerHTML='';const cap=$('cap');cap.classList.add('shake');drawCap(false);
  let k=0;const iv=setInterval(()=>{tone(300+k*60,.08,'triangle',.08);k++},110);
  setTimeout(()=>{clearInterval(iv);cap.classList.remove('shake');
    capCol=top.t.length?TR[top.t[0]].c:'#9aa7b0';drawCap(true);
    const rk=rank(top),rare=rk!=='N';if(rk==='UR'){[262,330,392,523,659,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>tone(f,.3,'square',.08),i*110));setTimeout(()=>{noise(.8,.3);tone(70,.8,'sawtooth',.12,30)},50);$('cap').animate&&$('cap').animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],{duration:900})}capCol=rk==='UR'?'#ffe14a':rk==='へんてこ'?'#00f5d4':rk==='SSR'?'#ff4ad8':rk==='SR'?'#ffcf4a':capCol;drawCap(true);
    [523,659,784,rare?1047:0].forEach((f,i)=>f&&setTimeout(()=>tone(f,.25,'square',.07),i*90));
    got.forEach(g=>{S.guns.push(g);markSeen(g)});save();
    const cnt={};got.forEach(g=>{const nm=`[${rank(g)}] `+gunName(g);cnt[nm]=(cnt[nm]||0)+1});
    $('gRes').innerHTML=`<div class="pop"><canvas id="gResCv" width="240" height="110" style="width:120px;height:55px"></canvas><br>${Object.entries(cnt).map(([nm,c])=>nm+(c>1?' ×'+c:'')).join('、')}<br><small style="color:#c8b98f">${rk==='UR'?'<b style="color:#ffe14a;font-size:16px">★ UR ちょうちょうレア!!! かみなりが敵をぜんぶけす</b>':rk==='へんてこ'?'へんてこ銃! '+SPG[top.sp].tip:rk==='SSR'?'ちょうレア!!':rk==='SR'?'レア! さいしょから合体ずみ':rare?'ちょっとレア':''} ・ 銃は ぜんぶで${NK}しゅるいの能力</small></div>`;
    drawGun($('gResCv'),top);pulling=false;upPull()},n>1?1400:1000)}

// ---------- bag / fuse ----------
let sel=[];
function fuseResult(a,b){const t=norm([...new Set([...a.t,...b.t])]);
  const sub=a.t.every(k=>b.t.includes(k))||b.t.every(k=>a.t.includes(k));
  const ur=!!(a.ur||b.ur),spk=a.sp||b.sp,same=sub&&!!a.ur===!!b.ur&&(a.sp||'')===(b.sp||'');
  return{id:0,t,ur:ur||undefined,sp:spk||undefined,lv:same?Math.max(a.lv,b.lv)+1:Math.max(a.lv,b.lv)}}
function slotHTML(g){return g?`<canvas width="120" height="64"></canvas><span>${gunName(g)}</span>`:'えらぶ'}
function renderBag(){
  const gs=S.guns.slice().sort((a,b)=>(b.new?1:0)-(a.new?1:0)||(b.ur?1:0)-(a.ur?1:0)||(b.sp?1:0)-(a.sp?1:0)||b.t.length-a.t.length||b.lv-a.lv);
  $('bagGrid').innerHTML=gs.map(g=>`<div class="gc${sel.includes(g.id)?' sel':''}${g.id===S.eq?' use':''}${g.new?' nw':''}" data-id="${g.id}"><canvas width="160" height="88"></canvas><small>${gunName(g)}</small><span class="lv">${g.ur?'<b style="color:#ffe14a">UR</b> ':''}${g.sp?'<b style="color:#00f5d4">へんてこ</b> ':''}Lv${g.lv} ${'★'.repeat(Math.min(7,g.t.length))}</span></div>`).join('');
  $('bagGrid').querySelectorAll('.gc').forEach(el=>drawGun(el.querySelector('canvas'),S.guns.find(g=>g.id===+el.dataset.id)));
  const A=S.guns.find(g=>g.id===sel[0]),B=S.guns.find(g=>g.id===sel[1]);
  $('fA').innerHTML=slotHTML(A);$('fB').innerHTML=slotHTML(B);
  A&&drawGun($('fA').querySelector('canvas'),A);B&&drawGun($('fB').querySelector('canvas'),B);
  if(A&&B){const r=fuseResult(A,B);$('fC').innerHTML=slotHTML(r)+`<span>Lv${r.lv}</span>`;drawGun($('fC').querySelector('canvas'),r)}else $('fC').innerHTML='?';
  $('bFuse').disabled=!(A&&B);$('bEquip').disabled=!(A&&!B);
  const have=new Set();S.guns.forEach(g=>g.t.forEach(k=>have.add(k)));
  const best=S.guns.reduce((m,g)=>Math.max(m,g.t.length),0);
  $('dex').textContent=best===NK?'ぜんぶのせガン かんせい! 同じものどうしでさらにレベルアップできるよ':`もっている能力 ${have.size}/${NK} ・ いちばん合体したじゅう ${best}/${NK} — ${NK}こぜんぶのせを目指そう`;
}
$('bagGrid').addEventListener('click',e=>{const el=e.target.closest('.gc');if(!el)return;au();const id=+el.dataset.id;
  if(sel.includes(id))sel=sel.filter(i=>i!==id);else{if(sel.length>=2)sel.shift();sel.push(id)}tone(600,.05);renderBag()});
$('bFuse').onclick=()=>{const A=S.guns.find(g=>g.id===sel[0]),B=S.guns.find(g=>g.id===sel[1]);if(!A||!B)return;
  if(S.guns.length<=2&&false)return;
  const r=fuseResult(A,B);r.id=S.nid++;const wasEq=S.eq===A.id||S.eq===B.id;
  S.guns=S.guns.filter(g=>g!==A&&g!==B);S.guns.push(r);markSeen(r);if(wasEq)S.eq=r.id;sel=[r.id];save();
  [392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'square',.07),i*70));renderBag();
  $('fHint').textContent=`あたらしい銃「${gunName(r)}」Lv${r.lv} ができた!`;
};
$('bEquip').onclick=()=>{if(sel.length===1){S.eq=sel[0];save();tone(880,.1);sel=[];renderBag();if(inBag)closeBag()}};

// ---------- game ----------
const cv=$('c'),cx=cv.getContext('2d');let W,H,DPR,AX,AY,AR,TOP=56,HUDB=56;
// 大きさは窓 (innerHeight) ではなく canvas から取る (ホーム画面から開くと窓だけ安全域ぶん低く渡る)。0 のときは組み直さない
function rs(){const w0=cv.clientWidth,h0=cv.clientHeight;if(!(w0>=1&&h0>=1))return;DPR=Math.min(2,devicePixelRatio||1);W=w0;H=h0;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);AX=W/2;AY=H/2+18;AR=Math.min(W,H-80)*.46;TOP=Math.max(56,(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0)+56)}
let CS=32,COLS=0,ROWS=0,grid=[],dist=[],city=document.createElement('canvas'),blocks=[];
function solid(){return false}
const cellOf=(x,y)=>[Math.floor(x/CS),Math.floor((y-TOP)/CS)];
const cellC=(c,r)=>[c*CS+CS/2,TOP+r*CS+CS/2];
const TS=480,tiles=[],ov=document.createElement('canvas');
const THEMES={
 grass:{n:'草原',g:[76,140,74],ff:1},
 desert:{n:'砂漠',g:[214,178,110]},
 snow:{n:'雪山',g:[220,232,244]},
 volcano:{n:'火山',g:[74,48,42]},
 ghost:{n:'おばけの森',g:[44,66,52],ff:1},
 space:{n:'宇宙',g:[30,26,52]}};
const TILES={};let theme='grass';
function makeTiles(key){const out=[];for(let t=0;t<3;t++){const c=document.createElement('canvas');c.width=c.height=TS*2;const x=c.getContext('2d');x.scale(2,2);const R=Math.random,P=m=>m+R()*(TS-m*2);
  const E=(a,b,rx,ry,col,rot)=>{x.fillStyle=col;x.beginPath();x.ellipse(a,b,rx,ry,rot||0,0,7);x.fill()};
  if(key==='grass'){GRASS(x,t)}
  if(key==='desert'){for(let i=0;i<40;i++){const a=P(30),b=P(10),w=20+R()*30;x.strokeStyle='rgba(255,240,200,.45)';x.lineWidth=2;x.beginPath();x.moveTo(a-w,b);x.quadraticCurveTo(a,b-6,a+w,b);x.stroke()}
    for(let i=0;i<70;i++)E(P(4),P(4),1.5+R()*2,1.2+R(),'rgba(140,100,50,.35)');
    for(let i=0;i<(t===1?4:2);i++){const a=P(30),b=P(40);E(a+6,b+18,12,4,'rgba(0,0,0,.25)');x.fillStyle='#4f9a4a';rr(x,a-5,b-22,10,40,5);x.fill();rr(x,a-16,b-10,7,16,4);x.fill();rr(x,a+9,b-16,7,14,4);x.fill();x.fillRect(a-12,b,8,4);x.fillRect(a+4,b-4,8,4);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=1;x.beginPath();x.moveTo(a,b-18);x.lineTo(a,b+14);x.stroke()}
    for(let i=0;i<3;i++){const a=P(12),b=P(12);E(a,b,8,6,'#a57c52');E(a-2,b-2,4,2.5,'rgba(255,255,255,.25)')}}
  if(key==='snow'){for(let i=0;i<120;i++)E(P(3),P(3),1+R()*1.6,1+R()*1.6,'rgba(255,255,255,.9)');for(let i=0;i<4;i++)E(P(40),P(30),25+R()*20,12+R()*8,'rgba(170,210,240,.45)',R());
    for(let i=0;i<(t===2?6:3);i++){const a=P(22),b=P(30);E(a+5,b+18,14,4,'rgba(0,0,0,.18)');for(let k=0;k<3;k++){x.fillStyle='#2f5d50';x.beginPath();x.moveTo(a,b-22+k*9);x.lineTo(a-14+k*1.5,b-4+k*9);x.lineTo(a+14-k*1.5,b-4+k*9);x.fill()}x.fillStyle='#fff';x.beginPath();x.moveTo(a,b-22);x.lineTo(a-6,b-14);x.lineTo(a+6,b-14);x.fill();x.fillStyle='#6b4a2f';x.fillRect(a-2,b+14,4,6)}}
  if(key==='volcano'){for(let i=0;i<10;i++){let a=P(20),b=P(20);x.strokeStyle='rgba(255,120,30,.7)';x.lineWidth=2;x.beginPath();x.moveTo(a,b);for(let k=0;k<5;k++){a+=(R()-.5)*30;b+=(R()-.5)*30;x.lineTo(Math.max(6,Math.min(TS-6,a)),Math.max(6,Math.min(TS-6,b)))}x.stroke()}
    for(let i=0;i<8;i++){const a=P(14),b=P(14),r=6+R()*10;E(a+3,b+4,r,r*.7,'rgba(0,0,0,.35)');E(a,b,r,r*.75,'#2a1f1c')}
    if(t!==0){const a=P(50),b=P(40);const g=x.createRadialGradient(a,b,0,a,b,50);g.addColorStop(0,'rgba(255,160,40,.9)');g.addColorStop(.6,'rgba(230,60,20,.8)');g.addColorStop(1,'rgba(120,20,10,0)');x.fillStyle=g;x.beginPath();x.ellipse(a,b,48,32,R(),0,7);x.fill()}}
  if(key==='ghost'){for(let i=0;i<200;i++){const a=P(8),b=P(12),l=4+R()*7;x.strokeStyle=R()<.5?'rgba(90,140,100,.4)':'rgba(20,40,30,.5)';x.lineWidth=1.4;x.beginPath();x.moveTo(a,b);x.lineTo(a+2,b-l);x.stroke()}
    for(let i=0;i<(t===0?2:4);i++){const a=P(20),b=P(26);E(a+4,b+15,13,4,'rgba(0,0,0,.35)');x.fillStyle='#8a8f98';x.beginPath();x.moveTo(a-11,b+14);x.lineTo(a-11,b-6);x.arc(a,b-6,11,Math.PI,0);x.lineTo(a+11,b+14);x.fill();x.strokeStyle='#5b606a';x.lineWidth=2;x.beginPath();x.moveTo(a,b-10);x.lineTo(a,b+4);x.moveTo(a-5,b-5);x.lineTo(a+5,b-5);x.stroke()}
    for(let i=0;i<5;i++){const a=P(10),b=P(10);x.fillStyle='#f1e3c8';x.fillRect(a-1.5,b,3,6);E(a,b,6,4,'#d62839');E(a-2,b-1,1.2,1.2,'#fff');E(a+2,b,1,1,'#fff')}}
  if(key==='space'){for(let i=0;i<90;i++)E(P(2),P(2),R()*1.4+.4,R()*1.4+.4,`rgba(255,255,255,${.3+R()*.6})`);for(let i=0;i<(t===1?5:3);i++){const a=P(30),b=P(30),r=10+R()*20;E(a,b,r,r*.8,'rgba(0,0,0,.3)');x.strokeStyle='rgba(180,170,230,.4)';x.lineWidth=2;x.beginPath();x.ellipse(a,b,r,r*.8,0,3.6,6.1);x.stroke()}
    if(t===2){const a=P(40),b=P(40);E(a,b,18,18,'#ff9f6b');E(a-5,b-5,6,4,'rgba(255,255,255,.4)');x.strokeStyle='rgba(255,220,180,.7)';x.lineWidth=3;x.beginPath();x.ellipse(a,b,30,8,-.3,0,7);x.stroke()}}
  out.push(c)}return out}
function GRASS(x,t){
    const R=Math.random,P=m=>m+R()*(TS-m*2);
    for(let i=0;i<260;i++){const tx=P(10),ty=P(14),l=4+R()*7;x.strokeStyle=R()<.5?'rgba(150,215,140,.45)':'rgba(40,95,55,.45)';x.lineWidth=1.4;x.beginPath();for(let k=-1;k<=1;k++){x.moveTo(tx+k*2,ty);x.lineTo(tx+k*3.5,ty-l)}x.stroke()}
    const fc=['#ffd6e8','#fff3b0','#c9d8ff','#ffffff'];for(let i=0;i<40;i++){const fx=P(8),fy=P(8),c=fc[Math.floor(R()*fc.length)];x.fillStyle=c;x.globalAlpha=.8;for(let k=0;k<5;k++){const a=k/5*6.28;x.beginPath();x.arc(fx+Math.cos(a)*2.4,fy+Math.sin(a)*2.4,1.8,0,7);x.fill()}x.globalAlpha=1;x.fillStyle='#ffcf4a';x.beginPath();x.arc(fx,fy,1.3,0,7);x.fill()}
    for(let i=0;i<(t===2?6:3);i++){const r=6+R()*12,rx=P(r+8),ry=P(r+8);x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(rx+3,ry+4,r,r*.7,0,0,7);x.fill();x.fillStyle='#5a6570';x.beginPath();x.ellipse(rx,ry,r,r*.75,.3,0,7);x.fill();x.fillStyle='rgba(220,235,255,.22)';x.beginPath();x.ellipse(rx-r*.3,ry-r*.3,r*.4,r*.25,.3,0,7);x.fill()}
    if(t===1){const px=TS*.5,py=TS*.5;x.fillStyle='rgba(70,130,190,.6)';x.beginPath();x.ellipse(px,py,46,30,.2,0,7);x.fill();x.fillStyle='rgba(190,225,255,.3)';x.beginPath();x.ellipse(px-12,py-8,16,6,.2,0,7);x.fill()}
}
function buildCity(){if(!TILES[theme])TILES[theme]=makeTiles(theme);
  ov.width=W*DPR;ov.height=H*DPR;const x=ov.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);
  const v=x.createRadialGradient(W/2,(H+TOP)/2,Math.min(W,H)*.35,W/2,(H+TOP)/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(5,10,10,0)');v.addColorStop(1,'rgba(5,10,10,.45)');x.fillStyle=v;x.fillRect(0,0,W,H);
  x.fillStyle='#14121c';x.fillRect(0,0,W,TOP)}
const PH=[{n:'あさ',g:[66,128,72],t:[255,180,130,.14],nt:.05,sun:[255,210,160,.25]},{n:'ひる',g:[82,150,78],t:[255,255,230,.04],nt:0,sun:[255,255,220,.18]},{n:'ゆうがた',g:[90,100,52],t:[255,100,40,.22],nt:.4,sun:[255,140,60,.3]},{n:'よる',g:[24,47,35],t:[10,20,60,.28],nt:1,sun:[170,200,255,.12]}];
const DAY=40;
function sky(time){const u=(time%(DAY*4))/DAY,i=Math.floor(u),f=u-i,j=(i+1)%4,k=Math.max(0,(f-.8)/.2),L=(a,b)=>a.map((v,n)=>v+(b[n]-v)*k),A=PH[i],B=PH[j];return{i,k,g:L(A.g,B.g),t:L(A.t,B.t),sun:L(A.sun,B.sun),nt:A.nt+(B.nt-A.nt)*k}}
const hsh=(a,b)=>{let h=Math.imul(a,374761393)+Math.imul(b,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
function glow(x,a,b,r,rgb,al){const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,`rgba(${rgb},${al})`);g.addColorStop(1,`rgba(${rgb},0)`);x.save();x.globalCompositeOperation='lighter';x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,7);x.fill();x.restore()}
function flow(){}
function pushOut(o){const [c0,r0]=cellOf(o.x,o.y);for(let r=r0-1;r<=r0+1;r++)for(let c=c0-1;c<=c0+1;c++){if(!solid(c,r))continue;
  const rx=c*CS,ry=TOP+r*CS,nx=Math.max(rx,Math.min(o.x,rx+CS)),ny=Math.max(ry,Math.min(o.y,ry+CS));let dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
  if(d<o.r){if(d<.01){const [cx2,cy2]=cellC(c,r);dx=o.x-cx2;dy=o.y-cy2;d=Math.hypot(dx,dy)||1;o.x+=dx/d*2;o.y+=dy/d*2}else{o.x+=dx/d*(o.r-d);o.y+=dy/d*(o.r-d)}}}}
function los(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay),n=Math.ceil(d/(CS/3));for(let i=1;i<n;i++){const t=i/n,[c,r]=cellOf(ax+(bx-ax)*t,ay+(by-ay)*t);if(solid(c,r))return false}return true}
addEventListener('resize',()=>{rs();buildCity()});rs();buildCity();
let G=null,run=false,paused=false;
const STG=[
 {n:'はじまりの草原',th:'grass',goal:3,fin:'boss',hm:1,rw:150},
 {n:'あつい砂漠',th:'desert',goal:4,fin:'boss',hm:1.3,rw:250},
 {n:'こおりの雪山',th:'snow',goal:5,fin:'maou',hm:1.4,rw:400},
 {n:'もえる火山',th:'volcano',goal:6,fin:'maou',hm:1.7,rw:600},
 {n:'おばけの森',th:'ghost',goal:7,fin:'maou',hm:2,rw:800},
 {n:'さいごの宇宙',th:'space',goal:8,fin:'maou',hm:2.5,rw:1200}];
if(!S.clr)S.clr=[];let lastStage=-1;
function renderStages(){const un=i=>i===0||S.clr[i-1];$('stList').innerHTML=STG.map((st,i)=>`<button class="ef stg" data-i="${i}" ${un(i)?'':'disabled'} style="--c:rgb(${THEMES[st.th].g.join(',')})"><b>${un(i)?'':'[ロック] '}ステージ${i+1} ${st.n}${S.clr[i]?' ★クリア':''}</b><small>ウェーブ${st.goal}の${st.fin==='maou'?'まおう':'ボス'}をたおせ ・ ほうび ${st.rw}コイン</small></button>`).join('')+`<button class="ef stg" data-i="-1" style="--c:#c8b98f"><b>エンドレス</b><small>どこまでも つづく草原。記録にちょうせん</small></button>`}
function newGame(stage){if(stage===undefined)stage=lastStage;lastStage=stage;theme=stage>=0?STG[stage].th:'grass';buildCity();const g=eqGun();G={stage,ff:0,dist:0,efc:0,act:null,shield:0,stop:0,ban:null,spots:[],chests:[],ct:12,th:3,warn:0,flash:0,p:{x:0,y:0,r:14,hp:100,mhp:100,inv:0,face:0},lv:1,xp:0,nx:xpNeed(1),pendLv:0,lvOpen:false,w:{},ps:{},evo:{},combo:0,comboT:0,bestCombo:0,st:stats(g),en:[],bu:[],eb:[],pk:[],it:6,boost:0,mag:0,fx:[],tx:[],t:0,sp:0,cd:0,kills:0,coins:0,wave:1,shake:0};
  {const n=6,a0=Math.random()*6.28;for(let i=0;i<n;i++){const a=a0+i/n*6.28+(Math.random()-.5)*.6,d=550+i*480+Math.random()*250,sx=Math.cos(a)*d,sy=Math.sin(a)*d,sp={x:sx,y:sy,left:100};G.spots.push(sp);
    for(let k=0;k<100;k++){const r=15*Math.sqrt(k+.5),t=k*2.39996;G.pk.push({k:'coin',x:sx+Math.cos(t)*r,y:sy+Math.sin(t)*r,vx:0,vy:0,l:Infinity,sp})}}}
  for(let i=0;i<8;i++){const a=Math.random()*6.28,d=260+Math.random()*2200;G.chests.push({x:Math.cos(a)*d,y:Math.sin(a)*d})}
  G.M=mods();G.p.mhp=G.p.hp=G.M.mhp;
  if(S.ef)G.efc=efCd(S.ef)*.5;
  $('hud').style.display='block';scr('');run=true;paused=false;hud()}
// 画面の外にいる まおう・さいごのボス (印を出す相手)
function bossMarks(){if(!G)return[];const p=G.p,out=[];for(const m of [G.maou,G.final]){if(!m||m.hp<=0||out.includes(m)||G.en.indexOf(m)<0)continue;if(Math.abs(m.x-p.x)>W/2-10||Math.abs(m.y-p.y)>(H-TOP)/2-10)out.push(m)}return out}
function hud(){HUDB=Math.max(TOP,($('hud').offsetHeight||TOP)+4);const hf=Math.max(0,G.p.hp/G.p.mhp);$('hpBar').style.width=(hf*100)+'%';$('hpBar').style.background=hf<.3?'#ff4d6a':'#5dff9a';$('hpTx').textContent=Math.ceil(Math.max(0,G.p.hp))+'/'+G.p.mhp;$('xpBar').style.width=(G.xp/G.nx*100)+'%';$('xpLv').textContent='Lv'+G.lv;$('bd').innerHTML=`<span style="--c:#fff3d6">たおした ${G.kills}</span>`+Object.entries(G.w).map(([k,l])=>G.evo[k]?`<span class="ev" style="--c:#ffcf4a">★${EVO[k].n}</span>`:`<span style="--c:${SW[k].c}">${SW[k].n} ${l}</span>`).join('');$('wv').textContent=(G.stage>=0?'ST'+(G.stage+1)+' '+PH[Math.floor(G.t/DAY)%4].n+' ・ ウェーブ'+G.wave+'/'+STG[G.stage].goal:PH[Math.floor(G.t/DAY)%4].n+' ・ ウェーブ'+G.wave)+' ・ '+Math.floor(G.dist)+'m';$('cn').textContent='● '+(S.coins+G.coins)}
const ET={puni:{r:15,hp:1,sp:42,c:'#6aa8ff',coin:2},haya:{r:11,hp:1,sp:78,c:'#f06bb4',coin:2},deka:{r:26,hp:5,sp:26,c:'#8d5bd6',coin:8},nage:{r:14,hp:2,sp:40,c:'#ff9a3c',coin:4},boss:{r:46,hp:45,sp:28,c:'#ff4d6a',coin:30},yoroi:{r:21,hp:25,sp:34,c:'#8d99ae',coin:15},oni:{r:18,hp:10,sp:50,c:'#e63946',coin:10},maou:{r:66,hp:260,sp:24,c:'#3a0ca3',coin:100}};
function spawn(force,ang){if(G.en.length>330&&force!=='boss'&&force!=='maou')return;const w=G.wave;let tp='puni';const r=Math.random();if(w>=2&&r<.25)tp='haya';if(w>=3&&r>.88)tp='deka';if(w>=2&&r>=.25&&r<.42)tp='nage';const r2=Math.random();if(w>=3&&r2<.05)tp='oni';else if(w>=4&&r2<.11)tp='yoroi';if(force)tp=force;
  const d=ET[tp];const hw=W/2+30,hh=(H-TOP)/2+30,side=Math.floor(Math.random()*4),u=Math.random()*2-1;
  let sx=G.p.x+(side===0?u*hw:side===1?hw:side===2?u*hw:-hw),sy=G.p.y+(side===0?-hh:side===1?u*hh:side===2?hh:u*hh);
  if(ang!==undefined){const R=Math.max(W,H)*.62,j=(Math.random()-.5)*1.1;sx=G.p.x+Math.cos(ang+j*.5)*R+Math.cos(ang+1.57)*j*160;sy=G.p.y+Math.sin(ang+j*.5)*R+Math.sin(ang+1.57)*j*160}
  G.en.push({id2:(G.eid=(G.eid||0)+1),born:.2,x:sx,y:sy,r:d.r,hp:d.hp*(1+(w-1)*.12)*(G.stage>0?1+G.stage*.15:1),mh:d.hp*(1+(w-1)*.12)*(G.stage>0?1+G.stage*.15:1),sp:d.sp*(1+(w-1)*.02),c:d.c,coin:d.coin,tp,boss:tp==='boss',th:tp==='boss'?2.5:1.5+Math.random(),slow:0,fl:0,bob:Math.random()*6})}
function nearest(x,y,ex,max=1e9){let b=null,bd=max;for(const e of G.en){if(e===ex||e.hp<=0)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
function hurt(e,d,nk){if(e.tp==='yoroi'){d*=.4;if(!nk&&Math.random()<.15&&G)G.fx.push({k:'p',x:e.x,y:e.y-e.r,vx:0,vy:-60,l:.25,c:'#ffffff'})}if(e.tp==='maou'||e.tp==='boss')d=Math.min(d,e.tp==='maou'?25:60);e.hp-=d;if(!nk)e.fl=.1;if(G&&!nk){const a=Math.atan2(e.y-G.p.y,e.x-G.p.x);e.x+=Math.cos(a)*6;e.y+=Math.sin(a)*6}if(e.hp<=0&&!e.dead){e.dead=1;G.kills++;if(G){G.combo++;G.comboT=1.3;if(G.combo>G.bestCombo)G.bestCombo=G.combo;if(G.combo%100===0){tone(1047,.2,'square',.07);tone(1568,.3,'square',.06)}}if(G&&e===G.final&&run){G.final=null;G.shield=99;setTimeout(stageClear,1800)}if(e.tp==='maou'){G.shake=.8;G.flash=.5;G.ban={s:'まおうをたおした!!',c:'#ffcf4a',l:2.5};G.chests.push({x:e.x,y:e.y});[392,523,659,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>tone(f,.3,'square',.09),i*110));for(let i=0;i<40;i++){const a=Math.random()*6.28,v=80+Math.random()*260;G.fx.push({k:'p',x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.9,c:['#ffcf4a','#ff4d6a','#c77dff','#fff'][i%4]})}G.maou=null}
  if(e.boss){G.shake=.5;G.tx.push({x:e.x,y:e.y-60,s:'ボスをたおした!',l:2,big:1});[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.22,'square',.08),i*90));G.fx.push({k:'ring',x:e.x,y:e.y,l:.5,r:200})}{const gv={puni:1,haya:1,nage:2,deka:3,oni:8,yoroi:8,boss:30,maou:80}[e.tp]||1;G.pk.push({k:'gem',v:gv,x:e.x,y:e.y,vx:0,vy:0,l:1e9});G.gc=(G.gc||0)+1;if(G.gc>350){const i2=G.pk.findIndex(q=>q.k==='gem');if(i2>=0){const o=G.pk[i2];G.pk.splice(i2,1);G.gc--;const n=G.pk[G.pk.length-1];n.v+=o.v}}
  const nc=e.coin<=2?(Math.random()<.3?1:0):e.coin;for(let i=0;i<nc+(nc?Math.floor(G.dist/150):0);i++){const a=Math.random()*6.28,v=40+Math.random()*60;G.pk.push({k:'coin',x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:9})}}
  for(let i=0;i<12;i++){const a=Math.random()*7,v=80+Math.random()*140;G.fx.push({k:'p',x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.45,c:e.c})}G.fx.push({k:'ring',x:e.x,y:e.y,l:.2,r:e.r*1.8});tone(180,.08,'triangle',.07,90)}}
function ouch(dmg){dmg=dmg||10;const p=G.p;if(p.inv>0||G.shield>0)return false;const was=p.hp;p.hp-=dmg;p.inv=.6;G.hurtT=.25;G.shake=.2;noise(.15,.15);tone(140,.18,'sawtooth',.06,60);if(was>p.mhp*.3&&p.hp<=p.mhp*.3&&p.hp>0){[0,1,2].forEach(i=>{setTimeout(()=>tone(988,.12,'square',.09),300+i*260);setTimeout(()=>tone(740,.12,'square',.09),430+i*260)});G.tx.push({x:p.x,y:p.y-50,s:'HPがピンチ!',l:1.6,big:1})}
  hud();if(p.hp<=0){over();return true}return false}
const ITEMS=['heart','rapid','bomb','magnet'];
function spawnItem(){const k=G.p.hp<G.p.mhp*.5&&Math.random()<.5?'heart':ITEMS[Math.floor(Math.random()*ITEMS.length)];let x,y,n=0;do{x=G.p.x+(Math.random()-.5)*(W-80);y=G.p.y+(Math.random()-.5)*(H-TOP-80);n++}while(Math.hypot(x-G.p.x,y-G.p.y)<140&&n<20);
  G.pk.push({k,x,y,vx:0,vy:0,l:10});G.fx.push({k:'ring',x,y,l:.3,r:40});tone(990,.12,'triangle',.06)}
function getItem(it){const p=G.p;if(it.k==='gem'){G.gc--;addXp(it.v);if(Math.random()<.4)tone(1500+Math.random()*500,.03,'sine',.025);return}
  if(it.k==='coin'){G.coins+=(G.act&&G.act.k==='matsuri')?2:1;if(Math.random()<.5)tone(1200+Math.random()*300,.05,'square',.03);return}
  const lab={heart:'ハート +1',rapid:'れんしゃ アップ!',bomb:'ドカーン!',magnet:'マグネット!'}[it.k];G.tx.push({x:p.x,y:p.y-24,s:lab,l:1.2,big:1});
  [660,880,1320].forEach((f,i)=>setTimeout(()=>tone(f,.12,'square',.06),i*60));
  if(it.k==='heart')p.hp=Math.min(p.mhp,p.hp+35);
  if(it.k==='rapid')G.boost=7;
  if(it.k==='magnet')G.mag=9;
  if(it.k==='bomb'){G.shake=.4;noise(.5,.25);G.fx.push({k:'ring',x:p.x,y:p.y,l:.45,r:Math.max(W,H)});for(const e of G.en)if(e.born<=0)hurt(e,999);G.eb=[]}
  hud()}
function hitE(b,e){const st=G.st;if(b.sub){hurt(e,b.d);return}let d=b.d*G.M.might;if(e.trap>0)d*=2;if(st.t.has('crit')&&Math.random()<.25){d*=3;G.tx.push({x:e.x,y:e.y-14,s:'クリティカル!',l:.6})}hurt(e,d);
  if(st.t.has('fire')){e.burn=2;e.bd=b.d*.8}
  if(st.t.has('knock')){const a=Math.atan2(e.y-G.p.y,e.x-G.p.x);e.x+=Math.cos(a)*28;e.y+=Math.sin(a)*28}
  if(st.t.has('split')&&!b.child){for(let i=0;i<3;i++){const a=Math.atan2(b.vy,b.vx)+(i-1)*.9;G.bu.push({x:e.x,y:e.y,vx:Math.cos(a)*st.spd*.8,vy:Math.sin(a)*st.spd*.8,d:b.d*.45,pi:0,hit:[e],l:.6,child:1,bn:0,age:0})}}
  if(b.bn>0){const n=nearest(e.x,e.y,e,240);if(n&&!b.hit.includes(n)){b.bn--;b.pi++;const a=Math.atan2(n.y-b.y,n.x-b.x),sp=Math.hypot(b.vx,b.vy);b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;b.l=Math.max(b.l,.8)}}
  if(st.t.has('freeze'))e.slow=1.6;
  if(st.t.has('explode')){G.fx.push({k:'ring',x:e.x,y:e.y,l:.3,r:60});for(const o of G.en)if(o!==e&&Math.hypot(o.x-e.x,o.y-e.y)<60)hurt(o,b.d*.7);noise(.15,.12);G.shake=.12}
  if(st.t.has('chain')){let from=e;const done=[e];for(let i=0;i<2;i++){let n=null,bd=130;for(const o of G.en){if(done.includes(o)||o.hp<=0)continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;n=o}}if(!n)break;G.fx.push({k:'z',x:from.x,y:from.y,x2:n.x,y2:n.y,l:.15});hurt(n,b.d*.6);done.push(n);from=n}}
}
let joy=null;
cv.addEventListener('pointerdown',e=>{au();if(!run||paused)return;try{cv.setPointerCapture(e.pointerId)}catch(x){}joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(joy&&e.pointerId===joy.id){joy.x=e.clientX;joy.y=e.clientY}});
const up=e=>{if(joy&&e.pointerId===joy.id)joy=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

function step(dt){const p=G.p,st=G.st;G.t+=dt;
  let nw=1+Math.floor(G.t/25);if(G.stage>=0)nw=Math.min(nw,STG[G.stage].goal);if(nw!==G.wave){G.wave=nw;G.tx.push({x:G.p.x,y:G.p.y-130,s:'ウェーブ '+nw,l:1.5,big:1});tone(440,.3,'sawtooth',.05,880)}
  // move
  if(joy){let dx=joy.x-joy.ox,dy=joy.y-joy.oy;const l=Math.hypot(dx,dy);if(l>4){p.mv=Math.atan2(dy,dx);const k=Math.min(l/45,1)*190*G.M.spd;p.x+=dx/l*k*dt;p.y+=dy/l*k*dt}}
  G.dist=Math.max(G.dist,Math.hypot(p.x,p.y)/40);
  G.ff-=dt;if(G.ff<=0){flow();G.ff=.25}
  // spawn
  {const wt=G.t-(G.wave-1)*25,stg=G.stage>=0?STG[G.stage]:null,finW=stg&&G.wave===stg.goal,maouW=!stg&&G.wave%5===0,bossW=finW||(G.wave%3===0&&!maouW)||maouW;if(G.evWave!==G.wave){G.evWave=G.wave;G.ev={}}const ev=G.ev;
   if(finW&&!ev.fin&&wt>2){ev.fin=1;ev.boss=1;spawn(stg.fin);const f=G.en[G.en.length-1];f.hp*=stg.hm;f.mh=f.hp;G.final=f;if(stg.fin==='maou')G.maou=f;G.ban={s:'さいごの '+(stg.fin==='maou'?'まおう':'ボス')+'!!',c:'#ff4d6a',l:2.6};G.shake=.5;noise(1,.3);[98,92,87,82].forEach((q,i)=>setTimeout(()=>tone(q,.5,'sawtooth',.1,q*.7),i*300))}
   if(maouW&&!ev.maou&&wt>2){ev.maou=1;ev.boss=1;spawn('maou');G.maou=G.en[G.en.length-1];G.ban={s:'まおうが あらわれた!!',c:'#c77dff',l:2.8};G.shake=.6;noise(1.2,.3);[98,92,87,82,78].forEach((f,i)=>setTimeout(()=>tone(f,.5,'sawtooth',.1,f*.7),i*300))}
   if(bossW&&!maouW&&!ev.boss&&wt>1.5){ev.boss=1;spawn('boss');G.tx.push({x:p.x,y:p.y-120,s:'ボスがきた!',l:2,big:1});[196,185,175,165].forEach((f,i)=>setTimeout(()=>tone(f,.35,'sawtooth',.08),i*250))}
   if(!bossW&&!ev.warn&&wt>10){ev.warn=1;G.rushA=Math.random()*6.28;G.warnT=2;G.tx.push({x:p.x,y:p.y-120,s:'大群がくるぞ!',l:2,big:1});[0,1,2,3].forEach(i=>setTimeout(()=>tone(880,.15,'square',.08),i*220))}
   if(!bossW&&!ev.rush&&wt>12){ev.rush=1;G.rushLeft=18+G.wave*4;G.rushT=0}
   if(G.rushLeft>0){G.rushT-=dt;while(G.rushT<=0&&G.rushLeft>0){spawn(Math.random()<.65?'haya':'puni',G.rushA);G.rushLeft--;G.rushT+=.07}}
   if(!ev.calm&&wt>20){ev.calm=1;G.tx.push({x:p.x,y:p.y-120,s:'ひとやすみ',l:1.6,big:1});spawnItem();tone(523,.3,'sine',.05,784)}
   const calm=wt>20&&!finW,mod=finW?.55:calm?0:(!bossW&&wt>10&&wt<15)?.25:.6+.6*Math.max(0,Math.sin(wt*.9));
   G.sp-=dt*mod;if(G.sp<=0&&G.en.length<320){const k=2+Math.floor(Math.random()*Math.min(5,1+G.wave/2))+Math.floor(G.lv/6)+Object.keys(G.evo).length;for(let i=0;i<k;i++)spawn();G.sp=Math.max(.35,.85-G.wave*.04)}}
  G.warnT=Math.max(0,(G.warnT||0)-dt);
  // shoot
  if(st.sp&&SPG[st.sp].noaim){G.cd-=dt;if(G.cd<=0){G.cd=G.M.cd/(st.rate*(G.boost>0?2.2:1));spShoot(st.sp,p,p.face,st)}}
  G.cd-=st.sp&&SPG[st.sp].noaim?0:dt;let tg=null,tb=1e9;for(const e of G.en){if(e.hp<=0||e.born>0)continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<tb&&los(p.x,p.y,e.x,e.y)){tb=d;tg=e}}if(tg){p.face=Math.atan2(tg.y-p.y,tg.x-p.x);
    if(st.sp&&!SPG[st.sp].noaim){if(G.cd<=0){G.cd=G.M.cd/(st.rate*(G.boost>0?2.2:1));spShoot(st.sp,p,p.face,st,tg);if(G.t-lastShot>.07){lastShot=G.t;tone(520,.05,'triangle',.03,300)}}}
    else if(G.cd<=0){G.cd=G.M.cd/(st.rate*(G.boost>0?2.2:1));const n=st.n;for(let i=0;i<n;i++){const a=p.face+(i-(n-1)/2)*.22;const dirs=[a];if(st.t.has('back')&&i===0)dirs.push(a+Math.PI);for(const aa of dirs)G.bu.push({x:p.x+Math.cos(aa)*18,y:p.y+Math.sin(aa)*18,vx:Math.cos(aa)*st.spd,vy:Math.sin(aa)*st.spd,d:st.dmg,pi:st.pierce,hit:[],l:2,bn:st.t.has('bounce')?2:0,age:0,ph:Math.random()*6})}
      if(G.t-lastShot>.07){lastShot=G.t;tone(st.t.has('explode')?140:760,.05,'square',.03,st.t.has('explode')?60:380)}}}
  {const pi=Math.floor(G.t/DAY)%4;if(pi!==G.phase){if(G.phase!==undefined){G.tx.push({x:p.x,y:p.y-110,s:PH[pi].n+'になった',l:1.8,big:1});tone(pi===3?330:660,.4,'sine',.05,pi===3?220:990)}G.phase=pi}}
  subStep(dt);G.comboT-=dt;if(G.comboT<=0)G.combo=0;G.hurtT=Math.max(0,(G.hurtT||0)-dt);
  efStep(dt);G.shield=Math.max(0,G.shield-dt);G.stop=Math.max(0,G.stop-dt);if(!G.act)G.efc=Math.max(0,G.efc-dt);if(G.ban)G.ban.l-=dt;efBtn();
  // thunder (UR)
  G.flash=Math.max(0,G.flash-dt);
  if(st.inf.ur){G.th-=dt;if(G.th<.8&&!G.warn){G.warn=1;G.tx.push({x:p.x,y:p.y-70,s:'ゴロゴロ…',l:.9,big:1});tone(60,.8,'sawtooth',.06,40)}
    if(G.th<=0){G.th=4;G.warn=0;const a=Math.random()*6.28,r=50+Math.random()*40,tx=p.x+Math.cos(a)*r,ty=p.y+Math.sin(a)*r;
      G.fx.push({k:'thunder',x:tx,y:ty,l:.5,seed:Math.random()*1000});for(let i=1;i<6;i++){const aa=a+i*1.2566+(Math.random()-.5)*.6,rr2=120+Math.random()*Math.min(W,H)*.35;setTimeout(()=>{if(!G)return;const bx=G.p.x+Math.cos(aa)*rr2,by=G.p.y+Math.sin(aa)*rr2;G.fx.push({k:'thunder',x:bx,y:by,l:.5,seed:Math.random()*1000});noise(.3,.18)},i*70)}G.fx.push({k:'ring',x:tx,y:ty,l:.45,r:Math.max(W,H)});G.flash=.35;G.shake=.6;
      noise(.9,.35);tone(90,.7,'sawtooth',.12,30);
      for(const e of G.en)if(e.born<=0&&e.hp>0)hurt(e,1e6,1);G.eb=[];G.tx.push({x:p.x,y:p.y-90,s:'ドーン!',l:1,big:1})}}
  // bullets
  for(const b of G.bu){if(b.sp){b.age+=dt;spUpd(b,dt,p);b.age-=dt}if(st.t.has('homing')&&!b.sub&&!b.fixed&&b.sp!=='banana'&&b.sp!=='punch'){const e=nearest(b.x,b.y,null,220);if(e){const a=Math.atan2(b.vy,b.vx),ta=Math.atan2(e.y-b.y,e.x-b.x);let da=((ta-a+Math.PI*3)%(Math.PI*2))-Math.PI;const na=a+Math.max(-7*dt,Math.min(7*dt,da));b.vx=Math.cos(na)*st.spd;b.vy=Math.sin(na)*st.spd}}
    b.age+=dt;if(st.t.has('boom')&&!b.child&&!b.sp&&!b.sub){if(b.age>.42&&!b.ret){b.ret=1;b.hit=[];b.pi+=99}if(b.ret){const a=Math.atan2(p.y-b.y,p.x-b.x),sp=st.spd*1.1;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;if(Math.hypot(p.x-b.x,p.y-b.y)<16)b.l=0}}
    let wx=0,wy=0;if(st.t.has('wave')&&!b.child&&!b.fixed&&!b.sub){const sp=Math.hypot(b.vx,b.vy)||1,w=Math.cos(b.age*16+b.ph)*sp*.6;wx=-b.vy/sp*w;wy=b.vx/sp*w}
    if(!b.fixed){const mu=b.mul??1;b.x+=(b.vx+wx)*dt*mu;b.y+=(b.vy+wy)*dt*mu}b.l-=dt;if(!b.keep&&(Math.abs(b.x-p.x)>W/2+40||Math.abs(b.y-p.y)>H/2+40))b.l=0;if(b.sp==='makibishi'&&Math.hypot(b.x-p.x,b.y-p.y)>Math.max(W,H))b.l=0;{const [bc,br]=cellOf(b.x,b.y);if(b.l>0&&solid(bc,br)){b.l=0;G.fx.push({k:'p',x:b.x,y:b.y,vx:0,vy:0,l:.15,c:'#fff'})}}
    if(b.nohit||(b.sp==='blackhole'))continue;
    for(const e of G.en){if(b.l<=0)break;if(e.hp<=0||e.born>0||b.hit.includes(e))continue;const dd=Math.hypot(e.x-b.x,e.y-b.y);
      if(b.ring?Math.abs(dd-b.rad)<e.r+10:dd<e.r+(b.sp?b.hr:st.t.has('big')&&!b.child?18:8)){b.hit.push(e);hitE(b,e);if(b.sp)spHit(b,e);if(b.ring)continue;if(b.pi-->0){}else b.l=0}}}
  G.bu=G.bu.filter(b=>b.l>0);
  // enemies
  for(const e of G.en){if(e.hp<=0)continue;if(G.stop>0&&e.born<=0)continue;e.slow=Math.max(0,e.slow-dt);e.fl=Math.max(0,e.fl-dt);e.bob+=dt*8;
    if(e.born>0){e.born-=dt;continue}
    if(e.burn>0){e.burn-=dt;hurt(e,e.bd*dt,1);if(Math.random()<.3)G.fx.push({k:'p',x:e.x+(Math.random()-.5)*e.r,y:e.y-e.r*.3,vx:0,vy:-60,l:.3,c:'#ff7a1a'});if(e.hp<=0)continue}
    let tx=p.x,ty=p.y;const [ec,er]=cellOf(e.x,e.y);
    if(!los(e.x,e.y,p.x,p.y)&&dist.length){let bd=solid(ec,er)?1e9:dist[er*COLS+ec],bn=null;
      for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nc=ec+dc,nr=er+dr;if(solid(nc,nr))continue;if(dc&&dr&&(solid(ec+dc,er)||solid(ec,er+dr)))continue;const v=dist[nr*COLS+nc];if(v<bd){bd=v;bn=[nc,nr]}}
      if(bn){[tx,ty]=cellC(bn[0],bn[1])}}
    let a=Math.atan2(ty-e.y,tx-e.x);const dp=Math.hypot(p.x-e.x,p.y-e.y);let s=e.sp*(e.slow>0?.45:1);
    if(e.trap>0||e.stick>0){e.trap=(e.trap||0)-dt;e.stick=(e.stick||0)-dt;s=0;if(e.trap>0)e.y-=8*dt}
    if(e.conf>0){e.conf-=dt;if(Math.random()<dt*2)e.ca=Math.random()*6.28;a=e.ca}
    if(e.tp==='oni'){e.cd=(e.cd??1)-dt;e.st=e.st||'walk';
      if(e.st==='walk'&&e.cd<=0&&dp<300){e.st='aim';e.stt=.7;e.la=Math.atan2(p.y-e.y,p.x-e.x);tone(700,.1,'square',.05,1000)}
      if(e.st==='aim'){s=0;e.stt-=dt;e.la=Math.atan2(p.y-e.y,p.x-e.x);if(e.stt<=0){e.st='dash';e.stt=.55;noise(.15,.1)}}
      else if(e.st==='dash'){a=e.la;s=440;e.stt-=dt;if(Math.random()<.6)G.fx.push({k:'p',x:e.x,y:e.y,vx:0,vy:0,l:.3,c:'#e63946'});if(e.stt<=0){e.st='walk';e.cd=1.6}}}
    if(e.tp==='maou'){e.th-=dt*(e.slow>0?.6:1);e.ph=e.ph||0;if(dp<170)s=0;
      if(e.th<=0){e.th=3;const m=e.ph++%3;
        if(m===0){for(let i=0;i<24;i++){const aa=i/24*6.28+e.ph;setTimeout(()=>{if(!G||e.hp<=0)return;G.eb.push({x:e.x,y:e.y,vx:Math.cos(aa)*120,vy:Math.sin(aa)*120,l:5})},i*45)}tone(160,.6,'sawtooth',.08,60)}
        if(m===1){for(let i=0;i<5;i++){const aa=i/5*6.28;spawn(Math.random()<.5?'oni':'haya');const n=G.en[G.en.length-1];n.x=e.x+Math.cos(aa)*90;n.y=e.y+Math.sin(aa)*90}G.tx.push({x:e.x,y:e.y-90,s:'てしたを よんだ!',l:1.4})}
        if(m===2){(G.slams=G.slams||[]).push({x:p.x,y:p.y,t:1.1,r:120});tone(90,.9,'sawtooth',.1,40)}}}
    if(e.boss){e.th-=dt*(e.slow>0?.5:1);if(e.th<=0&&dp<420){e.th=2.6;const n=10,o=Math.random();for(let i=0;i<n;i++){const aa=(i+o)/n*6.28;G.eb.push({x:e.x,y:e.y,vx:Math.cos(aa)*95,vy:Math.sin(aa)*95,l:5})}tone(150,.25,'sawtooth',.06,90)}}
    if(e.tp==='nage'){if(dp<190)s=dp<150?-s*.6:0;e.th-=dt*(e.slow>0?.5:1);if(e.th<=0&&dp<320){e.th=2.4;G.eb.push({x:e.x,y:e.y,vx:Math.cos(a)*115,vy:Math.sin(a)*115,l:4});tone(300,.08,'triangle',.04,200)}}
    e.x+=Math.cos(a)*s*dt;e.y+=Math.sin(a)*s*dt;{const fd=Math.hypot(p.x-e.x,p.y-e.y),lim=Math.max(W,H)*1.3;if(fd>lim){if(e.boss||e.tp==='maou'){e.x=p.x+(e.x-p.x)/fd*lim*.6;e.y=p.y+(e.y-p.y)/fd*lim*.6}else{e.hp=0;e.dead=1}}}
    if(dp<p.r+e.r-3&&!(e.trap>0)&&ouch(e.tp==='maou'?20:e.boss?15:e.tp==='oni'&&e.st==='dash'?15:e.tp==='yoroi'?12:8))return}
  // enemy shots
  if(G.slams){for(const sl of G.slams){if(G.stop>0)continue;sl.t-=dt;if(sl.t<=0&&!sl.done){sl.done=1;G.shake=.6;noise(.5,.3);G.fx.push({k:'ring',x:sl.x,y:sl.y,l:.4,r:sl.r*1.2,c:'199,125,255'});if(Math.hypot(p.x-sl.x,p.y-sl.y)<sl.r&&ouch(25))return}}G.slams=G.slams.filter(sl=>sl.t>-.3)}
  for(const b of G.eb){if(G.stop>0)continue;b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;if(Math.hypot(b.x-p.x,b.y-p.y)<p.r+8){b.l=0;if(ouch(9))return}}G.eb=G.eb.filter(b=>b.l>0);
  // pickups
  G.boost=Math.max(0,G.boost-dt);G.mag=Math.max(0,G.mag-dt);G.it-=dt;if(G.it<=0){spawnItem();G.it=8+Math.random()*4}
  for(const sp of G.spots)if(sp.left>0&&!sp.pull&&Math.hypot(sp.x-p.x,sp.y-p.y)<190){sp.pull=1;G.tx.push({x:p.x,y:p.y-50,s:'おたから すいこみ!',l:1.4,big:1});[784,988,1175,1568].forEach((f,i)=>setTimeout(()=>tone(f,.12,'square',.06),i*60))}
  for(const it of G.pk){it.l-=dt;it.vx*=.9;it.vy*=.9;it.x+=it.vx*dt;it.y+=it.vy*dt;const d=Math.hypot(p.x-it.x,p.y-it.y),mr=(it.sp&&it.sp.pull)?1e9:G.mag>0?Math.max(W,H)*.6:(it.k==='coin'||it.k==='gem'?60*G.M.mag:0);
    if(d<mr&&d>1){const k=((it.sp&&it.sp.pull)?(150+d*1.6)*Math.min(1,(G.t-(it.sp.pt??=G.t))*2+.15):G.mag>0?520:260)*dt;it.x+=(p.x-it.x)/d*Math.min(k,d);it.y+=(p.y-it.y)/d*Math.min(k,d)}
    if(d<p.r+(it.k==='coin'||it.k==='gem'?10:18)){it.l=0;getItem(it);if(it.sp&&--it.sp.left===0){G.tx.push({x:p.x,y:p.y-60,s:'おたから ぜんぶゲット!',l:2,big:1});[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.2,'square',.07),i*80))}}}
  G.pk=G.pk.filter(it=>it.l>0);
  G.ct-=dt;if(G.ct<=0){G.ct=18+Math.random()*10;const a=Math.random()*6.28,d=Math.max(W,H)*.7+Math.random()*400;G.chests.push({x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d})}
  for(const c of G.chests){if(c.open){c.open-=dt;continue}if(Math.hypot(c.x-p.x,c.y-p.y)<p.r+20){c.open=1.2;const g=pull(),rk=rank(g);markSeen(g);openChest(g);
    G.fx.push({k:'ring',x:c.x,y:c.y,l:.4,r:80});for(let i=0;i<18;i++){const a=Math.random()*6.28,v=60+Math.random()*120;G.fx.push({k:'p',x:c.x,y:c.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,c:i%2?'#ffcf4a':'#fff3d6'})}
    [523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'square',.07),i*80));if(rk==='UR'){noise(.8,.3);G.flash=.3}}}
  G.chests=G.chests.filter(c=>!(c.open<0)&&Math.hypot(c.x-p.x,c.y-p.y)<4000);
  // separation (light)
  G.en=G.en.filter(e=>e.hp>0);
  {const C=70,gm=new Map();for(const e of G.en){const k=Math.floor(e.x/C)+','+Math.floor(e.y/C);let l=gm.get(k);if(!l)gm.set(k,l=[]);l.push(e)}for(const e of G.en){const cx0=Math.floor(e.x/C),cy0=Math.floor(e.y/C);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const l=gm.get((cx0+ox)+','+(cy0+oy));if(!l)continue;for(const b of l){if(b===e||b.id2<e.id2)continue;const dx=b.x-e.x,dy=b.y-e.y,m=e.r+b.r;if(Math.abs(dx)>m||Math.abs(dy)>m)continue;const d=Math.hypot(dx,dy)||1;if(d<m){const k=(m-d)/2/d;e.x-=dx*k;e.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}}}}
  for(const e of G.en){const rr0=e.r;e.r=Math.min(e.r,CS*.45);pushOut(e);e.r=rr0}
  p.inv=Math.max(0,p.inv-dt);G.shake=Math.max(0,G.shake-dt);
  for(const f of G.fx){f.l-=dt;if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt}}G.fx=G.fx.filter(f=>f.l>0);
  for(const t of G.tx){t.l-=dt;t.y-=(t.big?10:40)*dt}G.tx=G.tx.filter(t=>t.l>0);
  if(Math.floor(G.t*4)!==Math.floor((G.t-dt)*4))hud();
}
const FF=Array.from({length:22},()=>({x:Math.random(),y:Math.random(),p:Math.random()*6.28,s:.3+Math.random()*.5}));
let SK=sky(0);
function drawArena(){const cam=G?G.p:{x:0,y:0},ox=cam.x-W/2,oy=cam.y-(H+TOP)/2;SK=sky(G?G.t:performance.now()/1000);
  {const tg=THEMES[theme].g,f=[.92,1.05,.82,.42][SK.i]*(1-(SK.k||0))+[.92,1.05,.82,.42][(SK.i+1)%4]*(SK.k||0);cx.fillStyle=`rgb(${tg.map(v=>Math.round(v*f)).join(',')})`;cx.fillRect(0,0,W,H)}
  const PS=260,p0=Math.floor(ox/PS)-1,q0=Math.floor(oy/PS)-1;
  for(let q=q0;q*PS<oy+H+PS;q++)for(let c=p0;c*PS<ox+W+PS;c++){const h1=hsh(c,q),h2=hsh(c+77,q-31),h3=hsh(c-13,q+59);const px=(c+h1)*PS-ox,py=(q+h2)*PS-oy,pr=120+h3*140;
    const g=cx.createRadialGradient(px,py,0,px,py,pr);g.addColorStop(0,h3<.5?'rgba(0,0,0,.16)':'rgba(255,255,220,.07)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(px-pr,py-pr,pr*2,pr*2)}
  const c0=Math.floor(ox/TS),r0=Math.floor(oy/TS);
  for(let r=r0;r*TS<oy+H;r++)for(let c=c0;c*TS<ox+W;c++){const h=Math.floor(hsh(c,r)*3);cx.drawImage(TILES[theme][h],Math.round(c*TS-ox),Math.round(r*TS-oy),TS,TS)}
  if(SK.nt>.05&&THEMES[theme].ff){const t=performance.now()/1000;cx.save();cx.globalCompositeOperation='lighter';
  for(const f of FF){const fx=(((f.x+Math.sin(t*f.s*.3+f.p)*.04-ox/W*.6)%1+1)%1)*W,fy=TOP+(((f.y+Math.cos(t*f.s*.25+f.p)*.04-oy/H*.6)%1+1)%1)*(H-TOP),a=(.25+.25*Math.sin(t*2*f.s+f.p))*SK.nt;
    const g=cx.createRadialGradient(fx,fy,0,fx,fy,10);g.addColorStop(0,`rgba(220,255,140,${a})`);g.addColorStop(1,'rgba(220,255,140,0)');cx.fillStyle=g;cx.fillRect(fx-10,fy-10,20,20)}cx.restore()}}
function drawSky(){const t=SK.t;cx.fillStyle=`rgba(${t[0]|0},${t[1]|0},${t[2]|0},${t[3]})`;cx.fillRect(0,0,W,H);const s=SK.sun;glow(cx,W*.85,TOP+30,Math.max(W,H)*.6,`${s[0]|0},${s[1]|0},${s[2]|0}`,s[3])}
function blob(x,y,r,c,bob,fl,face,frozen){const sq=Math.sin(bob)*.08;
  cx.fillStyle='rgba(0,0,0,.4)';cx.beginPath();cx.ellipse(x,y+r*.85,r*.95,r*.3,0,0,7);cx.fill();
  cx.fillStyle=fl>0?'#fff':frozen?'#bfe9ff':c;cx.beginPath();cx.ellipse(x,y,r*(1+sq),r*(1-sq),0,0,7);cx.fill();
  cx.fillStyle='rgba(255,255,255,.45)';cx.beginPath();cx.ellipse(x-r*.35,y-r*.4,r*.28,r*.16,-.5,0,7);cx.fill();
  const ex=Math.cos(face)*r*.18,ey=Math.sin(face)*r*.18;cx.fillStyle='#14121c';
  cx.beginPath();cx.arc(x-r*.32+ex,y-r*.05+ey,r*.13,0,7);cx.arc(x+r*.32+ex,y-r*.05+ey,r*.13,0,7);cx.fill()}
function drawBullet(b,st){if(b.sub){drawSub(b);return}if(b.spark){cx.fillStyle=`hsl(${(b.x*7+b.y*3)%360},100%,65%)`;cx.beginPath();cx.arc(b.x,b.y,4,0,7);cx.fill();return}
  if(b.sp){if(b.ring){cx.strokeStyle='rgba(201,138,90,'+(1-b.age/.55)+')';cx.lineWidth=14;cx.beginPath();cx.arc(b.x,b.y,b.rad,0,7);cx.stroke();cx.strokeStyle='rgba(247,168,200,'+(1-b.age/.55)+')';cx.lineWidth=7;cx.beginPath();cx.arc(b.x,b.y,b.rad,0,7);cx.stroke();return}
    if(b.sp==='meteor'){if(b.fall>0){cx.strokeStyle='#ff3b3b';cx.lineWidth=2;cx.setLineDash([5,5]);cx.beginPath();cx.arc(b.x,b.y,50,0,7);cx.stroke();cx.setLineDash([]);cx.save();cx.translate(b.x+b.fall*200,b.y-b.fall*500);cx.scale(2,2);spShape(cx,'meteor',0);cx.restore()}else glow(cx,b.x,b.y,60,'255,150,60',.6);return}
    const sc=b.sp==='suika'?2:b.sp==='blackhole'?2.4:b.sp==='tornado'?2.6:b.sp==='bubble'?1.4:1.4;cx.save();cx.translate(b.x,b.y);if(['water','chiisaku','hanabi','punch','meteor'].includes(b.sp))cx.rotate(Math.atan2(b.vy,b.vx));else if(b.sp!=='tornado'&&b.sp!=='konran'&&b.sp!=='mochi'&&b.sp!=='kaeru'&&b.sp!=='bubble')cx.rotate(b.rot);cx.scale(sc,sc);spShape(cx,b.sp,b.age);cx.restore();return}
const inf=st.inf,cs=st.col,M=inf.c==='rainbow'?`hsl(${(G.t*400+b.x)%360},100%,65%)`:inf.c,a=Math.atan2(b.vy,b.vx);
  cx.strokeStyle=M;cx.globalAlpha=.6;cx.lineWidth=7;cx.lineCap='round';cx.beginPath();cx.moveTo(b.x-b.vx*.05,b.y-b.vy*.05);cx.lineTo(b.x,b.y);cx.stroke();cx.globalAlpha=1;
  cx.fillStyle='#fff';cx.beginPath();cx.arc(b.x,b.y,st.t.has('big')&&!b.child?17:b.child?6:10,0,7);cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();
  const bs=st.t.has('big')&&!b.child?1.9:b.child?.75:1.15;cx.save();cx.translate(b.x,b.y);cx.rotate(a);cx.scale(bs,bs);cx.fillStyle=M;cx.strokeStyle=M;
  switch(inf.bul){
  case'dot':cx.beginPath();cx.arc(0,0,5,0,7);cx.fill();break;
  case'star':cx.rotate(G.t*10);star(cx,0,0,8,3.5);cx.fill();break;
  case'shard':cx.beginPath();cx.moveTo(9,0);cx.lineTo(0,4);cx.lineTo(-7,0);cx.lineTo(0,-4);cx.fill();break;
  case'beam':cx.lineWidth=4;cx.beginPath();cx.moveTo(-14,0);cx.lineTo(10,0);cx.stroke();break;
  case'orb':cx.beginPath();cx.arc(0,0,8,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.beginPath();cx.arc(0,0,10.5,0,7);cx.stroke();break;
  case'missile':cx.beginPath();cx.moveTo(10,0);cx.lineTo(-6,6);cx.lineTo(-6,-6);cx.fill();cx.fillStyle='#ffb347';cx.beginPath();cx.arc(-9,0,3+Math.random()*2,0,7);cx.fill();break;
  case'bolt':cx.lineWidth=3;cx.beginPath();cx.moveTo(-10,0);cx.lineTo(-4,-5);cx.lineTo(0,3);cx.lineTo(5,-4);cx.lineTo(10,0);cx.stroke();break;
  case'ring':cx.lineWidth=3;cx.beginPath();cx.arc(0,0,6.5,0,7);cx.stroke();break;
  case'heart':cx.rotate(-a);cx.beginPath();cx.moveTo(0,6);cx.bezierCurveTo(-9,-1,-5,-8,0,-3);cx.bezierCurveTo(5,-8,9,-1,0,6);cx.fill();break;
  case'diamond':cx.rotate(G.t*8);cx.fillRect(-5,-5,10,10);break;
  case'flame':cx.beginPath();cx.moveTo(10,0);cx.quadraticCurveTo(0,8,-6,0);cx.quadraticCurveTo(0,-8,10,0);cx.fill();break;}
  cx.restore();
  for(let i=0;i<cs.length;i++){if(cs.length===1&&inf.c===cs[0])break;const t=G.t*12+i/cs.length*6.28;cx.fillStyle=cs[i];cx.beginPath();cx.arc(b.x+Math.cos(t)*13,b.y+Math.sin(t)*13,3,0,7);cx.fill()}}
function draw(){cx.save();if(G&&G.shake>0)cx.translate((Math.random()-.5)*10*G.shake*3,(Math.random()-.5)*10*G.shake*3);
  drawArena();if(!G){drawSky();cx.drawImage(ov,0,0,W,H);cx.restore();return}
  const p=G.p,st=G.st;cx.save();cx.translate(Math.round(W/2-p.x),Math.round((H+TOP)/2-p.y));
  for(const f of G.fx)if(f.k==='ring'){cx.strokeStyle=`rgba(${f.c||'239,62,107'},${f.l*3})`;cx.lineWidth=6;cx.beginPath();cx.arc(f.x,f.y,f.r*(1.2-f.l*2),0,7);cx.stroke()}
  for(const c of G.chests){if(Math.abs(c.x-p.x)>W/2+40||Math.abs(c.y-p.y)>H/2+40)continue;const bob=c.open?0:Math.sin(G.t*3+c.x)*2;
    if(!c.open){glow(cx,c.x,c.y,64,'255,60,60',.35+.15*Math.sin(G.t*4));cx.strokeStyle=`rgba(255,80,80,${.5+.3*Math.sin(G.t*4)})`;cx.lineWidth=3;cx.beginPath();cx.arc(c.x,c.y+2,30+3*Math.sin(G.t*4),0,7);cx.stroke()}cx.save();cx.translate(c.x,c.y+bob);cx.globalAlpha=c.open?Math.min(1,c.open):1;
    cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(0,14,18,5,0,0,7);cx.fill();
    cx.fillStyle='#d62839';rr(cx,-16,-4,32,18,3);cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();
    if(c.open){cx.fillStyle='#ffe9a8';cx.fillRect(-13,-6,26,4);cx.fillStyle='#ff4d5e';rr(cx,-16,-22,32,10,3);cx.fill();cx.stroke()}else{cx.fillStyle='#ff4d5e';rr(cx,-16,-14,32,12,4);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(-13,-12,18,3)}
    cx.fillStyle='#ffcf4a';cx.fillRect(-2,c.open?-22:-14,4,c.open?10:28);cx.fillRect(-16,-5,32,3);cx.fillRect(-4,-2,8,6);cx.restore()}
  for(const sp of G.spots)if(sp.left>0&&Math.abs(sp.x-p.x)<W&&Math.abs(sp.y-p.y)<H){glow(cx,sp.x,sp.y,190,'255,200,80',.22);cx.strokeStyle='rgba(255,207,74,.35)';cx.lineWidth=3;cx.setLineDash([8,8]);cx.beginPath();cx.arc(sp.x,sp.y,165,G.t*.5,G.t*.5+6.28);cx.stroke();cx.setLineDash([])}
  for(const it of G.pk){if(Math.abs(it.x-p.x)>W/2+20||Math.abs(it.y-p.y)>H/2+20)continue;if(it.l<2&&Math.floor(it.l*8)%2)continue;const bob=Math.sin(G.t*5+it.x)*2;
    if(it.k==='gem'){const c=gemCol(it.v),sz=it.v>=20?9:it.v>=5?7:5.5;cx.save();cx.translate(it.x,it.y+bob*.5);cx.fillStyle=c;cx.beginPath();cx.moveTo(0,-sz);cx.lineTo(sz*.75,0);cx.lineTo(0,sz);cx.lineTo(-sz*.75,0);cx.closePath();cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=1.5;cx.stroke();cx.fillStyle='rgba(255,255,255,.6)';cx.fillRect(-sz*.3,-sz*.5,sz*.3,sz*.4);cx.restore();continue}
    if(it.k==='coin'){const y=it.y+bob,sx=Math.max(.25,Math.abs(Math.cos(G.t*3+it.x*.05)));cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(it.x,it.y+11,8,3,0,0,7);cx.fill();cx.save();cx.translate(it.x,y);cx.scale(sx,1);cx.fillStyle='#b8860b';cx.beginPath();cx.arc(0,0,10,0,7);cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();cx.fillStyle='#ffd447';cx.beginPath();cx.arc(0,0,7.5,0,7);cx.fill();cx.strokeStyle='#d99a12';cx.lineWidth=1.5;cx.beginPath();cx.arc(0,0,4.5,0,7);cx.stroke();cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();cx.ellipse(-3,-4,2.6,1.4,-.6,0,7);cx.fill();cx.restore();continue}
    glow(cx,it.x,it.y,34,'255,240,180',.3);const y=it.y+bob*2;cx.fillStyle='#fff3d6';cx.beginPath();cx.arc(it.x,y,15,0,7);cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();
    cx.save();cx.translate(it.x,y);
    if(it.k==='heart'){cx.fillStyle='#ff4d6a';cx.beginPath();cx.moveTo(0,8);cx.bezierCurveTo(-12,-1,-6,-11,0,-4);cx.bezierCurveTo(6,-11,12,-1,0,8);cx.fill()}
    if(it.k==='rapid'){cx.fillStyle='#ff9f1c';cx.beginPath();cx.moveTo(3,-10);cx.lineTo(-6,2);cx.lineTo(0,2);cx.lineTo(-3,10);cx.lineTo(6,-2);cx.lineTo(0,-2);cx.closePath();cx.fill()}
    if(it.k==='bomb'){cx.fillStyle='#2a2438';cx.beginPath();cx.arc(0,2,8,0,7);cx.fill();cx.strokeStyle='#c8b98f';cx.lineWidth=2;cx.beginPath();cx.moveTo(4,-5);cx.lineTo(7,-9);cx.stroke();cx.fillStyle='#ff4d6a';cx.beginPath();cx.arc(8,-10,2.5+Math.random(),0,7);cx.fill()}
    if(it.k==='magnet'){cx.strokeStyle='#e8414f';cx.lineWidth=5;cx.beginPath();cx.arc(0,-1,6,Math.PI,0,true);cx.stroke();cx.fillStyle='#d9dde2';cx.fillRect(-8.5,-3,5,5);cx.fillRect(3.5,-3,5,5)}
    cx.restore()}
  for(const b of G.eb){const pu=1+.15*Math.sin(G.t*14);glow(cx,b.x,b.y,26,'255,60,60',.5);cx.fillStyle='#ff3b3b';cx.beginPath();cx.arc(b.x,b.y,10*pu,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=3;cx.stroke();cx.fillStyle='#fff';cx.font='bold 13px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('!',b.x,b.y+1);cx.textBaseline='alphabetic'}
  for(const e of G.en)blob(e.x,e.y,e.r*(e.born>0?1-e.born/.4*.8:1),e.c,e.bob,e.fl,Math.atan2(p.y-e.y,p.x-e.x),e.slow>0);
  if(G.slams)for(const sl of G.slams){if(sl.done)continue;const k=1-sl.t/1.1;cx.fillStyle=`rgba(199,125,255,${.15+.25*k})`;cx.beginPath();cx.arc(sl.x,sl.y,sl.r,0,7);cx.fill();cx.strokeStyle='#c77dff';cx.lineWidth=3;cx.beginPath();cx.arc(sl.x,sl.y,sl.r*k,0,7);cx.stroke();cx.fillStyle='#fff';cx.font='bold 22px sans-serif';cx.textAlign='center';cx.fillText('!',sl.x,sl.y+8)}
  for(const e of G.en){if(e.hp<=0)continue;
    if(e.tp==='yoroi'){cx.fillStyle='#5c677d';cx.beginPath();cx.arc(e.x,e.y-e.r*.15,e.r*1.02,Math.PI*1.05,Math.PI*1.95);cx.lineTo(e.x+e.r,e.y-e.r*.1);cx.lineTo(e.x-e.r,e.y-e.r*.1);cx.closePath();cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();cx.fillStyle='#ff4d6a';cx.beginPath();cx.moveTo(e.x,e.y-e.r*1.15);cx.lineTo(e.x-4,e.y-e.r*1.55);cx.lineTo(e.x+4,e.y-e.r*1.55);cx.fill()}
    if(e.tp==='oni'){cx.fillStyle='#ffe9a8';for(const sx of[-1,1]){cx.beginPath();cx.moveTo(e.x+sx*e.r*.45,e.y-e.r*.7);cx.lineTo(e.x+sx*e.r*.7,e.y-e.r*1.45);cx.lineTo(e.x+sx*e.r*.1,e.y-e.r*.85);cx.fill()}
      if(e.st==='aim'){cx.strokeStyle=`rgba(255,40,60,${.5+.5*Math.sin(G.t*30)})`;cx.lineWidth=3;cx.setLineDash([8,6]);cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+Math.cos(e.la)*260,e.y+Math.sin(e.la)*260);cx.stroke();cx.setLineDash([])}}
    if(e.tp==='maou'){glow(cx,e.x,e.y,e.r*2,'150,60,255',.35+.1*Math.sin(G.t*5));cx.fillStyle='#14121c';for(const sx of[-1,1]){cx.beginPath();cx.moveTo(e.x+sx*e.r*.4,e.y-e.r*.75);cx.quadraticCurveTo(e.x+sx*e.r*1.2,e.y-e.r*1.3,e.x+sx*e.r*.9,e.y-e.r*1.8);cx.quadraticCurveTo(e.x+sx*e.r*.8,e.y-e.r*1.1,e.x+sx*e.r*.1,e.y-e.r*.85);cx.fill()}
      for(const sx of[-1,1]){glow(cx,e.x+sx*e.r*.32,e.y-e.r*.05,14,'255,40,40',.8);cx.fillStyle='#ff2a2a';cx.beginPath();cx.ellipse(e.x+sx*e.r*.32,e.y-e.r*.05,e.r*.12,e.r*.08,sx*.4,0,7);cx.fill()}}}
  for(const e of G.en)if(e.boss){cx.fillStyle='#ffcf4a';cx.beginPath();cx.moveTo(e.x-20,e.y-e.r+4);cx.lineTo(e.x-22,e.y-e.r-18);cx.lineTo(e.x-10,e.y-e.r-6);cx.lineTo(e.x,e.y-e.r-22);cx.lineTo(e.x+10,e.y-e.r-6);cx.lineTo(e.x+22,e.y-e.r-18);cx.lineTo(e.x+20,e.y-e.r+4);cx.closePath();cx.fill();cx.strokeStyle='#14121c';cx.lineWidth=2;cx.stroke();
    const w=70,f=Math.max(0,e.hp/e.mh);cx.fillStyle='rgba(0,0,0,.6)';cx.fillRect(e.x-w/2,e.y+e.r+10,w,7);cx.fillStyle='#ff4d6a';cx.fillRect(e.x-w/2,e.y+e.r+10,w*f,7)}
  for(const e of G.en){if(e.trap>0){cx.fillStyle='rgba(191,233,255,.25)';cx.beginPath();cx.arc(e.x,e.y,e.r+8,0,7);cx.fill();cx.strokeStyle='#bfe9ff';cx.lineWidth=2;cx.stroke()}if(e.stick>0){cx.fillStyle='rgba(255,248,231,.85)';cx.beginPath();cx.ellipse(e.x,e.y+e.r*.5,e.r*1.1,e.r*.6,0,0,7);cx.fill()}if(e.conf>0){cx.fillStyle='#c77dff';cx.font='bold 14px sans-serif';cx.textAlign='center';cx.fillText('?',e.x+Math.sin(G.t*6)*6,e.y-e.r-6)}if(e.burn>0){cx.fillStyle='rgba(255,110,30,.5)';cx.beginPath();cx.arc(e.x,e.y-e.r*.6,e.r*.45,0,7);cx.fill()}}
  // bullets
  cx.save();cx.globalCompositeOperation='lighter';for(const b of G.bu){const g=cx.createRadialGradient(b.x,b.y,0,b.x,b.y,16);g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');cx.fillStyle=g;cx.fillRect(b.x-16,b.y-16,32,32)}cx.restore();
  for(const b of G.bu)drawBullet(b,st)
  for(const f of G.fx){if(f.k==='p'){cx.fillStyle=f.c;cx.globalAlpha=f.l*2.5;cx.beginPath();cx.arc(f.x,f.y,4,0,7);cx.fill();cx.globalAlpha=1}
    if(f.k==='z'){cx.strokeStyle='#ffe14a';cx.lineWidth=3;cx.beginPath();cx.moveTo(f.x,f.y);for(let i=1;i<5;i++){const t=i/5;cx.lineTo(f.x+(f.x2-f.x)*t+(Math.random()-.5)*14,f.y+(f.y2-f.y)*t+(Math.random()-.5)*14)}cx.lineTo(f.x2,f.y2);cx.stroke()}}
  for(const f of G.fx)if(f.k==='thunder'){let sd=f.seed;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280};const top=f.y-H;cx.lineCap='round';cx.lineJoin='round';
    for(const [w,c] of [[16,'rgba(255,225,74,'+f.l*1.6+')'],[6,'rgba(255,255,255,'+f.l*2+')']]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(f.x+(rnd()-.5)*60,top);for(let i=1;i<=8;i++){cx.lineTo(f.x+(i<8?(rnd()-.5)*50:0),top+(f.y-top)*i/8)}cx.stroke()}
    glow(cx,f.x,f.y,90,'255,240,150',f.l*1.2)}
  subDraw();efDrawWorld();
  // player
  if(G.boost>0||G.mag>0){cx.font='bold 13px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.fillStyle='#ffe7b0';cx.fillText([G.boost>0?'れんしゃ '+Math.ceil(G.boost):'',G.mag>0?'マグネット '+Math.ceil(G.mag):''].filter(Boolean).join('  '),p.x,p.y+34)}
  const gi=G.act&&G.act.k==='kyodai';if(gi){cx.save();cx.translate(p.x,p.y);cx.scale(3,3);cx.translate(-p.x,-p.y)}
  if(!(p.inv>0&&Math.floor(p.inv*12)%2)){
    if(SK.nt>.1)glow(cx,p.x,p.y,90,'255,210,150',.16*SK.nt);cx.fillStyle='rgba(0,0,0,.4)';cx.beginPath();cx.ellipse(p.x,p.y+13,15,5,0,0,7);cx.fill();
    cx.save();cx.translate(p.x,p.y);cx.rotate(p.face);if(Math.cos(p.face)<0)cx.scale(1,-1);cx.translate(24,4);cx.scale(.36,.36);gunShape(cx,st.inf);cx.restore();
    cx.fillStyle='#ff4d3d';cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();
    cx.fillStyle='#fff';cx.beginPath();cx.arc(p.x,p.y,p.r*.62,0,7);cx.fill();
    const ex=Math.cos(p.face)*3,ey=Math.sin(p.face)*3;cx.fillStyle='#2b1d16';cx.beginPath();cx.arc(p.x-3.5+ex,p.y-1+ey,1.9,0,7);cx.arc(p.x+3.5+ex,p.y-1+ey,1.9,0,7);cx.fill()}
  if(gi)cx.restore();
  for(const t of G.tx){cx.globalAlpha=Math.min(1,t.l*2);cx.font=t.big?'28px "Dela Gothic One",sans-serif':'bold 15px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#2b1d16';cx.strokeText(t.s,t.x,t.y);cx.strokeStyle='#14121c';cx.fillStyle=t.big?'#fff3d6':'#ffcf4a';cx.fillText(t.s,t.x,t.y);cx.globalAlpha=1}
  cx.restore();drawSky();cx.drawImage(ov,0,0,W,H);if(G.maou&&G.maou.hp>0){const m=G.maou,w=Math.min(W-40,420),x=(W-w)/2,y=HUDB+22,f=Math.max(0,m.hp/m.mh);cx.fillStyle='rgba(20,18,28,.8)';rr(cx,x-4,y-18,w+8,32,8);cx.fill();cx.fillStyle='#3a2b55';cx.fillRect(x,y,w,9);cx.fillStyle='#c77dff';cx.fillRect(x,y,w*f,9);cx.fillStyle='#fff3d6';cx.font='bold 12px "M PLUS Rounded 1c",sans-serif';cx.textAlign='left';cx.fillText('まおう',x,y-5)}
  if(G.hurtT>0){cx.fillStyle=`rgba(255,40,60,${G.hurtT*.8})`;cx.fillRect(0,0,W,H)}if(G.combo>=15){const c=G.combo,sc=1+Math.min(.6,c/400);cx.save();cx.translate(W/2,HUDB+40);cx.scale(sc,sc);cx.globalAlpha=Math.min(1,G.comboT*1.5);cx.font='26px "Dela Gothic One",sans-serif';cx.textAlign='center';cx.lineWidth=6;cx.strokeStyle='#14121c';const txt=c+' れんげき!';cx.strokeText(txt,0,0);cx.fillStyle=c>=300?`hsl(${G.t*300%360},100%,65%)`:c>=100?'#ffcf4a':'#fff3d6';cx.fillText(txt,0,0);cx.restore()}
  efDrawScreen();if(G.flash>0){cx.fillStyle=`rgba(255,250,220,${G.flash*1.8})`;cx.fillRect(0,0,W,H)}
  if(G.warnT>0||G.rushLeft>0){const a=G.rushA,cxs=W/2,cys=(H+HUDB)/2,hw=W/2-36,hh=(H-HUDB)/2-36,k=Math.min(hw/Math.abs(Math.cos(a)||1e-6),hh/Math.abs(Math.sin(a)||1e-6)),ax=cxs+Math.cos(a)*k,ay=cys+Math.sin(a)*k,pu=.6+.4*Math.sin(G.t*18);
    const eg=cx.createRadialGradient(ax,ay,0,ax,ay,160);eg.addColorStop(0,`rgba(255,40,60,${.45*pu})`);eg.addColorStop(1,'rgba(255,40,60,0)');cx.fillStyle=eg;cx.fillRect(ax-160,ay-160,320,320);
    cx.save();cx.translate(ax,ay);cx.rotate(a);cx.fillStyle=`rgba(255,77,106,${pu})`;cx.beginPath();cx.moveTo(26,0);cx.lineTo(-6,-18);cx.lineTo(-6,18);cx.closePath();cx.fill();cx.restore();cx.fillStyle='#fff';cx.font='bold 18px sans-serif';cx.textAlign='center';cx.fillText('!!',ax-Math.cos(a)*30,ay-Math.sin(a)*30+6)}
  {const cxs=W/2,cys=(H+HUDB)/2,list=G.spots.filter(sp=>sp.left>0&&(Math.abs(sp.x-p.x)>W/2-10||Math.abs(sp.y-p.y)>(H-TOP)/2-10)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,3);
   {const ch=G.chests.filter(c=>!c.open&&(Math.abs(c.x-p.x)>W/2-10||Math.abs(c.y-p.y)>(H-TOP)/2-10)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
    if(ch){const dx=ch.x-p.x,dy=ch.y-p.y,a=Math.atan2(dy,dx),hw=W/2-30,hh=(H-HUDB)/2-30,k=Math.min(hw/Math.abs(Math.cos(a)||1e-6),hh/Math.abs(Math.sin(a)||1e-6)),ax=cxs+Math.cos(a)*k,ay=cys+Math.sin(a)*k;
     cx.save();cx.translate(ax,ay);cx.fillStyle='rgba(214,40,57,.95)';cx.beginPath();cx.arc(0,0,22,0,7);cx.fill();cx.fillStyle='#ffcf4a';cx.fillRect(-8,-9,16,10);cx.fillStyle='#d62839';cx.fillRect(-8,-5,16,2);cx.fillStyle='#fff3d6';cx.font='bold 11px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.fillText(Math.round(Math.hypot(dx,dy)/40)+'m',0,15);
     cx.rotate(a);cx.fillStyle='#ffcf4a';cx.beginPath();cx.moveTo(32,0);cx.lineTo(23,-7);cx.lineTo(23,7);cx.closePath();cx.fill();cx.restore()}}
   list.forEach((sp,i)=>{const dx=sp.x-p.x,dy=sp.y-p.y,a=Math.atan2(dy,dx),hw=W/2-30,hh=(H-HUDB)/2-30,k=Math.min(hw/Math.abs(Math.cos(a)||1e-6),hh/Math.abs(Math.sin(a)||1e-6)),ax=cxs+Math.cos(a)*k,ay=cys+Math.sin(a)*k,al=i===0?1:.55;
     cx.save();cx.globalAlpha=al;cx.translate(ax,ay);cx.fillStyle='rgba(20,18,28,.75)';cx.beginPath();cx.arc(0,0,22,0,7);cx.fill();cx.fillStyle='#ffcf4a';cx.beginPath();cx.arc(0,-3,7,0,7);cx.fill();cx.font='bold 11px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.fillText(Math.round(Math.hypot(dx,dy)/40)+'m',0,15);
     cx.rotate(a);cx.beginPath();cx.moveTo(32,0);cx.lineTo(23,-7);cx.lineTo(23,7);cx.closePath();cx.fill();cx.restore()})
   // まおう (と、さいごのボス) が画面の外にいるときの「こっちだよ」の印。紫 (使う人に頼まれた。宝箱の印と同じ作り)
   {const bs=bossMarks();for(const m of bs){const dx=m.x-p.x,dy=m.y-p.y,a=Math.atan2(dy,dx),hw=W/2-34,hh=(H-HUDB)/2-34,k=Math.min(hw/Math.abs(Math.cos(a)||1e-6),hh/Math.abs(Math.sin(a)||1e-6)),ax=cxs+Math.cos(a)*k,ay=cys+Math.sin(a)*k,pu=.5+.5*Math.sin(G.t*6);
     glow(cx,ax,ay,70,'157,78,221',.35+.25*pu);
     cx.save();cx.translate(ax,ay);cx.strokeStyle=`rgba(214,170,255,${.5+.5*pu})`;cx.lineWidth=3;cx.beginPath();cx.arc(0,0,27+4*pu,0,7);cx.stroke();
     cx.fillStyle='rgba(110,40,170,.96)';cx.beginPath();cx.arc(0,0,25,0,7);cx.fill();
     cx.fillStyle='#fff3d6';cx.beginPath();cx.moveTo(-11,-6);cx.lineTo(-15,-19);cx.lineTo(-5,-10);cx.closePath();cx.moveTo(11,-6);cx.lineTo(15,-19);cx.lineTo(5,-10);cx.closePath();cx.fill();
     cx.fillStyle='#ffcf4a';cx.beginPath();cx.arc(-5,-3,2.6,0,7);cx.arc(5,-3,2.6,0,7);cx.fill();
     cx.fillStyle='#fff3d6';cx.font='bold 11px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.fillText(Math.round(Math.hypot(dx,dy)/40)+'m',0,15);
     cx.rotate(a);cx.fillStyle='#c77dff';cx.beginPath();cx.moveTo(40,0);cx.lineTo(29,-9);cx.lineTo(29,9);cx.closePath();cx.fill();cx.restore()}}}
  cx.restore();
  if(joy){cx.strokeStyle='rgba(255,247,232,.5)';cx.lineWidth=3;cx.beginPath();cx.arc(joy.ox,joy.oy,45,0,7);cx.stroke();let dx=joy.x-joy.ox,dy=joy.y-joy.oy,l=Math.hypot(dx,dy);if(l>45){dx*=45/l;dy*=45/l}cx.fillStyle='rgba(255,247,232,.6)';cx.beginPath();cx.arc(joy.ox+dx,joy.oy+dy,18,0,7);cx.fill()}
  if(G.t<3&&run){cx.fillStyle='rgba(255,247,232,'+(1-G.t/3)+')';cx.font='bold 15px "M PLUS Rounded 1c",sans-serif';cx.textAlign='center';cx.fillText('やじるしの先に コイン100まいの おたからがあるよ',W/2,H-36)}
}
function stageClear(){if(!G||!run)return;const st=STG[G.stage];run=false;joy=null;$('efB').style.display='none';const first=!S.clr[G.stage];S.clr[G.stage]=1;const rw=first?st.rw:Math.round(st.rw/3);S.coins+=G.coins+rw;save();
  $('cT').textContent=`ステージ${G.stage+1} ${st.n}`;$('cK').textContent=G.kills;$('cC').textContent='+'+(G.coins+rw);$('cMsg').textContent=(first?'はじめてクリア! ほうび ':'クリアほうび ')+rw+'コイン'+(first&&G.stage<STG.length-1?' ・ つぎのステージが あいたよ':'');
  $('bNext').style.display=G.stage<STG.length-1?'block':'none';$('hud').style.display='none';scr('sClear');[523,659,784,1047,1319,1568].forEach((f,i)=>setTimeout(()=>tone(f,.25,'square',.08),i*100))}
function over(){run=false;joy=null;$('efB').style.display='none';S.coins+=G.coins;const nb=G.kills>S.best;if(nb)S.best=G.kills;const nd=Math.floor(G.dist)>(S.bestD||0);if(nd)S.bestD=Math.floor(G.dist);save();
  $('oK').textContent=G.kills;$('oW').textContent=G.wave;$('oC').textContent='+'+G.coins;$('oBest').textContent=`きょり ${Math.floor(G.dist)}m${nd?' しんきろく!':''} ・ ${nb?'たおした数 しんきろく!':'さいこう '+S.best+'たい'}`;
  $('hud').style.display='none';setTimeout(()=>scr('sOver'),500);[392,330,262].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.08),i*180))}
let lt=performance.now();
function loop(n){const dt=Math.max(0,Math.min(.033,(n-lt)/1000)); // 1 コマ目は負になることがある (落とし穴の表)
lt=n;if(run&&!paused&&G)step(dt);draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// テストから中をのぞく入口
window.__app={bossMarks:()=>bossMarks(),spawn:t=>{spawn(t);return G.en[G.en.length-1]},get G(){return G},get run(){return run},get paused(){return paused},get joy(){return joy},S:()=>S,size:()=>({W,H})};
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});

// ---------- buttons ----------
function renderMeta(){$('mCoins').textContent='コイン '+S.coins;$('mList').innerHTML=Object.entries(META).map(([k,m])=>{const l=ML(k),c=200*(l+1);return`<button class="ef mt" data-k="${k}" ${l>=m.m||S.coins<c?'disabled':''} style="--c:#ffcf4a"><b>${m.n} ${'★'.repeat(l)}${'☆'.repeat(m.m-l)}</b><small>${m.d} ・ ${l>=m.m?'さいだい':c+'コイン'}</small></button>`}).join('')}
$('bMeta').onclick=()=>{au();renderMeta();scr('sMeta')};$('mBack').onclick=()=>{refreshMenu();scr('sMenu')};
$('mList').addEventListener('click',e=>{const b=e.target.closest('.mt');if(!b||b.disabled)return;const k=b.dataset.k,c=200*(ML(k)+1);if(S.coins<c)return;S.coins-=c;S.meta[k]=ML(k)+1;save();[659,880].forEach((f,i)=>setTimeout(()=>tone(f,.12,'square',.07),i*80));renderMeta()});
$('bStart').onclick=()=>{au();renderStages();scr('sStage')};
$('stBack').onclick=()=>{refreshMenu();scr('sMenu')};
$('stList').addEventListener('click',e=>{const b=e.target.closest('.stg');if(!b||b.disabled)return;au();newGame(+b.dataset.i)});
$('bNext').onclick=()=>{au();newGame(lastStage+1)};$('cHome').onclick=()=>{G=null;theme='grass';refreshMenu();scr('sMenu')};
$('bAgain').onclick=()=>{au();newGame()};
$('bHome').onclick=()=>{G=null;theme='grass';refreshMenu();scr('sMenu')};
$('bGacha').onclick=()=>{au();openGacha()};
$('bEfG').onclick=()=>{au();openEf()};$('eBack').onclick=()=>{refreshMenu();scr('sMenu')};
$('bE1').onclick=()=>efDoPull(1,150);$('bE10').onclick=()=>efDoPull(10,1350);
$('eList').addEventListener('click',e=>{const b=e.target.closest('.ef');if(!b)return;S.ef=b.dataset.k;save();tone(880,.1);renderEf()});
$('efB').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();au();if(run&&!paused)efStart()});
$('gBack').onclick=()=>{refreshMenu();scr('sMenu')};
$('bPull1').onclick=()=>doPull(1,100);
$('bPull10').onclick=()=>doPull(10,900);
$('bBag').onclick=()=>{au();sel=[];$('fHint').textContent='じゅうを2つタップ。ちがう銃どうしだと、べつの新しい銃に生まれかわる。同じならレベルアップ';renderBag();scr('sBag')};
let inBag=false;
let chestG=null;
function keepFuse(cur,g){const f=fuseResult(cur,g);f.sp=cur.sp;f.ur=(cur.ur||g.ur)||undefined;f.lv=Math.max(cur.lv,g.lv)+1;return f}
function openChest(g){chestG=g;paused=true;joy=null;const cur=eqGun(),f=keepFuse(cur,g);
  const add=g.t.filter(k=>!cur.t.includes(k)).map(k=>TR[k].n);if(g.ur&&!cur.ur)add.push('かみなり');
  $('chFuse').textContent=`${gunName(f)} Lv${f.lv}`;$('chKeepD').textContent=(add.length?'＋'+add.join('・')+' ':'')+`Lv${cur.lv}→${f.lv}`;
  $('chNew').textContent=`[${rank(g)}] ${gunName(g)}`;$('chSwD').textContent=g.sp?SPG[g.sp].tip:g.ur?'雷が敵をぜんぶけす':g.t.length?g.t.map(k=>TR[k].n).join('・'):'ふつうの銃';
  $('chCur').textContent=`いまの銃: ${gunName(cur)} Lv${cur.lv}(きりかえても もちものに のこるよ)`;
  const swRec=rw(g)>rw(cur)&&!(cur.sp&&!g.sp&&!g.ur);$('chSw').classList.toggle('isrec',swRec);$('chKeep').classList.toggle('isrec',!swRec);
  drawGun($('chNewCv'),g);drawGun($('chCurCv'),f);scr('sChest')}
function closeChest(sw){const g=chestG;if(!g)return;chestG=null;const cur=eqGun(),p=G.p;
  if(sw){S.guns.push(g);S.eq=g.id;G.tx.push({x:p.x,y:p.y-50,s:'きりかえ! '+gunName(g),l:2,big:1})}
  else{const f=keepFuse(cur,g);f.id=S.nid++;markSeen(f);S.guns=S.guns.filter(x=>x!==cur);S.guns.push(f);S.eq=f.id;G.tx.push({x:p.x,y:p.y-50,s:'きょうか! '+gunName(f)+' Lv'+f.lv,l:2,big:1})}
  save();G.st=stats(eqGun());G.cd=0;[659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.15,'square',.07),i*70));paused=false;scr('')}
function closeBag(){S.guns.forEach(g=>delete g.new);save();if(inBag){inBag=false;$('bagBack').textContent='もどる';G.st=stats(eqGun());G.cd=0;paused=false;scr('')}else{refreshMenu();scr('sMenu')}}
$('bagBack').onclick=closeBag;
$('chSw').onclick=()=>closeChest(true);$('chKeep').onclick=()=>closeChest(false);
$('bPBag').onclick=()=>{if(!run)return;au();paused=true;joy=null;inBag=true;sel=[];$('bagBack').textContent='ゲームにもどる';$('fHint').textContent='つかう銃をえらぶ・2つえらんで合成もできるよ';renderBag();scr('sBag')};
$('pz').onclick=()=>{if(!run)return;paused=true;joy=null;scr('sPause')};
$('bResume').onclick=()=>{paused=false;scr('')};
$('bQuit').onclick=()=>{paused=false;if(G){G.p.hp=0;over()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run&&!paused&&!inBag&&!chestG&&!(G&&G.lvOpen)){paused=true;joy=null;scr('sPause')}});
refreshMenu();
}
