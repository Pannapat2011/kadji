// ระบบเขียน: หมึกตามแรงกดปากกา กันฝ่ามือ และตรวจลำดับขีด พิกัด 109×109 ของ KanjiVG
const NS='http://www.w3.org/2000/svg',N=32,W0=6.4;
const strokeShard={};
function strokesOf(c){const k=c.codePointAt(0)%32;
  strokeShard[k]??=fetch('strokes/'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>new Map(a.map(x=>[x[0],x]))).catch(()=>{delete strokeShard[k];return null});
  return strokeShard[k].then(m=>{const x=m&&m.get(c);if(!x)return null;return x[3]??=x[1].map((d,i)=>model(d,x[2][i]))})}
function model(d,f){const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const L=p.getTotalLength(),at=n=>Array.from({length:n},(_,i)=>{const q=p.getPointAtLength(L*i/(n-1));return[q.x,q.y]});
  const s=at(N);s.len=L;const n=Math.max(16,Math.min(90,Math.round(L*1.1))),ink=at(n).map((q,i)=>[q[0],q[1],W0*width(f,i/(n-1),L)]);return{d,f,s,ink,len:L}}
/* น้ำหนักพู่กัน: h ปัดปลาย, p ลากกดแล้วปัด, n ตวัด, d จุด, k คานะ, t หยุด */
function width(f,t,L){const e=x=>x*x*(3-2*x),c=x=>Math.max(0,Math.min(1,x));
  if(f==='h')return L<22?1.05-.75*t:1.08-.16*e(c(t/.35))-.78*e(c((t-.35)/.65));
  if(f==='p')return .55+.85*e(c(t/.78))-1.2*e(c((t-.8)/.2));
  if(f==='n')return 1.08-.2*e(c(t/.3))+.2*e(c((t-.6)/.22))-.88*e(c((t-.85)/.15));
  if(f==='d')return .62+.6*e(c(t/.8))-.25*c((t-.8)/.2);
  if(f==='k')return .82+.24*Math.sin(Math.PI*Math.min(1,t*1.25))-.42*e(c((t-.75)/.25));
  return 1.1-.26*Math.sin(Math.PI*t)}
function resample(pts,n=N){let L=0;const acc=[0];for(let i=1;i<pts.length;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);acc.push(L)}
  const o=[];let j=0;for(let i=0;i<n;i++){const t=L*i/(n-1);while(j<acc.length-2&&acc[j+1]<t)j++;const s=acc[j+1]-acc[j]||1,f=Math.min(1,Math.max(0,(t-acc[j])/s)),a=pts[j],b=pts[j+1]||a;o.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}o.len=L;return o}
const mean=(a,b)=>a.reduce((s,p,i)=>s+Math.hypot(p[0]-b[i][0],p[1]-b[i][1]),0)/a.length;
const mid=a=>[a.reduce((s,p)=>s+p[0],0)/a.length,a.reduce((s,p)=>s+p[1],0)/a.length];
function fit(u,m){const A=mid(u),B=mid(m),dx=B[0]-A[0],dy=B[1]-A[1],off=Math.hypot(dx,dy),shape=mean(u.map(p=>[p[0]+dx,p[1]+dy]),m);
  const v=a=>[a[N-1][0]-a[0][0],a[N-1][1]-a[0][1]],p=v(u),q=v(m),P=Math.hypot(...p),Q=Math.hypot(...q),cos=P>5&&Q>7?(p[0]*q[0]+p[1]*q[1])/(P*Q):1,r=u.len/m.len;
  if(off>17||shape>5+m.len*.09||cos<.55||(m.len>14?(r<.5||r>1.8):u.len>32))return Infinity;return off*.8+shape*1.4}
/* ความสั่น: ระยะห่างเฉลี่ยของเส้นจริงจากเส้นที่เกลี่ยเรียบ */
const wob=p=>{const u=resample(p,48);let s=0;for(let i=4;i<44;i++){let x=0,y=0;for(let j=-4;j<5;j++){x+=u[i+j][0];y+=u[i+j][1]}s+=Math.hypot(u[i][0]-x/9,u[i][1]-y/9)}return Math.max(0,s/40-.22)};
const calm=p=>{const o=[p[0]];for(const q of p)if(Math.hypot(q[0]-o.at(-1)[0],q[1]-o.at(-1)[1])>2.4)o.push(q);const e=p.at(-1);if(o.at(-1)!==e)o.push(e);return o};
function judge(pts,ms,n){const u=resample(calm(pts)),m=ms[n].s,v=fit(u,m);if(v<Infinity)return['ok',Math.round(Math.max(35,Math.min(100,103-v*3.6-Math.max(0,wob(pts)-(ms[n].wob??=wob(ms[n].ink)))*26)))];
  const rv=[...m].reverse();rv.len=m.len;if(m.len>14&&fit(u,rv)<Infinity)return['back'];
  for(let i=n+1;i<ms.length;i++)if(fit(u,ms[i].s)<Infinity)return['order'];
  const r=u.len/m.len;return[m.len>14&&r<.5?'short':m.len>14&&r>1.8?'long':'shape']}
const WMSG={back:'เส้นถูกแล้ว แต่ลากย้อนทิศ เริ่มจากจุดแดง',order:'เส้นนี้มีจริง แต่ยังไม่ถึงลำดับ',short:'เส้นสั้นไป ลากให้สุด',long:'เส้นยาวไป',shape:'ยังไม่ตรงแบบ ลองดูเส้นสีแดง'};
/* ---- ปากกา: เจอปากกาแล้วจะไม่รับนิ้วและฝ่ามือบนช่องเขียน ---- */
const Pen={seen:false,finger:false,subs:new Set,see(){if(!this.seen){this.seen=true;this.finger=false;this.tell()}},tell(){this.subs.forEach(f=>f())},ok(e){return e.pointerType!=='touch'||!this.seen||this.finger}};
const pads=new Set;
const repaint=()=>pads.forEach(p=>p.cv.isConnected?p.paint():pads.delete(p));
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',repaint);new MutationObserver(repaint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
function ink(c,pts,color,a=1,from=1){if(!pts.length)return;c.globalAlpha=a;c.strokeStyle=c.fillStyle=color;c.lineCap=c.lineJoin='round';
  if(pts.length===1||from===1){c.beginPath();c.arc(pts[0][0],pts[0][1],pts[0][2]/2,0,7);c.fill()}
  for(let i=from;i<pts.length;i++){const p=pts[i-1],q=pts[i];c.lineWidth=(p[2]+q[2])/2;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}c.globalAlpha=1}
function numpos(ms){const o=[];ms.forEach(m=>{const[a,b]=[m.s[0],m.s[Math.min(6,N-1)]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/L,y=(b[1]-a[1])/L;let best,bs=-1e9;
      for(const[u,v]of[[-x,-y],[y,-x],[-y,x],[-x+y,-y-x],[-x-y,-y+x]]){const q=Math.hypot(u,v),p=[Math.max(5,Math.min(104,a[0]+u/q*8)),Math.max(5,Math.min(104,a[1]+v/q*8))];let s=0;for(const z of o)s-=Math.max(0,11-Math.hypot(p[0]-z[0],p[1]-z[1]))*4;for(const k of ms)for(let i=0;i<N;i+=3)s-=Math.max(0,5.5-Math.hypot(p[0]-k.s[i][0],p[1]-k.s[i][1]));if(s>bs){bs=s;best=p}}o.push(best)});return o}
/* Pad(host,char,{mode:'show'|'trace'|'free'|'dots', check, onStroke(msg,cls), onDone(score,miss)}) */
class Pad{
  constructor(host,ch,o={}){Object.assign(this,{host,ch,mode:'trace',check:true,n:0,miss:0,fails:0,sc:[],mine:[],pts:null,ms:null,bad:null,fin:false,run:0},o);
    host.classList.add('pad');host.setAttribute('role','img');host.setAttribute('aria-label','ช่องเขียน '+ch);
    this.cv=document.createElement('canvas');this.top=document.createElement('canvas');host.replaceChildren(this.cv,this.top);this.c=this.cv.getContext('2d');this.t=this.top.getContext('2d');
    this.ro=new ResizeObserver(()=>this.size());this.ro.observe(host);pads.add(this);
    const h=host;h.addEventListener('pointerdown',e=>this.down(e));h.addEventListener('pointermove',e=>this.move(e));h.addEventListener('pointerup',e=>this.up(e));h.addEventListener('pointercancel',e=>this.cancel(e));
    for(const x of['touchstart','touchmove'])h.addEventListener(x,e=>e.cancelable&&e.preventDefault(),{passive:false});h.addEventListener('contextmenu',e=>e.preventDefault());
    this.load()}
  size(){const r=this.host.clientWidth;if(!r)return;const d=Math.min(2,devicePixelRatio||1),p=Math.round(r*d);if(this.px!==p){this.px=p;for(const c of[this.cv,this.top])c.width=c.height=p}this.paint()}
  col(v){return getComputedStyle(this.host).getPropertyValue(v).trim()}
  colors(){const p=document.createElement('i');this.host.append(p);const g=v=>{p.style.color=`var(${v})`;return getComputedStyle(p).color};this.k={ink:g('--ink'),line:g('--line'),shu:g('--shu'),paper:g('--paper')};p.remove()}
  prep(c){const s=this.px/109;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,109,109)}
  async load(){const my=++this.run;this.ms=null;const m=await strokesOf(this.ch);if(my!==this.run)return;this.ms=m;this.lb=null;if(!m)return this.onStroke?.('โหลดลำดับขีดไม่ได้ ลองเปิดใหม่อีกครั้ง','no');this.reset()}
  reset(){this.n=0;this.miss=0;this.fails=0;this.sc=[];this.mine=[];this.pts=null;this.bad=null;this.fin=false;this.host.querySelector('.stamp')?.remove();this.host.classList.remove('fin');cancelAnimationFrame(this.raf);clearTimeout(this.tm);this.paint();
    if(this.mode==='show')this.play();const n=this.ms?.length;if(n)this.onStroke?.(this.mode==='show'?`${n} ขีด ดูลำดับแล้วลองเขียนเอง`:this.mode==='trace'?`ขีดที่ 1 จาก ${n} เริ่มจากจุดแดง`:`เขียนจากความจำ มี ${n} ขีด`,'')}
  undo(){if(!this.mine.length||this.fin)return this.reset();this.mine.pop();if(this.check){this.n--;this.sc.pop()}this.paint()}
  paint(){if(!this.px)return;this.colors();const c=this.c,{ink:I,line:L,shu:R}=this.k,ms=this.ms;this.prep(c);this.prep(this.t);
    c.strokeStyle=L;c.lineWidth=.5;c.setLineDash([2,2]);c.beginPath();c.moveTo(54.5,2);c.lineTo(54.5,107);c.moveTo(2,54.5);c.lineTo(107,54.5);c.stroke();c.setLineDash([]);
    if(!ms)return;
    if(this.mode==='trace'||this.mode==='show')ms.forEach((m,i)=>{if(i>=this.n||!this.check)ink(c,m.ink,L,this.mode==='trace'?.75:.6)});
    if(this.check&&!this.fin&&this.mode!=='show'){const m=ms[this.n];if(m&&(this.mode==='trace'||this.fails>1)){ink(c,m.ink,R,.34)}if(m&&(this.mode!=='free'||this.fails>1)){c.fillStyle=R;c.beginPath();c.arc(m.s[0][0],m.s[0][1],2.9,0,7);c.fill()}}
    this.mine.forEach(p=>ink(c,p,I));
    if(this.fin&&this.check)ms.forEach((m,i)=>{if(this.sc[i]<82){c.strokeStyle=R;c.globalAlpha=.8;c.lineWidth=1.1;c.beginPath();m.s.forEach((p,j)=>j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.globalAlpha=1}});
    if(this.mode==='trace')this.labels(c);else if(this.mode==='dots')this.labels(c,this.fin?99:this.n+1);else if(this.mode==='free'&&this.check)this.labels(c,this.n);
    if(this.bad)ink(c,this.bad,R,.8)}
  /* เลขลำดับขีด วางใกล้จุดเริ่มของขีดโดยไม่ทับกัน */
  labels(c,upto=99,alpha){const ms=this.ms;if(Pad.num===false||!ms)return;this.lb??=numpos(ms);
    const small=this.host.clientWidth<170,r=small?5.6:4.6;c.textAlign='center';c.textBaseline='middle';
    this.lb.forEach((p,i)=>{if(i>=upto)return;const cur=this.check&&!this.fin&&i===this.n&&this.mode!=='show'&&!alpha;c.beginPath();c.arc(p[0],p[1],cur?r+.9:r,0,7);c.fillStyle=cur?this.k.shu:this.k.paper;c.globalAlpha=cur?1:.92;c.fill();c.lineWidth=.6;c.strokeStyle=this.k.shu;c.stroke();c.globalAlpha=1;c.fillStyle=cur?'#fff':this.k.shu;c.font=`700 ${(cur?r+1:r)*1.35}px Anuphan,sans-serif`;c.fillText(i+1,p[0],p[1]+.3)})}
  play(){const ms=this.ms;let i=0,t0=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;if(still){this.n=ms.length;this.paint();ms.forEach(m=>ink(this.c,m.ink,this.k.ink));this.n=0;return}
    const step=t=>{if(!this.cv.isConnected||this.mode!=='show')return;if(!this.k||!this.px){this.raf=requestAnimationFrame(step);return}
      t0||=t;const m=ms[i],D=(220+m.len*8)/(this.speed||1),k=Math.min(1,(t-t0)/D),q=k<.5?2*k*k:1-2*(1-k)*(1-k);this.prep(this.t);for(let j=0;j<i;j++)ink(this.t,ms[j].ink,this.k.ink);ink(this.t,m.ink.slice(0,Math.max(1,Math.round(q*m.ink.length))),this.k.ink);if(this.host.clientWidth>110)this.labels(this.t,i+1,1);
      if(k===1&&t-t0>D+140){i++;t0=0;if(i===ms.length){this.tm=setTimeout(()=>{if(this.mode==='show'&&this.cv.isConnected){i=0;t0=0;this.raf=requestAnimationFrame(step)}},2400);return}}
      this.raf=requestAnimationFrame(step)};this.raf=requestAnimationFrame(step)}
  at(e){const r=this.host.getBoundingClientRect(),b=this.host.clientLeft;return[(e.clientX-r.left-b)/this.host.clientWidth*109,(e.clientY-r.top-b)/this.host.clientWidth*109]}
  add(e){const[x,y]=this.at(e),l=this.pts.at(-1);let w;if(e.pointerType==='pen'&&e.pressure>0)w=W0*(.3+.95*Math.pow(e.pressure,.85));else{const v=l?Math.hypot(x-l[0],y-l[1])/Math.max(1,e.timeStamp-this.lt):0;w=W0*Math.max(.5,1.12-v*1.5)}
    if(l){if(Math.hypot(x-l[0],y-l[1])<.18)return;w=l[2]+(w-l[2])*.28;this.pts.push([(l[0]+x*2)/3,(l[1]+y*2)/3,w])}else this.pts.push([x,y,w]);this.lt=e.timeStamp}
  down(e){if(e.pointerType==='pen')Pen.see();if(!this.ms||this.mode==='show'||(this.fin&&this.check))return;e.preventDefault();if(!Pen.ok(e))return;if(e.pointerType==='pen'&&(e.button===5||e.buttons&32))return this.undo();if(e.button>0)return;
    if(this.pts&&e.pointerType!=='pen')return;try{this.host.setPointerCapture(e.pointerId)}catch{}this.id=e.pointerId;this.pts=[];this.bad=null;this.paint();this.add(e);ink(this.t,this.pts,this.k.ink)}
  move(e){if(!this.pts||e.pointerId!==this.id)return;e.preventDefault();const n=this.pts.length,a=e.getCoalescedEvents?.()||[];for(const v of a.length?a:[e])this.add(v);if(this.pts.length>n)ink(this.t,this.pts,this.k.ink,1,Math.max(1,n))}
  cancel(e){if(e.pointerId===this.id){this.pts=null;this.paint()}}
  up(e){if(!this.pts||e.pointerId!==this.id)return;const p=this.pts;this.pts=null;if(p.length<2){if(!this.check){this.mine.push(p)}return this.paint()}
    if(!this.check){this.mine.push(p);this.paint();return}
    const[r,s]=judge(p,this.ms,this.n);if(r==='ok'){this.mine.push(p);this.sc.push(s);this.n++;this.fails=0;
      if(this.n<this.ms.length){this.paint();return this.onStroke?.(`${s>=90?'สวยมาก':'ถูกต้อง'} ต่อไปขีดที่ ${this.n+1} จาก ${this.ms.length}`,'ok')}
      this.fin=true;const q=Math.max(10,Math.round(this.sc.reduce((a,b)=>a+b,0)/this.sc.length-this.miss*5));this.host.classList.add('fin');this.paint();this.host.insertAdjacentHTML('beforeend',`<div class="stamp">${Pad.stamp?.(q)||''}<b>${q}</b></div>`);
      this.onStroke?.(this.miss?`เขียนครบแล้ว แก้ไป ${this.miss} ครั้ง ได้ ${q} คะแนน`:`เขียนครบไม่พลาด ได้ ${q} คะแนน`,'ok');Pad.last={ch:this.ch,mine:this.mine,mode:this.mode,check:this.check};this.onDone?.(q,this.miss)}
    else{this.miss++;this.fails++;this.bad=p;this.paint();clearTimeout(this.tm);this.tm=setTimeout(()=>{this.bad=null;this.paint()},700);this.onStroke?.(WMSG[r],'no')}}
  setMode(m){this.mode=m;this.ms?this.reset():this.load()}
}
function penBtn(pm){const f=()=>{if(!pm.isConnected)return Pen.subs.delete(f);pm.hidden=!Pen.seen;pm.textContent=Pen.finger?'เขียนด้วยนิ้วและปากกา แตะเพื่อกันฝ่ามือ':'โหมดปากกา กันฝ่ามืออยู่ แตะที่นี่เพื่อใช้นิ้วด้วย'};Pen.subs.add(f);setTimeout(f);pm.onclick=e=>{e.stopPropagation();Pen.finger=!Pen.finger;Pen.tell()}}
/* ช่องเขียนพร้อมปุ่ม สำหรับหน้าคำศัพท์และบทเรียน */
function Writer(host,chars,{mode='trace',onDone,onScore,mask}={}){
  let ci=0,pad=null,fin=new Map;host.className='writer';
  host.innerHTML=`<div class="wchars jp" ${chars.length<2?'hidden':''}>${chars.map((c,i)=>`<button data-c="${i}">${mask?i+1:c}</button>`).join('')}</div><div class="wp"></div><p class="wmsg" aria-live="polite"></p><div class="wctl ${mask?'mk':''}">${mask?'':'<button data-m="show">ดูวิธีเขียน</button><button data-m="trace">ตามรอย</button><button data-m="free">เขียนเอง</button>'}<button data-u>ลบเส้น</button></div><button class="pmode" hidden></button>`;
  const msg=host.querySelector('.wmsg'),pm=host.querySelector('.pmode'),say=(t,c)=>{msg.textContent=t;msg.className='wmsg '+(c||'')};
  const mark=()=>{host.querySelectorAll('[data-c]').forEach((b,i)=>b.setAttribute('aria-pressed',i===ci));host.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode))};
  penBtn(pm);
  const make=()=>{mark();const d=document.createElement('div');host.querySelector('.wp').replaceChildren(d);const my=ci;pad=new Pad(d,chars[ci],{mode,onStroke:say,onDone:(s,m)=>{fin.set(my,s);if(mask)host.querySelectorAll('[data-c]')[my].textContent=chars[my];onScore?.(chars[my],s);if(fin.size===chars.length)onDone?.(s);else{const nx=chars.findIndex((_,i)=>!fin.has(i)),p=pad;setTimeout(()=>{if(p===pad&&host.isConnected&&pad.fin){ci=nx;make()}},1500)}}})};
  host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c){ci=+b.dataset.c;return make()}if(b.dataset.m){mode=b.dataset.m;mark();return pad.setMode(mode)}if('u'in b.dataset)pad.undo()});
  make()}
