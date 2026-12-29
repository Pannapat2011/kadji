{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const view=$('#view'),play=$('#play'),sheet=$('#sheet'),panel=$('.panel');
const I={snd:'<svg class="ic"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',x:'<svg class="ic"><path d="M6 6l12 12M18 6L6 18"/></svg>',pen:'<svg class="ic"><path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/></svg>',slow:'<svg class="ic"><path d="M3 17h15a3 3 0 0 0 3-3v-2h-3M5 17a6 6 0 0 1 12 0M7 17v2M15 17v2"/></svg>',go:'<svg class="ic"><path d="M9 5l7 7-7 7"/></svg>'};
/* ฮานะมารุ: วงก้นหอยกับกลีบดอก */
const HANA=(()=>{let s='';for(let a=0;a<=Math.PI*5;a+=.18){const r=3+a*1.55;s+=(a?'L':'M')+(50+r*Math.cos(a-1.6)).toFixed(1)+' '+(50+r*Math.sin(a-1.6)).toFixed(1)}
 let p='';const k=9;for(let i=0;i<=k;i++){const a=i/k*2*Math.PI-1.4,x=50+31*Math.cos(a),y=50+31*Math.sin(a);p+=i?`A11.5 11.5 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`:`M${x.toFixed(1)} ${y.toFixed(1)}`}
 return `<path d="${s}"/><path d="${p}"/>`})();
const hana=(miss=0)=>`<svg class="hm" viewBox="0 0 100 100" fill="none" stroke="var(--shu)" stroke-width="${miss?4:3.6}" stroke-linecap="round" aria-hidden="true">${miss===0?HANA:miss<4?'<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/>':'<circle cx="50" cy="50" r="38"/>'}</svg>`;

const NG='<svg viewBox="0 0 100 100" fill="none" stroke="var(--shu)" stroke-width="9" stroke-linecap="round" aria-hidden="true"><path d="M24 24L76 76M76 24L24 76"/></svg>';

/* ---------- ความคืบหน้า ---------- */
const KEY='kadji1',day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5),GAP=[0,1,3,7,14,30,60,120];
let S={w:{},l:{},d:{},c:{},k:{},s:{en:true,ro:true,auto:true,num:true,lv:5}};
const merge=(a,b)=>{if(!b)return a;for(const k in b.w||{})if(!a.w[k]||b.w[k][2]>a.w[k][2])a.w[k]=[...b.w[k]];for(const k in b.l||{})a.l[k]=Math.max(a.l[k]||0,b.l[k]);for(const k in b.d||{})a.d[k]=Math.max(a.d[k]||0,b.d[k]);for(const k in b.c||{})if(!a.c[k]||b.c[k][0]>a.c[k][0])a.c[k]=[...b.c[k]];for(const k in b.k||{})a.k[k]=Math.max(a.k[k]||0,b.k[k]);return a};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){merge(S,o);Object.assign(S.s,o.s)}}catch{}
let cloud=null,ct=0,cbusy=false,cready=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(cready){clearTimeout(ct);ct=setTimeout(push,2500)}};
async function push(){if(!cloud||cbusy)return;cbusy=true;try{const g=await cloud.get();if(g.exists)merge(S,g.data());await cloud.set({w:S.w,l:S.l,d:S.d,c:S.c,k:S.k});try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}catch{}cbusy=false}
(async()=>{try{const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;const id=await u.id();if(!id)return;cloud=db.doc('data/users/'+id+'/progress');
  const g=await cloud.get();if(g.metadata?.fromCache&&!g.exists)return;const had=Object.keys(S.w).length;if(g.exists)merge(S,g.data());cready=true;save();if(D.ready&&Object.keys(S.w).length!==had&&play.hidden)render()}catch{}})();
addEventListener('visibilitychange',()=>{if(document.hidden&&cready){clearTimeout(ct);push()}});
const grade=(id,ok)=>{const o=S.w[id]||[0,0,0],b=ok?Math.min(o[0]+1,7):Math.max(0,Math.min(o[0]-2,1));S.w[id]=[b,day()+GAP[b],Date.now()];S.d[day()]=(S.d[day()]||0)+1;save()};
const tick=()=>{S.d[day()]=(S.d[day()]||0)+1;save()};
const scored=(c,q)=>{const o=S.c[c];S.c[c]=[Math.max(o?.[0]||0,q),Date.now()];tick()};
const SITE=!window.claude&&!/claude(usercontent)?\.(ai|com)$/.test(location.hostname);
Pad.num=S.s.num!==false;Pad.stamp=q=>hana(q>=85?0:q>=65?2:9);
const due=()=>Object.keys(S.w).filter(i=>D.by.has(i)&&S.w[i][1]<=day());
const streak=()=>{let d=day(),n=0;if(!S.d[d])d--;while(S.d[d]){n++;d--}return n};

/* ---------- ข้อมูล ---------- */
const D={ready:false,by:new Map,les:[],gram:[],kan:new Map,talk:[],read:[],sent:new Map};
const TOP={e:'อาหารและเครื่องดื่ม',i:'ธรรมชาติและสัตว์',b:'คนและครอบครัว',f:'บ้านและของใช้',g:'เสื้อผ้าและสี',h:'สถานที่และการเดินทาง',k:'ร่างกายและความรู้สึก',j:'เรียน งาน และงานอดิเรก',d:'เวลาและวัน',c:'ตัวเลขและการนับ',m:'คำบอกลักษณะ',l:'การกระทำ',a:'คำพื้นฐานและคำเชื่อม',H:'ฮิรางานะ',K:'คาตากานะ',s:'คำศัพท์หลัก'};
const LV=[0,5,4,3,2,1],lname=l=>l?'N'+l:'คานะ';
const RO=(()=>{const m={},r=['','k','s','t','n','h','m','y','r','w','g','z','d','b','p'],k=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や ゆ よ','らりるれろ','わ   を','がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ'];
 k.forEach((s,i)=>[...s].forEach((c,j)=>{if(c!==' ')m[c]=r[i]+'aiueo'[j]}));Object.assign(m,{し:'shi',ち:'chi',つ:'tsu',ふ:'fu',じ:'ji',ぢ:'ji',づ:'zu',を:'o',ん:'n',ゔ:'vu',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o'});return m})();
const hira=t=>[...t].map(c=>c>='ァ'&&c<='ヶ'?String.fromCharCode(c.charCodeAt(0)-96):c).join('');
function romaji(t){t=hira(t);let o='',dbl=false;for(let i=0;i<t.length;i++){const c=t[i],n=t[i+1];if(c==='っ'){dbl=true;continue}if(c==='ー'){o+=o.slice(-1);continue}let r=RO[c]??c;
  if('ゃゅょ'.includes(n||'_')){const v={ゃ:'a',ゅ:'u',ょ:'o'}[n];r=/^(sh|ch|j)/.test(r)?r.slice(0,-1)+v:r.slice(0,-1)+'y'+v;i++}
  else if('ぁぃぅぇぉ'.includes(n||'_')&&/[aeiou]$/.test(r)){r=(r==='u'?'w':r.slice(0,-1))+RO[n];i++}
  if(dbl){r=(r.startsWith('ch')?'t':r[0])+r;dbl=false}o+=r}return o}
const pic=(w,cls='')=>w.p>=0?`<i class="pic ${cls}" style="background-image:url(img/m${w.p>>4}.webp);background-position:${(w.p&3)/3*100}% ${((w.p&15)>>2)/3*100}%"></i>`:`<i class="pic no jp ${cls}" style="--n:${Math.max(1,Math.min(5,[...w.e].length))}"><b>${esc([...w.e].slice(0,5).join(''))}</b></i>`;
/* ภาพ 3D วางในฉาก */
const scene=(w,cls='')=>`<div class="scene ${cls} ${w.p<0?'txt':''}" style="background-image:url(img/s-${w.p<0?'a':w.sc}.webp)">${w.p>=0?`<u></u>${pic(w,'obj')}`:`<b class="jp" style="--n:${Math.max(1.6,[...w.e].length)}">${esc(w.e)}</b>`}</div>`;
async function getJ(u,on){const r=await fetch(u);if(!r.ok)throw Error(u);if(!on||!r.body)return r.json();const rd=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;a.push(value);n+=value.length;on(n)}return JSON.parse(await new Blob(a).text())}
/* ---------- เสียง ---------- */
const au=new Audio,pk={},SIL='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';let unlocked=false,purl='',ptok=0;
addEventListener('pointerdown',()=>{if(!unlocked){unlocked=true;if(au.paused&&!au.src){au.src=SIL;au.play().catch(()=>{})}}},{capture:true});
const pack=n=>pk[n]??=fetch(`audio/p${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete pk[n];throw e});
function tts(t){try{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch{}}
async function say(a,text,btn,rate=1){const my=++ptok;$$('.snd.on').forEach(b=>b.classList.remove('on'));if(!a)return text&&tts(text);
  btn?.classList.add('on');try{const b=await pack(a[0]);if(my!==ptok)return;const u=URL.createObjectURL(new Blob([b.slice(a[1],a[1]+a[2])],{type:'audio/mpeg'}));au.src=u;au.playbackRate=rate;au.preservesPitch=true;await au.play();if(purl)URL.revokeObjectURL(purl);purl=u;au.onended=()=>btn?.classList.remove('on')}catch{btn?.classList.remove('on')}}
const sndb=(id,cls='')=>`<button class="snd ${cls}" data-say="${esc(id)}" aria-label="ฟังเสียง">${I.snd}</button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;const v=b.dataset.say;ptk++;if(v.startsWith('s:')){const x=D.sent.get(v.slice(2));say(x.a,x.t,b,b.dataset.r||1)}else{const w=D.by.get(v);say(w.a,w.k,b,b.dataset.r||1)}});

/* ---------- หน้าจอ ---------- */
let page='today',tab='v',q='',ql=0,lim=60;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const nextL=lv=>D.les.find(x=>x.lv===lv&&!S.l[x.k]);
function go(p){page=p;if(location.hash!=='#'+p)history.replaceState(null,'','#'+p);render();scrollTo(0,0)}
function render(){$$('#nav button').forEach(b=>b.dataset.go===(page==='talk'||page==='review'?'skill':page)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));const n=due().length;$('#due').hidden=!n;$('#due').textContent=n>99?'99+':n;({today,learn,skill:practice,talk,write,review,words})[page]()}
function today(){const lv=S.s.lv,L=nextL(lv)||nextL(LV[LV.indexOf(lv)+1])||D.les.find(x=>x.lv===lv),w=D.by.get(L.ids[0]),n=due().length,known=Object.keys(S.w).filter(i=>D.by.has(i)).length,d0=day(),wd=(d0+3)%7,nc=Object.keys(S.c).length;
  view.innerHTML=`<section class="hero"><div class="wrap"><div class="stage"><button data-w="${w.id}" class="sbtn" aria-label="ดูคำ ${esc(w.e)}">${scene(w)}</button><button class="tile" data-w="${w.id}" data-write="1" aria-label="ฝึกเขียน ${esc(w.e)}"><span id="hp"></span></button></div><div class="htext"><p>${lname(L.lv)} · ${esc(TOP[L.t])} · บทที่ ${L.n}</p><h1 class="jp">${esc(w.e)}</h1><div class="rd jp">${w.e!==w.k?esc(w.k):''}${S.s.ro?` <span>${w.ro}</span>`:''}</div><p class="mn">${esc(w.th)}${S.s.en&&w.l?' · '+esc(w.en):''}</p><div class="hbtn"><button class="btn" data-les="${L.k}">เริ่มบทเรียน ${L.ids.length} ${L.lv?'คำ':'ตัว'}</button><button class="btn sub" data-say="${w.id}">${I.snd} ฟัง</button></div></div></div></section>
  <section class="sec"><div class="wrap"><div class="now"><div><div><b>${n}</b>${n?'คำที่ถึงเวลาทบทวน':'ไม่มีคำค้างทบทวน'}</div>${n?'<button class="btn" data-rev>ทบทวนเลย</button>':'<button class="btn sub" data-go="skill">เลือกทักษะที่จะฝึก</button>'}</div><div><b>${streak()}</b>วันติดต่อกัน</div><div><b>${known.toLocaleString()}</b>คำที่เรียนแล้ว</div><div><b>${nc}</b>ตัวที่คัดแล้ว</div></div></div></section>
  <section class="sec"><div class="wrap duo"><div><h2>เลือกระดับของคุณ</h2><div class="lv">${LV.map(l=>{const T=D.core[l],k=T.filter(i=>S.w[i]).length;return`<button data-lv="${l}"><b>${lname(l)}</b><span class="bar"><i style="width:${k/T.length*100}%"></i></span><span class="dim">${k}/${T.length.toLocaleString()}</span></button>`}).join('')}</div></div>
  <div><h2>สัปดาห์นี้</h2><div class="week">${['จ','อ','พ','พฤ','ศ','ส','อา'].map((x,i)=>{const d=d0-wd+i;return`<div class="${d===d0?'t':''}"><i>${S.d[d]?hana(0):''}</i><span class="${d===d0?'':'dim'}">${x}</span></div>`}).join('')}</div></div></div></section>`;
  new Pad($('#hp'),kinds(w)[0]||'水',{mode:'show',speed:.8})}
function learn(){const lv=S.s.lv,nx=nextL(lv)?.k,G={};D.les.filter(x=>x.lv===lv).forEach(x=>(G[x.t]??=[]).push(x));
  const card=x=>{const ws=x.ids.map(i=>D.by.get(i)),pp=ws.filter(w=>w.p>=0).slice(0,3),dn=S.l[x.k];return`<button data-les="${x.k}" class="lc ${x.k===nx?'next':''}"><span class="lpic" style="background-image:url(img/s-${lv&&x.t!=='s'&&x.t!=='a'&&x.t!=='l'?x.t:pp[0]?.sc||'a'}.webp)">${pp.length?pp.map(w=>pic(w)).join(''):`<b class="jp">${esc(ws[0].e)}</b>`}</span><span class="lt"><span class="jp">${esc(ws.slice(0,5).map(w=>w.e).join('・'))}</span><small>บทที่ ${x.n} · ${x.ids.length} ${lv?'คำ':'ตัว'}${x.k===nx?' · เรียนต่อ':''}</small></span>${dn?`<span class="dn">${hana(0)}</span>`:''}</button>`};
  const grid=a=>`<div class="les">${a.map(card).join('')}</div>`,parts=a=>{if(a.length<=24)return grid(a);let o='';const at=Math.max(0,a.findIndex(x=>x.k===nx));for(let i=0;i<a.length;i+=20){const s=a.slice(i,i+20);o+=`<details ${at>=i&&at<i+20?'open':''}><summary>บทที่ ${s[0].n}–${s.at(-1).n}<span class="dim">${s.filter(x=>S.l[x.k]).length}/${s.length}</span></summary>${grid(s)}</details>`}return o};
  view.innerHTML=`<section class="sec"><div class="wrap"><div class="chips">${LV.map(l=>`<button data-lv="${l}" aria-pressed="${l===lv}">${lname(l)}</button>`).join('')}</div>
  ${lv?`<div class="seg"><button data-tab="v" aria-pressed="${tab==='v'}">คำศัพท์ ${D.core[lv].length.toLocaleString()} คำ</button><button data-tab="g" aria-pressed="${tab==='g'}">ไวยากรณ์ 10 เรื่อง</button></div>`:''}
  ${lv&&tab==='g'?`<div class="gram">${D.gram.map((g,i)=>g.lv===lv?`<button data-g="${i}"><span><b class="jp">${esc(g.p)}</b><br><span class="dim">${esc(g.m)}</span></span>${S.l['g'+i]?hana(0):I.go}</button>`:'').join('')}</div>`:
  Object.entries(G).map(([t,a])=>`<div class="topic"><div class="thead"><h2>${esc(TOP[t])}</h2><span class="dim">${a.filter(x=>S.l[x.k]).length}/${a.length} บท</span></div>${parts(a)}${lv?'':kchart(t)}</div>`).join('')}</div></section>`}
const kchart=t=>{const a=D.W.filter(w=>w.l===0&&w.t===t),f=(s,y)=>`<div class="kana ${y?'y':''}">${s}</div>`,b=w=>w?`<button data-w="${w.id}" class="${S.w[w.id]?'got':''}"><b class="jp">${w.e}</b><small>${w.th} ${w.ro}</small></button>`:'<span></span>';
  const at=k=>a.find(w=>hira(w.e)===k),rows=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や ゆ よ','らりるれろ','わ   を','ん    ','がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ'];
  return`<h3 style="margin-top:20px">ตาราง${TOP[t]}</h3><p class="dim">แตะตัวอักษรเพื่อฟังและฝึกเขียน</p>`+f(rows.flatMap(r=>[...r].map(c=>b(at(c)))).join(''))+f(a.filter(w=>w.e.length>1).map(b).join(''),1)};
function review(){const d=due(),all=Object.keys(S.w).filter(i=>D.by.has(i)),st=[0,0,0];all.forEach(i=>st[S.w[i][0]<2?0:S.w[i][0]<5?1:2]++);
  const list=(d.length?d:all.sort((a,b)=>S.w[a][1]-S.w[b][1])).slice(0,40);
  view.innerHTML=`<section class="sec"><div class="wrap">${all.length?`<h2>${d.length?`ถึงเวลาทบทวน ${d.length} คำ`:'วันนี้ทบทวนครบแล้ว'}</h2><p class="dim">คำที่จำได้จะเว้นช่วงนานขึ้น คำที่พลาดจะกลับมาเร็ว</p><div class="sbar">${`<button class="btn" data-rev>${d.length?`ทบทวน ${Math.min(20,d.length)} คำ`:'ฝึกเพิ่ม 10 คำ'}</button>`}</div>
  <div class="now" style="margin:20px 0 28px"><div><div><b>${st[0]}</b>กำลังเริ่มจำ</div></div><div><b>${st[1]}</b>จำได้ดีขึ้น</div><div><b>${st[2]}</b>จำแม่นแล้ว</div></div>${list.map(i=>row(D.by.get(i))).join('')}`
  :`<div class="empty">${hana(0)}<h2>ยังไม่มีคำให้ทบทวน</h2><p class="dim">เรียนจบบทแรกแล้ว คำทั้งหมดจะมาอยู่ที่นี่ และจะเตือนเมื่อถึงเวลาทบทวน</p><button class="btn" data-les="${(nextL(S.s.lv)||D.les[0]).k}">เริ่มบทแรก</button></div>`}</div></section>`}
const row=w=>`<div class="row">${pic(w)}<button data-w="${w.id}"><span class="jp">${esc(w.e)}</span>${w.e!==w.k?` <span class="dim jp" style="font-size:16px">${esc(w.k)}</span>`:''}<br><span>${esc(w.th||w.en)}</span></button><span class="tag">${lname(w.l)}</span>${sndb(w.id)}</div>`;
function find(){const t=q.trim().toLowerCase(),h=hira(t),r=t.replace(/[^a-z]/g,'');let a=D.W.filter(w=>w.l&&(!ql||w.l===ql));if(!t)return a;
  const sc=w=>w.e===t||w.hk===h?0:(r&&w.ro===r)?1:w.th.split(', ').includes(t)||w.en.toLowerCase().split(/[,;] ?/).some(x=>x.replace(/^to /,'')===t)?1:w.e.startsWith(t)||w.hk.startsWith(h)?2:w.th.startsWith(t)?3:w.e.includes(t)||w.th.includes(t)?4:(r.length>1&&r===t&&w.ro.startsWith(r))?4:(' '+w.en.toLowerCase()).includes(' '+t)?5:9;
  return a.map(w=>[sc(w),w]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]||b[1].l-a[1].l).map(x=>x[1])}
function words(){view.innerHTML=`<section class="sec"><div class="wrap split"><div><h2>คลังคำ ${D.W.filter(w=>w.l).length.toLocaleString()} คำ</h2><div class="search"><svg class="ic"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input id="q" type="search" placeholder="น้ำ, water, mizu, 水" autocomplete="off" aria-label="ค้นหาคำศัพท์" value="${esc(q)}"></div><div class="chips">${[0,5,4,3,2,1].map(l=>`<button data-ql="${l}" aria-pressed="${l===ql}">${l?'N'+l:'ทุกระดับ'}</button>`).join('')}</div><div id="res"></div></div><aside id="det"></aside></div></section>`;results();if(wide()){const f=find()[0];if(f)word(f.id,0,true)}}
function results(){const a=find();$('#res').innerHTML=a.length?`<p class="dim" style="padding:8px 0">พบ ${a.length.toLocaleString()} คำ</p>`+a.slice(0,lim).map(row).join('')+(a.length>lim?'<div class="sbar"><button class="btn sub" data-more>แสดงเพิ่ม</button></div>':''):`<div class="empty"><h3>ไม่พบ “${esc(q)}”</h3><p class="dim">ลองพิมพ์คำไทยสั้น ๆ คำอังกฤษ โรมาจิ หรือฮิรางานะ</p></div>`}

/* ---------- แผ่นรายละเอียด ---------- */
let back=null;
const open=h=>{if(sheet.hidden)back=document.activeElement;panel.innerHTML=`<button class="x" data-close aria-label="ปิด">${I.x}</button>`+h;sheet.hidden=false;panel.scrollTop=0;$('.x',panel).focus({preventScroll:true})};
const close=()=>{ptk++;sheet.hidden=true;panel.innerHTML='';back?.focus?.({preventScroll:true})};
const wide=()=>page==='words'&&innerWidth>=1000&&sheet.hidden&&play.hidden;
const kinds=w=>[...w.e].filter(c=>/[\u3041-\u30fc\u4e00-\u9fff々]/.test(c)&&c!=='々');
function word(id,wr,quiet){const w=D.by.get(id),K=[...new Set([...w.e])].filter(c=>D.kan.has(c)),ex=w.l?null:D.W.find(x=>x.l&&x.p>=0&&x.th&&(x.k.startsWith(w.e))),inl=wide();
  const h=`<div class="wtop">${scene(w)}<div class="wh"><div class="jp big">${esc(w.e)}</div><div class="jp dim" style="font-size:20px">${w.e!==w.k?esc(w.k):''}</div><span class="dim">${w.ro}</span><div class="sbar"><button class="btn" data-say="${w.id}">${I.snd} ฟัง</button><button class="btn sub" data-say="${w.id}" data-r=".65">${I.slow} ฟังช้า</button><span class="tag">${lname(w.l)}</span></div>
  <dl class="tr"><dt>ไทย</dt><dd>${w.th?esc(w.th):'<span class="dim">ยังไม่มีคำแปลไทยของคำนี้</span>'}</dd>${w.l?`<dt>อังกฤษ</dt><dd lang="en">${esc(w.en)}</dd>`:''}<dt>เสียง</dt><dd class="dim">${w.h?'คนญี่ปุ่นอัดจริง':w.a?'เสียงสังเคราะห์ภาษาญี่ปุ่น':'เสียงของเครื่องนี้'}</dd></dl></div></div>
  ${ex?`<div class="row">${pic(ex)}<button data-w="${ex.id}"><span class="jp">${esc(ex.k)}</span><br>ตัวอย่างคำ: ${esc(ex.th)}</button><span class="tag">N${ex.l}</span>${sndb(ex.id)}</div>`:''}
  <div class="w2"><div><h3 id="wr">ฝึกเขียน</h3><div id="wpad"></div></div>${K.length?`<div><h3>คันจิในคำนี้</h3>${K.map(c=>{const k=D.kan.get(c);return`<div class="kj"><span class="jp">${c}</span><div lang="en">${esc(k[3])}<br><span class="jp dim" style="font-size:16px">${k[1]?'อน '+esc(k[1]):''}${k[1]&&k[2]?' · ':''}${k[2]?'คุน '+esc(k[2]):''}</span><br><button class="lnk" lang="th" data-wc="${c}">${k[4]} ขีด เปิดในสมุดคัด</button></div></div>`}).join('')}</div>`:''}</div>`;
  if(inl){const d=$('#det');d.innerHTML=h;d.scrollTop=0;$$('.row.on').forEach(r=>r.classList.remove('on'));$(`.row [data-w="${CSS.escape(id)}"]`)?.closest('.row').classList.add('on')}else open(h);
  Writer($('#wpad'),kinds(w),{mode:wr?'trace':'show',onScore:scored});if(wr&&!inl)$('#wr').scrollIntoView();if(S.s.auto&&!wr&&!quiet)say(w.a,w.k)}
const ruby=t=>esc(t).replace(/([一-龯々]+)\[(.*?)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
function gram(i){const g=D.gram[i];open(`<p class="dim">ไวยากรณ์ N${g.lv}</p><h2 class="jp" style="font-size:32px;padding-right:48px">${esc(g.p)}</h2><p style="font-size:21px;font-weight:600">${esc(g.m)}</p><p style="margin:12px 0 18px">${esc(g.x)}</p>${g.ex.map((e,j)=>`<div class="ex"><div><div class="jp">${ruby(e.r)}</div>${esc(e.th)}<br><span class="dim" lang="en">${esc(e.en)}</span></div>${sndb(`s:g${i}_${j}`)}</div>`).join('')}<div class="sbar"><button class="btn" data-gq="${i}">ทำแบบฝึก 4 ข้อ</button></div>`)}
function settings(){const o=(k,t,d)=>`<label class="opt"><span><b>${t}</b><br><span class="dim">${d}</span></span><input type="checkbox" id="s-${k}" data-s="${k}" ${S.s[k]?'checked':''}></label>`;
  open(`<h2>ตั้งค่า</h2>${o('en','แสดงคำแปลอังกฤษ','ควบคู่กับคำแปลไทย')}${o('ro','แสดงโรมาจิ','ปิดเมื่ออ่านคานะคล่องแล้ว')}${o('auto','เล่นเสียงอัตโนมัติ','ออกเสียงทันทีเมื่อเปิดคำใหม่')}${o('num','แสดงเลขลำดับขีด','บอกว่าขีดไหนคือขีดที่เท่าไร')}${SITE?`<h3 style="margin:20px 0 4px">ย้ายความคืบหน้าไปอีกเครื่อง</h3><p class="dim">ความคืบหน้าเก็บในเครื่องนี้ บันทึกเป็นไฟล์แล้วเปิดในอีกเครื่องได้</p><div class="sbar"><button class="btn sub" data-exp>บันทึกไฟล์</button><button class="btn sub" data-imp>เปิดไฟล์</button><input type="file" id="impf" accept=".json,application/json" hidden></div><h3 style="margin:20px 0 4px">ใช้ตอนไม่มีเน็ต</h3><p class="dim">เก็บเสียงและภาพทั้งหมดไว้ในเครื่อง ราว 40 MB</p><div class="sbar"><button class="btn sub" data-off>เก็บไว้ในเครื่อง</button></div>`:''}
  <div class="cred"><p>ระดับ N5–N1 เป็นรายการที่ผู้เรียนรวบรวมกันเอง ผู้จัดสอบ JLPT ไม่ได้ประกาศรายการคำทางการ คำแปลไทยเขียนโดย AI (Claude) ยังไม่ผ่านการตรวจจากผู้เชี่ยวชาญ</p><br><p>คำศัพท์: <a href="https://github.com/jamsinclair/open-anki-jlpt-decks">Open Anki JLPT Decks</a> (MIT) · ลำดับขีด: <a href="https://kanjivg.tagaini.net/">KanjiVG</a> © Ulrich Apel, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> แปลงเป็น JSON · คันจิ: <a href="https://www.edrdg.org/edrdg/licence.html">KANJIDIC2 / EDRDG</a>, CC BY-SA 4.0 · เสียงคนจริง: <a href="https://www.tofugu.com/">Tofugu</a> และ <a href="https://www.wanikani.com/">WaniKani</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ปรับระดับเสียงและบีบอัด · เสียงสังเคราะห์: VOICEVOX:四国めたん, VOICEVOX:玄野武宏 · ภาพ 3D: <a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</a> โดย Microsoft (MIT) · ฉากหลังวาดใหม่สำหรับแอปนี้</p></div>`)}

/* ---------- บทเรียนและแบบทดสอบ ---------- */
let Q=null,lock=false;
const same=(a,b)=>a.th===b.th||a.th.split(', ')[0]===b.th.split(', ')[0]||a.k===b.k||(!a.l&&a.ro===b.ro);
function opts(w,ok=()=>true){const P=D.core[w.l].map(i=>D.by.get(i)).filter(x=>x.id!==w.id&&ok(x)),o=[w];const near=shuf(P.filter(x=>x.t===w.t)),far=shuf(P);
  for(const x of[...near.slice(0,8),...far]){if(o.length>3)break;if(!o.some(y=>same(x,y)))o.push(x)}return shuf(o).map(x=>x.id)}
function ask(id,ty){const w=D.by.get(id),P=w.p>=0,ts=w.l?['mean','listen','rev',...(P&&w.l>3&&'eifghbkj'.includes(w.t)?['pic','pic']:[])]:['mean','listen','rev'];ty??=ts[Math.random()*ts.length|0];
  if(ty==='pic'){const o=opts(w,x=>x.p>=0&&x.p!==w.p);if(new Set(o.map(i=>D.by.get(i).p)).size===4)return{t:ty,id,o};ty='mean'}return{t:ty,id,o:opts(w)}}
function lesson(k){const L=D.les.find(x=>x.k===k),st=[];for(let i=0;i<L.ids.length;i+=4){const g=L.ids.slice(i,i+4);g.forEach(id=>st.push({t:'teach',id}));shuf(g).forEach(id=>st.push(ask(id)))}
  const wr=L.lv?L.ids.filter(id=>/[一-龯]/.test(D.by.get(id).e)).slice(0,3):L.ids;(wr.length?wr:L.ids.filter(id=>[...D.by.get(id).e].length<4).slice(0,2)).forEach(id=>st.push({t:'write',id}));shuf(L.ids).slice(0,4).forEach(id=>st.push(ask(id)));
  start({kind:'les',key:k,st,ids:L.ids})}
function revise(){let d=due();if(!d.length)d=shuf(Object.keys(S.w).filter(i=>D.by.has(i))).slice(0,10);d=shuf(d).slice(0,20);start({kind:'rev',st:d.map(i=>ask(i)),ids:d})}
function gquiz(i){const pool=D.gram.map((g,j)=>[g,j]).filter(x=>x[0].lv===D.gram[i].lv),all=pool.flatMap(([g,j])=>[['g'+j,'0'],['g'+j,'1']]);
  const mk=(e,t)=>({t,g:e,o:shuf([e,...shuf(all.filter(x=>x[0]!==e[0])).slice(0,3)])});start({kind:'gram',key:'g'+i,g:i,st:[mk(['g'+i,'0'],'gs'),mk(['g'+i,'1'],'gs'),mk(['g'+i,'1'],'gl'),mk(['g'+i,'0'],'gr')],ids:[]})}
function start(o){Q={i:0,ok:0,no:0,n0:o.st.length,bad:[],...o};close();play.hidden=false;document.body.style.overflow='hidden';o.ids.slice(0,8).forEach(i=>{const a=D.by.get(i).a;a&&pack(a[0]).catch(()=>{})});step()}
function quit(){Q=null;T=null;ptk++;try{sr?.abort()}catch{}play.classList.remove('noth');ptok++;au.pause();play.hidden=true;play.innerHTML='';document.body.style.overflow='';render()}
function step(){lock=false;if(Q.i>=Q.st.length)return finish();const s=Q.st[Q.i],w=s.id?D.by.get(s.id):null;let m='',f='',after=null;
  const top=`<div class="ptop"><button class="round" data-quit aria-label="ออกจากบทเรียน">${I.x}</button><div class="bar" role="progressbar" aria-valuenow="${Q.i}" aria-valuemax="${Q.st.length}"><i style="width:${Q.i/Q.st.length*100}%"></i></div><span>${Q.i+1}/${Q.st.length}</span></div>`;
  const next=(t='ต่อไป',d='')=>`<button class="btn" data-next ${d}>${t}</button>`;
  if(s.t==='teach'){const ex=w.l?null:D.W.find(x=>x.l&&x.p>=0&&x.th&&x.k.startsWith(w.e));m=`<div class="two">${scene(w,'in')}<div class="card"><div class="w jp">${esc(w.e)}</div><div class="rd dim">${w.e!==w.k?`<span class="jp">${esc(w.k)}</span> `:''}${S.s.ro&&w.l?w.ro:''}</div><div class="th">${esc(w.th)}</div>${S.s.en?`<div class="en" lang="en">${esc(w.en)}</div>`:''}<div class="sbar">${sndb(w.id)}<button class="snd" data-say="${w.id}" data-r=".65" aria-label="ฟังช้า">${I.slow}</button><button class="snd" data-w="${w.id}" data-write="1" aria-label="ฝึกเขียน">${I.pen}</button></div>${ex?`<p class="dim">เช่น <span class="jp">${esc(ex.k)}</span> ${esc(ex.th)}</p>`:''}</div></div>`;f=next('จำได้แล้ว')}
  else if(s.t==='write'){m=`<div class="two wr"><div class="q">${scene(w,'sm')}<p>เขียนคำนี้</p><div class="m">${esc(w.th)} <span class="jp dim">${esc(w.k)}</span></div>${sndb(w.id)}</div><div id="lw"></div></div>`;f=next('ข้ามการเขียน')}
  else if(['say','dict','ord'].includes(s.t)){const x=xstep(s,w);m=x[0];f=x[1];after=x[2]}
  else{const T={lm:'ฟังแล้วเลือกความหมาย',rd:'คำนี้อ่านว่าอะไร',mean:w?.l?'คำนี้แปลว่าอะไร':'ตัวนี้อ่านว่าอะไร',pic:'เลือกภาพที่ตรงกับคำ',listen:'ฟังแล้วเลือกคำที่ได้ยิน',rev:w?.l?'ภาษาญี่ปุ่นคือคำไหน':'ตัวไหนอ่านว่า',gs:'ประโยคนี้แปลว่าอะไร',gl:'ฟังแล้วเลือกความหมาย',gr:'เลือกประโยคที่ตรงความหมาย'}[s.t];
    const h=s.t==='mean'||s.t==='pic'?`<div class="w jp">${esc(w.e)}</div>${w.e!==w.k?`<div class="jp dim" style="font-size:20px">${esc(w.k)}</div>`:''}`:s.t==='rd'?`<div class="w jp">${esc(w.e)}</div><div class="dim">${esc(w.th)}</div>`:s.t==='listen'||s.t==='lm'?sndb(w.id):s.t==='rev'?`<div class="m">${esc(w.th)}</div>${S.s.en&&w.l?`<div class="dim" lang="en">${esc(w.en)}</div>`:''}`:s.t==='gs'?`<div class="s jp">${ruby(gx(s.g).r)}</div>`:s.t==='gl'?sndb('s:'+skey(s.g)):`<div class="m">${esc(gx(s.g).th)}</div>`;
    const lab=o=>{if(s.g)return s.t==='gr'?`<span class="jp">${esc(gx(o).t)}</span>`:esc(gx(o).th);const x=D.by.get(o);return s.t==='pic'?pic(x)+`<span class="cap" hidden>${esc(x.th)}</span>`:s.t==='rd'?`<span class="jp">${esc(x.k)}</span>`:s.t==='mean'||s.t==='lm'?esc(x.th)+(x.l?'':` <span class="dim">${x.ro}</span>`):`<span class="jp">${esc(x.e)}</span>${x.e!==x.k?` <span class="jp dim" style="font-size:16px">${esc(x.k)}</span>`:''}`};
    m=`<div class="two"><div class="q"><p>${T}</p>${h}</div><div class="ans ${s.t==='pic'?'p':''}">${s.o.map((o,i)=>`<button data-a="${i}" ${s.t==='pic'?`aria-label="ภาพที่ ${i+1}"`:''}>${lab(o)}</button>`).join('')}</div></div>`;f=next('เลือกคำตอบก่อน','disabled')}
  play.innerHTML=top+`<div class="pmain">${m}</div><div class="pfoot"><div class="fbh" aria-live="polite"></div>${f}</div>`;
  if(s.t==='write'){const c=kinds(w).slice(0,3);Writer($('#lw'),c,{mode:'trace',onScore:scored,onDone:n=>{Q&&(Q.wrote=(Q.wrote||0)+1);const b=$('[data-next]',play);b.textContent='ต่อไป';b.focus({preventScroll:true})}})}
  if((s.t==='teach'&&S.s.auto)||s.t==='listen'||s.t==='lm'||s.t==='gl'){const b=$('[data-say]',play);s.g?say(gx(s.g).a,gx(s.g).t,b):say(w.a,w.k,b)}after?.()}
function answer(i){if(lock||!Q)return;const s=Q.st[Q.i];if(!s?.o)return;lock=true;const good=s.g?s.o[i].join()===s.g.join():s.o[i]===s.id,ri=s.o.findIndex(o=>s.g?o.join()===s.g.join():o===s.id);
  $$('.ans button',play).forEach((b,j)=>{b.disabled=true;if(j===ri)b.classList.add('r');else if(j===i)b.classList.add('f');$('.cap',b)?.removeAttribute('hidden')});
  if(!s.again&&s.id)grade(s.id,good);if(!s.again)good?Q.ok++:Q.no++;if(Q.sk)skill(Q.sk,1);else skill({listen:'listen',gl:'listen',lm:'listen'}[s.t]||'read',1);
  if(!good){if(s.id&&!Q.bad.includes(s.id))Q.bad.push(s.id);if((s.again||0)<2)Q.st.push(s.id?{...(Q.sk?{...s,o:shuf(s.o)}:ask(s.id)),again:(s.again||0)+1}:{...s,o:shuf(s.o),again:(s.again||0)+1})}
  const w=s.id&&D.by.get(s.id);$('.fbh',play).innerHTML=`<div class="fb">${good?hana(0):NG}<div><b>${good?'ถูกต้อง':'คำตอบที่ถูกคือ'}</b>${w?`<span class="jp">${esc(w.e)}</span>${w.e!==w.k?` <span class="jp">${esc(w.k)}</span>`:''} · ${esc(w.th)}`:`<span class="jp">${esc(gx(s.g).t)}</span><br>${esc(gx(s.g).th)}`}</div></div>`;
  const n=$('[data-next]',play);n.disabled=false;n.textContent='ต่อไป';n.focus({preventScroll:true});if(s.t!=='listen'&&s.t!=='gl'&&s.t!=='lm')s.g?say(gx(s.g).a):say(w.a,w.k)}
function finish(){const p=Q.ok+Q.no?Math.round(Q.ok/(Q.ok+Q.no)*100):100;if(Q.key){S.l[Q.key]=Date.now()}if(Q.kind==='skill')Q.ids=[];if(Q.kind==='les')Q.ids.forEach(i=>S.w[i]??=[0,day()+1,Date.now()]);S.d[day()]=(S.d[day()]||0)+1;save();
  const nx=Q.kind==='les'?nextL(D.les.find(x=>x.k===Q.key).lv):null,ls=(Q.bad.length?Q.bad:Q.ids).slice(0,8);
  play.innerHTML=`<div class="ptop"><button class="round" data-quit aria-label="ปิด">${I.x}</button><div class="bar"><i style="width:100%"></i></div></div><div class="pmain"><div class="end">${hana(Q.no===0?0:Q.no<4?2:9)}<h2>${Q.no===0?'ฮานะมารุ! ถูกทุกข้อ':'เรียนจบแล้ว'}</h2><p>ตอบถูกครั้งแรก ${Q.ok} จาก ${Q.ok+Q.no} ข้อ (${p}%)</p>${ls.length?`<ul>${Q.bad.length?'<li><b>คำที่ควรดูอีกรอบ</b></li>':''}${ls.map(i=>{const w=D.by.get(i);return`<li>${pic(w)}<span class="jp">${esc(w.e)}</span><span>${esc(w.th)}</span></li>`}).join('')}</ul>`:''}</div></div><div class="pfoot">${nx?`<button class="btn" data-les="${nx.k}">เรียนบทต่อไป</button>`:Q.kind==='skill'?`<div class="sbar" style="margin:0"><button class="btn sub" style="flex:1" data-quit>พอแค่นี้</button><button class="btn" style="flex:1" data-dr="${Q.dk}">ฝึกอีกชุด</button></div>`:'<button class="btn" data-quit>เสร็จสิ้น</button>'}</div>`;Q=null}

/* ---------- สมุดคัด ---------- */
const INV=(()=>{const m={};for(const k in RO)if(!'ぁぃぅぇぉぢづを'.includes(k))m[RO[k]]=k;Object.assign(m,{wo:'を',nn:'ん',si:'し',ti:'ち',tu:'つ',hu:'ふ',zi:'じ',di:'ぢ',du:'づ'});
  for(const[r,k]of[['k','き'],['s','し'],['t','ち'],['n','に'],['h','ひ'],['m','み'],['r','り'],['g','ぎ'],['z','じ'],['b','び'],['p','ぴ']])for(const[v,y]of[['a','ゃ'],['u','ゅ'],['o','ょ']])m[r+'y'+v]=k+y;
  for(const[r,k]of[['sh','し'],['ch','ち'],['j','じ']])for(const[v,y]of[['a','ゃ'],['u','ゅ'],['o','ょ']])m[r+v]=k+y;return m})();
function toKana(t){t=t.toLowerCase().replace(/[^a-z]/g,'');let o='';while(t){if(/^([bcdfghjkmprstz])\1/.test(t)||/^tch/.test(t)){o+='っ';t=t.slice(1);continue}let hit=0;for(const n of[3,2,1]){const k=INV[t.slice(0,n)];if(k&&t.length>=n){o+=k;t=t.slice(n);hit=1;break}}if(!hit){if(t[0]==='n'){o+='ん'}t=t.slice(1)}}return o}
const kata=t=>[...t].map(c=>c>='ぁ'&&c<='ゖ'?String.fromCharCode(c.charCodeAt(0)+96):c).join('');
const KROW=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や ゆ よ','らりるれろ','わ   を','ん    ','がぎぐげご','ざじずぜぞ','だぢづでど','ばびぶべぼ','ぱぴぷぺぽ','ゃ ゅ ょ','っ    '];
const isJ=c=>/[\u3041-\u3096\u30a1-\u30fa\u4e00-\u9fff]/.test(c);
let W={c:'あ',tab:'H',q:'',grid:false,size:2,chk:true,kn:120},wlist=[];
function wtabs(){const t=W.tab;if(t==='H'||t==='K')return KROW.join('').replace(/ /g,'').split('').map(c=>t==='K'?kata(c):c);
  if(t==='D')return Object.entries(S.c).sort((a,b)=>b[1][1]-a[1][1]).map(x=>x[0]);
  if(t==='L'){const L=nextL(S.s.lv)||D.les.find(x=>x.lv===S.s.lv);return[...new Set(L.ids.flatMap(i=>kinds(D.by.get(i))))].filter(c=>c!=='ー')}
  return[...D.kan.values()].filter(k=>k[5]===+t).sort((a,b)=>a[4]-b[4]).map(k=>k[0])}
const wch=(c,g)=>c===' '?'<span></span>':`<button data-wc="${c}" aria-pressed="${c===W.c}"><span class="jp">${c}</span><small>${S.c[c]?S.c[c][0]:g?romaji(c):''}</small></button>`;
function wpick(){const T=[['H','ฮิรางานะ'],['K','คาตากานะ'],['5','คันจิ N5'],['4','N4'],['3','N3'],['2','N2'],['1','N1'],['L','บทถัดไป'],['D','ที่คัดแล้ว']],a=wtabs(),kn=W.tab==='H'||W.tab==='K';
  return`<div class="chips">${T.map(([k,t])=>`<button data-wt="${k}" aria-pressed="${W.tab===k}">${t}</button>`).join('')}</div>${a.length?`<div class="wq ${kn?'k5':''}">${kn?KROW.map(r=>[...(W.tab==='K'?kata(r):r)].map(c=>wch(c,1)).join('')).join(''):a.slice(0,W.kn).map(c=>wch(c)).join('')}</div>${!kn&&a.length>W.kn?'<div class="sbar"><button class="btn sub" data-wmore>แสดงเพิ่ม</button></div>':''}`:'<p class="dim" style="padding:16px 0">ยังไม่มีตัวที่คัดครบ ลองเลือกแท็บอื่นก่อน</p>'}`}
function wfind(){const t=W.q.trim(),box=$('#wres');if(!box)return;if(!t){box.innerHTML='';return}
  let cs=[...t].filter(isJ),ws=[];if(!cs.length&&/^[a-z' -]+$/i.test(t)){const k=toKana(t);cs=[...k,...kata(k)]}
  q=t;const o=ql;ql=0;ws=find().slice(0,6);ql=o;q='';cs=[...new Set([...cs,...ws.slice(0,3).flatMap(w=>kinds(w))])].filter(c=>c!=='ー').slice(0,24);
  box.innerHTML=(cs.length?`<div class="wq">${cs.map(c=>wch(c)).join('')}</div>`:'')+(ws.length?`<p class="dim" style="margin-top:8px">คัดทั้งคำ</p><div class="wws">${ws.map(w=>`<button data-ww="${w.id}"><span class="jp">${esc(w.e)}</span> ${esc((w.th||w.en).slice(0,24))}</button>`).join('')}</div>`:'')||'<p class="dim">ไม่พบ ลองพิมพ์โรมาจิ เช่น neko หรือคำไทย เช่น แมว</p>'}
function write(){if(!wlist.length)wlist=wtabs();
  view.innerHTML=`<section class="nb"><div class="wrap"><aside class="nbl" id="nbl"><label class="wf"><span>พิมพ์โรมาจิ ญี่ปุ่น หรือไทย</span><input id="wq" type="text" placeholder="neko, ねこ, แมว" autocomplete="off" autocapitalize="off" value="${esc(W.q)}"></label><div id="wres"></div><div id="wpk">${wpick()}</div></aside><div class="nbr"><div id="wbar"></div><div id="wzone"></div></div></div></section>`;wfind();wdraw()}
function wdraw(){const c=W.c,k=D.kan.get(c),w=D.by.get('k'+c)||D.W.find(x=>x.e===c&&x.th)||D.W.find(x=>x.th&&x.l&&x.e.includes(c)),i=wlist.indexOf(c),kn=!k;
  $('#wbar').innerHTML=`<div class="wnow"><button class="round b" data-wgo="-1" aria-label="ตัวก่อนหน้า"><svg class="ic"><path d="M15 5l-7 7 7 7"/></svg></button><div class="wi"><b class="jp">${c}</b><p>${kn?`${romaji(c)} ${D.by.get('k'+c)?.th||''}`:`${w?`<span class="jp">${esc(w.e)}</span> <span class="jp dim">${esc(w.k)}</span><br>${esc(w.th)}`:''}<br><span class="dim" lang="en">${esc(k[3])}</span>`}</p>${w?sndb(w.id):''}</div><button class="round b" data-wgo="1" aria-label="ตัวถัดไป">${I.go}</button></div>
  <div class="nbt"><div class="chips"><button data-wg="0" aria-pressed="${!W.grid}">ช่องใหญ่</button><button data-wg="1" aria-pressed="${W.grid}">ตารางคัด</button><button data-num aria-pressed="${S.s.num!==false}">เลขขีด</button>${W.grid?`<button data-wk aria-pressed="${W.chk}">ตรวจเส้น</button><button data-wn>หน้าใหม่</button>`:''}<button class="wpkb" data-pk>เลือกตัว</button>${document.fullscreenEnabled?'<button data-fs>เต็มจอ</button>':''}</div></div>`;
  const z=$('#wzone');if(!W.grid){z.innerHTML='<div id="wone"></div>';Writer($('#wone'),[c],{mode:'trace',onScore:(a,s)=>{scored(a,s);skill('write',1)}});return}
  const ls=innerWidth>=900&&innerWidth>innerHeight,[cols,rows]=ls?[4,3]:innerWidth<600?[3,4]:[4,4];
  z.innerHTML=`<div class="cells" style="--c:${cols};--r:${rows}">${'<div class="cell"></div>'.repeat(cols*rows)}</div><p class="wmsg" id="wg" aria-live="polite">แถวแรกเขียนตามรอย แถวถัดไปดูแค่จุดเริ่ม แถวสุดท้ายเขียนเอง</p><button class="pmode" id="wpm" hidden></button>`;
  const sc=[];let live=false;setTimeout(()=>live=true,600);
  $$('.cell').forEach((h,j)=>{const r=Math.floor(j/cols);new Pad(h,c,{check:W.chk,mode:r===0?'trace':r===rows-1?'free':'dots',onStroke:(t,k)=>{const m=$('#wg');if(live&&m){m.textContent=t;m.className='wmsg '+k}},onDone:s=>{scored(c,s);skill('write',1);sc.push(s);if(sc.length===cols*rows){const m=$('#wg');m.textContent=`ครบหน้า เฉลี่ย ${Math.round(sc.reduce((a,b)=>a+b)/sc.length)} คะแนน`}}})});
  penBtn($('#wpm'))}
function wset(c,list){W.c=c;if(list)wlist=list;$$('#nbl [data-wc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wc===c));$('#nbl').classList.remove('open');wdraw();if(innerWidth<900)scrollTo(0,0)}

/* ---------- ประโยค ---------- */
const skill=(k,n)=>{S.k[k]=(S.k[k]||0)+n;save()};
const skey=e=>e.join('_'),gx=e=>D.sent.get(skey(e));
const spool=lv=>[...D.sent.values()].filter(x=>x.lv===lv);
const pick=(a,n)=>shuf(a).slice(0,n);
const near=(e,ok=()=>true)=>{const x=gx(e),P=shuf(spool(x.lv).filter(y=>y!==x&&y.th!==x.th&&ok(y))),o=[x];for(const y of P){if(o.length>3)break;if(!o.some(z=>z.th===y.th||z.t===y.t))o.push(y)}return shuf(o).map(y=>y.key)};
const SQ=(e,t)=>({t,g:e,o:near(e)});

/* ---------- ฝึก 4 ทักษะ ---------- */
const SK=[['talk','h','สนทนาตามสถานการณ์','เล่นบทบาทในร้านอาหาร สนามบิน โรงพยาบาล และอื่น ๆ'],['listen','l','ฟัง','ฟังคำและประโยคแล้วจับความหมาย'],['speak','m','พูด','ฟังต้นแบบ พูดตาม แล้วให้แอปตรวจ'],['read','j','อ่าน','อ่านคันจิ ประโยค และเรื่องสั้น'],['dict','f','เขียนตามคำบอก','ฟังเสียงแล้วเขียนจากความจำ'],['order','b','เรียงประโยค','จัดคำให้เป็นประโยคที่ถูกต้อง']];
const SKP={listen:'192',speak:'537',read:'684',dict:'154',order:'2167'};
const slv=()=>S.s.lv||5;
function practice(){const n=due().length,lv=slv(),mx=Math.max(50,...['listen','speak','read','write'].map(k=>S.k[k]||0));
  view.innerHTML=`<section class="sec"><div class="wrap"><div class="chips">${[5,4,3,2,1].map(l=>`<button data-lv="${l}" aria-pressed="${l===lv}">N${l}</button>`).join('')}</div><div class="sk">${SK.map(([k,s,t,d],i)=>`<button data-sk="${k}" class="skc ${i?'':'big'}"><span class="skp" style="background-image:url(img/s-${s}.webp)">${i?pic(D.by.get(SKP[k])):`${ava(4)}${ava(0)}`}</span><span class="skt"><b>${t}</b><span>${k==='talk'?`${D.talk.length} สถานการณ์ · `:''}${d}</span></span></button>`).join('')}</div>
  <div class="duo" style="margin-top:32px"><div><h2>ทักษะของฉัน</h2><div class="lv">${[['listen','ฟัง'],['speak','พูด'],['read','อ่าน'],['write','เขียน']].map(([k,t])=>`<div class="lvr"><b>${t}</b><span class="bar"><i style="width:${(S.k[k]||0)/mx*100}%"></i></span><span class="dim">${(S.k[k]||0).toLocaleString()} ครั้ง</span></div>`).join('')}</div></div><div><h2>ทบทวนคำศัพท์</h2><p class="dim">${n?`มี ${n} คำถึงเวลาทบทวน`:'ไม่มีคำค้างวันนี้'}</p><div class="sbar"><button class="btn ${n?'':'sub'}" data-go="review">เปิดหน้าทบทวน</button></div></div></div></div></section>`}
function drill(k){const lv=slv(),Ws=D.core[lv].map(i=>D.by.get(i)),known=Ws.filter(w=>S.w[w.id]),src=known.length>=12?[...pick(known,8),...pick(Ws,4)]:Ws.slice(0,Math.max(40,known.length+24)),sp=spool(lv).filter(x=>x.a);let st=[];
  if(k==='listen')st=shuf([...pick(src,6).map((w,i)=>({t:i%2?'lm':'listen',id:w.id,o:opts(w)})),...pick(sp,6).map(x=>SQ(x.key,'gl'))]);
  if(k==='speak')st=[...pick(src.filter(w=>w.k.length>1),4).map(w=>({t:'say',id:w.id})),...pick(sp.filter(x=>x.t.length<26),6).map(x=>({t:'say',g:x.key}))];
  if(k==='read'){const kw=src.filter(w=>/[一-龯]/.test(w.e));st=shuf([...pick(kw,6).map(w=>({t:'rd',id:w.id,o:opts(w)})),...pick(sp,4).map(x=>SQ(x.key,'gs')),...pick(sp,2).map(x=>SQ(x.key,'gr'))])}
  if(k==='dict')st=pick(src.filter(w=>kinds(w).length&&[...w.e].length<=3&&!/ー/.test(w.e)),6).map(w=>({t:'dict',id:w.id}));
  if(k==='order')st=pick(sp.filter(x=>x.c&&x.c.length>2&&x.c.length<8),8).map(x=>({t:'ord',g:x.key}));
  start({kind:'skill',dk:k,sk:k==='dict'?'write':k==='order'?'read':k,st,ids:st.filter(s=>s.id).map(s=>s.id)})}
function readhub(){const lv=slv();open(`<h2>อ่าน N${lv}</h2><div class="sbar"><button class="btn" data-dr="read">ฝึกอ่าน 12 ข้อ</button></div><h3 style="margin:20px 0 4px">เรื่องสั้น</h3>${D.read.map((r,i)=>`<div class="row rr"><span class="tag">N${r.lv}</span><button data-story="${i}"><span class="jp">${esc(r.jp.replace(/\[.*?\]/g,''))}</span><br>${esc(r.th)}</button><span></span>${S.l['r'+i]?hana(0).replace('class="hm"','class="hm" width="44"'):I.go}</div>`).join('')}`)}
function story(i){const r=D.read[i];open(`<div class="scene st" style="background-image:url(img/s-${r.sc}.webp)"></div><p class="dim" style="margin-top:14px">เรื่องสั้น N${r.lv}</p><h2 class="jp">${ruby(r.jp)}</h2><p>${esc(r.th)}</p><div class="sbar"><button class="btn" data-pall="${i}">${I.snd} ฟังทั้งเรื่อง</button><button class="btn sub" data-tr>ดูคำแปล</button></div><div class="story jp">${r.s.map((s,j)=>`<button data-say="s:r${i}_${j}">${ruby(s.r)}</button>`).join('')}</div><p id="stt" class="dim" hidden>${esc(r.tr)}</p><h3 style="margin-top:20px">ตอบคำถาม</h3>${r.q.map((q,j)=>`<div class="sq" data-sq="${j}"><p><b>${esc(q[0])}</b></p><div class="ans">${shuf(q.slice(1)).map(o=>`<button data-so="${o[0]==='*'?1:0}">${esc(o.replace('*',''))}</button>`).join('')}</div></div>`).join('')}`);panel.dataset.story=i}
let ptk=0;async function playAll(list,each){const my=++ptk;for(const[i,x]of list.entries()){if(my!==ptk)return;each?.(i);await saySent(x);await new Promise(r=>setTimeout(r,380))}if(my===ptk)each?.(-1)}
async function saySent(x){await say(x.a,x.t);await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;au.removeEventListener('ended',f);au.removeEventListener('pause',f);r()}};au.addEventListener('ended',f);au.addEventListener('pause',f);if(au.paused)setTimeout(f,900);setTimeout(f,14000)})}

/* ---------- ตรวจการพูด ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let srOff=!SR,sr=null;
const nz=t=>hira(String(t)).replace(/[\s、。，．,.！!？?「」・ー〜~-]/g,'').toLowerCase();
const sim=(a,b)=>{a=[...a];b=[...b];if(!a.length||!b.length)return 0;let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return 1-p[b.length]/Math.max(a.length,b.length)};
const forms=x=>x.r?[x.t,x.r.replace(/([一-龯々ヶ]+)\[(.*?)\]/g,'$2')]:[x.e,x.k];
const rate=(alts,fs)=>{let b=0,h=alts[0]||'';for(const a of alts)for(const f of fs){const s=sim(nz(a),nz(f));if(s>b){b=s;h=a}}return[Math.round(b*100),h]};
function hear(){return new Promise((ok,no)=>{if(srOff)return no('off');ptk++;au.pause();try{sr?.abort()}catch{}const r=sr=new SR;r.lang='ja-JP';r.maxAlternatives=5;r.interimResults=false;let got=0;r.onresult=e=>{got=1;ok([...e.results[0]].map(a=>a.transcript))};r.onerror=e=>{got=1;if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error))srOff=true;no(e.error)};r.onend=()=>{if(!got)no('no-speech')};try{r.start()}catch{srOff=true;no('off')}})}
const MIC='<svg class="ic"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const srMsg=e=>srOff?'เปิดไมค์ในหน้านี้ไม่ได้ ฟังแล้วพูดตาม จากนั้นให้คะแนนตัวเอง':e==='no-speech'?'ไม่ได้ยินเสียง ลองพูดใหม่ใกล้ไมค์อีกนิด':'ตรวจเสียงไม่ได้ในตอนนี้ ลองอีกครั้ง';

/* ---------- บทสนทนา ---------- */
const ava=(n,c='')=>`<i class="pic av ${c}" style="background-image:url(img/av.webp);background-position:${(n&3)/3*100}% ${(n>>2)/3*100}%"></i>`;
function talk(){const G={};D.talk.forEach((d,i)=>(G[d.lv]??=[]).push(i));
  view.innerHTML=`<section class="sec"><div class="wrap"><button class="lnk" data-go="skill">กลับไปหน้าฝึก</button><h2>สนทนาตามสถานการณ์</h2>${[5,4,3,2,1].filter(l=>G[l]).map(l=>`<div class="topic"><div class="thead"><h2>N${l}</h2><span class="dim">${G[l].filter(i=>S.l['t_'+D.talk[i].id]).length}/${G[l].length}</span></div><div class="les">${G[l].map(i=>{const d=D.talk[i];return`<button class="lc" data-talk="${i}"><span class="lpic" style="background-image:url(img/s-${d.sc}.webp)">${ava(d.av)}${ava(0)}</span><span class="lt"><span class="jp">${esc(d.jp.replace(/\[.*?\]/g,''))}</span><b>${esc(d.th)}</b><small>${esc(d.d)}</small></span>${S.l['t_'+d.id]?`<span class="dn">${hana(0)}</span>`:''}</button>`}).join('')}</div></div>`).join('')}</div></section>`}
let T=null;
function tstart(i,mode){T={i,mode:mode||'role',n:0,miss:0,first:0,say:[]};play.hidden=false;document.body.style.overflow='hidden';close();const d=D.talk[i];d.ln[0].a&&pack(d.ln[0].a[0]).catch(()=>{});
  play.innerHTML=`<div class="ptop"><button class="round" data-quit aria-label="ออก">${I.x}</button><div class="bar"><i id="tb" style="width:0"></i></div><button class="tthb" data-tth aria-pressed="true">คำแปล</button></div><div class="tk"><div class="tks" style="background-image:url(img/s-${d.sc}.webp)"><div class="tkn"><b>${esc(d.th)}</b><span>${esc(d.a)}</span></div>${ava(d.av,'A')}${ava(0,'B')}</div><div class="tkc"><div id="tlog"></div><div id="tact"></div></div></div>`;
  if(!mode){$('#tact').innerHTML=`<div class="tst"><p>${esc(d.d)} คุณคุยกับ${esc(d.a)}</p><button class="btn" data-tm="role">เล่นบทบาท เลือกคำตอบเอง</button><button class="btn sub" data-tm="speak">พูดตอบด้วยเสียง</button><button class="btn sub" data-tm="watch">ฟังทั้งบทก่อน</button></div>`;return}tnext()}
const tb=(x,j)=>`<div class="bub ${x.s}"><div class="jp">${ruby(x.r)}</div><p class="tth">${esc(x.th)}${S.s.en?`<br><span class="dim" lang="en">${esc(x.en)}</span>`:''}</p><button class="bs" data-say="s:${D.talk[T.i].id}_${j}" aria-label="ฟัง">${I.snd}</button></div>`;
function tput(x){$('#tlog').insertAdjacentHTML('beforeend',tb(x,T.n));const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'});$$('.tks .av').forEach(a=>a.classList.toggle('sp',a.classList.contains(x.s)));$('#tb').style.width=(T.n+1)/D.talk[T.i].ln.length*100+'%'}
async function tnext(){const t=T,d=D.talk[t.i];if(t.n>=d.ln.length)return tend();const x=d.ln[t.n];$('#tact').innerHTML='';
  if(x.s==='A'||t.mode==='watch'){tput(x);await saySent(x);await new Promise(r=>setTimeout(r,350));if(T!==t)return;t.n++;return tnext()}
  if(t.mode==='speak'||!x.w.length){$('#tact').innerHTML=`<p class="tq">ตาคุณพูด: <b>${esc(x.th)}</b></p><div class="tsp"><div class="jp hid" id="thi">${ruby(x.r)}</div><div class="sbar"><button class="btn mic" data-mic="t">${MIC} กดแล้วพูด</button><button class="btn sub" data-hint>ดูประโยค</button><button class="btn sub" data-say="s:${d.id}_${t.n}">${I.snd} ฟัง</button></div><p class="wmsg" id="tm" aria-live="polite">${srOff?srMsg():''}</p><button class="btn sub" data-self>พูดแล้ว ไปต่อ</button></div>`}
  else $('#tact').innerHTML=`<p class="tq">คุณอยากบอกว่า: <b>${esc(x.th)}</b></p><div class="ans">${shuf([[x.r],...x.w]).map(w=>`<button data-to="${esc(w[0])}" data-why="${esc(w[1]||'')}"><span class="jp">${ruby(w[0])}</span></button>`).join('')}</div><p class="wmsg no" id="tm" aria-live="polite"></p>`;
  const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}
async function tok(){const t=T,x=D.talk[t.i].ln[t.n];$('#tact').innerHTML='';tput(x);await saySent(x);await new Promise(r=>setTimeout(r,300));if(T!==t)return;t.n++;tnext()}
function tend(){const d=D.talk[T.i],w=T.mode==='watch';if(!w){S.l['t_'+d.id]=Date.now();skill(T.mode==='speak'?'speak':'read',4)}else skill('listen',4);tick();
  $('#tact').innerHTML=`<div class="tst end">${w?'':hana(T.miss?2:0)}<h2>${w?'ฟังจบแล้ว ลองเล่นเองไหม':T.miss?`คุยจบแล้ว พลาด ${T.miss} ครั้ง`:'คุยจบ ไม่พลาดเลย'}</h2>${T.say.length?`<p>คะแนนพูดเฉลี่ย ${Math.round(T.say.reduce((a,b)=>a+b)/T.say.length)}%</p>`:''}<button class="btn" data-tm="${w?'role':T.mode==='role'?'speak':'role'}">${w||T.mode==='speak'?'เล่นบทบาท เลือกคำตอบ':'ลองพูดตอบด้วยเสียง'}</button><button class="btn sub" data-talk="${(T.i+1)%D.talk.length}">สถานการณ์ถัดไป</button></div>`;const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}

/* ---------- ข้อฝึกแบบใหม่ในบทเรียน ---------- */
function xstep(s,w){ // คืน [เนื้อหา, ปุ่มล่าง, ฟังก์ชันหลังวาด]
  const nx=(t,d='')=>`<button class="btn" data-next ${d}>${t}</button>`;
  if(s.t==='say'){const x=s.g?gx(s.g):w,jp=s.g?ruby(x.r):esc(w.e);return[`<div class="two">${s.g?`<div class="scene st" style="background-image:url(img/s-${x.sc||'b'}.webp)">${ava(0,'obj')}</div>`:scene(w)}<div class="card"><p class="dim">ฟัง แล้วพูดตาม</p><div class="jp ${s.g?'sl':'w'}">${jp}</div>${s.g?'':`<div class="rd dim jp">${esc(w.k)}</div>`}<div class="th" style="font-size:20px">${esc(x.th)}</div><div class="sbar">${s.g?sndb('s:'+skey(s.g)):sndb(w.id)}<button class="btn mic" data-mic="s">${MIC} กดแล้วพูด</button></div><p class="wmsg" id="tm" aria-live="polite">${srOff?srMsg():''}</p></div></div>`,`<div class="sbar" style="margin:0"><button class="btn sub" style="flex:1" data-rate="0">ยังไม่คล่อง</button><button class="btn" style="flex:1" data-rate="1">พูดได้แล้ว</button></div>`,()=>s.g?say(x.a,x.t):say(w.a,w.k)]}
  if(s.t==='dict')return[`<div class="two wr"><div class="q"><p>ฟังเสียง แล้วเขียนคำนี้จากความจำ</p>${sndb(w.id)}<div class="m">${esc(w.th)}</div><p class="dim">${kinds(w).length} ตัวอักษร${/[一-龯]/.test(w.e)?' มีคันจิ':''}</p></div><div id="lw"></div></div>`,nx('ดูเฉลยและข้าม','data-skip'),()=>{Writer($('#lw'),kinds(w).slice(0,3),{mode:'free',mask:true,onScore:scored,onDone:()=>{Q.ok++;skill('write',1);const b=$('[data-next]',play);delete b.dataset.skip;b.textContent='ต่อไป'}});say(w.a,w.k)}];
  if(s.t==='ord'){const x=gx(s.g);s.k??=shuf(x.c.map((_,i)=>i));return[`<div class="q" style="margin-bottom:18px"><p>เรียงให้เป็นประโยค</p><div class="m">${esc(x.th)}</div></div><div class="ordl jp" id="ol"></div><div class="ordp jp" id="op">${s.k.map(i=>`<button data-ord="${i}">${esc(x.c[i])}</button>`).join('')}</div>`,nx('ตรวจคำตอบ','data-chk disabled'),()=>{}]}}
function ordCheck(){const s=Q.st[Q.i],x=gx(s.g),v=$$('#ol [data-ord]').map(b=>b.textContent).join(''),good=v===x.t;lock=true;good?Q.ok++:Q.no++;skill('read',1);tick();if(!good&&!s.again)Q.st.push({t:'ord',g:s.g,again:1});$('.fbh',play).innerHTML=`<div class="fb">${good?hana(0):NG}<div><b>${good?'ถูกต้อง':'ลำดับที่ถูกคือ'}</b><span class="jp">${esc(x.t)}</span></div></div>`;const b=$('[data-next]',play);delete b.dataset.chk;b.textContent='ต่อไป';say(x.a,x.t)}
async function micGo(b){const inT=b.dataset.mic==='t',t=T,st=Q&&Q.st[Q.i],x=inT?D.talk[t.i].ln[t.n]:st.g?gx(st.g):D.by.get(st.id),m=$('#tm');b.classList.add('on');m.className='wmsg';m.textContent='กำลังฟัง พูดได้เลย';
  try{const alts=await hear();const[p,h]=rate(alts,forms(x));skill('speak',1);m.className='wmsg '+(p>=65?'ok':'no');m.innerHTML=`ได้ยินว่า <span class="jp">${esc(h)}</span> ตรง ${p}%`;
    if(inT&&T===t){t.say.push(p);if(p>=65)setTimeout(()=>T===t&&D.talk[t.i].ln[t.n]===x&&tok(),900);else{t.miss++;$('#thi').classList.remove('hid')}}else if(st&&Q&&Q.st[Q.i]===st){st.best=Math.max(st.best||0,p)}}
  catch(e){m.className='wmsg no';m.textContent=srMsg(e)}b.classList.remove('on')}
/* ปุ่มของส่วนใหม่ คืน true ถ้าจัดการแล้ว */
function press(b,d){
  if(d.wc){if(page==='write'&&sheet.hidden&&play.hidden)wset(d.wc,b.closest('#wres')?$$('#wres [data-wc]').map(x=>x.dataset.wc):wtabs());else if(play.hidden){W.c=d.wc;wlist=[d.wc];W.tab=String(D.kan.get(d.wc)?.[5]||'H');if(W.tab==='0')W.tab='1';close();go('write')}return 1}
  if(d.ww){const a=kinds(D.by.get(d.ww)).filter(c=>c!=='ー');wset(a[0],a);return 1}
  if(d.wt){W.tab=d.wt;W.kn=120;$('#wpk').innerHTML=wpick();return 1}
  if('wmore'in d){W.kn+=240;$('#wpk').innerHTML=wpick();return 1}
  if(d.wgo){const i=wlist.indexOf(W.c),n=wlist.length;wset(wlist[(i+ +d.wgo+n)%n]||wlist[0]);return 1}
  if(d.wg){W.grid=d.wg==='1';wdraw();return 1}if('wk'in d){W.chk=!W.chk;wdraw();return 1}if('wn'in d){wdraw();return 1}
  if('num'in d){S.s.num=S.s.num===false;Pad.num=S.s.num;save();b.setAttribute('aria-pressed',S.s.num);repaint();return 1}
  if('pk'in d){$('#nbl').classList.toggle('open');if($('#nbl').classList.contains('open'))$('#nbl').scrollIntoView();return 1}
  if('fs'in d){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{b.hidden=true});return 1}
  if(d.sk){d.sk==='talk'?go('talk'):d.sk==='read'?readhub():drill(d.sk);return 1}
  if(d.dr){drill(d.dr);return 1}if(d.story){story(+d.story);return 1}
  if(d.pall){const r=D.read[d.pall],bs=$$('.story button');playAll(r.s,i=>bs.forEach((x,j)=>x.classList.toggle('on',j===i)));skill('listen',1);return 1}
  if('tr'in d){$('#stt').hidden=!$('#stt').hidden;return 1}
  if(d.so){const g=b.closest('.sq');if(g.dataset.done)return 1;const ok=d.so==='1';b.classList.add(ok?'r':'f');if(ok){g.dataset.done=1;skill('read',1);if($$('.sq',panel).every(x=>x.dataset.done)){S.l['r'+panel.dataset.story]=Date.now();tick()}}return 1}
  if(d.talk){tstart(+d.talk);return 1}if(d.tm){tstart(T.i,d.tm);return 1}
  if('tth'in d){const v=play.classList.toggle('noth');b.setAttribute('aria-pressed',!v);return 1}
  if(d.to){const x=D.talk[T.i].ln[T.n];if(d.to===x.r)tok();else{T.miss++;b.classList.add('f');b.disabled=true;$('#tm').textContent=d.why}return 1}
  if('hint'in d){$('#thi').classList.remove('hid');return 1}if('self'in d){skill('speak',1);tok();return 1}
  if(d.mic){micGo(b);return 1}
  if(d.rate){const s=Q.st[Q.i];d.rate==='1'?Q.ok++:Q.no++;skill('speak',1);if(d.rate==='0'&&!s.again)Q.st.push({...s,again:1,best:0});tick();Q.i++;step();return 1}
  if(d.ord){const to=b.parentNode.id==='op'?'#ol':'#op';if(lock)return 1;$(to).append(b);$('[data-next]',play).disabled=!!$('#op [data-ord]');return 1}
  if('next'in d&&'chk'in d){ordCheck();return 1}
  if('next'in d&&'skip'in d){Q.no++;const w=D.by.get(Q.st[Q.i].id);delete d.skip;b.textContent='ต่อไป';$('.fbh',play).innerHTML=`<div class="fb"><div><b>เฉลย</b><span class="jp" style="font-size:28px">${esc(w.e)}</span></div></div>`;Writer($('#lw'),kinds(w).slice(0,3),{mode:'show'});return 1}
  if('exp'in d){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='kadji-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);return 1}
  if('off'in d){(async()=>{b.disabled=true;const f=await getJ('files.json');let n=0,bad=0;const one=async()=>{while(f.length){const u=f.pop();try{const r=await fetch(u);if(!r.ok)bad++;await r.arrayBuffer()}catch{bad++}n++;b.textContent=`เก็บแล้ว ${n} ไฟล์`}};await Promise.all([one(),one(),one(),one()]);b.textContent=bad?`ขาดไป ${bad} ไฟล์ ลองอีกครั้ง`:'พร้อมใช้ตอนไม่มีเน็ตแล้ว';b.disabled=!bad})().catch(()=>{b.textContent='เก็บไม่สำเร็จ ลองอีกครั้ง';b.disabled=false});return 1}
  if('imp'in d){$('#impf').click();return 1}}

/* ---------- การกด ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-close]');if(!b||!D.ready)return;const d=b.dataset;if(press(b,d))return;
  if('close'in d)close();else if(d.go)go(d.go);else if('quit'in d)quit();else if('next'in d){if(Q){Q.i++;step()}}else if(d.a)answer(+d.a);
  else if(d.les)lesson(d.les);else if(d.gq)gquiz(+d.gq);else if('rev'in d)revise();else if(d.g)gram(+d.g);else if(d.w)word(d.w,d.write);
  else if(d.lv){S.s.lv=+d.lv;save();if(page==='today')go('learn');else render()}else if(d.tab){tab=d.tab;render()}else if(d.ql){ql=+d.ql;lim=60;words()}else if('more'in d){lim+=60;results()}else if(b.id==='openset')settings()});
let qt;document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;lim=60;clearTimeout(qt);qt=setTimeout(results,90)}if(e.target.id==='wq'){W.q=e.target.value;clearTimeout(qt);qt=setTimeout(wfind,120)}if(e.target.id==='impf'){const f=e.target.files[0];f?.text().then(t=>{const o=JSON.parse(t);merge(S,o);save();close();render()}).catch(()=>{e.target.previousElementSibling.textContent='ไฟล์นี้อ่านไม่ได้'})}if(e.target.dataset.s){S.s[e.target.dataset.s]=e.target.checked;Pad.num=S.s.num;save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!sheet.hidden)close();else if(!play.hidden)quit()}else if(!play.hidden&&sheet.hidden&&/^[1-4]$/.test(e.key))answer(e.key-1)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(D.ready&&h!==page&&['today','learn','skill','talk','write','review','words'].includes(h))go(h)});

/* ---------- เริ่ม ---------- */
async function boot(prev){const bar=$('#lbar');try{
  const [Wd,L,G,K,TK,RD]=await Promise.all([getJ('words.json',n=>bar.style.width=Math.min(96,n/SIZE*96)+'%'),getJ('lessons.json'),getJ('grammar.json'),getJ('kanji.json'),getJ('talk.json'),getJ('read.json')]);
  // แถวคำ: [id, ระดับ, หมวด, คำ, คำอ่าน, ไทย, อังกฤษ, ภาพ, ชุดเสียง, จุดเริ่ม, ความยาว, คนจริง]
  D.W=Wd.map(r=>({id:String(r[0]),l:r[1],t:r[2],e:r[3],k:r[4],th:r[5],en:r[6],p:r[7],a:r[8]<0?null:[r[8],r[9],r[10]],h:r[11],sc:r[12],ro:romaji(r[4]),hk:hira(r[4])}));
  D.W.forEach(w=>D.by.set(w.id,w));D.les=L.map(x=>({k:x[0],lv:x[1],t:x[2],n:x[3],ids:x[4].map(String)}));D.core={};LV.forEach(l=>D.core[l]=D.les.filter(x=>x.lv===l).flatMap(x=>x.ids));
  D.gram=G;K.forEach(k=>D.kan.set(k[0],k));D.talk=TK;D.read=RD;const add=(p,i,x,lv,sc)=>{x.key=[p,String(i)];x.lv=lv;x.sc=sc;D.sent.set(p+'_'+i,x)};G.forEach((g,i)=>g.ex.forEach((x,j)=>add('g'+i,j,x,g.lv,'j')));TK.forEach(d=>d.ln.forEach((x,j)=>add(d.id,j,x,d.lv,d.sc)));RD.forEach((r,i)=>r.s.forEach((x,j)=>{x.th='';D.sent.set('r'+i+'_'+j,x)}));D.ready=true;const h=location.hash.slice(1);if(['today','learn','skill','talk','write','review','words'].includes(h))page=h;
  if(prev?.q)q=prev.q;if(prev?.page)page=prev.page;render();if(SITE&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});if(prev?.Q){Q=prev.Q;play.hidden=false;step()}
  }catch(e){$('#lmsg').innerHTML='โหลดข้อมูลไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง <button class="btn" id="again">ลองอีกครั้ง</button>';$('#again').onclick=()=>{$('#lmsg').textContent='กำลังโหลดคำศัพท์';boot()};console.error(e)}}
const SIZE=838667;
const hot=window.claude?.hot;hot?.snapshot?.(()=>({q,page,Q}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
