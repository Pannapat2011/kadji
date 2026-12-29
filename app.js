{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const view=$('#view'),play=$('#play'),sheet=$('#sheet'),panel=$('.panel');
const I={snd:'<svg class="ic"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>',x:'<svg class="ic"><path d="M6 6l12 12M18 6L6 18"/></svg>',pen:'<svg class="ic"><path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/></svg>',slow:'<svg class="ic"><path d="M3 17h15a3 3 0 0 0 3-3v-2h-3M5 17a6 6 0 0 1 12 0M7 17v2M15 17v2"/></svg>',go:'<svg class="ic"><path d="M9 5l7 7-7 7"/></svg>'};
/* ฮานะมารุ: วงก้นหอยกับกลีบดอก */
const HANA=(()=>{let s='';for(let a=0;a<=Math.PI*5;a+=.18){const r=3+a*1.55;s+=(a?'L':'M')+(50+r*Math.cos(a-1.6)).toFixed(1)+' '+(50+r*Math.sin(a-1.6)).toFixed(1)}
 let p='';const k=9;for(let i=0;i<=k;i++){const a=i/k*2*Math.PI-1.4,x=50+31*Math.cos(a),y=50+31*Math.sin(a);p+=i?`A11.5 11.5 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`:`M${x.toFixed(1)} ${y.toFixed(1)}`}
 return `<path pathLength="1" d="${s}"/><path pathLength="1" d="${p}"/>`})();
const hana=(miss=0)=>`<svg class="hm" viewBox="0 0 100 100" fill="none" stroke="var(--shu)" stroke-width="${miss?4:3.6}" stroke-linecap="round" aria-hidden="true">${miss===0?HANA:miss<4?'<circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="27"/>':'<circle cx="50" cy="50" r="38"/>'}</svg>`;

const NG='<svg viewBox="0 0 100 100" fill="none" stroke="var(--shu)" stroke-width="9" stroke-linecap="round" aria-hidden="true"><path d="M24 24L76 76M76 24L24 76"/></svg>';

/* ---------- ความคืบหน้า ---------- */
const KEY='kadji1',day=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5),GAP=[0,1,3,7,14,30,60,120];
let S={w:{},l:{},d:{},c:{},k:{},p:{},e:{},m:{},s:{en:true,ro:true,auto:true,num:true,lv:5,min:10}};
const merge=(a,b)=>{if(!b)return a;for(const k in b.w||{})if(!a.w[k]||b.w[k][2]>a.w[k][2])a.w[k]=[...b.w[k]];for(const k in b.l||{})a.l[k]=Math.max(a.l[k]||0,b.l[k]);for(const k in b.d||{})a.d[k]=Math.max(a.d[k]||0,b.d[k]);for(const k in b.c||{})if(!a.c[k]||b.c[k][0]>a.c[k][0])a.c[k]=[...b.c[k]];for(const k in b.k||{})a.k[k]=Math.max(a.k[k]||0,b.k[k]);Object.assign(a.p,b.p);Object.assign(a.e,b.e);for(const k in b.m||{})if(!a.m[k]||b.m[k][2]>a.m[k][2])a.m[k]=[...b.m[k]];return a};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o){merge(S,o);Object.assign(S.s,o.s)}}catch{}
let cloud=null,ct=0,cbusy=false,cready=false;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}if(cready){clearTimeout(ct);ct=setTimeout(push,2500)}};
async function push(){if(!cloud||cbusy)return;cbusy=true;try{const g=await cloud.get();if(g.exists)merge(S,g.data());await cloud.set({w:S.w,l:S.l,d:S.d,c:S.c,k:S.k,p:S.p,e:S.e,m:S.m});try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}}catch{}cbusy=false}
(async()=>{try{const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;const id=await u.id();if(!id)return;cloud=db.doc('data/users/'+id+'/progress');
  const g=await cloud.get();if(g.metadata?.fromCache&&!g.exists)return;const had=Object.keys(S.w).length;if(g.exists)merge(S,g.data());cready=true;save();if(D.ready&&Object.keys(S.w).length!==had&&play.hidden)render()}catch{}})();
addEventListener('visibilitychange',()=>{if(document.hidden&&cready){clearTimeout(ct);push()}});
const grade=(id,ok)=>{missed('w'+id,ok);const o=S.w[id]||[0,0,0],b=ok?Math.min(o[0]+1,7):Math.max(0,Math.min(o[0]-2,1));S.w[id]=[b,day()+GAP[b],Date.now()];S.d[day()]=(S.d[day()]||0)+1;save()};
const tick=()=>{S.d[day()]=(S.d[day()]||0)+1;save()};
const scored=(c,q)=>{missed('c'+c,q>=65);const o=S.c[c];S.c[c]=[Math.max(o?.[0]||0,q),Date.now()];tick()};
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
const pic=(w,cls='')=>w.p>=0?`<i class="pic ${cls}" style="background-image:url(img/pm${w.p>>4}.webp);background-position:${(w.p&3)/3*100}% ${((w.p&15)>>2)/3*100}%"></i>`:`<i class="pic no jp ${cls}" style="--n:${Math.max(1,Math.min(5,[...w.e].length))}"><b>${esc([...w.e].slice(0,5).join(''))}</b></i>`;
/* ภาพ 3D วางในฉาก */
const scene=(w,cls='')=>`<div class="scene ${cls} ${w.p<0?'txt':''}" style="background-image:url(img/k-${w.p<0?'a':w.sc}.webp)">${w.p>=0?`<u></u>${pic(w,'obj')}`:`<b class="jp" style="--n:${Math.max(1.6,[...w.e].length)}">${esc(w.e)}</b>`}</div>`;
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
function render(){$$('#nav button').forEach(b=>b.dataset.go===(page==='talk'||page==='review'||page==='exam'?'skill':page)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));const n=due().length;$('#due').hidden=!n;$('#due').textContent=n>99?'99+':n;({today,learn,skill:practice,talk,exam,write,review,words})[page]()}
function learn(){const lv=S.s.lv,nx=nextL(lv)?.k,G={};D.les.filter(x=>x.lv===lv).forEach(x=>(G[x.t]??=[]).push(x));
  const card=x=>{const ws=x.ids.map(i=>D.by.get(i)),pp=ws.filter(w=>w.p>=0).slice(0,3),dn=S.l[x.k];return`<button data-les="${x.k}" class="lc ${x.k===nx?'next':''}"><span class="lpic" style="background-image:url(img/k-${lv&&x.t!=='s'&&x.t!=='a'&&x.t!=='l'?x.t:pp[0]?.sc||'a'}.webp)">${pp.length?pp.map(w=>pic(w)).join(''):`<b class="jp">${esc(ws[0].e)}</b>`}</span><span class="lt"><span class="jp">${esc(ws.slice(0,5).map(w=>w.e).join('・'))}</span><small>${x.k===nx?'เรียนต่อ ':''}บทที่ ${x.n}, ${x.ids.length} ${lv?'คำ':'ตัว'}</small></span>${dn?`<span class="dn">${hana(0)}</span>`:''}</button>`};
  const grid=a=>`<div class="les">${a.map(card).join('')}</div>`,parts=a=>{if(a.length<=24)return grid(a);let o='';const at=Math.max(0,a.findIndex(x=>x.k===nx));for(let i=0;i<a.length;i+=20){const s=a.slice(i,i+20);o+=`<details ${at>=i&&at<i+20?'open':''}><summary>บทที่ ${s[0].n}–${s.at(-1).n}<span class="dim">${s.filter(x=>S.l[x.k]).length}/${s.length}</span></summary>${grid(s)}</details>`}return o};
  view.innerHTML=`<section class="sec"><div class="wrap"><div class="chips">${LV.map(l=>`<button data-lv="${l}" aria-pressed="${l===lv}">${lname(l)}</button>`).join('')}</div>
  ${lv?`<div class="seg"><button data-tab="v" aria-pressed="${tab==='v'}">คำศัพท์ ${D.core[lv].length.toLocaleString()} คำ</button><button data-tab="g" aria-pressed="${tab==='g'}">ไวยากรณ์ ${D.gram.filter(g=>g.lv===lv).length} เรื่อง</button></div>`:''}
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
function words(){view.innerHTML=`<section class="sec"><div class="wrap split"><div><h2>คลังคำ ${D.W.filter(w=>w.l).length.toLocaleString()} คำ</h2><div class="search"><svg class="ic"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg><input id="q" type="search" placeholder="น้ำ, water, mizu, 水" autocomplete="off" aria-label="ค้นหาคำศัพท์" value="${esc(q)}"><button class="hwb" data-hw aria-label="เขียนเพื่อค้นคำ">${I.pen}<span>เขียน</span></button></div><div id="hwp" hidden></div><div class="chips">${[0,5,4,3,2,1].map(l=>`<button data-ql="${l}" aria-pressed="${l===ql}">${l?'N'+l:'ทุกระดับ'}</button>`).join('')}</div><div id="res"></div></div><aside id="det"></aside></div></section>`;results();if(wide()){const f=find()[0];if(f)word(f.id,0,true)}}
function results(){const a=find();$('#res').innerHTML=kjrow()+(a.length?`<p class="dim" style="padding:8px 0">พบ ${a.length.toLocaleString()} คำ</p>`+a.slice(0,lim).map(row).join('')+(a.length>lim?'<div class="sbar"><button class="btn sub" data-more>แสดงเพิ่ม</button></div>':''):`<div class="empty"><h3>ไม่พบ “${esc(q)}”</h3><p class="dim">ลองพิมพ์คำไทยสั้น ๆ คำอังกฤษ โรมาจิ หรือฮิรางานะ</p></div>`)}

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
  <div class="w2"><div><h3 id="wr">ฝึกเขียน</h3><div id="wpad"></div></div>${K.length?`<div><h3>คันจิในคำนี้</h3>${K.map(c=>{const k=D.kan.get(c);return`<div class="kj"><span class="jp">${c}</span><div lang="en">${esc(k[3])}<br><span class="jp dim" style="font-size:16px">${k[1]?'อน '+esc(k[1]):''}${k[1]&&k[2]?' · ':''}${k[2]?'คุน '+esc(k[2]):''}</span><br><button class="lnk" lang="th" data-kj="${c}">ดูส่วนประกอบ</button> <button class="lnk" lang="th" data-wc="${c}">คัด ${k[4]} ขีด</button></div></div>`}).join('')}</div>`:''}</div>`;
  if(inl){const d=$('#det');d.innerHTML=h;d.scrollTop=0;$$('.row.on').forEach(r=>r.classList.remove('on'));$(`.row [data-w="${CSS.escape(id)}"]`)?.closest('.row').classList.add('on')}else open(h);
  Writer($('#wpad'),kinds(w),{mode:wr?'trace':'show',onScore:scored});if(wr&&!inl)$('#wr').scrollIntoView();if(S.s.auto&&!wr&&!quiet)say(w.a,w.k)}
const ruby=t=>esc(t).replace(/([一-龯々]+)\[(.*?)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
function gram(i){const g=D.gram[i];open(`<p class="dim">ไวยากรณ์ N${g.lv}</p><h2 class="jp" style="font-size:32px;padding-right:48px">${esc(g.p)}</h2><p style="font-size:21px;font-weight:600">${esc(g.m)}</p><p style="margin:12px 0 18px">${esc(g.x)}</p>${g.ex.map((e,j)=>`<div class="ex"><div><div class="jp">${ruby(e.r)}</div>${esc(e.th)}<br><span class="dim" lang="en">${esc(e.en)}</span></div>${sndb(`s:g${i}_${j}`)}</div>`).join('')}<div class="sbar"><button class="btn" data-gq="${i}">ทำแบบฝึก 4 ข้อ</button></div>`)}
function settings(){const o=(k,t,d)=>`<label class="opt"><span><b>${t}</b><br><span class="dim">${d}</span></span><input type="checkbox" id="s-${k}" data-s="${k}" ${S.s[k]?'checked':''}></label>`;
  open(`<h2>ตั้งค่า</h2>${o('en','แสดงคำแปลอังกฤษ','ควบคู่กับคำแปลไทย')}${o('ro','แสดงโรมาจิ','ปิดเมื่ออ่านคานะคล่องแล้ว')}${o('auto','เล่นเสียงอัตโนมัติ','ออกเสียงทันทีเมื่อเปิดคำใหม่')}${o('num','แสดงเลขลำดับขีด','บอกว่าขีดไหนคือขีดที่เท่าไร')}${SITE?`<h3 style="margin:20px 0 4px">ย้ายความคืบหน้าไปอีกเครื่อง</h3><p class="dim">ความคืบหน้าเก็บในเครื่องนี้ บันทึกเป็นไฟล์แล้วเปิดในอีกเครื่องได้</p><div class="sbar"><button class="btn sub" data-exp>บันทึกไฟล์</button><button class="btn sub" data-imp>เปิดไฟล์</button><input type="file" id="impf" accept=".json,application/json" hidden></div><h3 style="margin:20px 0 4px">ใช้ตอนไม่มีเน็ต</h3><p class="dim">เก็บเสียงและภาพทั้งหมดไว้ในเครื่อง ราว 40 MB</p><div class="sbar"><button class="btn sub" data-off>เก็บไว้ในเครื่อง</button></div>`:''}
  <div class="cred"><p>เสียงพูดของคุณ: เส้นสูงต่ำคำนวณในเครื่องและไม่ถูกเก็บไว้ ส่วนการตรวจคำใช้บริการของเบราว์เซอร์ ซึ่งอาจส่งเสียงไปแปลงที่ Google หรือ Apple</p><br><p>ระดับ N5–N1 เป็นรายการที่ผู้เรียนรวบรวมกันเอง ผู้จัดสอบ JLPT ไม่ได้ประกาศรายการคำทางการ คำแปลไทยเขียนโดย AI (Claude) ยังไม่ผ่านการตรวจจากผู้เชี่ยวชาญ</p><br><p>คำศัพท์: <a href="https://github.com/jamsinclair/open-anki-jlpt-decks">Open Anki JLPT Decks</a> (MIT) · ลำดับขีด: <a href="https://kanjivg.tagaini.net/">KanjiVG</a> © Ulrich Apel, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> แปลงเป็น JSON · คันจิ: <a href="https://www.edrdg.org/edrdg/licence.html">KANJIDIC2 / EDRDG</a>, CC BY-SA 4.0 · เสียงคนจริง: <a href="https://www.tofugu.com/">Tofugu</a> และ <a href="https://www.wanikani.com/">WaniKani</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> ปรับระดับเสียงและบีบอัด · เสียงสังเคราะห์: VOICEVOX:四国めたん, VOICEVOX:玄野武宏 · ภาพ 3D: <a href="https://github.com/microsoft/fluentui-emoji">Fluent Emoji</a> โดย Microsoft (MIT) ดัดแปลงเป็นลายภาพพิมพ์ · ทิวทัศน์และฉากหลังวาดใหม่สำหรับแอปนี้</p></div>`)}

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
  const mk=(e,t)=>({t,g:e,o:shuf([e,...shuf(all.filter(x=>x[0]!==e[0])).slice(0,3)])});start({kind:'gram',key:'g'+i,g:i,st:[mk(['g'+i,'0'],'gs'),gzq(i),mk(['g'+i,'1'],'gl'),mk(['g'+i,'0'],'gr')],ids:[]})}
function start(o){Q={i:0,ok:0,no:0,n0:o.st.length,bad:[],...o};close();play.hidden=false;document.body.style.overflow='hidden';o.ids.slice(0,8).forEach(i=>{const a=D.by.get(i).a;a&&pack(a[0]).catch(()=>{})});step()}
function quit(){vkill();Z=null;Q=null;T=null;X=null;clearInterval(xt);PL=null;ptk++;try{sr?.abort()}catch{}play.classList.remove('noth');ptok++;au.pause();play.hidden=true;play.innerHTML='';document.body.style.overflow='';render()}
function step(){vkill();lock=false;if(Q.i>=Q.st.length)return finish();const s=Q.st[Q.i],w=s.id?D.by.get(s.id):null;let m='',f='',after=null;
  const top=`<div class="ptop"><button class="round" data-quit aria-label="ออกจากบทเรียน">${I.x}</button>${Q.P?`<div class="pseg"><b class="dsp">${Q.P[s.pt].t}</b><div class="segs" role="progressbar" aria-valuenow="${Q.i}" aria-valuemax="${Q.st.length}">${Q.P.map((p,n)=>{const a=Q.st.filter(x=>x.pt===n).length,f=Q.st.slice(0,Q.i).filter(x=>x.pt===n).length;return`<span style="flex:${a}"><i style="width:${f/a*100}%"></i></span>`}).join('')}</div></div>`:`<div class="bar" role="progressbar" aria-valuenow="${Q.i}" aria-valuemax="${Q.st.length}"><i style="width:${Q.i/Q.st.length*100}%"></i></div>`}<span>${Q.i+1}/${Q.st.length}</span></div>`;
  const next=(t='ต่อไป',d='')=>`<button class="btn" data-next ${d}>${t}</button>`;
  if(s.t==='teach'){const ex=w.l?null:D.W.find(x=>x.l&&x.p>=0&&x.th&&x.k.startsWith(w.e));m=`<div class="two">${scene(w,'in')}<div class="card"><div class="w jp">${esc(w.e)}</div><div class="rd dim">${w.e!==w.k?`<span class="jp">${esc(w.k)}</span> `:''}${S.s.ro&&w.l?w.ro:''}</div><div class="th">${esc(w.th)}</div>${S.s.en?`<div class="en" lang="en">${esc(w.en)}</div>`:''}<div class="sbar">${sndb(w.id)}<button class="snd" data-say="${w.id}" data-r=".65" aria-label="ฟังช้า">${I.slow}</button><button class="snd" data-w="${w.id}" data-write="1" aria-label="ฝึกเขียน">${I.pen}</button></div>${ex?`<p class="dim">เช่น <span class="jp">${esc(ex.k)}</span> ${esc(ex.th)}</p>`:''}</div></div>`;f=next('จำได้แล้ว')}
  else if(s.t==='gt'){const g=D.gram[s.gi];m=`<div class="gt"><h2 class="jp">${esc(g.p)}</h2><p class="gm">${esc(g.m)}</p><p>${esc(g.x)}</p>${g.ex.map((e,j)=>`<div class="ex"><div><div class="jp">${ruby(e.r)}</div>${esc(e.th)}</div>${sndb(`s:g${s.gi}_${j}`)}</div>`).join('')}</div>`;f=next('เข้าใจแล้ว')}
  else if(s.t==='write'){m=`<div class="two wr"><div class="q">${scene(w,'sm')}<p>เขียนคำนี้</p><div class="m">${esc(w.th)} <span class="jp dim">${esc(w.k)}</span></div>${sndb(w.id)}</div><div id="lw"></div></div>`;f=next('ข้ามการเขียน')}
  else if(['say','dict','ord'].includes(s.t)){const x=xstep(s,w);m=x[0];f=x[1];after=x[2]}
  else if(s.t==='cq'){m=`<div class="two"><div class="q"><p>${s.q}</p>${s.au?`<button class="snd" data-cqs="0" aria-label="ฟังเสียง">${I.snd}</button>`:''}${s.h||''}</div><div class="ans ${s.cl||''}">${s.o.map((o,i)=>`<button data-a="${i}">${o.h}</button>`).join('')}</div></div>`;f=next('เลือกคำตอบก่อน','disabled');if(s.au)after=()=>cqs($('[data-cqs]',play))}
  else{const T={gz:'เติมคำในช่องว่าง',lm:'ฟังแล้วเลือกความหมาย',rd:'คำนี้อ่านว่าอะไร',mean:w?.l?'คำนี้แปลว่าอะไร':'ตัวนี้อ่านว่าอะไร',pic:'เลือกภาพที่ตรงกับคำ',listen:'ฟังแล้วเลือกคำที่ได้ยิน',rev:w?.l?'ภาษาญี่ปุ่นคือคำไหน':'ตัวไหนอ่านว่า',gs:'ประโยคนี้แปลว่าอะไร',gl:'ฟังแล้วเลือกความหมาย',gr:'เลือกประโยคที่ตรงความหมาย'}[s.t];
    const h=s.t==='gz'?`<div class="s jp">${ruby(D.gram[s.gi].z[1])}</div><div class="dim">${esc(gfull(s.gi).th)}</div>`:s.t==='mean'||s.t==='pic'?`<div class="w jp">${esc(w.e)}</div>${w.e!==w.k?`<div class="jp dim" style="font-size:20px">${esc(w.k)}</div>`:''}`:s.t==='rd'?`<div class="w jp">${esc(w.e)}</div><div class="dim">${esc(w.th)}</div>`:s.t==='listen'||s.t==='lm'?sndb(w.id):s.t==='rev'?`<div class="m">${esc(w.th)}</div>${S.s.en&&w.l?`<div class="dim" lang="en">${esc(w.en)}</div>`:''}`:s.t==='gs'?`<div class="s jp">${ruby(gx(s.g).r)}</div>`:s.t==='gl'?sndb('s:'+skey(s.g)):`<div class="m">${esc(gx(s.g).th)}</div>`;
    const lab=o=>{if(s.t==='gz')return`<span class="jp">${ruby(gz(s.gi,o))}</span>`;if(s.g)return s.t==='gr'?`<span class="jp">${esc(gx(o).t)}</span>`:esc(gx(o).th);const x=D.by.get(o);return s.t==='pic'?pic(x)+`<span class="cap" hidden>${esc(x.th)}</span>`:s.t==='rd'?`<span class="jp">${esc(x.k)}</span>`:s.t==='mean'||s.t==='lm'?esc(x.th)+(x.l?'':` <span class="dim">${x.ro}</span>`):`<span class="jp">${esc(x.e)}</span>${x.e!==x.k?` <span class="jp dim" style="font-size:16px">${esc(x.k)}</span>`:''}`};
    m=`<div class="two"><div class="q"><p>${T}</p>${h}</div><div class="ans ${s.t==='pic'?'p':''}">${s.o.map((o,i)=>`<button data-a="${i}" ${s.t==='pic'?`aria-label="ภาพที่ ${i+1}"`:''}>${lab(o)}</button>`).join('')}</div></div>`;f=next('เลือกคำตอบก่อน','disabled')}
  play.innerHTML=top+`<div class="pmain">${m}</div><div class="pfoot"><div class="fbh" aria-live="polite"></div>${f}</div>`;
  if(s.t==='write'){const c=kinds(w).slice(0,3);Writer($('#lw'),c,{mode:'trace',onScore:scored,onDone:n=>{Q&&(Q.wrote=(Q.wrote||0)+1);const b=$('[data-next]',play);b.textContent='ต่อไป';b.focus({preventScroll:true})}})}
  if((s.t==='teach'&&S.s.auto)||s.t==='listen'||s.t==='lm'||s.t==='gl'){const b=$('[data-say]',play);s.g?say(gx(s.g).a,gx(s.g).t,b):say(w.a,w.k,b)}after?.()}
/* ข้อที่พลาดกลับมาท้ายช่วงเดียวกัน ไม่ใช่ท้ายบท */
function again(x){const s=Q.st[Q.i];if(!Q.P)return Q.st.push(x);x.pt=s.pt;let j=Q.i;while(Q.st[j+1]&&Q.st[j+1].pt===s.pt)j++;Q.st.splice(j+1,0,x)}
function answer(i){if(lock||!Q)return;const s=Q.st[Q.i];if(!s?.o)return;lock=true;const hit=o=>s.t==='cq'?!!o.ok:s.t==='gz'?o===0:s.g?o.join()===s.g.join():o===s.id,good=hit(s.o[i]),ri=s.o.findIndex(hit);
  $$('.ans button',play).forEach((b,j)=>{b.disabled=true;if(j===ri)b.classList.add('r');else if(j===i)b.classList.add('f');$('.cap',b)?.removeAttribute('hidden')});
  if(!s.again&&s.id&&s.t!=='cq')grade(s.id,good);if(!s.again){if(s.mk)missed(s.mk,good);if(s.t==='gz')missed('g'+s.gi,good);if(s.g&&s.g[0][0]==='g')missed(s.g[0],good)}if(!s.again)good?Q.ok++:Q.no++;if(Q.sk)skill(s.sk||Q.sk,1);else skill({listen:'listen',gl:'listen',lm:'listen'}[s.t]||'read',1);
  if(!good){if(s.id&&!Q.bad.includes(s.id))Q.bad.push(s.id);if((s.again||0)<2)again(s.t==='cq'?{...s,o:shuf(s.o),again:(s.again||0)+1}:s.id?{...(Q.sk?{...s,o:shuf(s.o)}:ask(s.id)),again:(s.again||0)+1}:{...s,o:shuf(s.o),again:(s.again||0)+1})}
  const w=s.t!=='cq'&&s.id&&D.by.get(s.id);$('.fbh',play).innerHTML=`<div class="fb">${good?hana(0):NG}<div><b>${good?'ถูกต้อง':'คำตอบที่ถูกคือ'}</b>${s.t==='cq'?s.fb:w?`<span class="jp">${esc(w.e)}</span>${w.e!==w.k?` <span class="jp">${esc(w.k)}</span>`:''} · ${esc(w.th)}`:s.t==='gz'?`<span class="jp">${ruby(gfull(s.gi).r)}</span><br>${esc(gfull(s.gi).th)}`:`<span class="jp">${esc(gx(s.g).t)}</span><br>${esc(gx(s.g).th)}`}</div></div>`;$('.pfoot',play).classList.add(good?'good':'bad');
  const n=$('[data-next]',play);n.disabled=false;n.textContent='ต่อไป';n.focus({preventScroll:true});if(s.t==='cq'){tick();if(s.say)say(...s.say)}else if(s.t!=='listen'&&s.t!=='gl'&&s.t!=='lm')s.t==='gz'?say(gfull(s.gi).a):s.g?say(gx(s.g).a):say(w.a,w.k)}
function finish(){const p=Q.ok+Q.no?Math.round(Q.ok/(Q.ok+Q.no)*100):100;if(Q.key){S.l[Q.key]=Date.now()}if(Q.kind==='skill')Q.ids=[];if(Q.kind==='plan'){S.p[day()]=1;if(Q.gi>=0)S.l['g'+Q.gi]=Date.now();Q.keys.forEach(k=>{const L=D.les.find(x=>x.k===k);if(L.ids.every(i=>S.w[i]||Q.ids.includes(i)))S.l[k]=Date.now()})}if(Q.kind==='les'||Q.kind==='plan')Q.ids.forEach(i=>S.w[i]??=[0,day()+1,Date.now()]);S.d[day()]=(S.d[day()]||0)+1;save();
  const nx=Q.kind==='les'?nextL(D.les.find(x=>x.k===Q.key).lv):null,ls=(Q.bad.length?Q.bad:Q.ids).slice(0,8);
  const pl=Q.kind==='plan',nm=pl?Math.max(1,Math.round((Date.now()-Q.t0)/6e4)):0;
  play.innerHTML=`<div class="pmain fin"><div class="fp" style="background-image:url(img/h-${tod()}-w.webp)"><button class="round" data-quit aria-label="ปิด">${I.x}</button><span class="fs">${hana(Q.no===0?0:Q.no<4||pl?2:9)}</span></div><div class="end"><h2>${pl?'ครบแผนของวันนี้':Q.no===0?'ฮานะมารุ! ถูกทุกข้อ':'เรียนจบแล้ว'}</h2><p>${pl?`${nm} นาที คำใหม่ ${Q.ids.length} คำ `:''}ตอบถูกครั้งแรก ${Q.ok} จาก ${Q.ok+Q.no} ข้อ (${p}%)</p>${pl?`<p class="dim">เรียนติดต่อกัน ${streak()} วัน</p>`:''}${ls.length?`<ul>${Q.bad.length?'<li><b>คำที่ควรดูอีกรอบ</b></li>':''}${ls.map(i=>{const w=D.by.get(i);return`<li>${pic(w)}<span class="jp">${esc(w.e)}</span><span>${esc(w.th)}</span></li>`}).join('')}</ul>`:''}</div></div><div class="pfoot">${nx?`<button class="btn" data-les="${nx.k}">เรียนบทต่อไป</button>`:Q.kind==='skill'?`<div class="sbar" style="margin:0"><button class="btn sub" style="flex:1" data-quit>พอแค่นี้</button><button class="btn" style="flex:1" data-dr="${Q.dk}">ฝึกอีกชุด</button></div>`:'<button class="btn" data-quit>เสร็จสิ้น</button>'}</div>`;Q=null}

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

/* ---------- แผนวันนี้ ---------- */
const hour=()=>+(new URLSearchParams(location.search).get('h')??new Date().getHours()),tod=()=>{const h=hour();return h>=5&&h<9?'dawn':h>=9&&h<16?'day':h>=16&&h<19?'dusk':'night'};
const SEC={teach:9,write:30,dict:30,say:16,ord:20,gt:40,gs:13,gl:13,gr:15,gz:14},secs=a=>a.reduce((n,s)=>n+(SEC[s.t]||8),0),mins=a=>Math.max(1,Math.round(secs(a)/60));
let PL=null;
function plan(){const lv=S.s.lv,m=S.s.min||10,z=m===5?0:m===10?1:2,P=[],add=(k,t,d,st,o={})=>st.length&&P.push({k,t,d,st,...o}),by=i=>D.by.get(i);
  const du=shuf(due()).slice(0,[6,12,22][z]);add('rev','ทบทวนคำเก่า',`${du.length} คำที่ถึงเวลา`,du.map(i=>ask(i)));
  let nw=[],keys=[];for(const L of D.les){if(L.lv!==lv||S.l[L.k])continue;const r=L.ids.filter(i=>!S.w[i]),need=[4,6,10][z]-nw.length;if(need<=0)break;keys.push(L.k);nw.push(...r.slice(0,need))}
  const st=[];for(let i=0;i<nw.length;i+=4){const g=nw.slice(i,i+4);g.forEach(id=>st.push({t:'teach',id}));shuf(g).forEach(id=>st.push(ask(id)))}
  if(nw.length>3)shuf(nw).slice(0,z?4:2).forEach(id=>st.push(ask(id)));
  add('new',lv?'คำใหม่':'ตัวอักษรใหม่',nw.slice(0,4).map(i=>by(i).e).join(' '),st,{jp:1,more:nw.length>4?`และอีก ${nw.length-4} ${lv?'คำ':'ตัว'}`:''});
  const gi=lv&&z?D.gram.findIndex((g,i)=>g.lv===lv&&!S.l['g'+i]):-1;
  if(gi>=0)add('gram','ไวยากรณ์',D.gram[gi].p,[{t:'gt',gi},SQ(['g'+gi,'0'],'gs'),gzq(gi),...(z===2?[SQ(['g'+gi,'1'],'gl'),SQ(['g'+gi,'1'],'gr')]:[])],{gi,jp:1});
  const Ws=D.core[lv].map(by),kn=Ws.filter(w=>S.w[w.id]),src=kn.length>7?kn:Ws.slice(0,24),sp=lv?spool(lv).filter(x=>x.a&&x.th):[];
  const ls=lv?[...pick(src,[1,2,3][z]).map(w=>({t:'lm',id:w.id,o:opts(w)})),...pick(sp,[1,2,4][z]).map(x=>SQ(x.key,'gl'))]:pick(src,[2,3,5][z]).map(w=>({t:'listen',id:w.id,o:opts(w)}));add('listen','ฟัง',lv?`${ls.length} ข้อ ทั้งคำและประโยค`:`${ls.length} ข้อ`,ls);
  if(lv&&z)add('speak','พูดตาม',`${[0,1,3][z]} ประโยค`,pick(sp.filter(x=>x.t.length<22),[0,1,3][z]).map(x=>({t:'say',g:x.key})));
  const wr=(lv?[...nw,...shuf(kn.map(w=>w.id))].filter(i=>/[一-龯]/.test(by(i).e)&&kinds(by(i)).length<4):nw).slice(0,lv?[1,2,3][z]:[3,5,8][z]);add('write','คัดด้วยมือ',wr.map(i=>by(i).e).join(' '),wr.map(id=>({t:'write',id})),{jp:1});
  P.forEach((p,i)=>p.st.forEach(s=>s.pt=i));return{P,nw,keys,gi}}
function planGo(){const p=PL||plan();if(!p.P.length)return go('skill');start({kind:'plan',st:p.P.flatMap(x=>x.st),ids:p.nw,P:p.P.map(x=>({t:x.t,k:x.k,gi:x.gi})),keys:p.keys,gi:p.gi,t0:Date.now()})}
const gzq=i=>({t:'gz',gi:i,o:shuf([0,1,2,3])}),gz=(i,n)=>D.gram[i].z[2+n],gfull=i=>D.gram[i].ex[D.gram[i].z[0]];
const wotd=()=>{const lv=S.s.lv||5,P=D.core[lv].map(i=>D.by.get(i)).filter(w=>w.p>=0&&/[一-龯]/.test(w.e)&&[...w.e].length<4&&[...w.k].length<7);return P[(day()*37)%P.length]};
const PI={rev:'<path d="M5 12a7 7 0 1 1 2 5M5 20v-4h4"/>',new:'<path d="M12 5v14M5 12h14"/>',gram:'<path d="M5 6h14M5 12h9M5 18h12"/>',listen:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6"/>',speak:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',write:'<path d="M4 20l1-5L16 4l4 4L9 19z"/>'};
function today(){const lv=S.s.lv,m=S.s.min||10,d0=day(),wd=(d0+3)%7,known=Object.keys(S.w).filter(i=>D.by.has(i)).length,nc=Object.keys(S.c).length,done=S.p[d0],w=wotd(),T=tod();PL=plan();const n=due().length;
  view.innerHTML=`<section class="home" style="--pw:url(img/h-${T}-w.webp);--pp:url(img/h-${T}-p.webp)"><div class="view"><div class="wrap"><button class="tan" data-w="${w.id}" aria-label="คำประจำวัน ${esc(w.e)} ${esc(w.th)}"><span class="tb"><b class="mc">${esc(w.e)}</b><i class="jp">${esc(w.k)}</i></span><span class="tt">${esc(w.th.split(', ')[0])}</span></button></div></div>
  <div class="wrap pw"><div class="plan"><h1>${done?'วันนี้เรียนครบแล้ว':`วันนี้เรียน ${PL.P.reduce((n,p)=>n+mins(p.st),0)} นาที`}</h1><p class="dim">${done?'อยากเรียนต่อก็กดได้เลย มีชุดใหม่ให้':`ระดับ ${lname(lv)} กดปุ่มเดียว ระบบพาเรียนต่อกันจนจบ`}</p>
   <button class="btn go" data-plan>${done?'เรียนเพิ่มอีกชุด':'เริ่มเรียน'}</button>
   <ol class="pl">${PL.P.map(p=>`<li><svg class="ic">${PI[p.k]}</svg><span><b>${p.t}</b><span class="dim"><span class="${p.jp?'jp':''}">${esc(p.d)}</span> ${p.more||''}</span></span><em>${mins(p.st)} นาที</em></li>`).join('')}</ol>
   <div class="mn" role="group" aria-label="เวลาเรียนต่อวัน"><span>เวลาที่มี</span>${[[5,'น้อย'],[10,'ปกติ'],[20,'เยอะ']].map(([v,t])=>`<button data-min="${v}" aria-pressed="${v===m}">${t}</button>`).join('')}</div></div>
   <div class="side"><div><h2>สัปดาห์นี้</h2><div class="week">${['จ','อ','พ','พฤ','ศ','ส','อา'].map((x,i)=>{const d=d0-wd+i;return`<div class="${d===d0?'t':''}"><i>${S.p[d]?hana(0):S.d[d]?hana(9):''}</i><span class="${d===d0?'':'dim'}">${x}</span></div>`}).join('')}</div><p class="dim wk">เรียนครบแผนได้ฮานะมารุ ฝึกบางส่วนได้วงกลม</p></div>
   <div class="now"><div><b>${streak()}</b>วันติดต่อกัน</div><div><b>${known.toLocaleString()}</b>คำที่เรียนแล้ว</div><div><b>${nc}</b>ตัวที่คัดแล้ว</div></div></div></div></section>
  <section class="sec"><div class="wrap"><h2>เลือกระดับของคุณ</h2><div class="lv">${LV.map(l=>{const T=D.core[l],k=T.filter(i=>S.w[i]).length;return`<button data-lv="${l}" aria-pressed="${l===lv}"><b class="dsp">${lname(l)}</b><span class="bar"><i style="width:${k/T.length*100}%"></i></span><span class="dim">${k}/${T.length.toLocaleString()}</span></button>`}).join('')}</div></div></section>`}

/* ---------- ข้อสอบจำลอง ---------- */
const XS=[['v','คำศัพท์และคันจิ',30],['g','ไวยากรณ์',40],['r','การอ่าน',75],['l','การฟัง',30]];
let X=null,xt=0;
/* ตัวลวงคำอ่าน: เปลี่ยนเสียงยาว เสียงขุ่น หรือ っ แบบที่ข้อสอบชอบหลอก */
function mut(k){const o=new Set,a=[...k],V={あ:'かさたなはまやらわがざだば',い:'きしちにひみりぎじび',う:'くすつぬふむゆるぐずぶゅょ',お:'こそとのほもよろごぞどぼょ'},D1='かきくけこさしすせそたちつてと',D2='がぎぐげござじずぜぞだぢづでど',H1='はひふへほ',H2='ばびぶべぼ';
  a.forEach((c,i)=>{let j=D1.indexOf(c);if(j>=0&&i)o.add(a.map((x,q)=>q===i?D2[j]:x).join(''));j=D2.indexOf(c);if(j>=0)o.add(a.map((x,q)=>q===i?D1[j]:x).join(''));j=H1.indexOf(c);if(j>=0&&i)o.add(a.map((x,q)=>q===i?H2[j]:x).join(''));j=H2.indexOf(c);if(j>=0)o.add(a.map((x,q)=>q===i?H1[j]:x).join(''));
    if(c==='っ')o.add(a.filter((_,q)=>q!==i).join(''));if(c==='う'&&i)o.add(a.filter((_,q)=>q!==i).join(''));
    if((V.う.includes(c)||V.お.includes(c))&&a[i+1]!=='う'&&!'っゃゅょ'.includes(a[i+1]||'_'))o.add([...a.slice(0,i+1),'う',...a.slice(i+1)].join(''));
    if(i<a.length-1&&/[かきくけこさしすせそたちつてと]/.test(a[i+1])&&c!=='っ'&&c!=='ん')o.add([...a.slice(0,i+1),'っ',...a.slice(i+1)].join(''))});
  o.delete(k);return shuf([...o].filter(x=>!/[うっ]{2}|ああ|っ[なにぬねの]/.test(x)))}
function xbuild(lv){const Ws=D.core[lv].map(i=>D.by.get(i)),kw=shuf(Ws.filter(w=>/[一-龯]/.test(w.e)&&w.th&&!/[ァ-ヶ]/.test(w.k))),q=[[],[],[],[]],dist=(ok,a,n=3)=>{const o=[ok];for(const x of a){if(o.length>n)break;if(x&&!o.includes(x))o.push(x)}return o};let n=0;
  const reads=e=>new Set(D.W.filter(x=>x.e===e).map(x=>x.k));
  for(const w of kw.slice(0,4)){const R=reads(w.e);q[0].push({k:'rd',id:w.id,o:dist(w.k,[...mut(w.k).filter(x=>!R.has(x)),...shuf(kw).filter(x=>x.k.length===w.k.length&&!R.has(x.k)).map(x=>x.k)])})}
  for(const w of kw.slice(4,8)){const ks=[...w.e].filter(c=>/[一-龯]/.test(c)),tl=w.e.replace(/^[一-龯]+/,'');const P=kw.filter(x=>x.k!==w.k&&x.e!==w.e);q[0].push({k:'wr',id:w.id,o:dist(w.e,[...shuf(P.filter(x=>[...x.e].some(c=>ks.includes(c)))),...shuf(P.filter(x=>x.e.length===w.e.length&&x.e.replace(/^[一-龯]+/,'')===tl)),...shuf(P.filter(x=>x.e.length===w.e.length)),...P].map(x=>x.e))})}
  for(const w of kw.slice(8,12))q[0].push({k:'mn',id:w.id,o:opts(w).sort((a,b)=>(b===w.id)-(a===w.id)).map(i=>D.by.get(i).th)});
  pick(D.gram.map((g,i)=>i).filter(i=>D.gram[i].lv===lv),10).forEach(i=>q[1].push({k:'gz',gi:i,o:D.gram[i].z.slice(2)}));
  const st=D.read.map((r,i)=>i),own=st.filter(i=>D.read[i].lv===lv),oth=st.filter(i=>D.read[i].lv===lv+1).slice(-1);[...own,...(own.length<2?oth:[])].slice(0,2).forEach(i=>D.read[i].q.forEach((x,j)=>q[2].push({k:'st',b:i,j,o:x.slice(1).sort((a,b)=>(b[0]==='*')-(a[0]==='*')).map(t=>t.replace('*',''))})));
  const sp=shuf(spool(lv).filter(x=>x.a&&x.th));sp.slice(0,4).forEach(x=>q[2].push({k:'gs',g:x.key,o:dist(x.th,shuf(sp).filter(y=>y.t!==x.t).map(y=>y.th))}));
  let pr=[];for(const L of[lv,lv+1,lv-1]){if(pr.length>=4)break;const a=[];D.talk.forEach(d=>d.lv===L&&d.ln.forEach((x,j)=>{const p=d.ln[j-1];if(p&&p.s==='A'&&x.s==='B'&&x.w.length&&p.a)a.push([d,p,x])}));pr=pr.concat(shuf(a))}
  pr.slice(0,4).forEach(([d,p,x])=>q[3].push({k:'qr',a:p.a,t:p.t,sc:d.th,why:x.w.map(w=>w[1]),o:[x.r,...x.w.map(w=>w[0])]}));
  sp.slice(4,7).forEach(x=>q[3].push({k:'gl',g:x.key,a:x.a,t:x.t,o:dist(x.th,shuf(sp).filter(y=>y.t!==x.t).map(y=>y.th))}));
  pick(kw.filter(w=>w.a),3).forEach(w=>q[3].push({k:'lm',id:w.id,a:w.a,t:w.k,o:opts(w).sort((a,b)=>(b===w.id)-(a===w.id)).map(i=>D.by.get(i).th)}));
  q.flat().forEach(x=>{x.n=n++;x.p=shuf(x.o.map((_,i)=>i));x.r=null;x.h=0});return q}
function exam(){const lv=slv(),H=Object.entries(S.e).map(([t,v])=>({t:+t,...v})).filter(x=>x.lv===lv).sort((a,b)=>b.t-a.t),mm=[6,7,10,5];
  view.innerHTML=`<section class="sec"><div class="wrap"><button class="lnk" data-go="skill">กลับไปหน้าฝึก</button><h2>ข้อสอบจำลองแนว JLPT</h2><p class="dim">ชุดย่อ จับเวลาแยกส่วนเหมือนจริง ตอบครบแล้วค่อยเฉลย</p><div class="chips" style="margin:12px 0 18px">${[5,4,3,2,1].map(l=>`<button data-lv="${l}" aria-pressed="${l===lv}">N${l}</button>`).join('')}</div>
  <div class="duo"><div><ol class="xl">${XS.map((x,i)=>`<li><b class="dsp">${x[1]}</b><span class="dim">${[12,10,8,10][i]} ข้อ</span><em>${mm[i]} นาที</em></li>`).join('')}</ol><button class="btn" style="width:100%" data-xgo>เริ่มสอบ N${lv}</button><p class="dim" style="margin-top:12px;font-size:15px">โจทย์สร้างจากคลังของเว็บนี้ ไม่ใช่ข้อสอบจริง คะแนนบอกจุดอ่อนได้ แต่ใช้ทำนายผลสอบจริงไม่ได้</p></div>
  <div><h3>ผลที่ผ่านมา</h3>${H.length?H.slice(0,6).map(x=>{const[a,b]=x.s.reduce((p,c)=>[p[0]+c[0],p[1]+c[1]],[0,0]);return`<div class="xh"><b class="dsp">${Math.round(a/b*100)}%</b><span class="xb">${x.s.map((c,i)=>`<i style="height:${Math.max(6,c[0]/c[1]*100)}%" title="${XS[i][1]} ${c[0]}/${c[1]}"></i>`).join('')}</span><span class="dim">${new Date(x.t).toLocaleDateString('th-TH',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span></div>`}).join(''):`<p class="dim" style="padding:12px 0">ยังไม่เคยสอบระดับนี้ ผลแต่ละครั้งจะมาเรียงที่นี่ให้เห็นว่าดีขึ้นแค่ไหน</p>`}</div></div></div></section>`}
function xstart(){X={lv:slv(),q:xbuild(slv()),s:0,i:0,on:false};play.hidden=false;document.body.style.overflow='hidden';close();xgate()}
const xlim=s=>X.q[s].length*XS[s][2];
function xgate(msg=''){clearInterval(xt);X.on=false;const s=X.s;play.innerHTML=`<div class="ptop"><button class="round" data-xquit aria-label="ออกจากข้อสอบ">${I.x}</button><span class="xn dsp">ข้อสอบจำลอง N${X.lv}</span></div><div class="pmain"><div class="xg">${msg?`<p class="wmsg no">${msg}</p>`:''}<p class="dim">ส่วนที่ ${s+1} จาก 4</p><h2>${XS[s][1]}</h2><p>${X.q[s].length} ข้อ ${Math.round(xlim(s)/60)} นาที${s===3?' เสียงแต่ละข้อฟังได้ 2 รอบ เตรียมลำโพงหรือหูฟังก่อน':' ข้ามแล้วย้อนกลับมาแก้ได้จนกว่าจะส่ง'}</p></div></div><div class="pfoot"><button class="btn" data-xs>เริ่มส่วนนี้</button></div>`}
function xgo(){X.on=true;X.i=0;X.end=Date.now()+xlim(X.s)*1e3;clearInterval(xt);xt=setInterval(xtick,500);xq()}
function xtick(){if(!X||!X.on)return clearInterval(xt);const r=Math.max(0,Math.ceil((X.end-Date.now())/1e3)),e=$('#xt');if(e){e.textContent=`${r/60|0}:${String(r%60).padStart(2,'0')}`;e.classList.toggle('low',r<=60)}if(!r)xnext('หมดเวลาส่วนที่แล้ว ข้อที่ยังไม่ตอบนับเป็นผิด')}
function xnext(msg){ptok++;au.pause();if(X.s<3){X.s++;xgate(msg)}else xend()}
const xhead=q=>{const w=q.id&&D.by.get(q.id);return{rd:()=>['คำนี้อ่านว่าอะไร',`<div class="w jp">${esc(w.e)}</div>`],wr:()=>['เขียนเป็นคันจิอย่างไร',`<div class="w jp">${esc(w.k)}</div>`],mn:()=>['คำนี้แปลว่าอะไร',`<div class="w jp">${esc(w.e)}</div>`],gz:()=>['เติมคำในช่องว่าง',`<div class="s jp">${ruby(D.gram[q.gi].z[1])}</div>`],gs:()=>['ประโยคนี้แปลว่าอะไร',`<div class="s jp">${X.lv<4?esc(gx(q.g).t):ruby(gx(q.g).r)}</div>`],
  st:()=>{const r=D.read[q.b],f=t=>r.lv<4?esc(t.replace(/\[.*?\]/g,'')):ruby(t);return[esc(r.q[q.j][0]),`<div class="xr jp"><b>${f(r.jp)}</b><p>${r.s.map(x=>f(x.r)).join('')}</p></div>`]},qr:()=>['ฟังแล้วเลือกคำตอบที่เหมาะที่สุด',''],gl:()=>['ฟังแล้วเลือกความหมาย',''],lm:()=>['ฟังแล้วเลือกความหมาย','']}[q.k]()};
const xjp=q=>'rd wr gz qr'.includes(q.k),xopt=(q,i)=>xjp(q)?`<span class="jp">${q.k==='qr'&&X.lv<4?esc(q.o[i].replace(/\[.*?\]/g,'')):ruby(q.o[i])}</span>`:esc(q.o[i]);
function xq(){const Q1=X.q[X.s],q=Q1[X.i],[h,b]=xhead(q),last=X.i===Q1.length-1,left=Q1.filter(x=>x.r===null).length;
  play.innerHTML=`<div class="ptop"><button class="round" data-xquit aria-label="ออกจากข้อสอบ">${I.x}</button><span class="xn dsp">${XS[X.s][1]}</span><span class="xt" id="xt" role="timer"></span></div><div class="pmain"><div class="two ${q.k==='st'?'xs':''}"><div class="q">${q.k==='st'?b:''}<p class="xh1">${h}</p>${q.k==='st'?'':b}${q.a?`<button class="snd" data-xsay aria-label="ฟัง" ${q.h>1?'disabled':''}>${I.snd}</button><p class="dim" id="xh">${q.h>1?'ฟังครบ 2 รอบแล้ว':`ฟังได้อีก ${2-q.h} รอบ`}</p>`:''}</div><div class="ans xo">${q.p.map((o,i)=>`<button data-xa="${o}" aria-pressed="${q.r===o}"><i>${i+1}</i><span>${xopt(q,o)}</span></button>`).join('')}</div></div></div>
  <div class="pfoot xf"><div class="xd">${Q1.map((x,i)=>`<button data-xi="${i}" class="${x.r===null?'':'a'}" aria-current="${i===X.i}" aria-label="ข้อ ${i+1}${x.r===null?' ยังไม่ตอบ':''}">${i+1}</button>`).join('')}</div><div class="xb2"><button class="btn sub" data-xi="${X.i-1}" ${X.i?'':'disabled'}>ก่อนหน้า</button>${last||!left?`<button class="btn" data-xsend>ส่งส่วนนี้${left?` (เหลือ ${left} ข้อ)`:''}</button>`:`<button class="btn" data-xi="${X.i+1}">ข้อต่อไป</button>`}</div></div>`;xtick();if(q.a&&!q.h)xsay()}
function xsay(){const q=X.q[X.s][X.i];if(q.h>1)return;q.h++;const b=$('[data-xsay]',play);say(q.a,q.t,b);$('#xh').textContent=q.h>1?'ฟังครบ 2 รอบแล้ว':`ฟังได้อีก ${2-q.h} รอบ`;if(q.h>1)b.disabled=true}
function xend(){clearInterval(xt);X.on=false;const sc=X.q.map(a=>[a.filter(q=>q.r===0).length,a.length]),[a,b]=sc.reduce((p,c)=>[p[0]+c[0],p[1]+c[1]],[0,0]),pc=Math.round(a/b*100),r=sc.map(c=>c[0]/c[1]),lo=r.indexOf(Math.min(...r)),bad=X.q.flat().filter(q=>q.r!==0),ok=pc>=60&&Math.min(...r)>=.4;
  S.e[Date.now()]={lv:X.lv,s:sc};let nb=0;bad.forEach(q=>{if(q.id&&q.r!==null){grade(q.id,false);nb++}});tick();save();
  const tip=[['ทบทวนคำศัพท์','data-rev'],['ฝึกไวยากรณ์','data-xg'],['ฝึกอ่าน','data-dr="read"'],['ฝึกฟัง','data-dr="listen"']][lo];
  const full=q=>{const w=q.id&&D.by.get(q.id);return w?`<span class="jp">${esc(w.e)}</span> <span class="jp dim">${esc(w.k)}</span> ${esc(w.th)}`:q.gi!=null?`<span class="jp">${ruby(gfull(q.gi).r)}</span><br>${esc(gfull(q.gi).th)}`:q.g?`<span class="jp">${ruby(gx(q.g).r)}</span><br>${esc(gx(q.g).th)}`:q.k==='st'?`${esc(D.read[q.b].q[q.j][0])}<br><b>${esc(q.o[0])}</b>`:`<span class="jp">${esc(q.t)}</span><br>ตอบ <span class="jp">${ruby(q.o[0])}</span>`};
  play.innerHTML=`<div class="ptop"><button class="round" data-quit aria-label="ปิด">${I.x}</button><span class="xn dsp">ผลสอบจำลอง N${X.lv}</span></div><div class="pmain"><div class="xe"><div class="xe1">${hana(ok&&pc>=85?0:ok?2:9)}<div><b class="dsp">${pc}%</b><p>${ok?'ถึงเกณฑ์ฝึกของเว็บ (รวม 60% และทุกส่วนไม่ต่ำกว่า 40%)':'ยังไม่ถึงเกณฑ์ฝึกของเว็บ (รวม 60% และทุกส่วนไม่ต่ำกว่า 40%)'}</p></div></div>
  <div class="lv">${sc.map((c,i)=>`<div class="lvr xv ${i===lo?'lo':''}"><b>${XS[i][1]}</b><span class="bar"><i style="width:${c[0]/c[1]*100}%"></i></span><span class="dim">${c[0]}/${c[1]}</span></div>`).join('')}</div>
  <p class="xw">${Math.min(...r)===1?'ถูกทุกข้อ ลองระดับถัดไปได้เลย':`ส่วนที่ควรฝึกก่อนคือ<b>${XS[lo][1]}</b>${nb?` คำที่ตอบผิด ${nb} คำเข้าคิวทบทวนให้แล้ว`:''}`}</p>
  ${bad.length?`<h3>เฉลยข้อที่ผิด ${bad.length} ข้อ</h3>${bad.map(q=>`<div class="xx"><div>${full(q)}${q.r===null?'<p class="dim">ไม่ได้ตอบ</p>':`<p class="dim">คุณตอบ ${xopt(q,q.r)}${q.k==='qr'&&q.r?` ${esc(q.why[q.r-1])}`:''}</p>`}</div>${q.gi!=null?`<button class="lnk" data-g="${q.gi}">ดูคำอธิบาย</button>`:q.id?sndb(q.id):q.g?sndb('s:'+skey(q.g)):''}</div>`).join('')}`:''}</div></div><div class="pfoot"><div class="sbar" style="margin:0"><button class="btn sub" style="flex:1" data-quit>เสร็จสิ้น</button>${Math.min(...r)<1?`<button class="btn" style="flex:1" ${tip[1]}>${tip[0]}</button>`:''}</div></div>`;X=null}
function xask(){open(`<h2>ออกจากข้อสอบไหม</h2><p class="dim" style="margin:8px 0 18px">คำตอบชุดนี้จะไม่ถูกบันทึก เวลายังเดินอยู่</p><div class="sbar"><button class="btn sub" data-close>ทำต่อ</button><button class="btn" data-xbye>ออก</button></div>`)}
function xpress(b,d){
  if('plan'in d){planGo();return 1}if(d.min){S.s.min=+d.min;save();const y=scrollY;today();scrollTo(0,y);return 1}
  if('xgo'in d){xstart();return 1}if('xs'in d){xgo();return 1}if('xquit'in d){xask();return 1}if('xbye'in d){X=null;clearInterval(xt);quit();return 1}
  if(d.xa){const q=X.q[X.s][X.i];q.r=+d.xa;$$('.xo button',play).forEach(x=>x.setAttribute('aria-pressed',x===b));const l=X.q[X.s].filter(x=>x.r===null).length;$$('.xd button',play)[X.i].classList.add('a');if(!l&&!$('[data-xsend]',play)){const n=$('.xb2 .btn:last-child',play);n.outerHTML='<button class="btn" data-xsend>ส่งส่วนนี้</button>'}else{const s=$('[data-xsend]',play);if(s)s.textContent=l?`ส่งส่วนนี้ (เหลือ ${l} ข้อ)`:'ส่งส่วนนี้'}return 1}
  if(d.xi){ptok++;au.pause();X.i=Math.max(0,+d.xi);xq();return 1}if('xsend'in d){xnext('');return 1}if('xsay'in d){xsay();return 1}
  if('xg'in d){quit();tab='g';go('learn');return 1}}

/* ---------- ฝึก 4 ทักษะ ---------- */
const GR=[['ฟังและพูด',[['listen',185,'ฟัง','จับความหมายจากคำและประโยค'],['speak',187,'พูด','อัดเสียงเทียบสูงต่ำทีละพยางค์']]],
 ['คำและคันจิ',[['kanji',213,'คันจิจากส่วนประกอบ','แยกชิ้นส่วน มีเรื่องช่วยจำ'],['dict',217,'เขียนตามคำบอก','ฟังแล้วเขียนจากความจำ']]],
 ['ไวยากรณ์',[['order',211,'เรียงประโยค','จัดคำให้เป็นประโยค'],['conj',545,'ผันกริยา','ます ない て た พร้อมเหตุผล'],['part',419,'คำช่วย','は が を に で เลือกให้ถูก']]],
 ['อ่าน',[['read',196,'อ่าน','คันจิ ประโยค และเรื่องสั้น']]],
 ['เกม',[['versus',478,'แข่ง 2 คน','เครื่องเดียวแบ่งจอ เลือกระดับแยกกัน']]]];
const slv=()=>S.s.lv||5;
const gitem=([k,p,t,d])=>`<button data-sk="${k}" class="gi"><span class="gp">${pic({p})}</span><span><b>${t}</b><span class="dim">${d}</span></span></button>`;
function practice(){const n=due().length,lv=slv(),mx=Math.max(50,...['listen','speak','read','write'].map(k=>S.k[k]||0));
  view.innerHTML=`<section class="sec"><div class="wrap"><div class="chips">${[5,4,3,2,1].map(l=>`<button data-lv="${l}" aria-pressed="${l===lv}">N${l}</button>`).join('')}</div><div class="sk"><button data-sk="talk" class="skc big"><span class="skp" style="background-image:url(img/k-h.webp)">${ava(4)}${ava(0)}</span><span class="skt"><b>สนทนาตามสถานการณ์</b><span>${D.talk.length} เรื่อง เล่นบทบาทในร้านอาหาร สนามบิน โรงพยาบาล และอื่น ๆ</span></span></button><button data-sk="exam" class="skc exam"><span class="skp" style="background-image:url(img/k-j.webp)">${pic({p:327})}</span><span class="skt"><b>ข้อสอบจำลอง</b><span>แนว JLPT จับเวลา 40 ข้อ แล้วบอกจุดอ่อน</span></span></button></div>
  <div class="grs">${GR.map(([t,a])=>`<section><h2>${t}</h2><div class="gis">${a.map(gitem).join('')}</div></section>`).join('')}</div>
  <div class="duo" style="margin-top:32px"><div><h2>ทักษะของฉัน</h2><div class="lv">${[['listen','ฟัง'],['speak','พูด'],['read','อ่าน'],['write','เขียน']].map(([k,t])=>`<div class="lvr"><b>${t}</b><span class="bar"><i style="width:${(S.k[k]||0)/mx*100}%"></i></span><span class="dim">${(S.k[k]||0).toLocaleString()} ครั้ง</span></div>`).join('')}</div></div><div><h2>ทบทวนคำศัพท์</h2><p class="dim">${n?`มี ${n} คำถึงเวลาทบทวน`:'ไม่มีคำค้างวันนี้'}</p><div class="sbar"><button class="btn ${n?'':'sub'}" data-go="review">เปิดหน้าทบทวน</button></div></div></div></div></section>`}
const DR={},HUB={};
function drill(k,b){if(DR[k])return wait(DR[k],b);const lv=slv(),Ws=D.core[lv].map(i=>D.by.get(i)),known=Ws.filter(w=>S.w[w.id]),src=known.length>=12?[...pick(known,8),...pick(Ws,4)]:Ws.slice(0,Math.max(40,known.length+24)),sp=spool(lv).filter(x=>x.a);let st=[];
  if(k==='listen')st=shuf([...pick(src,6).map((w,i)=>({t:i%2?'lm':'listen',id:w.id,o:opts(w)})),...pick(sp,6).map(x=>SQ(x.key,'gl'))]);
  if(k==='speak')st=[...pick(src.filter(w=>w.k.length>1),4).map(w=>({t:'say',id:w.id})),...pick(sp.filter(x=>x.t.length<26),6).map(x=>({t:'say',g:x.key}))];
  if(k==='read'){const kw=src.filter(w=>/[一-龯]/.test(w.e));st=shuf([...pick(kw,6).map(w=>({t:'rd',id:w.id,o:opts(w)})),...pick(sp,4).map(x=>SQ(x.key,'gs')),...pick(sp,2).map(x=>SQ(x.key,'gr'))])}
  if(k==='dict')st=pick(src.filter(w=>kinds(w).length&&[...w.e].length<=3&&!/ー/.test(w.e)),6).map(w=>({t:'dict',id:w.id}));
  if(k==='order')st=pick(sp.filter(x=>x.c&&x.c.length>2&&x.c.length<8),8).map(x=>({t:'ord',g:x.key}));
  start({kind:'skill',dk:k,sk:k==='dict'?'write':k==='order'?'read':k,st,ids:st.filter(s=>s.id).map(s=>s.id)})}
function readhub(){const lv=slv();open(`<h2>อ่าน N${lv}</h2><div class="sbar"><button class="btn" data-dr="read">ฝึกอ่าน 12 ข้อ</button></div><h3 style="margin:20px 0 4px">เรื่องสั้น</h3>${D.read.map((r,i)=>`<div class="row rr"><span class="tag">N${r.lv}</span><button data-story="${i}"><span class="jp">${esc(r.jp.replace(/\[.*?\]/g,''))}</span><br>${esc(r.th)}</button><span></span>${S.l['r'+i]?hana(0).replace('class="hm"','class="hm" width="44"'):I.go}</div>`).join('')}`)}
function story(i){const r=D.read[i];open(`<div class="scene st" style="background-image:url(img/k-${r.sc}.webp)"></div><p class="dim" style="margin-top:14px">เรื่องสั้น N${r.lv}</p><h2 class="jp">${ruby(r.jp)}</h2><p>${esc(r.th)}</p><div class="sbar"><button class="btn" data-pall="${i}">${I.snd} ฟังทั้งเรื่อง</button><button class="btn sub" data-tr>ดูคำแปล</button></div><div class="story jp">${r.s.map((s,j)=>`<button data-say="s:r${i}_${j}">${ruby(s.r)}</button>`).join('')}</div><p id="stt" class="dim" hidden>${esc(r.tr)}</p><h3 style="margin-top:20px">ตอบคำถาม</h3>${r.q.map((q,j)=>`<div class="sq" data-sq="${j}"><p><b>${esc(q[0])}</b></p><div class="ans">${shuf(q.slice(1)).map(o=>`<button data-so="${o[0]==='*'?1:0}">${esc(o.replace('*',''))}</button>`).join('')}</div></div>`).join('')}`);panel.dataset.story=i}
let ptk=0;async function playAll(list,each){const my=++ptk;for(const[i,x]of list.entries()){if(my!==ptk)return;each?.(i);await saySent(x);await new Promise(r=>setTimeout(r,380))}if(my===ptk)each?.(-1)}
async function saySent(x){await say(x.a,x.t);await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;au.removeEventListener('ended',f);au.removeEventListener('pause',f);r()}};au.addEventListener('ended',f);au.addEventListener('pause',f);if(au.paused)setTimeout(f,900);setTimeout(f,14000)})}

/* ---------- ตรวจการพูด ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let srOff=!SR,sr=null;
const nz=t=>hira(String(t)).replace(/[\s、。，．,.！!？?「」・ー〜~-]/g,'').toLowerCase();
const sim=(a,b)=>{a=[...a];b=[...b];if(!a.length||!b.length)return 0;let p=b.map((_,i)=>i+1);p.unshift(0);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return 1-p[b.length]/Math.max(a.length,b.length)};
const forms=x=>x.r?[x.t,x.r.replace(/([一-龯々ヶ]+)\[(.*?)\]/g,'$2')]:[x.e,x.k];
const rate=(alts,fs)=>{let b=0,h=alts[0]||'';for(const a of alts)for(const f of fs){const s=sim(nz(a),nz(f));if(s>b){b=s;h=a}}return[Math.round(b*100),h]};
function hear(track){return new Promise((ok,no)=>{if(srOff)return no('off');ptk++;au.pause();try{sr?.abort()}catch{}const r=sr=new SR;r.lang='ja-JP';r.maxAlternatives=5;r.interimResults=false;let got=0;r.onresult=e=>{got=1;ok([...e.results[0]].map(a=>a.transcript))};r.onerror=e=>{got=1;if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error))srOff=true;no(e.error)};r.onend=()=>{if(!got)no('no-speech')};try{try{track?r.start(track):r.start()}catch(e){if(!track)throw e;r.start()}}catch{srOff=true;no('off')}})}
const MIC='<svg class="ic"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const srMsg=e=>srOff?'เปิดไมค์ในหน้านี้ไม่ได้ ฟังแล้วพูดตาม จากนั้นให้คะแนนตัวเอง':e==='no-speech'?'ไม่ได้ยินเสียง ลองพูดใหม่ใกล้ไมค์อีกนิด':'ตรวจเสียงไม่ได้ในตอนนี้ ลองอีกครั้ง';

/* ---------- เทียบเสียงพูดกับต้นแบบ ---------- */
let MO=null,EK=null,V=null,rec=null,vt=0;const refs=new Map;
const DUAL=!!SR&&/Chrome\//.test(navigator.userAgent)&&!/Android|Mobile/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
const moraOf=async k=>{MO??=getJ('mora.json').catch(e=>{MO=null;throw e});return(await MO)[k]};
const refOf=(k,a)=>{if(!refs.has(k)){if(refs.size>12)refs.clear();refs.set(k,pack(a[0]).then(b=>Voice.analyse(b.slice(a[1],a[1]+a[2]))).catch(e=>{refs.delete(k);throw e}))}return refs.get(k)};
/* แปลงข้อความที่เครื่องฟังได้เป็นคำอ่าน เพื่อไม่ให้คำพ้องเสียงคนละคันจิถูกนับว่าผิด */
const segsOf=x=>{if(!x.r)return[{s:x.e,y:nz(x.k),b:1}];const o=[];x.r.replace(/([一-龯々ヶ]+)\[(.*?)\]|([^[\]])/g,(m,s,y,c)=>{o.push(s?{s,y:nz(y),b:1}:{s:c,y:nz(c)})});return o};
function yomi(t,segs){if(!EK){EK=new Map;D.W.forEach(w=>{if(w.l&&/[一-龯]/.test(w.e)&&!EK.has(w.e))EK.set(w.e,w.k)})}t=t.replace(/\d{1,2}/g,n=>{n=+n;const k='〇一二三四五六七八九';return n<10?k[n]:(n>19?k[n/10|0]:'')+'十'+(n%10?k[n%10]:'')});
  for(const g of segs.filter(g=>g.b).sort((a,b)=>b.s.length-a.s.length))t=t.replaceAll(g.s,g.y);let o='';for(let i=0;i<t.length;){let n=0;if(/[一-龯]/.test(t[i]))for(n=Math.min(6,t.length-i);n>0;n--){const k=EK.get(t.slice(i,i+n));if(k){o+=k;break}}if(n>0)i+=n;else o+=t[i++]}return nz(o)}
function match(a,b){a=[...a];b=[...b];const n=a.length,m=b.length,d=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>i?j?0:i:j));for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  const ok=new Set;let i=n,j=m;while(i&&j){if(a[i-1]===b[j-1]&&d[i][j]===d[i-1][j-1]){ok.add(i-1);i--;j--}else if(d[i][j]===d[i-1][j-1]+1){i--;j--}else if(d[i][j]===d[i-1][j]+1)i--;else j--}return ok}
function judgeText(x,alts){const G=segsOf(x),Y=G.map(g=>g.y).join(''),Z=G.map(g=>nz(g.s)).join('');let best=null;for(const a of alts){const y=yomi(a,G),z=nz(a),p=Math.max(sim(Y,y),sim(Z,z));if(!best||p>best.p)best={a,y,z,p}}
  const A=match(Y,best.y),B=match(Z,best.z);let i=0,j=0;G.forEach(g=>{const q=[...g.y].every((_,k)=>A.has(i+k)),w=[...nz(g.s)].every((_,k)=>B.has(j+k));i+=[...g.y].length;j+=[...nz(g.s)].length;g.ok=q||w;g.p=!g.y});
  const h=G.map(g=>{const t=g.b&&x.r?`<ruby>${esc(g.s)}<rt>${esc(g.y)}</rt></ruby>`:esc(g.s);return g.p?t:`<span class="${g.ok?'':'ng'}">${t}</span>`}).join('');return{p:Math.round(best.p*100),heard:best.a,html:h,bad:G.some(g=>!g.ok&&!g.p)}}

function vset(x,key,inT){vkill();V={x,key,inT,my:++vt};if(x.a)refOf(key,x.a).then(()=>moraOf(key)).then(()=>{if(V&&V.key===key&&!inT)vdraw()}).catch(()=>{})}
function vkill(){vt++;if(rec){rec.stop();rec=null}if(V?.url)URL.revokeObjectURL(V.url);V=null}
const vpath=(a,X,Y)=>{let s='',g=9;for(let i=0;i<a.length;i++){const w=[a[i-1],a[i],a[i+1]].filter(v=>v===v&&v!==undefined);if(a[i]!==a[i]||!w.length){g++;continue}s+=(g>3?'M':'L')+X(i).toFixed(1)+' '+Y(w.reduce((p,c)=>p+c)/w.length).toFixed(1);g=0}return s};
async function vdraw(){const v=V,h=$('#cmp',play);if(!h||!v||!v.x.a)return;const R=await refOf(v.key,v.x.a),mo=await moraOf(v.key);if(V!==v||!mo)return;
  const K=mo[0].split(' '),n=R.s.off-R.s.on,r=R.p.st.slice(R.s.on,R.s.off),u=v.cmp&&!v.weak?v.cmp.u:[],W=Math.max(h.clientWidth||320,K.length*22),H=126,all=[...r,...u].filter(z=>z===z).sort((a,b)=>a-b),lo=Math.min(-4,all[all.length*.02|0]??-4),hi=Math.max(4,all[all.length*.98|0]??4),X=i=>6+i/n*(W-12),Y=s=>10+(1-(Math.max(lo,Math.min(hi,s))-lo)/(hi-lo))*(H-20),ms=v.cmp?.ms;
  const lx=K.map((_,i)=>X((mo[1][i*2]+mo[1][i*2+1])/2/999*n)),gap=Math.min(18,(W-24)/K.length);lx.forEach((_,i)=>{if(i)lx[i]=Math.max(lx[i],lx[i-1]+gap*(K[i-1].length+K[i].length)/2)});for(let i=lx.length-1,e=W-12;i>=0;i--){lx[i]=Math.min(lx[i],e);e=lx[i]-gap*((K[i-1]||'').length+K[i].length)/2}
  let s='';K.forEach((k,i)=>{const a=X(mo[1][i*2]/999*n),b=X(mo[1][i*2+1]/999*n),f=!v.weak&&ms?.[i].f||0,m=lx[i];if(i)s+=`<path class="vg" d="M${a.toFixed(1)} 6V${H}"/>`;if(f)s+=`<rect class="vb" x="${a.toFixed(1)}" y="4" width="${Math.max(6,b-a).toFixed(1)}" height="${H-4}"/>`;s+=`<text class="${f?'f':''}" x="${m.toFixed(1)}" y="${H+22}">${k}</text>${f?`<path class="va" d="M${m-5} ${H+(f>0?32:39)}h10l-5 ${f>0?7:-7}z"/>`:''}`});
  h.innerHTML=`<div class="vs"><svg width="${W}" height="${H+44}" viewBox="0 0 ${W} ${H+44}" role="img" aria-label="เส้นเสียงสูงต่ำ${v.cmp?'ของต้นแบบและของคุณ':'ของต้นแบบ'}">${s}<path class="vr" d="${vpath(r,X,Y)}"/><path class="vu" d="${vpath(u,X,Y)}"/><path class="vp" id="vp" d="M0 4V${H}" style="opacity:0"/></svg></div>
  <div class="vbt"><button data-vp="r"><i class="lr"></i>ต้นแบบ</button>${v.url?`<button data-vp="u"><i class="lu"></i>เสียงฉัน</button><button data-vp="b">ฟังสลับกัน</button>`:''}</div>${v.msg?`<p class="vm">${v.msg}</p>`:v.url?'':'<p class="vm dim">เส้นยิ่งสูง เสียงยิ่งสูง กดไมค์แล้วพูดให้ขึ้นลงตามเส้นนี้</p>'}`;v.geo={X,n,on:R.s.on}}
const ended=()=>new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;au.removeEventListener('ended',f);au.removeEventListener('pause',f);r()}};au.addEventListener('ended',f);au.addEventListener('pause',f);setTimeout(f,14000)});
async function vplay(k){const v=V,my=++ptk;if(!v)return;const run=async u=>{const p=$('#vp'),g=v.geo;if(u){ptok++;au.src=v.url;au.playbackRate=1;await au.play()}else await say(v.x.a,v.x.t||v.x.k);const e=ended();let on=1;const map=u&&v.cmp?v.cmp.W:null;
    const f=()=>{if(!on||!p?.isConnected)return;const t=au.currentTime*100;let i=t-g.on;if(u){const j=t-v.U.s.on;i=-1;if(map&&!v.weak)for(let q=0;q<map.length;q++)if(map[q][1]>=j&&j>=0){i=q;break}}p.style.opacity=i>=0&&i<=g.n?1:0;if(i>=0)p.setAttribute('transform',`translate(${g.X(Math.min(g.n,i)).toFixed(1)} 0)`);requestAnimationFrame(f)};f();await e;on=0;if(p)p.style.opacity=0};
  try{if(k!=='u'){await run(0);if(k==='b')await new Promise(r=>setTimeout(r,250))}if(my===ptk&&V===v&&k!=='r')await run(1)}catch{}}
const vsay=v=>{const c=v.cmp,R=[];if(!c)return'';if(v.weak)return v.weak===2?'เสียงที่อัดไม่ค่อยเหมือนประโยคนี้ เลยยังไม่เทียบให้ ลองฟังต้นแบบแล้วอัดใหม่':'เสียงเบาหรือมีเสียงรบกวน อ่านเส้นเสียงได้ไม่ครบ ลองอัดใหม่ใกล้ไมค์';
  const f=c.ms.filter(m=>m.f);if(c.flat)R.push('<b>เสียงค่อนข้างราบ</b> ลองขึ้นลงตามเส้นต้นแบบให้ชัดขึ้น');else if(f.length)R.push('<b>ลองแก้ตรงนี้</b> '+f.map(m=>`<span class="jp">${m.k}</span> ${m.f>0?'ให้ต่ำลง':'ให้สูงขึ้น'}`).join(', '));else R.push('<b>สูงต่ำใกล้ต้นแบบ</b> ไม่เจอพยางค์ที่ต่างชัด');
  if(c.rate>1.5)R.push(`ช้ากว่าต้นแบบ ${c.rate.toFixed(1)} เท่า`);else if(c.rate<.65)R.push('เร็วกว่าต้นแบบมาก');return R.join('<br>')};
const micErr=e=>e?.name==='NotAllowedError'||e?.name==='SecurityError'?(SITE?'ไมค์ยังถูกปิดอยู่ อนุญาตไมค์ให้เว็บนี้ในเบราว์เซอร์แล้วกดใหม่':'หน้านี้เปิดไมค์ไม่ได้ ใช้ที่ kadji.vercel.app แทน หรือพูดตามแล้วให้คะแนนตัวเอง'):e?.name==='NotFoundError'?'ไม่พบไมค์ในเครื่องนี้':e?.message==='no-speech'?'ไม่ได้ยินเสียง ลองพูดใหม่ใกล้ไมค์อีกนิด':'อัดเสียงไม่ได้ในตอนนี้ ลองอีกครั้ง';
function vtext(v,alts){const j=judgeText(v.x,alts),m=$('#tm'),l=$('#sline')||$('#thi');v.p=j.p;m.className='wmsg '+(j.p>=65?'ok':'no');m.innerHTML=j.p===100||!j.bad?`พูดครบทุกคำ เครื่องได้ยินว่า <span class="jp">${esc(j.heard)}</span>`:`ตรง ${j.p}% เครื่องได้ยินว่า <span class="jp">${esc(j.heard)}</span>${v.x.r?' คำที่ขีดเส้นใต้คือส่วนที่ไม่ตรง':''}`;if(l){if(v.x.r)l.innerHTML=j.html;l.classList.remove('hid')}
  if(v.inT&&T){T.say.push(j.p);if(j.p<65)T.miss++}else if(Q)Q.st[Q.i].best=Math.max(Q.st[Q.i].best||0,j.p)}
async function micGo(b){if(rec){rec.stop();return}const v=V,m=$('#tm');if(!v||b.disabled)return;const my=v.my,live=()=>V===v&&v.my===my;ptk++;ptok++;au.pause();m.className='wmsg';m.textContent='กำลังเปิดไมค์';b.disabled=true;let R0;
  try{if(!Voice.can())throw{name:SITE?'x':'SecurityError'};R0=await Voice.record({max:Math.min(14000,Math.max(5000,(v.x.t||v.x.k).length*420+3000)),level:z=>b.style.setProperty('--lv',z)})}catch(e){b.disabled=false;if(live()){m.className='wmsg no';m.textContent=micErr(e)}return}
  if(!live()){R0.stop();return}rec=R0;b.disabled=false;b.classList.add('on');b.querySelector('span').textContent='หยุด';m.textContent='กำลังอัด พูดได้เลย';
  const hr=DUAL&&!srOff?hear(R0.stream.getAudioTracks()[0].clone()).catch(e=>null):null;let bl;
  try{bl=await R0.done}catch(e){try{sr?.abort()}catch{}rec=null;b.classList.remove('on');b.querySelector('span').textContent='กดแล้วพูด';if(live()){m.className='wmsg no';m.textContent=micErr(e)}return}
  rec=null;b.classList.remove('on');b.querySelector('span').textContent='อัดใหม่';if(!live())return;m.textContent='กำลังเทียบ';skill('speak',1);
  if(v.url)URL.revokeObjectURL(v.url);v.url=URL.createObjectURL(bl);v.cmp=null;v.weak=0;v.msg='';
  try{const[U,R,mo]=await Promise.all([bl.arrayBuffer().then(Voice.analyse),v.x.a?refOf(v.key,v.x.a):null,v.x.a?moraOf(v.key):null]);if(!live())return;v.U=U;if(R&&mo){v.cmp=Voice.compare(R,U,mo);v.weak=v.cmp.cost>(v.cmp.ms.length>6?2.5:2.8)?2:v.cmp.seen<Math.max(2,v.cmp.ms.length*.4)?1:0;v.msg=vsay(v)}}catch(e){console.error(e)}
  if(!live())return;m.textContent='';$('#cmp').hidden=false;$('#thi')?.classList.remove('hid');await vdraw().catch(()=>{});
  if(hr){try{sr?.stop()}catch{}const alts=await Promise.race([hr,new Promise(r=>setTimeout(r,5000))]);if(!live())return;if(alts)vtext(v,alts);else m.textContent='รอบนี้เครื่องแปลงเสียงเป็นคำไม่ได้ ดูเส้นเสียงด้านล่างแทนได้'}
  else if(!srOff&&SR){const c=$('#chkw');if(c)c.hidden=false}
  if(!v.inT)$('#cmp').scrollIntoView({block:'nearest',behavior:'smooth'});
  if(v.inT){$('[data-self]')?.classList.remove('sub');const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}}
/* มือถือเปิดไมค์พร้อมกันสองอย่างไม่ได้ จึงตรวจคำแยกอีกรอบ */
async function chkWords(b){const v=V,m=$('#tm');if(!v||rec)return;b.disabled=true;m.className='wmsg';m.textContent='กำลังฟัง พูดประโยคเดิมอีกครั้ง';try{const a=await hear();if(V===v)vtext(v,a)}catch(e){if(V===v){m.className='wmsg no';m.textContent=srOff?'เบราว์เซอร์นี้ตรวจคำไม่ได้ ใช้เส้นเสียงแทนได้':srMsg(e)}}b.disabled=false}
const micb=(k,c='')=>`<button class="btn mic ${c}" data-mic="${k}">${MIC}<span>กดแล้วพูด</span></button>`,chkb='<button class="btn sub" id="chkw" data-chkw hidden>ตรวจคำที่พูด</button>';

/* ---------- บทสนทนา ---------- */
const ava=(n,c='')=>`<i class="pic av ${c}" style="background-image:url(img/pav.webp);background-position:${(n&3)/3*100}% ${(n>>2)/3*100}%"></i>`;
function talk(){const G={};D.talk.forEach((d,i)=>(G[d.lv]??=[]).push(i));
  view.innerHTML=`<section class="sec"><div class="wrap"><button class="lnk" data-go="skill">กลับไปหน้าฝึก</button><h2>สนทนาตามสถานการณ์</h2>${[5,4,3,2,1].filter(l=>G[l]).map(l=>`<div class="topic"><div class="thead"><h2>N${l}</h2><span class="dim">${G[l].filter(i=>S.l['t_'+D.talk[i].id]).length}/${G[l].length}</span></div><div class="les">${G[l].map(i=>{const d=D.talk[i];return`<button class="lc" data-talk="${i}"><span class="lpic" style="background-image:url(img/k-${d.sc}.webp)">${ava(d.av)}${ava(0)}</span><span class="lt"><span class="jp">${esc(d.jp.replace(/\[.*?\]/g,''))}</span><b>${esc(d.th)}</b><small>${esc(d.d)}</small></span>${S.l['t_'+d.id]?`<span class="dn">${hana(0)}</span>`:''}</button>`}).join('')}</div></div>`).join('')}</div></section>`}
let T=null;
function tstart(i,mode){vkill();T={i,mode:mode||'role',n:0,miss:0,first:0,say:[]};play.hidden=false;document.body.style.overflow='hidden';close();const d=D.talk[i];d.ln[0].a&&pack(d.ln[0].a[0]).catch(()=>{});
  play.innerHTML=`<div class="ptop"><button class="round" data-quit aria-label="ออก">${I.x}</button><div class="bar"><i id="tb" style="width:0"></i></div><button class="tthb" data-tth aria-pressed="true">คำแปล</button></div><div class="tk"><div class="tks" style="background-image:url(img/k-${d.sc}.webp)"><div class="tkn"><b>${esc(d.th)}</b><span>${esc(d.a)}</span></div>${ava(d.av,'A')}${ava(0,'B')}</div><div class="tkc"><div id="tlog"></div><div id="tact"></div></div></div>`;
  if(!mode){$('#tact').innerHTML=`<div class="tst"><p>${esc(d.d)} คุณคุยกับ${esc(d.a)}</p><button class="btn" data-tm="role">เล่นบทบาท เลือกคำตอบเอง</button><button class="btn sub" data-tm="speak">พูดตอบด้วยเสียง</button><button class="btn sub" data-tm="watch">ฟังทั้งบทก่อน</button></div>`;return}tnext()}
const tb=(x,j)=>`<div class="bub ${x.s}"><div class="jp">${ruby(x.r)}</div><p class="tth">${esc(x.th)}${S.s.en?`<br><span class="dim" lang="en">${esc(x.en)}</span>`:''}</p><button class="bs" data-say="s:${D.talk[T.i].id}_${j}" aria-label="ฟัง">${I.snd}</button></div>`;
function tput(x){$('#tlog').insertAdjacentHTML('beforeend',tb(x,T.n));const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'});$$('.tks .av').forEach(a=>a.classList.toggle('sp',a.classList.contains(x.s)));$('#tb').style.width=(T.n+1)/D.talk[T.i].ln.length*100+'%'}
async function tnext(){const t=T,d=D.talk[t.i];if(t.n>=d.ln.length)return tend();const x=d.ln[t.n];$('#tact').innerHTML='';
  if(x.s==='A'||t.mode==='watch'){tput(x);await saySent(x);await new Promise(r=>setTimeout(r,350));if(T!==t)return;t.n++;return tnext()}
  if(t.mode==='speak'||!x.w.length){$('#tact').innerHTML=`<p class="tq">ตาคุณพูด: <b>${esc(x.th)}</b></p><div class="tsp"><div class="jp hid" id="thi">${ruby(x.r)}</div><div class="sbar">${micb('t')}${chkb}<button class="btn sub" data-hint>ดูประโยค</button><button class="btn sub" data-say="s:${d.id}_${t.n}">${I.snd} ฟัง</button></div><p class="wmsg" id="tm" aria-live="polite"></p><div class="cmp" id="cmp" hidden></div><button class="btn sub" data-self>พูดแล้ว ไปต่อ</button></div>`;vset(x,`s:${d.id}_${t.n}`,1)}
  else $('#tact').innerHTML=`<p class="tq">คุณอยากบอกว่า: <b>${esc(x.th)}</b></p><div class="ans">${shuf([[x.r],...x.w]).map(w=>`<button data-to="${esc(w[0])}" data-why="${esc(w[1]||'')}"><span class="jp">${ruby(w[0])}</span></button>`).join('')}</div><p class="wmsg no" id="tm" aria-live="polite"></p>`;
  const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}
async function tok(){vkill();const t=T,x=D.talk[t.i].ln[t.n];$('#tact').innerHTML='';tput(x);await saySent(x);await new Promise(r=>setTimeout(r,300));if(T!==t)return;t.n++;tnext()}
function tend(){const d=D.talk[T.i],w=T.mode==='watch';if(!w){S.l['t_'+d.id]=Date.now();skill(T.mode==='speak'?'speak':'read',4)}else skill('listen',4);tick();
  $('#tact').innerHTML=`<div class="tst end">${w?'':hana(T.miss?2:0)}<h2>${w?'ฟังจบแล้ว ลองเล่นเองไหม':T.miss?`คุยจบแล้ว พลาด ${T.miss} ครั้ง`:'คุยจบ ไม่พลาดเลย'}</h2>${T.say.length?`<p>คะแนนพูดเฉลี่ย ${Math.round(T.say.reduce((a,b)=>a+b)/T.say.length)}%</p>`:''}<button class="btn" data-tm="${w?'role':T.mode==='role'?'speak':'role'}">${w||T.mode==='speak'?'เล่นบทบาท เลือกคำตอบ':'ลองพูดตอบด้วยเสียง'}</button><button class="btn sub" data-talk="${(T.i+1)%D.talk.length}">สถานการณ์ถัดไป</button></div>`;const l=$('.tkc');l.scrollTo({top:l.scrollHeight,behavior:'smooth'})}

/* ---------- ข้อฝึกแบบใหม่ในบทเรียน ---------- */
function xstep(s,w){ // คืน [เนื้อหา, ปุ่มล่าง, ฟังก์ชันหลังวาด]
  const nx=(t,d='')=>`<button class="btn" data-next ${d}>${t}</button>`;
  if(s.t==='say'){const x=s.g?gx(s.g):w,jp=s.g?ruby(x.r):esc(w.e);return[`<div class="two sy">${s.g?`<div class="scene st" style="background-image:url(img/k-${x.sc||'b'}.webp)">${ava(0,'obj')}</div>`:scene(w)}<div class="card"><p class="dim">ฟัง แล้วพูดตาม</p><div class="jp ${s.g?'sl':'w'}" id="${s.g?'sline':'wline'}">${jp}</div>${s.g?'':`<div class="rd dim jp">${esc(w.k)}</div>`}<div class="th" style="font-size:20px">${esc(x.th)}</div><div class="sbar">${s.g?sndb('s:'+skey(s.g)):sndb(w.id)}${micb('s')}${chkb}</div><p class="wmsg" id="tm" aria-live="polite"></p><div class="cmp" id="cmp"></div></div></div>`,`<div class="sbar" style="margin:0"><button class="btn sub" style="flex:1" data-rate="0">ยังไม่คล่อง</button><button class="btn" style="flex:1" data-rate="1">พูดได้แล้ว</button></div>`,()=>{vset(x,s.g?'s:'+skey(s.g):w.id);s.g?say(x.a,x.t):say(w.a,w.k)}]}
  if(s.t==='dict')return[`<div class="two wr"><div class="q"><p>ฟังเสียง แล้วเขียนคำนี้จากความจำ</p>${sndb(w.id)}<div class="m">${esc(w.th)}</div><p class="dim">${kinds(w).length} ตัวอักษร${/[一-龯]/.test(w.e)?' มีคันจิ':''}</p></div><div id="lw"></div></div>`,nx('ดูเฉลยและข้าม','data-skip'),()=>{Writer($('#lw'),kinds(w).slice(0,3),{mode:'free',mask:true,onScore:scored,onDone:()=>{Q.ok++;skill('write',1);const b=$('[data-next]',play);delete b.dataset.skip;b.textContent='ต่อไป'}});say(w.a,w.k)}];
  if(s.t==='ord'){const x=gx(s.g);s.k??=shuf(x.c.map((_,i)=>i));return[`<div class="q" style="margin-bottom:18px"><p>เรียงให้เป็นประโยค</p><div class="m">${esc(x.th)}</div></div><div class="ordl jp" id="ol"></div><div class="ordp jp" id="op">${s.k.map(i=>`<button data-ord="${i}">${esc(x.c[i])}</button>`).join('')}</div>`,nx('ตรวจคำตอบ','data-chk disabled'),()=>{}]}}
function ordCheck(){const s=Q.st[Q.i],x=gx(s.g),v=$$('#ol [data-ord]').map(b=>b.textContent).join(''),good=v===x.t;lock=true;good?Q.ok++:Q.no++;skill('read',1);tick();if(!good&&!s.again)again({t:'ord',g:s.g,again:1});$('.fbh',play).innerHTML=`<div class="fb">${good?hana(0):NG}<div><b>${good?'ถูกต้อง':'ลำดับที่ถูกคือ'}</b><span class="jp">${esc(x.t)}</span></div></div>`;const b=$('[data-next]',play);delete b.dataset.chk;b.textContent='ต่อไป';say(x.a,x.t)}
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
  if(d.sk){d.sk==='talk'||d.sk==='exam'?go(d.sk):d.sk==='read'?readhub():HUB[d.sk]?wait(HUB[d.sk],b):drill(d.sk,b);return 1}
  if(d.dr){drill(d.dr,b);return 1}if(d.story){story(+d.story);return 1}
  if(d.pall){const r=D.read[d.pall],bs=$$('.story button');playAll(r.s,i=>bs.forEach((x,j)=>x.classList.toggle('on',j===i)));skill('listen',1);return 1}
  if('tr'in d){$('#stt').hidden=!$('#stt').hidden;return 1}
  if(d.so){const g=b.closest('.sq');if(g.dataset.done)return 1;const ok=d.so==='1';b.classList.add(ok?'r':'f');if(ok){g.dataset.done=1;skill('read',1);if($$('.sq',panel).every(x=>x.dataset.done)){S.l['r'+panel.dataset.story]=Date.now();tick()}}return 1}
  if(d.talk){tstart(+d.talk);return 1}if(d.tm){tstart(T.i,d.tm);return 1}
  if('tth'in d){const v=play.classList.toggle('noth');b.setAttribute('aria-pressed',!v);return 1}
  if(d.to){const x=D.talk[T.i].ln[T.n];if(d.to===x.r)tok();else{T.miss++;b.classList.add('f');b.disabled=true;$('#tm').textContent=d.why}return 1}
  if('hint'in d){$('#thi').classList.remove('hid');return 1}if('self'in d){skill('speak',1);tok();return 1}
  if(d.mic){micGo(b);return 1}if(d.vp){vplay(d.vp);return 1}if('chkw'in d){chkWords(b);return 1}
  if(d.rate){if(rec)return 1;const s=Q.st[Q.i];d.rate==='1'?Q.ok++:Q.no++;skill('speak',1);if(d.rate==='0'&&!s.again)again({...s,again:1,best:0});tick();Q.i++;step();return 1}
  if(d.ord){const to=b.parentNode.id==='op'?'#ol':'#op';if(lock)return 1;$(to).append(b);$('[data-next]',play).disabled=!!$('#op [data-ord]');return 1}
  if('next'in d&&'chk'in d){ordCheck();return 1}
  if('next'in d&&'skip'in d){Q.no++;const w=D.by.get(Q.st[Q.i].id);delete d.skip;b.textContent='ต่อไป';$('.fbh',play).innerHTML=`<div class="fb"><div><b>เฉลย</b><span class="jp" style="font-size:28px">${esc(w.e)}</span></div></div>`;Writer($('#lw'),kinds(w).slice(0,3),{mode:'show'});return 1}
  if('exp'in d){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='kadji-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000);return 1}
  if('off'in d){(async()=>{b.disabled=true;const f=await getJ('files.json');let n=0,bad=0;const one=async()=>{while(f.length){const u=f.pop();try{const r=await fetch(u);if(!r.ok)bad++;await r.arrayBuffer()}catch{bad++}n++;b.textContent=`เก็บแล้ว ${n} ไฟล์`}};await Promise.all([one(),one(),one(),one()]);b.textContent=bad?`ขาดไป ${bad} ไฟล์ ลองอีกครั้ง`:'พร้อมใช้ตอนไม่มีเน็ตแล้ว';b.disabled=!bad})().catch(()=>{b.textContent='เก็บไม่สำเร็จ ลองอีกครั้ง';b.disabled=false});return 1}
  if('imp'in d){$('#impf').click();return 1}}

/*<5a>*/
/* ---------- ข้อมูลเสริม โหลดเมื่อใช้ ---------- */
let XT=null,KP=null;
const ext=()=>XT??=getJ('ext.json').then(x=>{x.vm=new Map(x.v.map(v=>[v[0],v]));return x}).catch(e=>{XT=null;throw e});
const kpr=()=>KP??=getJ('kparts.json').catch(e=>{KP=null;throw e});
const CQ=(q,h,o,fb,x={})=>({t:'cq',q,h,o:shuf(o),fb,...x});
const missed=(k,ok)=>{if(!k)return;const m=S.m[k]||[0,0,0];S.m[k]=[m[0]+(ok?0:1),ok?m[1]+1:0,Date.now()]};
const wait=(f,b)=>{b&&(b.disabled=true);return Promise.resolve().then(f).catch(e=>{console.error(e);open('<h2>โหลดไม่สำเร็จ</h2><p class="dim">ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง</p>')}).finally(()=>b&&(b.disabled=false))};
const mix=(a,n,key)=>{const w=a.map(x=>{const m=S.m[key(x)];return[x,Math.random()+(m&&m[0]>m[1]?.6:0)-(m&&!m[0]?.3:0)]});return w.sort((x,y)=>y[1]-x[1]).slice(0,n).map(x=>x[0])};

/* ---------- ผันกริยา ---------- */
const CJ={rows:{う:'わいうえお',く:'かきくけこ',ぐ:'がぎぐげご',す:'さしすせそ',つ:'たちつてと',ぬ:'なにぬねの',ぶ:'ばびぶべぼ',む:'まみむめも',る:'らりるれろ'},te:{う:'って',つ:'って',る:'って',む:'んで',ぶ:'んで',ぬ:'んで',く:'いて',ぐ:'いで',す:'して'}};
const FN={masu:['ます','รูปสุภาพ',5],nai:['ない','รูปปฏิเสธ (ไม่)',5],te:['て','รูป て (แล้วก็, กำลัง, ช่วย)',5],ta:['た','รูปอดีต (แล้ว)',5],ba:['ば','รูปเงื่อนไข (ถ้า)',4],pot:['可能','รูปทำได้ (สามารถ)',4],vol:['意向','รูปชวน (กันเถอะ, ตั้งใจจะ)',4],pas:['受身','รูปถูกกระทำ',4],cau:['使役','รูปให้ทำ หรือบังคับให้ทำ',4]};
const KO={masu:'きます',nai:'こない',te:'きて',ta:'きた',ba:'くれば',pot:'こられる',vol:'こよう',pas:'こられる',cau:'こさせる'},SU={masu:'します',nai:'しない',te:'して',ta:'した',ba:'すれば',pot:'できる',vol:'しよう',pas:'される',cau:'させる'},I1={masu:'ます',nai:'ない',te:'て',ta:'た',ba:'れば',pot:'られる',vol:'よう',pas:'られる',cau:'させる'};
function conj(w,c,f){if(c==='s')return w.slice(0,-2)+SU[f];if(c==='k')return w.slice(0,-2)+(w.endsWith('来る')?'来'+KO[f].slice(1):KO[f]);const b=w.slice(0,-1),e=w.at(-1);if(c==='1')return b+I1[f];const a=CJ.rows[e];
  if(f==='te'||f==='ta'){const t=/(行く|いく)$/.test(w)?'って':CJ.te[e];return b+(f==='te'?t:t[0]+(t[1]==='て'?'た':'だ')).replace(/undefined/g,'')}
  return b+{masu:a[1]+'ます',nai:a[0]+'ない',ba:a[3]+'ば',pot:a[3]+'る',vol:a[4]+'う',pas:a[0]+'れる',cau:a[0]+'せる'}[f]}
const NV=new Set('咲く 降る 曇る 晴れる なる 困る 死ぬ 吹く 知る できる 止まる 分かる 開く 生まれる 消える 違う 疲れる 鳴く 終わる 閉まる 無くす 要る 治る 太る 痩せる 役に立つ くれる 光る 似る 合う 込む 沸く 直る 点く 下がる 汚れる 上がる 生きる 乾く 見える 折れる 冷える 移る 決まる 亡くなる 変わる 滑る 続く 鳴る 負ける 揺れる 落ちる 遅れる 割れる 喜ぶ びっくりする 焼ける 落とす 集まる 増える 暮れる 壊れる 濡れる 聞こえる 驚く 間に合う 間違える 止む おわる 空く 残る 足りる 済む 倒れる 見つかる 慣れる 過ぎる 無くなる しまう だす かまう うかがう 出る 着く 回る 通る 曲がる 向かう 泊まる 住む 勤める'.split(' '));
const CN={5:'กลุ่ม 1',1:'กลุ่ม 2',s:'กริยาพิเศษ する',k:'กริยาพิเศษ 来る'};
function cwhy(w,c,f){const e=w.at(-1);if(c==='s'||c==='k')return`${CN[c]} ผันไม่ตามกฎ ต้องจำทั้งคำ`;if(c==='1')return`กลุ่ม 2 ตัด る ออกแล้วเติม ${I1[f]}`;if((f==='te'||f==='ta')&&/(行く|いく)$/.test(w))return'行く เป็นข้อยกเว้น ใช้ って ไม่ใช่ いて';
  if(f==='te'||f==='ta')return`กลุ่ม 1 ลงท้าย ${e} เปลี่ยนเป็น ${f==='te'?CJ.te[e]:CJ.te[e].replace('て','た').replace('で','だ')}`;const a=CJ.rows[e],k={masu:1,nai:0,ba:3,pot:3,vol:4,pas:0,cau:0}[f];return`กลุ่ม 1 เปลี่ยนเสียงท้าย ${e} เป็น ${a[k]} แล้วเติม ${{masu:'ます',nai:'ない',ba:'ば',pot:'る',vol:'う',pas:'れる',cau:'せる'}[f]}`}
function cwrong(w,c,f){const o=new Set,ok=conj(w,c,f),b=w.slice(0,-1),e=w.at(-1),add=x=>x&&x!==ok&&o.add(x);if(c!=='1')add(b+I1[f]);if(c==='1'){add(conj(w,'5',f));if(f==='masu')add(w+'ます');if(f==='nai')add(w+'ない')}
  if(f==='te'||f==='ta')for(const t of shuf(['って','んで','いて','いで','して','きて']))add(b+(f==='te'?t:t.replace('て','た').replace('で','だ')));
  else{const a=CJ.rows[e]||'らりるれろ',s={masu:'ます',nai:'ない',ba:'ば',pot:'る',vol:'う',pas:'れる',cau:'せる'}[f];for(const k of shuf([0,1,2,3,4]))add(b+a[k]+s);if(e==='う'&&f==='nai')add(b+'あない')}
  if(c==='s'||c==='k'){o.clear();for(const x of[b.slice(0,-1)+(c==='s'?'す':'く')+I1[f],w+(I1[f]),b.slice(0,-1)+(c==='s'?'さ':'き')+I1[f],b.slice(0,-1)+(c==='s'?'し':'か')+I1[f],b.slice(0,-1)+(c==='s'?'せ':'け')+I1[f]])add(x)}
  const pr=conj(w,c,'pot');if(f==='pas')o.delete(pr);return[...o]}
function cjq(v,f){const w=D.by.get(v[0]),ok=conj(w.e,v[1],f),kk=v[1]==='k'?KO[f]:conj(w.k,v[1],f),a=v[2]?.[f];return CQ(`เปลี่ยนเป็น${FN[f][1]}`,`<div class="w jp">${esc(w.e)}</div>${w.e!==w.k?`<div class="jp dim" style="font-size:20px">${esc(w.k)}</div>`:''}<div class="dim">${esc(w.th)}</div><button class="lnk" data-cjh>ดูกฎการผัน</button>`,[ok,...pick(cwrong(w.e,v[1],f),3)].map((x,i)=>({h:`<span class="jp">${esc(x)}</span>`,ok:!i})),`<span class="jp">${esc(ok)}</span>${ok!==kk?` <span class="jp">${esc(kk)}</span>`:''}<br>${cwhy(w.e,v[1],f)}`,{mk:`cj:${v[0]}:${f}`,say:[a||null,kk]})}
async function dconj(){const x=await ext(),lv=slv(),fs=Object.keys(FN).filter(f=>FN[f][2]>=Math.min(5,lv===5?5:4)),vs=x.v.filter(v=>{const l=D.by.get(v[0]).l;return l>=Math.max(3,lv)&&(lv===5?l===5:true)}),all=vs.flatMap(v=>{const w=D.by.get(v[0]);return fs.filter(f=>FN[f][2]===5||f==='ba'||w.l>3&&!NV.has(w.e)).map(f=>[v,f])});
  start({kind:'skill',dk:'conj',sk:'read',ids:[],st:mix(pick(all,160),12,([v,f])=>`cj:${v[0]}:${f}`).map(([v,f])=>cjq(v,f))})}
const cjt=(w,c)=>`<div class="cjt">${Object.keys(FN).map(f=>`<div><span class="dim">${FN[f][1]}</span><b class="jp">${esc(conj(w.e,c,f))}</b></div>`).join('')}</div>`;
function cjhelp(){open(`<h2>ผันกริยาแบบเข้าใจง่าย</h2><p>กริยาญี่ปุ่นมี 3 กลุ่ม แยกได้จากเสียงท้าย</p><h3 style="margin-top:16px">กลุ่ม 2: ลงท้าย iる หรือ eる</h3><p>ตัด る แล้วเติมได้เลย เช่น <span class="jp">食べる</span> เป็น <span class="jp">食べます 食べない 食べて</span></p><h3 style="margin-top:16px">กลุ่ม 1: ที่เหลือเกือบทั้งหมด</h3><p>เปลี่ยนเสียงท้ายก่อน เช่น <span class="jp">書く</span> เป็น <span class="jp">書きます 書かない</span> ส่วนรูป て จำเป็นชุด</p><div class="cjt">${[['う つ る','って','買う 買って'],['む ぶ ぬ','んで','飲む 飲んで'],['く','いて','書く 書いて'],['ぐ','いで','泳ぐ 泳いで'],['す','して','話す 話して']].map(r=>`<div><span class="jp">${r[0]}</span><b class="jp">${r[1]}</b><span class="jp dim">${r[2]}</span></div>`).join('')}</div><h3 style="margin-top:16px">กลุ่มพิเศษมีแค่ 2 ตัว</h3><p><span class="jp">する</span> กับ <span class="jp">来る</span> ต้องจำทั้งคำ</p><p class="dim" style="margin-top:12px">ระวัง: <span class="jp">帰る 入る 走る 切る 知る</span> ลงท้ายเหมือนกลุ่ม 2 แต่เป็นกลุ่ม 1</p>`)}

/* ---------- คำช่วย ---------- */
async function dpart(){const x=await ext(),lv=slv(),P=x.pt.map((p,i)=>[p,i]).filter(([p])=>p[0]>=Math.max(3,lv)&&(lv===5?p[0]===5:lv===4?p[0]>=4:true));
  start({kind:'skill',dk:'part',sk:'read',ids:[],st:mix(P,12,p=>'pt'+p[1]).map(([p,i])=>{const ok=p[1].match(/\{(.*?)\}/)[1],full=p[1].replace(/[{}]/g,'');return CQ('เติมคำช่วยที่ถูก',`<div class="s jp">${ruby(p[1].replace(/\{.*?\}/,'＿＿'))}</div><div class="dim">${esc(p[3])}</div>`,[ok,...p[2].split(',')].map((o,k)=>({h:`<span class="jp">${o}</span>`,ok:!k})),`<span class="jp">${ruby(full)}</span><br>${esc(p[5])}`,{cl:'k2',mk:'pt'+i,say:[p[6],full.replace(/\[.*?\]/g,'')]})})})}

/* ---------- คันจิจากส่วนประกอบ ---------- */
const PC=['--p1','--p2','--p3','--p4'];
const kth=(c,kp)=>kp.s[c]?.[0]||'',kname=c=>{const k=D.kan.get(c);return k?k[3].split(',')[0]:''};
async function kglyph(c,kp,size=180){const m=await strokesOf(c);if(!m)return'';const P=kp.k[c]||[],col=m.map(()=>'--ink');P.forEach((p,i)=>[...p[1]].forEach(x=>col[x.charCodeAt(0)-48]=PC[i%4]));return`<svg class="kg" viewBox="0 0 109 109" width="${size}" height="${size}" role="img" aria-label="${c}">${m.map((s,i)=>`<path d="${s.d}" style="stroke:var(${col[i]})"/>`).join('')}</svg>`}
const pname=(e,kp)=>kp.n[e]||'';
const kwords=c=>D.W.filter(w=>w.l&&w.th&&w.e.includes(c)).sort((a,b)=>b.l-a.l);
async function kanji(c){const kp=await kpr(),k=D.kan.get(c),P=kp.k[c]||[],st=kp.s[c],ws=kwords(c).slice(0,6),g=await kglyph(c,kp);
  open(`<p class="dim">คันจิ ${k[5]?'N'+k[5]:''} ${k[4]} ขีด</p><div class="ktop">${g}<div><h2>${st?esc(st[0]):`<span lang="en">${esc(k[3])}</span>`}</h2>${st?`<p class="dim" lang="en">${esc(k[3])}</p>`:''}<p class="jp dim" style="font-size:18px">${k[1]?'อน '+esc(k[1]):''}<br>${k[2]?'คุน '+esc(k[2]):''}</p></div></div>
  ${P.length?`<h3>ประกอบจาก</h3><div class="kps">${P.map((p,i)=>`<button data-kpart="${esc(p[0])}"><b class="jp" style="color:var(${PC[i%4]})">${esc(p[0])}</b><span>${esc(pname(p[0],kp))||'ชิ้นส่วน'}</span></button>`).join('<i>+</i>')}</div>`:'<p class="dim">ตัวนี้เป็นตัวพื้นฐาน แยกย่อยไม่ได้</p>'}
  ${st?`<div class="kst"><b>เรื่องช่วยจำ</b><p>${esc(st[1])}</p><small class="dim">แต่งขึ้นให้จำง่าย ไม่ใช่ที่มาจริงของตัวอักษร</small></div>`:''}
  ${ws.length?`<h3>คำที่ใช้ตัวนี้</h3>${ws.map(row).join('')}`:''}<div class="sbar"><button class="btn" data-wc="${c}">ฝึกเขียนในสมุดคัด</button></div>`)}
async function kpart(e){const kp=await kpr(),a=[...D.kan.values()].filter(k=>(kp.k[k[0]]||[]).some(p=>p[0]===e)||k[0]===e).sort((x,y)=>(y[5]||0)-(x[5]||0));open(`<h2><span class="jp">${esc(e)}</span> ${esc(pname(e,kp))}</h2><p class="dim">คันจิที่มีชิ้นส่วนนี้ ${a.length} ตัว</p><div class="kls">${a.slice(0,160).map(k=>`<button data-kj="${k[0]}"><b class="jp">${k[0]}</b><small>${esc(kth(k[0],kp)||kname(k[0]))}</small></button>`).join('')}</div>`)}
async function kbrowse(){const kp=await kpr(),lv=slv(),a=[...D.kan.values()].filter(k=>k[5]===lv).sort((x,y)=>x[4]-y[4]);open(`<h2>คันจิ N${lv} ${a.length} ตัว</h2><p class="dim">${lv>3?'แตะดูส่วนประกอบและเรื่องช่วยจำ':'แตะดูส่วนประกอบ เรื่องช่วยจำมีถึงระดับ N4'}</p><div class="sbar"><button class="btn" data-xd="kanji">เล่นประกอบคันจิ 10 ข้อ</button></div><div class="kls">${a.map(k=>`<button data-kj="${k[0]}"><b class="jp">${k[0]}</b><small>${esc(kth(k[0],kp)||kname(k[0]))}</small></button>`).join('')}</div>`)}
async function dkanji(){const kp=await kpr(),lv=slv(),A=[...D.kan.values()].filter(k=>k[5]===lv&&(kp.k[k[0]]||[]).length>1),B=[...D.kan.values()].filter(k=>k[5]===lv),nm=c=>kth(c,kp)||kwords(c)[0]?.th||kname(c),st=[];
  for(const[i,k]of mix(A,Math.min(10,A.length),k=>'kj'+k[0]).entries()){const c=k[0],P=kp.k[c],par=P.map((p,j)=>`<span><b class="jp" style="color:var(${PC[j%4]})">${esc(p[0])}</b><small>${esc(pname(p[0],kp))||'ชิ้นส่วน'}</small></span>`).join('<i>+</i>'),sim=shuf(A.filter(x=>x[0]!==c&&kp.k[x[0]].some(p=>P.some(q=>q[0]===p[0])))),o=[c];for(const x of[...sim,...shuf(B)]){if(o.length>3)break;if(!o.includes(x[0])&&nm(x[0])!==nm(c))o.push(x[0])}
    const fb=`<span class="jp" style="font-size:30px">${c}</span> ${esc(nm(c))}${kp.s[c]?`<br>${esc(kp.s[c][1])}`:''}`;
    st.push(i%2?CQ('ตัวนี้แปลว่าอะไร',`<div class="w jp">${c}</div><div class="kps q2">${par}</div>`,o.map((x,j)=>({h:esc(nm(x)),ok:!j})),fb,{mk:'kj'+c}):CQ('ประกอบแล้วได้ตัวไหน',`<div class="kps q2">${par}</div>${kp.s[c]?`<p class="dim">${esc(kp.s[c][1])}</p>`:`<p class="dim">${esc(nm(c))}</p>`}`,o.map((x,j)=>({h:`<span class="jp" style="font-size:34px">${x}</span>`,ok:!j})),fb,{cl:'k2',mk:'kj'+c}))}
  start({kind:'skill',dk:'kanji',sk:'read',ids:[],st})}

/* ---------- เขียนเพื่อค้นคำ ---------- */
let hw=null;
function hwOpen(){const b=$('#hwp');if(!b)return;if(!b.hidden){b.hidden=true;hw=null;return}b.hidden=false;b.innerHTML=`<div class="hwc" id="hwc"><canvas></canvas><span class="dim">เขียนคันจิที่นี่ ทีละตัว</span></div><div class="hwr"><div id="hwk" class="hwk" aria-live="polite"></div><div class="sbar"><button class="btn sub" data-hwu>ลบเส้นล่าสุด</button><button class="btn sub" data-hwx>ล้าง</button></div><p class="dim">แตะตัวที่ใช่ แล้วเขียนตัวถัดไปต่อได้ ลำดับขีดไม่ต้องเป๊ะ</p></div>`;
  const h=$('#hwc'),cv=$('canvas',h),c=cv.getContext('2d');hw={s:[],cur:null,h,run:0};HW.load().catch(()=>{});
  hw.paint=()=>{const r=h.clientWidth,d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(r*d))cv.width=cv.height=Math.round(r*d);const k=cv.width/109;c.setTransform(k,0,0,k,0,0);c.clearRect(0,0,109,109);const cs=getComputedStyle(h);c.strokeStyle=cs.getPropertyValue('border-top-color');c.globalAlpha=.25;c.lineWidth=.5;c.setLineDash([2,2]);c.beginPath();c.moveTo(54.5,3);c.lineTo(54.5,106);c.moveTo(3,54.5);c.lineTo(106,54.5);c.stroke();c.setLineDash([]);c.globalAlpha=1;for(const s of[...hw.s,hw.cur||[]])ink(c,s,cs.color);$('span',h).hidden=hw.s.length>0||!!hw.cur};
  const at=e=>{const r=cv.getBoundingClientRect(),p=e.pointerType==='pen'&&e.pressure?.5+e.pressure*.9:1;return[(e.clientX-r.left)/r.width*109,(e.clientY-r.top)/r.height*109,4.6*p]};let id=null;
  h.onpointerdown=e=>{if(e.pointerType==='pen')Pen.see();if(!Pen.ok(e)||id!==null&&e.pointerType!=='pen')return;e.preventDefault();id=e.pointerId;try{h.setPointerCapture(id)}catch{}hw.cur=[at(e)];hw.paint()};
  h.onpointermove=e=>{if(e.pointerId!==id||!hw?.cur)return;for(const x of e.getCoalescedEvents?.()||[e]){const p=at(x),q=hw.cur.at(-1);if(Math.hypot(p[0]-q[0],p[1]-q[1])>.6)hw.cur.push(p)}hw.paint()};
  h.onpointerup=h.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;if(hw?.cur&&e.type==='pointerup'){hw.s.push(hw.cur);hw.cur=null;hw.paint();hwFind()}else if(hw){hw.cur=null;hw.paint()}};
  for(const t of['touchstart','touchmove'])h.addEventListener(t,e=>e.cancelable&&e.preventDefault(),{passive:false});h.oncontextmenu=e=>e.preventDefault();hw.paint();b.scrollIntoView({block:'nearest'})}
async function hwFind(){const my=++hw.run,h=hw;if(!h.s.length){$('#hwk').innerHTML='';return}try{const r=await HW.find(h.s.map(s=>s.map(p=>[p[0],p[1]])),10);if(hw!==h||my!==h.run)return;$('#hwk').innerHTML=r.map(([c])=>`<button data-hwc="${c}"><span class="jp">${c}</span></button>`).join('')}catch{$('#hwk').innerHTML='<p class="dim">โหลดตัวรู้จำลายมือไม่ได้ ตรวจอินเทอร์เน็ต</p>'}}
const kjrow=()=>{const c=[...q].filter(x=>D.kan.has(x));return c.length?`<div class="kjr">${[...new Set(c)].slice(0,6).map(x=>`<button data-kj="${x}"><b class="jp">${x}</b><span>ดูส่วนประกอบ</span></button>`).join('')}</div>`:''};

/* ---------- แข่ง 2 คน ---------- */
let Z=null;
function vsetup(){const v=S.s.vs??={a:5,b:5,n:7,f:1,na:'ฝั่งแดง',nb:'ฝั่งน้ำเงิน'},lv=(k,t)=>`<div class="vsl ${k}"><label>ชื่อ<input data-vn="${k}" value="${esc(v['n'+k])}" maxlength="12"></label><div class="chips">${LV.map(l=>`<button data-vl="${k}${l}" aria-pressed="${v[k]===l}">${lname(l)}</button>`).join('')}</div></div>`;
  open(`<h2>แข่ง 2 คนในเครื่องเดียว</h2><p class="dim">ใครตอบถูกก่อนได้แต้ม ตอบผิดหมดสิทธิ์ข้อนั้น เลือกระดับต่างกันได้ แต่ละคนจะได้โจทย์ของตัวเอง</p>${lv('a')}${lv('b')}
  <h3 style="margin-top:14px">วางเครื่องแบบไหน</h3><div class="chips"><button data-vf="1" aria-pressed="${!!v.f}">วางกลางโต๊ะ นั่งตรงข้าม</button><button data-vf="0" aria-pressed="${!v.f}">นั่งข้างกัน</button></div><h3 style="margin-top:14px">แข่งถึงกี่แต้ม</h3><div class="chips">${[5,7,10].map(n=>`<button data-vp2="${n}" aria-pressed="${v.n===n}">${n} แต้ม</button>`).join('')}</div><div class="sbar"><button class="btn" style="flex:1" data-vgo>เริ่มแข่ง</button></div>`)}
function vgo(){const v=S.s.vs;Z={a:0,b:0,n:0,v,lock:{},done:true};close();play.hidden=false;document.body.style.overflow='hidden';
  play.innerHTML=`<div class="vz ${v.f?'face':'side'}">${['b','a'].map(k=>`<section class="vh ${k}" data-k="${k}"><div class="vt"><b class="dsp">${esc(v['n'+k])}</b><span class="vsc" id="vs${k}"></span></div><div class="vq" id="vq${k}"></div></section>`).join('')}<button class="round vx" data-quit aria-label="เลิกแข่ง">${I.x}</button></div>`;vscore();vcount(3)}
const vscore=()=>['a','b'].forEach(k=>$('#vs'+k).innerHTML=Array.from({length:Z.v.n},(_,i)=>`<i class="${i<Z[k]?'on':''}"></i>`).join(''));
function vcount(n){const z=Z;if(!n)return vnext();['a','b'].forEach(k=>$('#vq'+k).innerHTML=`<div class="vcd dsp">${n}</div>`);setTimeout(()=>Z===z&&vcount(n-1),800)}
function vq1(lv){const P=D.core[lv].slice(0,lv?400:200).map(i=>D.by.get(i)),w=P[Math.random()*P.length|0],t=lv?shuf(['mean','rev',...(w.p>=0?['pic']:[])])[0]:'mean',o=opts(w);return{w,t,o}}
function vnext(){const z=Z,v=z.v,same=v.a===v.b,q=vq1(v.a);z.q={a:q,b:same?{...q,o:shuf(q.o)}:vq1(v.b)};z.lock={};z.done=false;z.n++;['a','b'].forEach(k=>{const{w,t,o}=z.q[k];$('#vq'+k).innerHTML=`<div class="vw">${t==='mean'?`<b class="jp">${esc(w.e)}</b>${w.e!==w.k&&w.l>3?`<span class="jp">${esc(w.k)}</span>`:''}`:t==='pic'?pic(w):`<b class="vth">${esc(w.th)}</b>`}</div><div class="vo">${o.map(i=>{const x=D.by.get(i);return`<button data-vo="${i}">${t==='mean'?esc(x.th.split(', ').slice(0,2).join(', ')):`<span class="jp">${esc(x.e)}</span>${x.e!==x.k?`<small class="jp">${esc(x.k)}</small>`:''}`}</button>`}).join('')}</div>`})}
function vhit(b){const z=Z,k=b.closest('.vh').dataset.k;if(!z||z.done||z.lock[k])return;const ok=b.dataset.vo===z.q[k].w.id;b.classList.add(ok?'r':'f');z.lock[k]=1;const end=()=>{z.done=true;['a','b'].forEach(j=>$$(`.vh.${j} [data-vo]`).forEach(x=>{x.disabled=true;if(x.dataset.vo===z.q[j].w.id)x.classList.add('r')}))};
  if(ok){z[k]++;vscore();end();$(`.vh.${k}`).classList.add('win');say(z.q[k].w.a,z.q[k].w.k);skill('read',1);setTimeout(()=>{if(Z!==z)return;$$('.vh').forEach(x=>x.classList.remove('win'));z[k]>=z.v.n?vend(k):vnext()},1500)}
  else{$(`.vh.${k}`).classList.add('out');if(z.lock.a&&z.lock.b){end();setTimeout(()=>{if(Z===z){vnext()}},1700)}}if(z.done)setTimeout(()=>$$('.vh').forEach(x=>x.classList.remove('out')),1450)}
function vend(k){const z=Z;tick();['a','b'].forEach(j=>$('#vq'+j).innerHTML=`<div class="vend">${j===k?hana(0):''}<h2>${j===k?'ชนะ!':'เกือบแล้ว'}</h2><p>${z[j]} แต้ม</p>${j==='a'?'<div class="sbar"><button class="btn" data-vgo>แข่งอีกรอบ</button><button class="btn sub" data-vset>เปลี่ยนระดับ</button></div>':''}</div>`)}
document.addEventListener('pointerdown',e=>{const b=Z&&e.target.closest?.('[data-vo]');if(b&&!b.disabled){e.preventDefault();vhit(b)}});

/* ---------- ปุ่มของส่วนใหม่ ---------- */
Object.assign(HUB,{kanji:kbrowse,versus:vsetup});
Object.assign(DR,{conj:dconj,part:dpart,kanji:dkanji});
const cqs=b=>{const s=Q?.st[Q.i];if(s?.au)say(s.au[0],s.au[1],b,s.rate||1)};
function npress(b,d){
  if('cqs'in d){cqs(b);return 1}
  if('hw'in d){hwOpen();return 1}
  if('hwu'in d){hw.s.pop();hw.paint();hwFind();return 1}if('hwx'in d){hw.s=[];hw.paint();hwFind();return 1}
  if(d.hwc){q=(q||'')+d.hwc;$('#q').value=q;lim=60;results();hw.s=[];hw.paint();$('#hwk').innerHTML='';return 1}
  if(d.kj){wait(()=>kanji(d.kj),b);return 1}if(d.kpart){wait(()=>kpart(d.kpart),b);return 1}if(d.xd){drill(d.xd,b);return 1}
  if('cjh'in d){cjhelp();return 1}
  if('versus'in d){vsetup();return 1}if('vset'in d){quit();vsetup();return 1}if('vgo'in d){vgo();return 1}
  if(d.vl){S.s.vs[d.vl[0]]=+d.vl[1];save();vsetup();return 1}if(d.vf){S.s.vs.f=+d.vf;save();vsetup();return 1}if(d.vp2){S.s.vs.n=+d.vp2;save();vsetup();return 1}
  if(d.vo)return 1}
document.addEventListener('input',e=>{const k=e.target.dataset.vn;if(k){S.s.vs['n'+k]=e.target.value.trim()||(k==='a'?'ฝั่งแดง':'ฝั่งน้ำเงิน');save()}});
/*</5a>*/

/* ---------- การกด ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-close]');if(!b||!D.ready)return;const d=b.dataset;if(xpress(b,d)||press(b,d)||npress(b,d))return;
  if('close'in d)close();else if(d.go)go(d.go);else if('quit'in d)quit();else if('next'in d){if(Q){Q.i++;step()}}else if(d.a)answer(+d.a);
  else if(d.les)lesson(d.les);else if(d.gq)gquiz(+d.gq);else if('rev'in d)revise();else if(d.g)gram(+d.g);else if(d.w)word(d.w,d.write);
  else if(d.lv){S.s.lv=+d.lv;save();if(page==='today')go('learn');else render()}else if(d.tab){tab=d.tab;render()}else if(d.ql){ql=+d.ql;lim=60;words()}else if('more'in d){lim+=60;results()}else if(b.id==='openset')settings()});
let qt;document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;lim=60;clearTimeout(qt);qt=setTimeout(results,90)}if(e.target.id==='wq'){W.q=e.target.value;clearTimeout(qt);qt=setTimeout(wfind,120)}if(e.target.id==='impf'){const f=e.target.files[0];f?.text().then(t=>{const o=JSON.parse(t);merge(S,o);save();close();render()}).catch(()=>{e.target.previousElementSibling.textContent='ไฟล์นี้อ่านไม่ได้'})}if(e.target.dataset.s){S.s[e.target.dataset.s]=e.target.checked;Pad.num=S.s.num;save();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!sheet.hidden)close();else if(!play.hidden)X?xask():quit()}else if(!play.hidden&&sheet.hidden&&/^[1-4]$/.test(e.key))answer(e.key-1)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(D.ready&&h!==page&&['today','learn','skill','talk','exam','write','review','words'].includes(h))go(h)});

/* ---------- เริ่ม ---------- */
async function boot(prev){const bar=$('#lbar');try{
  const [Wd,L,G,K,TK,RD]=await Promise.all([getJ('words.json',n=>bar.style.width=Math.min(96,n/SIZE*96)+'%'),getJ('lessons.json'),getJ('grammar.json'),getJ('kanji.json'),getJ('talk.json'),getJ('read.json')]);
  // แถวคำ: [id, ระดับ, หมวด, คำ, คำอ่าน, ไทย, อังกฤษ, ภาพ, ชุดเสียง, จุดเริ่ม, ความยาว, คนจริง]
  D.W=Wd.map(r=>({id:String(r[0]),l:r[1],t:r[2],e:r[3],k:r[4],th:r[5],en:r[6],p:r[7],a:r[8]<0?null:[r[8],r[9],r[10]],h:r[11],sc:r[12],ro:romaji(r[4]),hk:hira(r[4])}));
  D.W.forEach(w=>D.by.set(w.id,w));D.les=L.map(x=>({k:x[0],lv:x[1],t:x[2],n:x[3],ids:x[4].map(String)}));D.core={};LV.forEach(l=>D.core[l]=D.les.filter(x=>x.lv===l).flatMap(x=>x.ids));
  D.gram=G;K.forEach(k=>D.kan.set(k[0],k));D.talk=TK;D.read=RD;const add=(p,i,x,lv,sc)=>{x.key=[p,String(i)];x.lv=lv;x.sc=sc;D.sent.set(p+'_'+i,x)};G.forEach((g,i)=>g.ex.forEach((x,j)=>add('g'+i,j,x,g.lv,'j')));TK.forEach(d=>d.ln.forEach((x,j)=>add(d.id,j,x,d.lv,d.sc)));RD.forEach((r,i)=>r.s.forEach((x,j)=>{x.th='';D.sent.set('r'+i+'_'+j,x)}));D.ready=true;const h=location.hash.slice(1);if(['today','learn','skill','talk','exam','write','review','words'].includes(h))page=h;
  if(prev?.q)q=prev.q;if(prev?.page)page=prev.page;render();if(SITE&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});if(prev?.Q){Q=prev.Q;play.hidden=false;step()}
  }catch(e){$('#lmsg').innerHTML='โหลดข้อมูลไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองอีกครั้ง <button class="btn" id="again">ลองอีกครั้ง</button>';$('#again').onclick=()=>{$('#lmsg').textContent='กำลังโหลดคำศัพท์';boot()};console.error(e)}}
const SIZE=838667;
const hot=window.claude?.hot;hot?.snapshot?.(()=>({q,page,Q}));hot?.ready?hot.ready(boot):boot(hot?.data);
}
