/* Everything 3D is built in code: Mozza cups, drinks, fruit, ice, splashes. */
import * as T from 'three';
export {T};
const M=window.MOZZA,PI=Math.PI,TAU=PI*2;
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const vec=(...a)=>new T.Vector2(...a);

/* ---- stage ---- */
export function stage(canvas,{fov=28,z=9,y=0,shadow=false,maxDpr=2}={}){
  const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1.05;if(shadow){r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap}
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(fov,1,.1,80);camera.position.set(0,y,z);
  const env=new T.Scene();env.background=new T.Color(0x8d8d92);
  const panel=(w,h,x,y,zz,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,zz);m.lookAt(0,0,0);env.add(m)};
  panel(3,9,-6,1,3,9);panel(1.4,9,6.5,1,2,7);panel(8,5,0,8,0,5);panel(2,7,4,0,-6,6);panel(12,4,0,-7,0,.35,0x554433);panel(5,3,-1,3,8,1.6);
  const pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(env,.03).texture;scene.environmentIntensity=.75;
  const key=new T.DirectionalLight(0xfff4e6,2.1);key.position.set(-4,6,5);scene.add(key);const rim=new T.DirectionalLight(0xffffff,1.6);rim.position.set(5,3,-5);scene.add(rim);scene.add(new T.HemisphereLight(0xffffff,0xb08868,.55));
  if(shadow){key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.03}
  const S={r,scene,camera,key,rim,w:1,h:1,onResize:null,onFrame:null,visible:true};
  const size=()=>{const b=canvas.parentElement.getBoundingClientRect();if(!b.width)return;S.w=b.width;S.h=b.height;const small=b.width<720;r.setPixelRatio(Math.min(devicePixelRatio||1,small?Math.min(1.8,maxDpr):maxDpr));r.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.updateProjectionMatrix();S.onResize?.(S)};
  S.size=size;new ResizeObserver(size).observe(canvas.parentElement);
  const io=new IntersectionObserver(e=>{S.visible=e.at(-1).isIntersecting},{rootMargin:'80px'});io.observe(canvas);
  let last=0;const loop=t=>{requestAnimationFrame(loop);if(!S.visible||document.hidden)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;S.onFrame?.(t/1000,dt);r.render(scene,camera)};
  S.start=()=>{size();requestAnimationFrame(loop)};return S}

/* ---- textures ---- */
const logoPath=new Path2D(M.logo);
export function drawLogo(x,cx,cy,w,color){const s=w/M.logoVB[0];x.save();x.translate(cx-w/2,cy-M.logoVB[1]*s/2);x.scale(s,s);x.fillStyle=color;x.fill(logoPath,'evenodd');x.restore()}
/* wrap canvas: u=.5 is the logo side, u=0/1 the "Mozza para:" side */
export function wrap({color='#1C4F9E',name='',logo=true}={}){const c=cv(2048,900),x=c.getContext('2d');
  const paint=(nm=name,layer=null)=>{x.clearRect(0,0,2048,900);if(logo)drawLogo(x,1024,480,430,color);
    x.fillStyle=color;x.textAlign='center';for(const cx of[0,2048]){x.font='64px Marker';x.fillText('Mozza para:',cx,nm||layer?270:430);
      if(nm){let s=210;x.font=`${s}px Marker`;const w=x.measureText(nm).width;if(w>640)s*=640/w;x.save();x.translate(cx,480);x.rotate(-.05);x.font=`${s}px Marker`;x.fillStyle='#17141c';x.fillText(nm,0,0);x.restore()}}
    if(layer){x.drawImage(layer,-1024,0);x.drawImage(layer,1024,0)}t.needsUpdate=true};
  const t=tex(c);t.wrapS=T.RepeatWrapping;paint();document.fonts?.load('64px Marker').then(()=>paint());return{t,paint}}
function liquidTex(d,seed=3){const c=cv(1024,512),x=c.getContext('2d'),R=rng(seed);const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,d.foam);g.addColorStop(.07,d.foam);g.addColorStop(.115,d.top);g.addColorStop(.5,d.mid);g.addColorStop(1,d.bot);x.fillStyle=g;x.fillRect(0,0,1024,512);
  // marbled clouds where milk and coffee meet
  for(let i=0;i<70;i++){const X=R()*1024,Y=70+R()*300,r=20+R()*80;const q=x.createRadialGradient(X,Y,0,X,Y,r);const col=R()>.5?d.top:d.bot;q.addColorStop(0,col+'55');q.addColorStop(1,col+'00');x.fillStyle=q;x.save();x.translate(X,Y);x.scale(.5,1.7);x.translate(-X,-Y);x.fillRect(X-r,Y-r,2*r,2*r);x.restore()}
  // ice pressed against the wall
  for(let i=0;i<22;i++){const X=R()*1024,Y=60+R()*210,s=38+R()*44;x.save();x.translate(X,Y);x.rotate(R()*1.4-.7);const q=x.createLinearGradient(-s,-s,s,s);q.addColorStop(0,'rgba(255,255,255,.42)');q.addColorStop(.45,'rgba(255,255,255,.08)');q.addColorStop(1,'rgba(255,255,255,.26)');x.fillStyle=q;x.beginPath();x.roundRect(-s/2,-s/2,s,s*.92,12);x.fill();x.strokeStyle='rgba(255,255,255,.34)';x.lineWidth=2;x.stroke();x.restore()}
  for(let i=0;i<260;i++){x.fillStyle=`rgba(255,255,255,${.12+R()*.3})`;x.beginPath();x.arc(R()*1024,30+R()*R()*300,.8+R()*2.6,0,TAU);x.fill()}
  const t=tex(c);t.wrapS=T.RepeatWrapping;return t}
export function latteTex(coffee='#A9662F',milk='#FBEBD2'){const c=cv(512,512),x=c.getContext('2d');const g=x.createRadialGradient(256,256,40,256,256,256);g.addColorStop(0,coffee);g.addColorStop(.82,coffee);g.addColorStop(1,'#6d3712');x.fillStyle=g;x.fillRect(0,0,512,512);const R=rng(8);for(let i=0;i<900;i++){x.fillStyle=`rgba(${R()>.5?'255,220,170':'90,40,10'},.09)`;x.beginPath();x.arc(R()*512,R()*512,1+R()*5,0,TAU);x.fill()}
  x.strokeStyle=x.fillStyle=milk;x.lineCap='round';x.save();x.translate(256,262);
  for(let i=0;i<6;i++){const y=110-i*42,w=150-i*20;x.lineWidth=19-i*1.6;x.beginPath();x.moveTo(-w,y-34);x.quadraticCurveTo(-w*.7,y+34,0,y+14);x.quadraticCurveTo(w*.7,y+34,w,y-34);x.stroke()}
  x.beginPath();x.moveTo(0,-90);x.bezierCurveTo(-26,-150,-78,-116,-50,-74);x.quadraticCurveTo(-26,-44,0,-26);x.quadraticCurveTo(26,-44,50,-74);x.bezierCurveTo(78,-116,26,-150,0,-90);x.fill();x.strokeStyle=coffee;x.lineWidth=5;x.beginPath();x.moveTo(0,150);x.lineTo(0,-60);x.stroke();x.restore();return tex(c)}
function foamTex(d,seed=5){const c=cv(512,512),x=c.getContext('2d'),R=rng(seed);x.fillStyle=d.foam;x.fillRect(0,0,512,512);for(let i=0;i<60;i++){const X=R()*512,Y=R()*512,r=30+R()*80,q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,d.top+'88');q.addColorStop(1,d.top+'00');x.fillStyle=q;x.fillRect(X-r,Y-r,2*r,2*r)}for(let i=0;i<500;i++){x.strokeStyle=`rgba(255,255,255,${R()*.55})`;x.lineWidth=1;x.beginPath();x.arc(R()*512,R()*512,1+R()*7,0,TAU);x.stroke()}return tex(c)}

/* ---- materials ---- */
// reflections only, added over the page (keeps alpha clean on a transparent canvas)
const gloss=(rough=.06,k=2.4,side=T.FrontSide)=>{const m=new T.MeshPhysicalMaterial({color:0,roughness:rough,metalness:0,specularIntensity:1,envMapIntensity:k,transparent:true,depthWrite:false,side});m.blending=T.CustomBlending;m.blendSrc=T.OneFactor;m.blendDst=T.OneFactor;m.blendSrcAlpha=T.ZeroFactor;m.blendDstAlpha=T.OneFactor;return m};
const film=(o=.13,c=0xffffff)=>new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.25,depthWrite:false,side:T.DoubleSide});
export const iceGeo=()=>rbox(.4,.36,.38,.07);
function rbox(w,h,d,r){const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,PI/2);s.absarc(-a,b,r,PI/2,PI);s.absarc(-a,-b,r,PI,1.5*PI);s.absarc(a,-b,r,1.5*PI,TAU);const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.6,bevelSegments:4,curveSegments:5});g.center();return g}
export function ice(){const g=new T.Group(),geo=iceGeo();const a=new T.Mesh(geo,new T.MeshPhysicalMaterial({color:0xeaf6ff,transparent:true,opacity:.34,roughness:.08,clearcoat:1,envMapIntensity:1.4}));const b=new T.Mesh(geo,gloss(.05,3.2));const c=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,side:T.BackSide}));g.add(c,a,b);return g}

/* ---- cups ---- */
export function coldCup(d,{name='',color='#1668B8',lid=false,drops=true,fill=.9,seed=3}={}){
  const g=new T.Group(),H=2.4,rb=.7,rt=1.02,R=rng(seed),rad=y=>rb+(rt-rb)*((y+H/2)/H),fy=-H/2+H*fill;
  const lt=liquidTex(d,seed),lm=new T.MeshPhysicalMaterial({map:lt,emissiveMap:lt,emissive:0xffffff,emissiveIntensity:.2,roughness:.32,clearcoat:.6,clearcoatRoughness:.2});
  const y0=-H/2+.07,pts=[];const N=24;const lg=new T.CylinderGeometry(rad(fy)-.035,rad(y0)-.035,fy-y0,72,1,true,-PI);const liq=new T.Mesh(lg,lm);liq.position.y=(fy+y0)/2;g.add(liq);
  const base=new T.Mesh(new T.CircleGeometry(rad(y0)-.035,48),new T.MeshStandardMaterial({color:d.bot,roughness:.5}));base.rotation.x=PI/2;base.position.y=y0;g.add(base);
  const top=new T.Mesh(new T.CircleGeometry(rad(fy)-.035,64),new T.MeshPhysicalMaterial({map:foamTex(d,seed),roughness:.4,clearcoat:.5}));top.rotation.x=-PI/2;top.position.y=fy;g.add(top);
  const cubes=[];if(!lid)for(let i=0;i<6;i++){const c=ice(),a=i/6*TAU+R()*.5,q=i===5?.05:.5+R()*.08;c.position.set(Math.cos(a)*q,fy+.04+R()*.07,Math.sin(a)*q);c.rotation.set(R()*3,R()*3,R()*3);c.scale.setScalar(1.02+R()*.25);c.userData.y=c.position.y;c.userData.p=R()*6;cubes.push(c);g.add(c)}
  // clear plastic: thin film + reflections + rolled rim + ribs near the base
  const prof=[vec(0,-H/2),vec(rb-.03,-H/2),vec(rb,-H/2+.03)];for(let i=1;i<=N;i++){const y=-H/2+.03+(H-.03)*i/N;prof.push(vec(rad(y)+(i<4?Math.sin(i*2)*.008:0),y))}prof.push(vec(rt+.05,H/2+.005),vec(rt+.065,H/2+.035),vec(rt+.045,H/2+.06),vec(rt+.01,H/2+.05));
  const shell=new T.LatheGeometry(prof,96);const f=new T.Mesh(shell,film(.1));f.renderOrder=2;const gl=new T.Mesh(shell,gloss(.07,1.55));gl.renderOrder=4;g.add(f,gl);
  const rim=new T.Mesh(new T.TorusGeometry(rt+.035,.028,10,96),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.5,roughness:.1,clearcoat:1}));rim.rotation.x=PI/2;rim.position.y=H/2+.03;rim.renderOrder=3;g.add(rim);
  const w=wrap({color,name});const dec=new T.Mesh(new T.CylinderGeometry(rt+.006,rb+.006,H,96,1,true,-PI),new T.MeshStandardMaterial({map:w.t,transparent:true,roughness:.35,depthWrite:false}));dec.renderOrder=3;g.add(dec);
  if(drops){const n=150,im=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.3,roughness:.02,clearcoat:1,envMapIntensity:2}),n),m=new T.Matrix4(),q=new T.Quaternion(),s=new T.Vector3(),p=new T.Vector3();for(let i=0;i<n;i++){const a=R()*TAU,y=-H/2+.1+R()*(H-.4),r=rad(y)+.004,k=.008+R()*R()*.026;p.set(Math.sin(a)*r,y,Math.cos(a)*r);q.setFromAxisAngle(new T.Vector3(0,1,0),a);s.set(k,k*(1.1+R()*.9),k*.55);im.setMatrixAt(i,m.compose(p,q,s))}im.renderOrder=5;g.add(im)}
  if(lid){const L=new T.LatheGeometry([vec(0,.1),vec(.78,.1),vec(.84,.17),vec(.96,.17),vec(1.04,.08),vec(1.1,.07),vec(1.1,-.04)],80),a=new T.Mesh(L,film(.3)),b=new T.Mesh(L,gloss(.08,2.6,T.DoubleSide));const sp=new T.CylinderGeometry(.2,.26,.16,32),s1=new T.Mesh(sp,film(.3)),s2=new T.Mesh(sp,gloss(.08,2.6));for(const m of[s1,s2])m.position.set(0,.22,-.6);const lg=new T.Group();lg.add(a,b,s1,s2);lg.position.y=H/2+.03;g.add(lg)}
  g.userData={wrap:w,cubes,H,top,dec,liq};return g}
export function hotCup({name='',color='#1D3F94',H=2.2,rb=.66,rt=.94,coffee='#A9662F',milk,art=true,logo=true,lid=false}={}){
  const g=new T.Group(),paper=new T.MeshStandardMaterial({color:0xfdfbf7,roughness:.62});
  const body=new T.Mesh(new T.CylinderGeometry(rt,rb,H,96,1,true),paper);body.castShadow=body.receiveShadow=true;g.add(body);
  const inn=new T.Mesh(new T.CylinderGeometry(rt-.025,rb-.02,H,72,1,true),new T.MeshStandardMaterial({color:0xf3ece1,roughness:.7,side:T.BackSide}));g.add(inn);
  const bt=new T.Mesh(new T.CircleGeometry(rb,48),paper);bt.rotation.x=PI/2;bt.position.y=-H/2+.03;g.add(bt);
  const rim=new T.Mesh(new T.TorusGeometry(rt,.036,12,96),paper);rim.rotation.x=PI/2;rim.position.y=H/2;rim.castShadow=true;g.add(rim);
  const fy=H/2-.13,r=rb+(rt-rb)*((fy+H/2)/H)-.024;const top=new T.Mesh(new T.CircleGeometry(r,64),new T.MeshPhysicalMaterial(art?{map:latteTex(coffee,milk),roughness:.35,clearcoat:.35}:{color:coffee,roughness:.38,clearcoat:.25,envMapIntensity:.6}));top.rotation.x=-PI/2;top.position.y=fy;top.receiveShadow=true;g.add(top);
  const w=wrap({color,name,logo});const dec=new T.Mesh(new T.CylinderGeometry(rt+.004,rb+.004,H,96,1,true,-PI),new T.MeshStandardMaterial({map:w.t,transparent:true,roughness:.6,depthWrite:false}));g.add(dec);
  if(lid){const l=new T.Mesh(new T.LatheGeometry([vec(0,.12),vec(.7,.12),vec(.76,.24),vec(.86,.24),vec(.93,.1),vec(1.0,.06),vec(1.0,-.06)],80),new T.MeshStandardMaterial({color:0xffffff,roughness:.35,side:T.DoubleSide}));l.position.y=H/2;g.add(l)}
  g.userData={wrap:w,H,top,dec,cubes:[]};return g}

/* ---- ingredients ---- */
function skin(base,spot,seed){const c=cv(512,256),x=c.getContext('2d'),R=rng(seed);x.fillStyle=base;x.fillRect(0,0,512,256);for(let i=0;i<60;i++){const X=R()*512,Y=R()*256,r=20+R()*60,q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,spot+'50');q.addColorStop(1,spot+'00');x.fillStyle=q;x.fillRect(X-r,Y-r,2*r,2*r)}for(let i=0;i<700;i++){x.fillStyle=R()>.5?'rgba(120,45,0,.16)':'rgba(255,230,170,.2)';x.beginPath();x.arc(R()*512,R()*256,.5+R()*1.3,0,TAU);x.fill()}return tex(c)}
const once={};const memo=(k,f)=>once[k]??=f();
export function achachairu(){const p=[];for(let i=0;i<=30;i++){const a=i/30*PI;p.push(vec(Math.sin(a)*.4*(1+.05*Math.cos(a)),-Math.cos(a)*.52-(i<3?(3-i)*.025:0)))}const g=new T.Group();g.add(new T.Mesh(memo('ag',()=>new T.LatheGeometry(p,40)),memo('am',()=>new T.MeshPhysicalMaterial({map:skin('#F27A17','#FFB23E',4),roughness:.42,clearcoat:.35,clearcoatRoughness:.4}))));const s=new T.Mesh(new T.CylinderGeometry(.03,.045,.14,8),new T.MeshStandardMaterial({color:0x6b5a24,roughness:.9}));s.position.y=.56;g.add(s);return g}
export function achaHalf(){const g=new T.Group();const h=new T.Mesh(new T.SphereGeometry(.42,40,20,0,TAU,PI/2,PI/2),memo('am2',()=>new T.MeshPhysicalMaterial({map:skin('#F27A17','#FFB23E',6),roughness:.42,clearcoat:.3})));h.scale.y=1.15;g.add(h);
  const c=cv(256,256),x=c.getContext('2d');x.fillStyle='#F48A25';x.fillRect(0,0,256,256);x.fillStyle='#FBC27A';x.beginPath();x.arc(128,128,119,0,TAU);x.fill();const face=new T.Mesh(new T.CircleGeometry(.42,40),new T.MeshStandardMaterial({map:tex(c),roughness:.6}));face.rotation.x=-PI/2;g.add(face);
  const pulp=new T.Mesh(new T.SphereGeometry(.33,32,16),new T.MeshPhysicalMaterial({color:0xfffaf0,roughness:.28,clearcoat:.9,emissive:0xfff0d8,emissiveIntensity:.18}));pulp.scale.y=.42;pulp.position.y=.02;g.add(pulp);const seed=new T.Mesh(new T.SphereGeometry(.13,24,12),new T.MeshPhysicalMaterial({color:0x7a4a22,roughness:.4,clearcoat:.5}));seed.scale.set(.8,.55,1.35);seed.position.y=.12;g.add(seed);return g}
export function bean(){const geo=memo('bg',()=>{const g=new T.SphereGeometry(.27,72,48),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const w=x+Math.sin(y*11)*.022,k=z>0?Math.exp(-w*w/.0006):0;y*=1.32;x*=1.02;if(z>0)z=z*.5-.075*k*Math.min(1,z*9);p.setXYZ(i,x,y,z);const q=new T.Color('#6E3516').lerp(new T.Color('#2a1006'),k*.9);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g});return new T.Mesh(geo,memo('bm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,clearcoat:.4,clearcoatRoughness:.35})))}
export function pumpkin(){const g=new T.Group(),geo=memo('pg',()=>{const g=new T.SphereGeometry(.5,80,32),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=.84+.16*Math.pow(Math.abs(Math.cos(a*5)),.55),r=Math.hypot(x,z)*2,dip=y>0?-.13*(1-r)*(1-r):.1*(1-r)*(1-r);p.setXYZ(i,x*k*1.12,y*.8+dip,z*k*1.12);const q=new T.Color('#C9520E').lerp(new T.Color('#F08A24'),(k-.84)/.16);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g});g.add(new T.Mesh(geo,memo('pm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.45,clearcoat:.3}))));const cu=new T.CatmullRomCurve3([[0,.25,0],[.01,.38,0],[.05,.5,.02],[.14,.56,.03]].map(a=>new T.Vector3(...a)));g.add(new T.Mesh(new T.TubeGeometry(cu,12,.055,7),new T.MeshStandardMaterial({color:0x6d7434,roughness:.9})));return g}
export function cinnamon(){const s=new T.Shape(),n=60,P=[];for(let i=0;i<=n;i++){const a=i/n*TAU*1.35;P.push([Math.cos(a)*(.05+.09*i/n),Math.sin(a)*(.05+.09*i/n)])}const Q=P.map(([x,y])=>{const r=Math.hypot(x,y);return[x*(1+.022/r),y*(1+.022/r)]}).reverse();[...P,...Q].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new T.ExtrudeGeometry(s,{depth:1.1,bevelEnabled:false,steps:1});g.center();return new T.Mesh(g,new T.MeshStandardMaterial({map:memo('ct',()=>{const t=skin('#9A5223','#C67F42',9);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,1);return t}),roughness:.8,side:T.DoubleSide}))}
export function leaf(c1='#4f8f2a'){const w=16,h=26,g=new T.PlaneGeometry(1,1,w,h),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,wd=.24*Math.pow(Math.sin(PI*Math.pow(v,.8)),.8),x=u*wd;p.setXYZ(i,x,(v-.5)*1.15,Math.abs(u)*wd*.45-Math.sin(v*PI)*.16+Math.sin(v*22+Math.abs(u)*3)*.008);const q=new T.Color(c1).lerp(new T.Color('#b8d860'),Math.exp(-Math.abs(u)*9)*.6+v*.15);c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return new T.Mesh(g,new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.4,clearcoat:.4}))}
export function caramel(){const m=new T.Mesh(memo('cg',()=>rbox(.5,.4,.5,.07)),memo('cm',()=>new T.MeshPhysicalMaterial({color:0xC26A14,roughness:.18,clearcoat:1,emissive:0x8a3a00,emissiveIntensity:.35})));const g=new T.Group();g.add(m);const R=rng(3),s=new T.MeshStandardMaterial({color:0xffffff,roughness:.3});for(let i=0;i<12;i++){const b=new T.Mesh(new T.BoxGeometry(.035,.035,.035),s);b.position.set((R()-.5)*.42,.21,(R()-.5)*.42);b.rotation.set(R(),R(),R());g.add(b)}return g}
/* liquid ribbon that wraps the cup, alive */
export function splash(color,{turns=1.15,r0=1.15,r1=1.75,y0=-1.1,y1=1.25,thick=.17}={}){const N=130,K=14,g=new T.BufferGeometry(),pos=new Float32Array((N+1)*(K+1)*3),idx=[];for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j,b=a+K+1;idx.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);
  const mat=new T.MeshPhysicalMaterial({color,roughness:.12,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide,envMapIntensity:1.2});const m=new T.Mesh(g,mat);m.frustumCulled=false;const grp=new T.Group();grp.add(m);const dr=[];const R=rng(11),sg=new T.SphereGeometry(1,16,12);for(let i=0;i<9;i++){const d=new T.Mesh(sg,mat);d.userData={t:.74+R()*.34,o:R()*6,r:R()*.45,s:.035+R()*.07};dr.push(d);grp.add(d)}
  const P=new T.Vector3(),Q=new T.Vector3(),tan=new T.Vector3(),up=new T.Vector3(),side=new T.Vector3();
  const at=(t,tm,o)=>{const a=-.6+t*TAU*turns,r=r0+(r1-r0)*Math.pow(t,1.6)+Math.sin(t*9+tm*1.3)*.05,y=y0+(y1-y0)*Math.pow(t,1.25)+Math.sin(t*7-tm*1.7)*.07;return o.set(Math.sin(a)*r,y,Math.cos(a)*r)};
  grp.userData.update=(tm,grow=1)=>{for(let i=0;i<=N;i++){const t=i/N*grow;at(t,tm,P);at(t+.004,tm,Q);tan.subVectors(Q,P).normalize();side.set(P.x,0,P.z).normalize();up.crossVectors(tan,side).normalize();const e=i/N,w=Math.pow(Math.sin(PI*Math.min(1,e*.97+.015)),.7)*(1+.35*Math.sin(e*17-tm*2.2)+.2*Math.sin(e*31+tm))*Math.min(1,grow*2),tw=thick*w;for(let j=0;j<=K;j++){const a=j/K*TAU,cx=Math.cos(a)*tw*.42,cy=Math.sin(a)*tw*1.25,k=(i*(K+1)+j)*3;pos[k]=P.x+side.x*cx+up.x*cy;pos[k+1]=P.y+side.y*cx+up.y*cy;pos[k+2]=P.z+side.z*cx+up.z*cy}}g.attributes.position.needsUpdate=true;g.computeVertexNormals();
    dr.forEach(d=>{const u=d.userData;at(Math.min(1.08,u.t)*grow,tm,P);const f=.5+.5*Math.sin(tm*.9+u.o);d.position.copy(P).multiplyScalar(1+u.r*.35);d.position.y+=u.r*.8*f;d.scale.setScalar(u.s*grow)})};grp.userData.mat=mat;grp.userData.update(0,1);return grp}
export const parts={achachairu,achaHalf,bean,pumpkin,cinnamon,leaf,caramel,ice};
/* drink id -> cup + what floats around it */
export const recipe={achachairu:{ing:['achachairu','achaHalf','ice','achachairu','leaf','achaHalf','ice'],splash:'#F58A3C',cup:'#1668B8'},pumpkin:{ing:['pumpkin','cinnamon','bean','pumpkin','cinnamon','leaf','bean'],splash:'#F6DDB8',cup:'#1D3FA0'},coldbrew:{ing:['bean','ice','bean','ice','bean','ice','bean'],splash:'#3A1408',cup:'#8FC4F5'},matcha:{ing:['leaf','ice','leaf','leaf','ice','leaf','leaf'],splash:'#8DB43A',cup:'#1668B8'},caramel:{ing:['caramel','bean','caramel','ice','caramel','bean','caramel'],splash:'#C8761E',cup:'#1D3FA0'},flatwhite:{ing:['bean','bean','bean','bean','bean','bean','bean'],splash:'#FFF3E0',cup:'#1D3F94'}};
export function drinkCup(id,opt={}){const d=M.drink(id);return d.kind==='hot'?hotCup({color:recipe[id]?.cup,...opt}):coldCup(d,{color:recipe[id]?.cup,...opt})}
export function dispose(o){o.traverse(m=>{if(m.isMesh){m.geometry.dispose?.();const q=[].concat(m.material);q.forEach(x=>{if(!Object.values(once).includes(x)){x.map?.dispose();x.dispose()}})}})}
