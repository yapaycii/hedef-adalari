// Adaların çizimi: ART('ada', tür, ilerleme 0..1, kitap sayısı, benzersiz anahtar)
const ART=(()=>{
const U=11, P=(x,y,z=0)=>[(110+(x-y)*.866*U).toFixed(1),(95+(x+y)*.5*U-z*U).toFixed(1)];
const sh=(c,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(c.slice(i,i+2),16);return Math.round(k>1?v+(255-v)*(k-1):v*k).toString(16).padStart(2,'0')}).join('');
const poly=(pts,f,x='')=>`<polygon points="${pts.map(p=>p.join()).join(' ')}" fill="${f}" stroke="${f}" stroke-width=".5" stroke-linejoin="round" ${x}/>`;
const box=(x,y,z,w,d,h,c)=>poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],sh(c,.93))+poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],sh(c,.74))+poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],sh(c,1.22));
// panel: sol yüz (y sabit) ve sağ yüz (x sabit)
const L=(x,y,z,w,h,c)=>poly([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c);
const R=(x,y,z,d,h,c)=>poly([P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],sh(c,.82));
const gable=(x,y,z,w,d,h,c,wall)=>{const m=y+d/2,o=.35;return poly([P(x-o,y-o,z),P(x+w+o,y-o,z),P(x+w+o,m,z+h),P(x-o,m,z+h)],sh(c,.7))+poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,m,z+h)],sh(wall,.8))+poly([P(x-o,y+d+o,z-.2),P(x+w+o,y+d+o,z-.2),P(x+w+o,m,z+h),P(x-o,m,z+h)],sh(c,1.05))+poly([P(x+w+o,y+d+o,z-.2),P(x+w+o,y+d+o,z-.5),P(x+w+o,m,z+h-.35),P(x+w+o,m,z+h)],sh(c,.65))};
const pyr=(x,y,z,w,d,h,c)=>{const a=P(x+w/2,y+d/2,z+h);return poly([P(x,y+d,z),P(x+w,y+d,z),a],sh(c,1.05))+poly([P(x+w,y,z),P(x+w,y+d,z),a],sh(c,.72))};
const shade=(x,y,w,d,l=1.6)=>poly([P(x,y),P(x+w,y),P(x+w+l,y+l*.35),P(x+w+l,y+d+l*.35),P(x+w,y+d),P(x,y+d)],'#1c5a3a','opacity=".28"');
const ball=(p,dx,dy,r,c)=>`<circle cx="${+p[0]+dx}" cy="${+p[1]+dy}" r="${r}" fill="${c}"/>`;
const bush=(x,y,s=1,c='#3fa45b')=>{const p=P(x,y);return shade(x-.4,y-.4,.8,.8,.9)+box(x-.15,y-.15,0,.3,.3,1*s,'#96643c')+ball(p,0,-17*s,9*s,sh(c,.8))+ball(p,-4*s,-20*s,8*s,c)+ball(p,3*s,-25*s,7*s,sh(c,1.12))+ball(p,-3*s,-26*s,4*s,sh(c,1.35))};
const flag=(x,y,z,cs)=>box(x,y,z,.14,.14,3,'#e9e4f2')+cs.map((c,i)=>L(x+.14,y+.14,z+2.6-i*.42,1.7,.42,c)).join('');
const cone=(x,y)=>box(x-.35,y-.35,0,.7,.7,.12,'#ff7a3c')+pyr(x-.25,y-.25,.12,.5,.5,1,'#ff8b45');
const window2=(x,y,z,w,h)=>L(x-.1,y,z-.1,w+.2,h+.2,'#fff')+L(x,y,z,w,h,'#5cb8e6')+poly([P(x,y,z+h),P(x+w*.6,y,z+h),P(x,y,z+h*.3)],'#a7e0f7');
const base=(c='#7ccf62')=>poly([P(0,10,-.7),P(10,10,-.7),P(8.3,8.3,-4),P(5.4,8.8,-2.4),P(2.4,9.3,-3)],'#a9714b')+poly([P(10,10,-.7),P(10,0,-.7),P(9.2,2.6,-2.6),P(8.8,5.4,-2),P(8.3,8.3,-4)],'#7e5039')+box(0,0,-.8,10,10,.8,c);

const dukkan=(c,t)=>{let o=shade(1.6,1.8,5.8,4.6,1.8)+box(1.6,1.8,0,5.8,4.6,3.2,c)+box(1.4,1.6,3.2,6.2,5,.35,sh(c,.9))+window2(2.1,6.4,.6,2.6,1.6)+L(5.5,6.4,0,1.2,2.1,'#7a4a35')+R(7.4,3,.8,1.8,1.4,'#7cc9ee');for(let i=0;i<8;i++)o+=poly([P(1.6+i*.725,6.4,3),P(2.325+i*.725,6.4,3),P(2.325+i*.725,7.6,2.3),P(1.6+i*.725,7.6,2.3)],i%2?'#fff':t);return o};
const build={
 almanca(p,S){const f=p<.4?1:2,H=2.4*f,w='#fff1d8',b='#8a4f32';let o=shade(2,2,5,4.6,2)+box(2,2,0,5,4.6,H,w);
  for(let i=0;i<f;i++){const z=i*2.4;
   for(const x of[2,3.55,5.15,6.75])o+=L(x,6.6,z,.25,2.4,b);o+=L(2,6.6,z+2.15,5,.25,b);
   for(const y of[2,4.2,6.35])o+=R(7,y,z,.25,2.4,b);o+=R(7,2,z+2.15,4.6,.25,b);
   o+=(i?window2(3.95,6.6,z+.6,1,1.1):L(3.9,6.6,0,1.1,1.7,'#3d7f6b'))+window2(2.45,6.6,z+.6,.9,1.1)+window2(5.6,6.6,z+.6,.9,1.1)+L(2.35,6.62,z+.35,1.1,.25,'#ff6f91')+L(5.5,6.62,z+.35,1.1,.25,'#ff6f91')+R(7,2.8,z+.6,.9,1.1,'#7cc9ee')+R(7,4.9,z+.6,.9,1.1,'#7cc9ee')}
  return S(.2,()=>bush(1,1.4,1.1))+o+gable(2,2,H,5,4.6,3,'#e2593f',w)+R(7,4,H+.8,.6,.8,'#7cc9ee')+S(.5,()=>box(3,4.9,H+1,.6,.6,1.7,'#b5644a'))+S(.3,()=>bush(8.8,3,.8,'#58b368'))+S(.65,()=>bush(1.2,8.7,.8,'#f08bab'))+S(.85,()=>flag(8.4,8.4,0,['#2b2730','#e2453a','#ffc83d']))},
 tez(p,S){const n=2+Math.round(p*3),h=n*1.6,c='#f0c9a0';let o=shade(1.6,1.6,7.4,4.9,1.5)+box(1.6,1.6,0,3.2,3.2,h,c);
  for(let i=0;i<n-1;i++)o+=L(2.2,4.8,i*1.6+.5,.6,1,'#4c5f9e')+L(3.5,4.8,i*1.6+.5,.6,1,'#4c5f9e')+R(4.8,2.2,i*1.6+.5,.6,1,'#4c5f9e')+R(4.8,3.5,i*1.6+.5,.6,1,'#4c5f9e');
  const k=P(3.2,4.8,h-.75);o+=box(1.4,1.4,h,3.6,3.6,.3,'#fff0dc')+pyr(1.5,1.5,h+.3,3.4,3.4,2.6,'#4e6fc4')+`<ellipse cx="${k[0]}" cy="${k[1]}" rx="6" ry="7" fill="#fff"/><path d="M${k[0]} ${k[1]}v-4.5M${k[0]} ${k[1]}l3 1.6" stroke="#2b2150" stroke-width="1.4"/>`;
  o+=box(4.8,2,0,4.2,4,2.8,c)+R(9,2.7,.7,.8,1.3,'#4c5f9e')+R(9,4.4,.7,.8,1.3,'#4c5f9e')+L(6.4,6,0,1,1.9,'#7a4a35')+box(4.8,6,0,4.2,1,.3,'#fff0dc');
  for(const x of[4.95,5.9,7.5,8.45])o+=box(x,6.5,.3,.36,.36,2.3,'#fffaf0');
  return S(.3,()=>bush(1,7,.9))+o+gable(4.8,2,2.8,4.2,4.7,1.5,'#4e6fc4',c)+S(.6,()=>bush(9.1,8.6,.8))+S(.8,()=>box(3.4,8,0,1.3,1.3,.7,'#d6d2e4')+box(3.75,8.35,.7,.6,.6,1.4,'#ffc83d'))},
 dovme(p,S){const c='#5a4786';let o=shade(1.6,1.8,6.4,4.6,1.8)+box(1.6,1.8,0,6.4,4.6,3.3,c)+box(1.4,1.6,3.3,6.8,5,.35,'#7a63ad')+window2(2.1,6.4,.6,2.8,1.7)+L(5.7,6.4,0,1.3,2.2,'#ffc83d')+L(5.95,6.4,.9,.8,1,'#8a5a1c')+R(8,2.6,.8,1.2,1.4,'#ff9fb6')+R(8,4.4,.8,1.2,1.4,'#ff9fb6');
  const q=P(3.5,6.4,1.4);o+=`<g transform="translate(${q[0]} ${q[1]}) skewY(30)"><path d="M0 5C-9-1-6-8 0-4 6-8 9-1 0 5Z" fill="#ff4f74"/></g>`;
  for(let i=0;i<8;i++)o+=poly([P(1.6+i*.8,6.4,3.1),P(2.4+i*.8,6.4,3.1),P(2.4+i*.8,7.7,2.35),P(1.6+i*.8,7.7,2.35)],i%2?'#fff6f1':'#ff5c7f');
  const t=P(4.6,4,3.7);
  return S(.2,()=>bush(9,1.6,.8))+o+S(.35,()=>`<g transform="translate(${t[0]} ${t[1]})"><path d="M-9 0V-8M9 0V-8" stroke="#cfc6e6" stroke-width="2.5"/><path d="M0 -6C-26-22-17-42 0-31 17-42 26-22 0-6Z" fill="#ff4f74" stroke="#ffd3dd" stroke-width="2.5"/><path d="M-24-15L24-29" stroke="#fff1c9" stroke-width="7" stroke-linecap="round"/><path d="M24-29l7-2" stroke="#fff1c9" stroke-width="2"/></g>`)+S(.55,()=>box(8.6,6.4,0,.2,1.8,1.9,'#fff6f1')+R(8.8,6.6,.6,.6,.9,'#e2453a')+R(8.8,7.4,.6,.6,.9,'#3d9f8b'))+S(.75,()=>bush(1,8.4,.8,'#f08bab'))},
 portfolyo(p,S){const g=(x,y,z,w)=>L(x,y,z,w,1.5,'#58aee0')+poly([P(x,y,z+1.5),P(x+w*.45,y,z+1.5),P(x+w*.2,y,z),P(x,y,z)],'#9bd9f5');
  return S(.35,()=>bush(9,1.3,.9))+shade(1.2,1.4,6.8,5.2,2)+box(1.2,1.4,0,6.8,5.2,2.5,'#fbf7ff')+g(1.7,6.6,.4,3)+L(5.3,6.6,0,1.1,1.9,'#2b2150')+R(8,2,.5,1.2,1.4,'#ffc83d')+R(8,3.6,.5,1.2,1.4,'#ff6b4a')+R(8,5.2,.5,1,1.4,'#3fb8a5')
  +S(.3,()=>box(2.2,1.2,2.5,4.8,4.3,2.2,'#ff8a5c')+g(2.8,5.5,2.9,3.4)+R(7,2.2,3,2,1.2,'#fff1c9'))+S(.6,()=>box(1.4,1.6,4.7,4,3.2,2,'#ffc83d')+g(2,4.8,5,2.4))
  +S(.15,()=>{const q=P(7.9,8.4,1);return box(7.3,7.8,0,1.2,1.2,1,'#d6d2e4')+`<circle cx="${q[0]}" cy="${q[1]-10}" r="8" fill="#ff5c7f"/><circle cx="${q[0]-2.5}" cy="${q[1]-13}" r="3" fill="#ffb3c4"/>`})+S(.8,()=>bush(1.3,8.6,.8))},
 ehliyet(p,S){let o=poly([P(0,5),P(10,5),P(10,9),P(0,9)],'#5b5a74')+poly([P(0,5),P(10,5),P(10,5.2),P(0,5.2)],'#e9e4f2')+poly([P(0,8.8),P(10,8.8),P(10,9),P(0,9)],'#e9e4f2');
  for(let i=0;i<4;i++)o+=poly([P(.6+i*2.5,6.9),P(1.9+i*2.5,6.9),P(1.9+i*2.5,7.15),P(.6+i*2.5,7.15)],'#ffd95a');
  o+=shade(1,1,4,3,1.3)+box(1,1,0,4,3,2.5,'#ffb347')+box(.8,.8,2.5,4.4,3.4,.35,'#ff6b4a')+L(1.5,4,0,2.6,1.9,'#fff')+L(1.5,4,.6,2.6,.12,'#c9c2dc')+L(1.5,4,1.2,2.6,.12,'#c9c2dc')+R(5,1.8,.9,1.2,.9,'#7cc9ee');
  const t=P(7,4.3,3.5);
  return o+S(.6,()=>bush(9,1.4,.9))+S(.25,()=>box(7,4.3,0,.2,.2,2.6,'#48455e')+box(6.7,4,2.4,.8,.7,2,'#35314a')+['#ff4f4f','#ffc83d','#54d66c'].map((c,i)=>{const q=P(7.1,4.7,4-i*.6);return`<circle cx="${q[0]}" cy="${q[1]}" r="2.8" fill="${c}"/>`}).join(''))
  +S(.45,()=>{const w=x=>{const q=P(x,8.1,.45);return`<ellipse cx="${q[0]}" cy="${q[1]}" rx="4.7" ry="5.6" fill="#2b2150"/><ellipse cx="${q[0]}" cy="${q[1]}" rx="2" ry="2.5" fill="#d6d2e4"/>`};return shade(2.4,6.2,4.8,1.9,.7)+box(2.4,6.1,.45,4.8,2,1,'#ff4f5e')+box(3.2,6.3,1.45,2.7,1.6,.95,'#ff6d78')+L(3.4,7.9,1.55,1.1,.7,'#a7e0f7')+L(4.65,7.9,1.55,1.1,.7,'#a7e0f7')+R(5.9,6.45,1.55,1.3,.7,'#a7e0f7')+R(7.2,6.25,.85,.4,.35,'#fff6b0')+R(7.2,7.45,.85,.4,.35,'#fff6b0')+w(3.4)+w(6.2)})
  +S(.1,()=>cone(1.2,9.5)+cone(3.4,9.5))+S(.8,()=>flag(8.8,9.2,0,['#ffffff','#2b2150','#ffffff']))},
 kitap(p,S,n){const cs=['#ff6b4a','#3fb8a5','#ffc83d','#6a7fdb','#ff7fa3','#59b35f','#9a6ad6'],pos=[[1.3,1.3],[5.7,2.2],[2,6]];let o='';
  for(let s=0;s<3;s++){const m=Math.min(9,Math.max(0,n-s*9)),[a,b]=pos[s];if(m)o+=shade(a,b,4,3.2,1.6);
   for(let k=0;k<m;k++){const c=cs[(k+s*3)%7],j=[0,.3,-.15,.2][k%4],x=a+j,y=b-j*.6,z=k*.82;o+=box(x,y,z,3.9,3,.8,c)+R(x+3.9,y+.12,z+.14,2.76,.52,'#fff3d6')+L(x+.5,y+3,z+.02,.3,.76,'#ffe9a8')+L(x+3.1,y+3,z+.02,.3,.76,'#ffe9a8')}
   if(m&&s===Math.floor((n-1)/9)){const q=P(a+2,b+1.5,m*.82);o+=`<path d="M${q[0]} ${q[1]}q-11-8-20-3v-13q10-5 20 3 10-8 20-3v13q-9-5-20 3Z" fill="#fffaf0"/><path d="M${q[0]} ${q[1]}v-13" stroke="#d9c9a5" stroke-width="1.5"/>`}}
  const l=P(8.8,7.4,4);
  return S(.1,()=>bush(8.7,1,.9))+o+box(8.7,7.3,0,.2,.2,3.6,'#48455e')+`<circle cx="${l[0]}" cy="${l[1]}" r="13" fill="#fff3a8" opacity=".45"/><circle cx="${l[0]}" cy="${l[1]}" r="6" fill="#ffe26b"/>`+S(.6,()=>box(5.6,8.3,0,.3,1,.7,'#8a4f32')+box(7.4,8.3,0,.3,1,.7,'#8a4f32')+box(5.3,8.2,.7,2.7,1.2,.2,'#c98350'))},
 // Günlük adalar: görev bitene kadar yarı saydam, bitince tamamlanır
 g_market:(p,S)=>S(.5,()=>dukkan('#f4f0ff','#35b36b')+box(7.2,7.4,0,1.5,1.2,.9,'#c98350')+box(7.4,7.6,.9,.5,.5,.4,'#ff6b4a')+box(8,7.7,.9,.5,.5,.4,'#ffc83d')),
 g_kahve:(p,S)=>S(.5,()=>shade(3,3,4,4,1)+box(4.6,4.6,0,.3,.3,5,'#e9e4f2')+box(3.4,3.4,1.6,2.7,2.7,.25,'#c98350')+pyr(1.9,1.9,4.2,5.8,5.8,2,'#ff6b4a')+box(7.4,4.4,0,1.2,1.2,.9,'#6a7fdb')+box(4,7.4,0,1.2,1.2,.9,'#6a7fdb')),
 g_saglik:(p,S)=>S(.5,()=>shade(2,2,5.4,4.6,1.8)+box(2,2,0,5.4,4.6,4,'#fbfaff')+box(1.8,1.8,4,5.8,5,.35,'#9fd4e8')+L(3.9,6.6,2.1,1.5,.5,'#e2453a')+L(4.4,6.6,1.6,.5,1.5,'#e2453a')+L(4.1,6.6,0,1.1,1.3,'#5cb8e6')+R(7.4,2.8,1.4,1,1.3,'#7cc9ee')+R(7.4,4.7,1.4,1,1.3,'#7cc9ee')),
 g_posta:(p,S)=>S(.5,()=>shade(3,3,3.4,3,1.6)+box(3.4,3.4,0,.5,2,1.6,'#48455e')+box(5.6,3.4,0,.5,2,1.6,'#48455e')+box(3,3,1.6,3.5,2.8,3.2,'#ffc83d')+box(2.8,2.8,4.8,3.9,3.2,.4,'#e0a820')+L(3.5,5.8,3.7,2.5,.45,'#48455e')+L(3.9,5.8,2.2,1.7,1,'#fffaf0')),
 g_spor:(p,S)=>S(.5,()=>poly([P(1,1),P(9,1),P(9,9),P(1,9)],'#e88a5c')+poly([P(1.5,1.5),P(8.5,1.5),P(8.5,8.5),P(1.5,8.5)],'#f3a67c')+box(2.6,4.7,1,5,.5,.5,'#cfcbe0')+box(2.2,3.6,.1,.8,2.7,2.4,'#35314a')+box(7,3.6,.1,.8,2.7,2.4,'#35314a')),
 g_ev:(p,S)=>S(.5,()=>shade(2.4,2.4,4.6,4,1.6)+box(2.4,2.4,0,4.6,4,2.7,'#dcecff')+L(3.1,6.4,0,1.1,1.8,'#0034d3')+window2(5,6.4,.8,1.2,1.2)+R(7,3.6,.8,1.4,1.2,'#7cc9ee')+gable(2.4,2.4,2.7,4.6,4,2.4,'#6a7fdb','#dcecff')),
 g_is:(p,S)=>S(.5,()=>{let o=shade(2.6,2.4,4.4,4.2,2)+box(2.6,2.4,0,4.4,4.2,6.4,'#8fb8ea');for(let i=0;i<4;i++)o+=L(3,6.6,.6+i*1.5,3.6,.8,'#e3f2ff')+R(7,2.8,.6+i*1.5,3.4,.8,'#e3f2ff');return o}),
 g_sosyal:(p,S)=>S(.5,()=>shade(1.8,2,4.6,4.6,1.2)+gable(1.8,2,0,4.6,4.6,4.2,'#ff8a5c','#ffd3b8')+R(6.4,3.9,0,.9,1.9,'#7a3b2a')+box(7.2,7.4,0,1.6,.3,.3,'#8a4f32')+box(7.85,6.8,0,.3,1.6,.3,'#8a4f32')+pyr(7.4,7,.3,1.1,1.1,1.6,'#ffc83d')),
 g_genel:(p,S)=>S(.5,()=>shade(2.8,2.8,4.2,4.2,1.4)+box(2.8,2.8,0,4.2,4.2,3,'#99ccff')+box(2.6,2.6,3,4.6,4.6,.7,'#6fb1f5')+L(4.5,7,0,.8,3,'#0034d3')+R(7,4.5,0,.8,3,'#0034d3')+poly([P(4.5,2.6,3.7),P(5.3,2.6,3.7),P(5.3,7.2,3.7),P(4.5,7.2,3.7)],'#0034d3')+flag(1.2,8.2,0,['#ff6b4a','#ff6b4a'])),
 diger:(p,S)=>S(0,()=>bush(3,3,1.1))+S(.25,()=>bush(6.6,2.6,1.3))+S(.5,()=>bush(3,7,1.2))+S(.75,()=>bush(7,7,1.4))
};
function ada(id,p,n,key=id){
 const f=build[id]||build.diger,ths=[];f(p,t=>(ths.push(t),''),n);const next=Math.min(...ths.filter(t=>t>p));
 const prev=Math.max(0,...ths.filter(t=>t<=p)),fr=Math.max(.04,(p-prev)/(next-prev)),k='ins'+key;
 const S=(t,d)=>t<=p?d():t===next?`<clipPath id="${k}" clipPathUnits="objectBoundingBox"><rect x="-.1" y="${(1-fr).toFixed(3)}" width="1.2" height="${(fr+.1).toFixed(3)}"/></clipPath><g opacity=".38">${d()}</g><g clip-path="url(#${k})">${d()}</g>`:'';
 return `<svg viewBox="0 0 220 245" aria-hidden="true">${base()}${f(p,S,n)}</svg>`;
}

return (_,id,p,n,key)=>ada(id,p,n,key);
})();

// Günlük görevin metnine göre ada türü
const TURLER=[['g_market',/market|alışveriş|satın al|sipariş|manav|bakkal|edeka|rewe|lidl|aldi/],['g_saglik',/doktor|diş|hastane|eczane|ilaç|sağlık|muayene|göz testi|arzt/],['g_spor',/spor|koş|gym|yüz(me|meye)|yürü|antrenman|bisiklet|yoga|fitness/],['g_posta',/posta|mail|mektup|kargo|paket|ara(?![a-zçğıöşü])|telefon|cevap|yanıt|mesaj/],['g_kahve',/kahve|kafe|yemek|kahvaltı|restoran|pişir|akşam yemeği/],['g_sosyal',/arkadaş|buluş|parti|doğum günü|sinema|konser|gezi|kamp|aile|ziyaret/],['g_is',/iş(?![a-zçğıöşü])|toplantı|ofis|vardiya|başvuru|mülakat|fatura|banka|vergi|randevu|termin/],['g_ev',/temizl|ev(?![a-zçğıöşü])|evi|çamaşır|bulaşık|ütü|topla|mutfak|banyo|oda|kira|tamir/]];
const gunlukTur=t=>{const s=t.toLocaleLowerCase('tr');return (TURLER.find(([,r])=>r.test(s))||['g_genel'])[0]};
