/* รู้จำลายมือในเครื่อง: เทียบเส้นที่วาดกับแบบทุกตัว ลำดับขีดผิดหรือลากย้อนก็ยังหาเจอ */
const HW=(()=>{
const AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',P=8;let T=null,ld=null;
function rs(a,n=P){let L=0;const c=[0];for(let i=1;i<a.length;i++){L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);c.push(L)}const o=[];let j=0;for(let i=0;i<n;i++){const t=L*i/(n-1);while(j<c.length-2&&c[j+1]<t)j++;const s=c[j+1]-c[j]||1,f=Math.max(0,Math.min(1,(t-c[j])/s)),p=a[j],q=a[j+1]||p;o.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}return o}
/* จัดให้อยู่กลางกรอบและขนาดเท่ากัน โดยผสมระหว่างคงสัดส่วนกับยืดเต็มกรอบ */
function norm(S){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const s of S)for(const[x,y]of s){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}const w=c-a,h=d-b,m=Math.max(w,h,1e-6),r=Math.min(w,h)/m,k=r>.45?.6:0,sx=1/(m*(1-k)+(w||m)*k),sy=1/(m*(1-k)+(h||m)*k),X=(a+c)/2,Y=(b+d)/2;return S.map(s=>s.map(([x,y])=>[(x-X)*sx+.5,(y-Y)*sy+.5]))}
const load=()=>ld??=fetch('hw.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(a=>{T=a.map(([c,t])=>{const S=[];for(let i=0;i<t.length;i+=P*2){const s=[];for(let j=0;j<P;j++)s.push([AL.indexOf(t[i+j*2]),AL.indexOf(t[i+j*2+1])]);S.push(s)}const N=norm(S);return{c,s:N,f:Float32Array.from(N.flat(2)),n:N.length}});return T}).catch(e=>{ld=null;throw e});
function cost(f,i,g,j){let a=0,b=0;const p=i*P*2,q=j*P*2;for(let k=0;k<P;k++){const x=f[p+k*2],y=f[p+k*2+1],u=q+k*2,v=q+(P-1-k)*2;a+=Math.hypot(x-g[u],y-g[u+1]);b+=Math.hypot(x-g[v],y-g[v+1])}return Math.min(a/P,b/P+.05)}
const SK=.3;
function hung(M,n,m){ // จับคู่ถูกสุด n<=m
  const u=new Float64Array(n+1),v=new Float64Array(m+1),p=new Int32Array(m+1),w=new Int32Array(m+1);for(let i=1;i<=n;i++){p[0]=i;let j0=0;const mv=new Float64Array(m+1).fill(1e9),us=new Uint8Array(m+1);do{us[j0]=1;const i0=p[j0];let d=1e9,j1=0;for(let j=1;j<=m;j++)if(!us[j]){const c=M[(i0-1)*m+j-1]-u[i0]-v[j];if(c<mv[j]){mv[j]=c;w[j]=j0}if(mv[j]<d){d=mv[j];j1=j}}for(let j=0;j<=m;j++)if(us[j]){u[p[j]]+=d;v[j]-=d}else mv[j]-=d;j0=j1}while(p[j0]);do{const j1=w[j0];p[j0]=p[j1];j0=j1}while(j0)}
  let s=0;const at=[];for(let j=1;j<=m;j++)if(p[j]){s+=Math.min(SK*1.6,M[(p[j]-1)*m+j-1]);at[j-1]=p[j]-1}return[s,at]}
function full(f,n,g,m){const sw=n>m,a=sw?m:n,b=sw?n:m,M=new Float32Array(a*b);for(let i=0;i<a;i++)for(let j=0;j<b;j++)M[i*b+j]=sw?cost(f,j,g,i):cost(f,i,g,j);const[s,at]=hung(M,a,b);let inv=0;const o=at.filter(x=>x!==undefined);for(let i=1;i<o.length;i++)if(o[i]<o[i-1])inv++;return(s+(b-a)*SK)/b+inv*.004}
function seq(f,n,g,m){const D=new Float32Array((n+1)*(m+1)),w=m+1;for(let j=1;j<=m;j++)D[j]=j*SK;for(let i=1;i<=n;i++){D[i*w]=i*SK;for(let j=1;j<=m;j++)D[i*w+j]=Math.min(D[(i-1)*w+j-1]+cost(f,i-1,g,j-1),D[(i-1)*w+j]+SK,D[i*w+j-1]+SK)}return D[n*w+m]/Math.max(n,m)}
/* คร่าว ๆ: ภาพรวมของจุดทั้งหมดบนตาราง ไม่สนลำดับ */
const grid=f=>{const h=new Float32Array(64);let k=f.length/2;for(let i=0;i<f.length;i+=2){const x=Math.max(0,Math.min(6.99,f[i]*7)),y=Math.max(0,Math.min(6.99,f[i+1]*7)),a=x|0,b=y|0,u=x-a,v=y-b;h[b*8+a]+=(1-u)*(1-v)/k;h[b*8+a+1]+=u*(1-v)/k;h[b*8+a+8]+=(1-u)*v/k;h[b*8+a+9]+=u*v/k}return h};
/* แยกเส้นที่ลากติดกันตรงมุมหัก */
function corners(s){const p=rs(s,24),o=[];for(let i=5;i<19;i++){const a=[p[i][0]-p[i-4][0],p[i][1]-p[i-4][1]],b=[p[i+4][0]-p[i][0],p[i+4][1]-p[i][1]],c=(a[0]*b[0]+a[1]*b[1])/((Math.hypot(...a)*Math.hypot(...b))||1);o.push([c,i])}o.sort((x,y)=>x[0]-y[0]);return o[0][0]<.5?[p.slice(0,o[0][1]+1),p.slice(o[0][1])]:null}
async function find(raw,k=12){await load();const S=raw.filter(s=>s.length).map(s=>s.length>1?s:[s[0],[s[0][0]+.5,s[0][1]+.5]]);if(!S.length)return[];
  const run=(Z,pen)=>{const N=norm(Z.map(s=>rs(s))),f=Float32Array.from(N.flat(2)),n=N.length,g=grid(f),c=[];for(const t of T){const d=Math.abs(t.n-n);if(d>Math.max(2,n*.3))continue;t.g??=grid(t.f);let e=0;for(let i=0;i<64;i++)e+=Math.abs(g[i]-t.g[i]);c.push([Math.min(seq(f,n,t.f,t.n),e*.17+.02)+d*.01,t])}c.sort((a,b)=>a[0]-b[0]);return c.slice(0,160).map(([,t])=>[full(f,n,t.f,t.n)+pen,t.c])};
  let R=run(S,0);const cs=S.map(corners);const best=Math.min(...R.map(r=>r[0]),1);if(best>.09){cs.forEach((c,i)=>{if(c)R=R.concat(run([...S.slice(0,i),...c,...S.slice(i+1)],.012))})}
  const m=new Map;for(const[s,c]of R)if(!m.has(c)||m.get(c)>s)m.set(c,s);return[...m].sort((a,b)=>a[1]-b[1]).slice(0,k)}
return{find,load}})();
