import * as Z from '../mozza3d.js';
export async function mount(R){
const T=Z.T,M=MOZZA,$=s=>R.querySelector(s),$$=s=>[...R.querySelectorAll(s)],mix=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const S=Z.stage($('.ar-cv'),{z:14,fov:26});const G=new T.Group();S.scene.add(G);
const d=M.drink('achachairu'),cup=Z.coldCup(d,{color:'#1668B8'});G.add(cup);const U=cup.userData,H=U.H,liq=U.liq,top=U.top;const ch=cup.children,base=ch[1];
const drops=ch.find(c=>c.isInstancedMesh);
/* the drink splits into essence (bottom) and espresso (top) */
const rad=y=>.7+.32*((y+H/2)/H)-.04;const slab=(a,b,col,extra={})=>{const g=new T.Group(),r0=rad(a),r1=rad(b),h=b-a,rr=.09,p=[];p.push(new T.Vector2(0,-h/2));for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;p.push(new T.Vector2(r0-rr+Math.sin(t)*rr,-h/2+rr-Math.cos(t)*rr))}for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;p.push(new T.Vector2(r1-rr+Math.cos(t)*rr,h/2-rr+Math.sin(t)*rr))}p.push(new T.Vector2(0,h/2));const m=new T.Mesh(new T.LatheGeometry(p,96),new T.MeshPhysicalMaterial({color:col,roughness:.12,clearcoat:1,clearcoatRoughness:.05,...extra}));g.add(m);g.userData={m,y:(a+b)/2};g.position.y=(a+b)/2;return g};
const yb=-H/2+.09,ym=.02,yt=H*.36;const ess=slab(yb,ym,'#F0701E',{emissive:'#c23c00',emissiveIntensity:.35}),esp=slab(ym,yt,'#F6B67E',{emissive:'#3a1004',emissiveIntensity:.1});cup.add(ess,esp);
const c0=new T.Color('#F5B07A'),c1=new T.Color('#4B1B08'),e0=new T.Color('#F08A4B'),e1=new T.Color('#F2650F');
/* bubbles held in the essence */
const bub=[];for(let i=0;i<14;i++){const b=new T.Mesh(new T.SphereGeometry(.03+Math.random()*.06,16,12),ess.userData.m.material);b.userData={a:Math.random()*6.3,r:.9+Math.random()*.5,y:(Math.random()-.5)*1,s:.3+Math.random()};ess.add(b);bub.push(b)}
/* fruit above */
const fr=new T.Group();cup.add(fr);const F=[[Z.achachairu(),-.62,.35,1.15],[Z.achaHalf(),.55,.1,1.25],[Z.achachairu(),.15,-.2,.8],[Z.leaf(),-.2,.75,1]];F.forEach(([m,x,y,s],i)=>{m.position.set(x,y,i===2?.6:0);m.scale.setScalar(s);m.rotation.set(i===1?1.0:.3*i,i,i===1?.3:.4-i*.5);fr.add(m)});
const cubes=U.cubes;const cr=Z.rng(4);cubes.forEach((c,i)=>{const a=i/cubes.length*6.283;c.userData.b=c.position.clone();c.userData.e=[Math.cos(a)*(1.05+cr()*.3),(cr()-.5)*.7,Math.sin(a)*(1.05+cr()*.3)]});
const more=[];for(let i=0;i<7;i++){const c=Z.ice(),a=i/7*6.283+.4;c.userData.e=[Math.cos(a)*(.35+cr()*.35),(cr()-.5)*.9,Math.sin(a)*.6];c.userData.b=new T.Vector3((cr()-.5)*.7,.2,(cr()-.5)*.7);c.rotation.set(cr()*3,cr()*3,cr()*3);cup.add(c);more.push(c)}
const sp=Z.splash('#F2650F');cup.add(sp);
let P=0,sp2=0,k=1,mob=false,vh=1,vw=1,rot=0,trot=0,vel=0;S.onResize=()=>{vh=Math.tan(13*Math.PI/180)*14;vw=vh*S.camera.aspect;mob=S.w<=900;k=mob?Math.min(vh*.36,vw*.62):Math.min(vh*.58,vw*.36)};
// piece offsets when open
const off={cup:-3.5,ess:-1.55,ice:.65,esp:2.35,fr:4.6};const foc=[4.6,2.55,.75,-1.6];
S.onFrame=(t,dt)=>{sp2+=(P-sp2)*Math.min(1,dt*9);const p=sp2,o=ss(.06,.2,p)*(1-ss(.84,.93,p)),op=o>.004;
  const seg=cl((p-.2)/.62)*4,i=Math.min(3,Math.floor(seg)),f=ss(.72,1,seg-i);let fy=mix(foc[i],foc[Math.min(3,i+1)],f);fy=fy*o*ss(.12,.24,p);
  liq.visible=top.visible=base.visible=!op;ess.visible=esp.visible=op;ess.position.y=ess.userData.y+(off.ess-ess.userData.y)*o;esp.position.y=esp.userData.y+(off.esp-esp.userData.y)*o;esp.userData.m.material.color.lerpColors(c0,c1,ss(0,.35,o));ess.userData.m.material.color.lerpColors(e0,e1,o);
  ess.rotation.z=Math.sin(t*.7)*.07*o;esp.rotation.z=-Math.sin(t*.6+1)*.09*o;ess.scale.set(1+.18*o,1,1+.18*o);esp.scale.set(1+.12*o,1,1+.12*o);
  bub.forEach(b=>{const u=b.userData;b.visible=o>.3;b.position.set(Math.cos(u.a+t*.3)*u.r,u.y+Math.sin(t*u.s+u.a)*.12,Math.sin(u.a+t*.3)*u.r);b.scale.setScalar(ss(.3,1,o))});
  cubes.forEach((c,j)=>{const e=c.userData.e,b=c.userData.b;c.position.set(mix(b.x,e[0],o),mix(b.y,off.ice+e[1]+Math.sin(t+j)*.06,o),mix(b.z,e[2],o));c.rotation.x+=dt*.25*o});more.forEach((c,j)=>{const e=c.userData.e;c.visible=op;c.scale.setScalar(.2+.9*o);c.position.set(e[0],mix(.4,off.ice+e[1]+Math.sin(t*1.1+j*2)*.07,o),e[2]);c.rotation.y+=dt*.3});
  [U.dec].forEach(()=>{});const cy=off.cup*o;ch.forEach(c=>{if([liq,base,top,ess,esp,fr,sp].includes(c)||cubes.includes(c)||more.includes(c))return;c.userData.y0??=c.position.y;c.position.y=c.userData.y0+cy});
  fr.visible=o>.01;fr.position.y=mix(1.5,off.fr,o)+Math.sin(t*.8)*.06;fr.scale.setScalar(Math.max(.01,ss(0,.7,o))*1.2);fr.rotation.y=t*.25;F.forEach(([m],j)=>m.rotation.y+=dt*(.3+.1*j));
  const g=ss(.9,.985,p);sp.visible=g>.02;if(sp.visible){sp.userData.update(t,g);sp.rotation.y=t*.25}
  if(!dr)trot+=dt*.12;rot+=(trot-rot)*.09;G.rotation.set(mix(.2,.12,o),0,mix(-.1,-.05,o));cup.rotation.y=Math.sin(rot)*(o<.5&&!dr?.5:0)+(o>=.5||dr?rot*.8:0)*ss(0,1,1);
  cup.rotation.y=mix(Math.sin(t*.5)*.35,rot,Math.max(o,dg));const slam=p>.92?Math.exp(-(p-.92)*60)*.25*Math.sin((p-.92)*200):0;const z=mix(k,k*(mob?.9:1.02),o)*(1+slam);G.scale.setScalar(z);const side=op?(i%2?1:-1)*(mob?0:.3)*o:0;px+=((side*vw*(1-ss(.8,.88,p)))-px)*Math.min(1,dt*4);G.position.set(px,(mob?vh*.24:0)-fy*z+Math.sin(t)*.04+(p>.9?vh*.08:0),0)};
let px=0,dr=null,dg=0;const cv=$('.ar-cv');cv.addEventListener('pointerdown',e=>{dr=[e.clientX,trot];gsap.to({v:dg},{v:1,duration:.4,onUpdate(){dg=this.targets()[0].v}});if(dg<.05)rot=trot=Math.sin(performance.now()/2000)*.35;dr[1]=trot;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(dr)trot=dr[1]+(e.clientX-dr[0])*.012});const up=()=>dr=null;cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const sts=$$('.st');let act=-2;function show(n){if(n===act)return;act=n;sts.forEach((s,i)=>{const on=i===n;gsap.to(s,{autoAlpha:on?1:0,duration:.35,overwrite:true});if(on&&!calm){gsap.fromTo(s.firstElementChild,{y:70,rotate:i%2?5:-5},{y:0,rotate:0,duration:.8,ease:'back.out(1.7)'});gsap.fromTo(s.lastElementChild,{y:30},{y:0,duration:.7,ease:'power3.out'})}});gsap.to('.ar-fin',{autoAlpha:n===9?1:0,duration:.35});gsap.to('.ar-hi',{autoAlpha:n===-1?1:0,duration:.3})}
ScrollTrigger.create({trigger:'.ar-film',start:'top top',end:'bottom bottom',onUpdate:s=>{const p=P=s.progress;const q=ss(.05,.18,p)*(1-ss(.86,.94,p));$$('.ar-wd span').forEach((e,i)=>e.style.transform=`translateX(${(i?1:-1)*q*110}vw)`);show(p<.07?-1:p<.19?-3:p<.82?Math.min(3,Math.floor((p-.2+.02)/.62*4)):p>.93?9:-3)}});
show(-1);S.start();return S;

}
