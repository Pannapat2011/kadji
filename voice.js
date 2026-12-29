/* ฝึกพูด: อัดเสียง หาเส้นเสียงสูงต่ำ จัดเวลาให้ตรงกับต้นแบบ แล้วเทียบทีละพยางค์ ทุกอย่างคำนวณในเครื่อง ไม่ส่งเสียงออกไปไหน */
const Voice=(()=>{
const SR=16000,HOP=160;
async function decode(buf){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;let a;try{a=await new O(1,SR,SR).decodeAudioData(buf.slice(0))}catch{a=await new O(1,44100,44100).decodeAudioData(buf.slice(0))}
  const n=a.length,x=new Float32Array(n);for(let c=0;c<a.numberOfChannels;c++){const d=a.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/a.numberOfChannels}
  if(a.sampleRate===SR)return x;const k=a.sampleRate/SR,m=Math.floor(n/k),y=new Float32Array(m);for(let i=0;i<m;i++){const s=i*k|0,e=Math.min(n,Math.max(s+1,(i+1)*k|0));let v=0;for(let j=s;j<e;j++)v+=x[j];y[i]=v/(e-s)}return y}
/* ช่วงที่มีเสียงพูด หน่วยเป็นเฟรม 10 ms ต้องใช้เกณฑ์เดียวกับตอนเตรียม mora.json */
function span(x){const n=x.length/HOP|0,r=new Float32Array(n);let mx=0;for(let i=0;i<n;i++){let s=0;for(let j=i*HOP;j<(i+1)*HOP;j++)s+=x[j]*x[j];r[i]=Math.sqrt(s/HOP);if(r[i]>mx)mx=r[i]}
  let floor=0;const q=[...r].sort((a,b)=>a-b);floor=q[n*.1|0]||0;const t=Math.max(mx*.04,Math.min(mx*.2,floor*2.5));let a=0,b=n-1;while(a<n&&r[a]<=t)a++;while(b>a&&r[b]<=t)b--;return{on:a,off:b+1,rms:r,max:mx,floor}}
/* YIN: ความถี่พื้นฐานของแต่ละเฟรม 0 = ไม่มีเสียงก้อง */
function pitch(x,s){const W=512,T0=32,T1=230,n=s.rms.length,f=new Float32Array(n),d=new Float32Array(T1+2),th=Math.max(s.max*.05,s.floor*2);
  for(let i=Math.max(0,s.on-1);i<Math.min(n,s.off+1);i++){if(s.rms[i]<th)continue;const c=i*HOP+HOP/2,a=Math.round(c-(W+T1)/2);if(a<0||a+W+T1+1>=x.length)continue;let sum=0,best=-1;d[0]=1;
    for(let t=1;t<=T1+1;t++){let e=0;for(let j=0;j<W;j+=2){const v=x[a+j]-x[a+j+t];e+=v*v}sum+=e;d[t]=sum?e*t/sum:1}
    for(let t=T0;t<=T1;t++)if(d[t]<.16&&d[t]<=d[t+1]){best=t;break}
    if(best<0){let m=1;for(let t=T0;t<=T1;t++)if(d[t]<m){m=d[t];best=t}if(m>.32)continue}
    const u=d[best-1],v=d[best],w=d[best+1],p=u-2*v+w;f[i]=SR/(best+(p>0?(u-w)/(2*p):0))}
  /* แก้เฟรมที่กระโดดคนละช่วงเสียงกับเพื่อนบ้าน และตัดเฟรมโดด */
  const st=[...f].map(v=>v?12*Math.log2(v/100):NaN),ok=st.filter(v=>v===v).sort((a,b)=>a-b),md=ok[ok.length>>1];
  const run=[];for(let i=0;i<n;i++)if(st[i]===st[i]){const q=run.at(-1);if(q&&i-q[1]===1&&Math.abs(st[i]-st[i-1])<4)q[1]=i;else run.push([i,i])}
  const mr=q=>{const w=st.slice(q[0],q[1]+1).sort((a,b)=>a-b);return w[w.length>>1]},len=q=>q[1]-q[0]+1;
  run.forEach((q,i)=>{for(const o of[run[i-1],run[i+1]]){if(!o||len(o)<=len(q)||Math.max(q[0]-o[1],o[0]-q[1])>8)continue;const k=st.slice(o[0]>q[1]?o[0]:Math.max(o[0],o[1]-4),(o[0]>q[1]?Math.min(o[1],o[0]+4):o[1])+1).sort((a,b)=>a-b),e=mr(q)-k[k.length>>1];if(Math.abs(Math.abs(e)-12)<2.5){for(let j=q[0];j<=q[1];j++)st[j]-=Math.sign(e)*12;return}if(len(q)<4&&Math.abs(e)>5){for(let j=q[0];j<=q[1];j++)st[j]=NaN;return}}});
  for(let i=0;i<n;i++)if(Math.abs(st[i]-md)>17)st[i]=NaN;
  const o=st.slice();for(let i=0;i<n;i++){const w=[];for(let j=-3;j<=3;j++){const v=st[i+j];if(v===v&&v!==undefined)w.push(v)}if(st[i]===st[i])o[i]=w.length<3?NaN:w.sort((a,b)=>a-b)[w.length>>1]}
  const z=o.filter(v=>v===v).sort((a,b)=>a-b),m=z[z.length>>1]||0;return{st:o.map(v=>v-m),n:z.length}}
/* ลักษณะเสียงไว้จับคู่เวลา: พลังงาน 20 ย่านความถี่ */
function mel(x,s){const N=512,M=20,n=s.off-s.on,re=new Float32Array(N),im=new Float32Array(N),hz=m=>700*(10**(m/2595)-1),top=2595*Math.log10(1+7000/700),lo=2595*Math.log10(1+100/700),e=Array.from({length:M+2},(_,i)=>hz(lo+(top-lo)*i/(M+1))/SR*N),F=[];
  for(let i=0;i<n;i++){const a=(s.on+i)*HOP-176;for(let j=0;j<N;j++){re[j]=(x[a+j]||0)*(.5-.5*Math.cos(2*Math.PI*j/(N-1)));im[j]=0}fft(re,im);const v=new Float32Array(M);for(let k=0;k<M;k++){let q=1e-7;for(let b=Math.ceil(e[k]);b<e[k+2];b++){const p=re[b]*re[b]+im[b]*im[b];q+=p*(b<e[k+1]?(b-e[k])/(e[k+1]-e[k]):(e[k+2]-b)/(e[k+2]-e[k+1]))}v[k]=Math.log(q)}F.push(v)}
  for(let k=0;k<M;k++){let m=0,q=0;for(const v of F)m+=v[k];m/=n;for(const v of F)q+=(v[k]-m)**2;q=Math.sqrt(q/n)||1;for(const v of F)v[k]=(v[k]-m)/q}return F}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<n;i+=l){let u=1,v=0;for(let j=0;j<l/2;j++){const p=i+j,q=p+l/2,x=re[q]*u-im[q]*v,y=re[q]*v+im[q]*u;re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y;const t=u*c-v*s;v=u*s+v*c;u=t}}}}
/* จับคู่เวลาแบบยืดหด คืนตารางว่าเฟรมต้นแบบแต่ละเฟรมตรงกับช่วงไหนของเรา */
function warp(A,B){const n=A.length,m=B.length,D=new Float32Array((n+1)*(m+1)).fill(1e9),w=m+1,band=Math.max(18,m*.28);D[0]=0;
  for(let i=1;i<=n;i++){const c=i*m/n;for(let j=Math.max(1,c-band|0);j<=Math.min(m,c+band|0);j++){let d=0;const a=A[i-1],b=B[j-1];for(let k=0;k<20;k++)d+=(a[k]-b[k])**2;d=Math.sqrt(d);D[i*w+j]=d+Math.min(D[(i-1)*w+j-1],D[(i-1)*w+j]+1.1,D[i*w+j-1]+1.1)}}
  const r=Array.from({length:n},()=>[1e9,-1]);let i=n,j=m;while(i>0&&j>0){const q=r[i-1];q[0]=Math.min(q[0],j-1);q[1]=Math.max(q[1],j-1);const a=D[(i-1)*w+j-1],b=D[(i-1)*w+j]+1.1,c=D[i*w+j-1]+1.1;if(a<=b&&a<=c){i--;j--}else if(b<=c)i--;else j--}r.cost=D[n*w+m]/(n+m);return r}
const med=a=>{a=a.filter(v=>v===v).sort((x,y)=>x-y);return a.length?a[a.length>>1]:NaN};
async function analyse(buf){const x=await decode(buf),s=span(x),p=pitch(x,s);return{x,s,p,dur:(s.off-s.on)/100}}
/* mora = [ข้อความคั่นด้วยเว้นวรรค, [เริ่ม,จบ,...] เป็นส่วนใน 999] */
function compare(R,U,mora){const A=mel(R.x,R.s),B=mel(U.x,U.s),W=warp(A,B),n=A.length,u=W.map(([a,b])=>b<a?NaN:med(U.p.st.slice(U.s.on+a,U.s.on+b+1))),r=R.p.st.slice(R.s.on,R.s.off);
  const K=mora[0].split(' '),ms=K.map((k,i)=>{const a=Math.floor(mora[1][i*2]/999*n),b=Math.max(a+2,Math.ceil(mora[1][i*2+1]/999*n)),rv=r.slice(a,b).filter(v=>v===v),uv=u.slice(a,b).filter(v=>v===v);return{k,r:rv.length>1?med(rv):NaN,u:uv.length>1?med(uv):NaN}});
  /* แต่ละคนใช้ช่วงเสียงกว้างไม่เท่ากัน จึงปรับสเกลก่อนเทียบ ถ้าราบมากให้บอกว่าราบแทน */
  const P=ms.filter(m=>m.r===m.r&&m.u===m.u),mr=P.reduce((a,m)=>a+m.r,0)/P.length,mu=P.reduce((a,m)=>a+m.u,0)/P.length;let v=0,c=0,w=0;P.forEach(m=>{v+=(m.r-mr)**2;c+=(m.r-mr)*(m.u-mu);w+=(m.u-mu)**2});
  const sr=Math.sqrt(v/P.length),su=Math.sqrt(w/P.length),flat=P.length>2&&sr>1.3&&su<sr*(P.length>5?.4:.28),k=v?Math.max(.65,Math.min(1.45,c/v)):1,df=ms.map(m=>m.u-m.r*k),off=P.length>5?med(df)||0:mu-mr*k||0,lim=P.length>5?3.4:4;
  ms.forEach((m,i)=>{m.d=df[i]-off;const near=[i-1,i+1].map(j=>ms[j]).filter(o=>o&&o.d!==undefined||o&&o.u===o.u&&o.r===o.r),turn=near.some(o=>Math.abs((m.u-o.u)-(m.r-o.r)*k)>lim);m.f=!flat&&turn&&Math.abs(m.d)>lim?Math.sign(m.d):0});
  const top=ms.filter(m=>m.f).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d)).slice(0,3);ms.forEach(m=>{if(!top.includes(m))m.f=0});
  return{r,u:u.map(v=>(v-off)/k),ms,W,cost:W.cost,flat,seen:P.length,rate:U.dur/R.dur}}
const can=()=>!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder);
/* อัดแล้วหยุดเองเมื่อเงียบ */
async function record({max=8000,level,stream}={}){const st=stream||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}});const C=window.AudioContext||window.webkitAudioContext,ctx=new C;ctx.resume?.();
  const an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(st).connect(an);const mt=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported?.(t)),mr=new MediaRecorder(st,mt?{mimeType:mt}:{}),ch=[],b=new Float32Array(1024);
  let on=0,q=0,fl=[],t0=performance.now(),tm;const done=new Promise((ok,no)=>{mr.ondataavailable=e=>e.data.size&&ch.push(e.data);mr.onerror=()=>no(Error('rec'));mr.onstop=()=>{clearInterval(tm);st.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});on?ok(new Blob(ch,{type:mr.mimeType||mt||'audio/webm'})):no(Error('no-speech'))}});
  const stop=()=>{if(mr.state!=='inactive')mr.stop()};mr.start();
  tm=setInterval(()=>{an.getFloatTimeDomainData(b);let s=0;for(const v of b)s+=v*v;s=Math.sqrt(s/b.length);const t=performance.now()-t0;if(fl.length<4)fl.push(s);const th=Math.max(.008,Math.min(.03,Math.min(...fl)*3));level?.(Math.min(1,s*7));if(s>th){on+=1;q=t}else if(on<3&&t-q>400)on=0;if((on>2&&t-q>1100)||t>max||(!on&&t>5500))stop()},50);
  return{done,stop,stream:st}}
return{decode,analyse,compare,record,can,span}})();
