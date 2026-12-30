/* AI receptionist + WhatsApp order/booking funnel. Exposes Mozza.order(), Mozza.chat(). Plain script, needs data.js first. */
{
const M=window.MOZZA,$=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const framed=window.parent!==window;let lastFocus=null;
const lenisStop=v=>window.lenis&&window.lenis[v?'stop':'start']();

/* ---------- WhatsApp funnel ---------- */
const DAYS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MON=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
let o,step;const fresh=()=>({kind:'',items:{},extras:{},campus:'',day:null,slot:'',name:'',people:'',note:''});
const dlg=$('<dialog class="mz-o" data-lenis-prevent aria-label="Pedido por WhatsApp"></dialog>');document.body.append(dlg);
const kinds=[['retiro','Pedir y retirar','Lo preparamos y pasás a buscarlo'],['mesa','Vengo con mi grupo','Avisanos cuántos son y a qué hora'],['evento','Café para mi evento','Contanos fecha y cantidad']];
const count=()=>Object.values(o.items).reduce((a,b)=>a+b,0);
const total=()=>{let t=0,u=false;for(const[k,n]of Object.entries(o.items)){const p=M.drink(k).price;p==null?u=true:t+=p*n}for(const[k,n]of Object.entries(o.extras))t+=n*M.extras.find(e=>e.id===k).price;return{t,u}};
const days=c=>{const r=[],n=M.now();for(let i=0;r.length<5&&i<9;i++){const d=new Date(n.getTime()+i*864e5),h=M.hours(c,d);if(!h)continue;
  const from=i?h[0]:Math.max(h[0],Math.ceil((n.getUTCHours()+n.getUTCMinutes()/60+.25)*2)/2);const s=[];for(let t=from;t<h[1];t+=.5)s.push(String(Math.floor(t)).padStart(2,'0')+':'+(t%1?'30':'00'));
  if(s.length)r.push({key:d.toISOString().slice(0,10),label:i===0?'Hoy':i===1?'Mañana':DAYS[d.getUTCDay()]+' '+d.getUTCDate()+' '+MON[d.getUTCMonth()],slots:s})}return r};
const msg=()=>{const L=['¡Hola Mozza! 👋'];if(o.name)L[0]+=` Soy ${o.name}.`;
  L.push(o.kind==='evento'?'Quiero café para un evento.':o.kind==='mesa'?`Voy con mi grupo${o.people?` (${o.people} personas)`:''}.`:'Quiero hacer un pedido para retirar.');
  const it=Object.entries(o.items);if(it.length){L.push('');it.forEach(([k,n])=>L.push(`${n} x ${M.drink(k).name}`));Object.entries(o.extras).forEach(([k,n])=>n&&L.push(`+ ${n} ${M.extras.find(e=>e.id===k).name}`));const{t,u}=total();if(t)L.push(`Total aprox.: Bs ${t}${u?' + precio en barra':''}`)}
  if(o.kind==='evento'&&o.people)L.push(`Somos ${o.people} personas.`);
  if(o.campus)L.push('',`📍 Mozza ${o.campus}`);if(o.day)L.push(`🕐 ${o.day.label}${o.slot?', '+o.slot:''}`);if(o.note)L.push('',o.note);return L.join('\n')};
const url=()=>`https://wa.me/${M.whatsapp}?text=${encodeURIComponent(msg())}`;
const ok=()=>[()=>o.kind,()=>o.kind!=='retiro'||count(),()=>o.campus&&o.day&&o.slot,()=>o.name.trim()][step]();
const op=(k,v,b,s,on)=>`<button type="button" class="mz-op" data-k="${k}" data-v="${esc(v)}" aria-pressed="${!!on}"><b>${b}</b>${s?`<small>${s}</small>`:''}</button>`;
function view(){
  const T=['¿Qué hacemos hoy?',o.kind==='retiro'?'¿Qué te preparamos?':'¿Quieren ir eligiendo?','¿Dónde y cuándo?','¿A nombre de quién?'][step];let b='';
  if(step===0)b=`<div class="mz-g one">${kinds.map(k=>op('kind',k[0],k[1],k[2],o.kind===k[0])).join('')}</div>`;
  if(step===1){const sel=Object.entries(o.items);b=(sel.length?`<div>${sel.map(([k,n])=>`<div class="mz-row"><span>${M.drink(k).name}</span><button type="button" data-k="dec" data-v="${k}" aria-label="Quitar ${M.drink(k).name}">−</button><b>${n}</b><button type="button" data-k="inc" data-v="${k}" aria-label="Agregar ${M.drink(k).name}">+</button></div>`).join('')}</div><div class="mz-slots">${M.extras.map(e=>op('extra',e.id,e.name,'+ Bs '+e.price,o.extras[e.id])).join('')}</div>`:'')+`<div class="mz-g">${M.drinks.filter(d=>!o.items[d.id]).map(d=>op('inc',d.id,d.name,M.bs(d.price))).join('')}</div>`}
  if(step===2){const c=M.campus.find(x=>x.id===o.campus);b=`<div class="mz-g">${M.campus.map(c=>op('campus',c.id,c.name,M.status(c).text,o.campus===c.id)).join('')}</div>`;if(c){const ds=days(c),d=ds.find(x=>x.key===o.day?.key);b+=`<div class="mz-slots">${ds.map(x=>op('day',x.key,x.label,'',o.day?.key===x.key)).join('')}</div>`;if(d)b+=`<div class="mz-slots">${d.slots.map(s=>op('slot',s,s,'',o.slot===s)).join('')}</div>`}}
  if(step===3)b=`<label for="mz-name">Tu nombre en el vaso<input id="mz-name" autocomplete="given-name" maxlength="24" value="${esc(o.name)}"></label>${o.kind!=='retiro'?`<label for="mz-ppl">¿Cuántas personas?<input id="mz-ppl" inputmode="numeric" maxlength="4" value="${esc(o.people)}"></label>`:''}<label for="mz-note">¿Algo más? <input id="mz-note" maxlength="140" value="${esc(o.note)}"></label>`;
  const{t,u}=total(),last=step===3;dlg.classList.toggle('mz-last',last);const st=dlg.querySelector('.mz-l')?.scrollTop||0;
  dlg.innerHTML=`<div class="mz-l"><header><h2>${T}</h2><button type="button" class="mz-x" data-k="close" aria-label="Cerrar">×</button></header><div class="mz-pr" aria-label="Paso ${step+1} de 4">${[0,1,2,3].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>${b}<div class="mz-n">${step?'<button type="button" class="s" data-k="back">Atrás</button>':''}${last?`<a class="wa" target="_blank" rel="noopener" href="${esc(url())}">Enviar por WhatsApp</a><button type="button" class="s" data-k="copy">Copiar</button>`:`<button type="button" class="p" data-k="next" ${ok()?'':'disabled'}>Seguir${step===1&&count()?` · ${t?'Bs '+t:''}${u?(t?' +':'en barra'):''}`:''}</button>`}</div></div><aside class="mz-v" aria-label="Vista previa del mensaje"><header><i>${M.logoSVG()}</i>Mozza Coffee</header><p>${esc(msg())}</p><small>${M.whatsapp?'Se abre WhatsApp con este mensaje listo.':'Demo: falta cargar el número de Mozza, así que WhatsApp te deja elegir el chat.'}</small></aside>`;
  dlg.querySelector('.mz-l').scrollTop=view.s===step?st:0;view.s=step;
}
const live=()=>{dlg.querySelector('.mz-v p').textContent=msg();const a=dlg.querySelector('.wa');if(a)a.href=url()};
dlg.addEventListener('input',e=>{const i=e.target.id;if(i==='mz-name')o.name=e.target.value;if(i==='mz-ppl')o.people=e.target.value.replace(/\D/g,'');if(i==='mz-note')o.note=e.target.value;live()});
dlg.addEventListener('click',e=>{if(e.target===dlg)return dlg.close();const wa=e.target.closest('.wa');if(wa){if(framed&&ask.bridge){e.preventDefault();parent.postMessage({mz:'open',url:wa.href},'*')}return}
  const b=e.target.closest('[data-k]');if(!b)return;const{k,v}=b.dataset;
  if(k==='close')return dlg.close();if(k==='copy'){navigator.clipboard?.writeText(msg()).then(()=>b.textContent='Copiado',()=>b.textContent='No se pudo');return}
  if(k==='kind'){o.kind=v;step=1}else if(k==='inc')o.items[v]=(o.items[v]||0)+1;else if(k==='dec'){if(--o.items[v]<1)delete o.items[v];if(!count())o.extras={}}
  else if(k==='extra')o.extras[v]?delete o.extras[v]:o.extras[v]=1;else if(k==='campus'){o.campus=v;o.day=null;o.slot=''}
  else if(k==='day'){o.day=days(M.campus.find(c=>c.id===o.campus)).find(x=>x.key===v);o.slot=''}else if(k==='slot')o.slot=v;else if(k==='next')step++;else if(k==='back')step--;
  view();dlg.querySelector(`[data-k="${k}"][data-v="${CSS.escape(v||'')}"]`)?.focus({preventScroll:true})});
dlg.addEventListener('close',()=>{lenisStop(false);lastFocus?.focus?.({preventScroll:true})});
function order(p={}){lastFocus=document.activeElement;o=fresh();step=0;if(p.drink||p.items){o.kind='retiro';(p.items||[p.drink]).forEach(d=>M.drink(d)&&(o.items[d]=(o.items[d]||0)+1));(p.extras||[]).forEach(x=>o.extras[x]=1);step=1}
  if(p.kind){o.kind=p.kind;step=1}if(p.campus)o.campus=p.campus;if(p.name)o.name=p.name;if(p.note)o.note=p.note;chat(false);view();dlg.showModal();lenisStop(true)}

/* ---------- AI receptionist ---------- */
const SYS=()=>`Sos la recepcionista virtual de Mozza Coffee, cafetería de especialidad en campus universitarios de Santa Cruz de la Sierra, Bolivia (UPSA, UCB, UPB). Hablás español cruceño con voseo, cálida, breve (máximo 3 frases), sin markdown ni listas largas. Si te escriben en otro idioma respondé en ese idioma.
Datos ciertos: Menú en Bs: ${M.drinks.map(d=>`${d.id}=${d.name} ${d.price??'(precio en barra)'}`).join('; ')}. Extras Bs 5: shot de espresso, pump de esencia, cold foam. También hay iced tea, pink lemonade, sweet matcha latte y coco chai latte (precio en barra).
Horario: lunes a viernes 8:00 a 19:00, sábado 8:00 a 12:00, domingo cerrado. UCB figura hasta las 17:00 en Google Maps. En vacaciones de la universidad puede cambiar: sugerí confirmar por Instagram @mozzacoffee.bo.
Mozza figura entre las mejores cafeterías de Bolivia 2026 (puesto 34 según su Instagram). La estrella es el Americano de Achachairú. Para quien no toma café: chai latte y chocolate.
No inventes teléfonos, direcciones, ingredientes, alérgenos ni promociones: si no sabés, decilo y ofrecé WhatsApp. No podés confirmar pedidos, solo prepararlos: el cliente los envía por WhatsApp.
Cuando la persona quiera pedir o reservar, terminá tu respuesta con una sola etiqueta: [[pedido:ids separados por coma]] o [[pedido:]] si aún no eligió. Hora actual en Santa Cruz: ${DAYS[M.now().getUTCDay()]} ${M.now().toISOString().slice(11,16)}.`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function local(q){const t=norm(q),has=(...w)=>w.some(x=>t.includes(x));
  const hits=M.drinks.filter(d=>t.includes(norm(d.short))||t.includes(norm(d.name))).sort((a,b)=>b.short.length-a.short.length);
  if(has('hora','abre','abiert','cierra','domingo','sabado'))return'De lunes a viernes de 8:00 a 19:00 y los sábados de 8:00 a 12:00. UCB suele cerrar a las 17:00. En vacaciones conviene confirmar por Instagram, @mozzacoffee.bo.';
  if(has('donde','ubica','direccion','campus','llego'))return'Estamos en tres campus de Santa Cruz: UPSA, UCB y UPB. ¿Cuál te queda más cerca?';
  if(hits.length&&has('cuanto','precio','cuesta','vale'))return`${hits[0].name}: ${hits[0].price?'Bs '+hits[0].price:'el precio te lo confirman en barra'}. ¿Te lo dejo listo para pedir? [[pedido:${hits[0].id}]]`;
  if(hits.length)return`¡Buena elección! ${hits[0].desc||'Un clásico de la barra.'} Te armo el pedido y lo mandás por WhatsApp. [[pedido:${hits[0].id}]]`;
  if(has('evento','catering','fiesta','grupo','reserv'))return'¡Nos encanta! Contame fecha, campus y cuántas personas, y lo mandamos por WhatsApp para que el equipo lo confirme. [[pedido:]]';
  if(has('no tomo cafe','sin cafe','no cafe','sin cafeina'))return'Tranqui, hay para vos: Chai Latte (Bs 20) o Chocolate (Bs 18). Los dos van geniales calentitos. [[pedido:chai]]';
  if(has('dulce','postre','caramel'))return'Para antojo dulce, el Salted Caramel Latte (Bs 25): jalea de caramelo y un toque de sal. [[pedido:caramel]]';
  if(has('frio','calor','fresco','hielo','recomend','mejor','favorit','rico'))return'Con este calor cruceño, el Americano de Achachairú con muuucho hielo. Es el favorito de la casa. [[pedido:achachairu]]';
  if(has('precio','menu','carta','cuanto','barato'))return'El espresso arranca en Bs 10, el americano en Bs 15, el flat white en Bs 18 y los lattes especiales están a Bs 25. ¿Vas por algo frío o caliente?';
  if(has('despier','sueno','examen','parcial','final','desvel'))return'Para la desvelada: Cold Brew (Bs 20) con un shot extra (Bs 5). Después nos contás cómo te fue. [[pedido:coldbrew]]';
  if(has('pedi','pedir','quiero','orden','whats'))return'¡Dale! Te abro el pedido, elegís y lo mandás por WhatsApp. [[pedido:]]';
  if(has('hola','buen','hey'))return'¡Hola! ¿Qué se te antoja hoy, algo frío o algo caliente?';
  return'Eso prefiero que te lo confirme el equipo por WhatsApp. ¿Te abro el mensaje? [[pedido:]]'}
let useClaude=null,off=false;
async function ask(hist,onText){
  const msgs=[{role:'user',content:SYS()+'\n\nRespondé al siguiente chat.'},{role:'assistant',content:'Listo.'},...hist];
  if(!framed&&window.claude?.use){useClaude??=window.claude.use('sample');const s=await Promise.race([useClaude,new Promise(r=>setTimeout(r,3500,null))]);if(s)return(await s(msgs,{onText:x=>onText(x.text),cache:false})).text}
  if(framed&&ask.bridge){const id=Math.random().toString(36).slice(2);const r=await new Promise((res)=>{const f=e=>{if(e.source!==parent||e.data?.id!==id)return;if(e.data.mz==='text')onText(e.data.text);if(e.data.mz==='done'){removeEventListener('message',f);res(e.data.text)}};addEventListener('message',f);parent.postMessage({mz:'ask',id,msgs},'*')});if(r)return r}
  if(!off&&/^https?:$/.test(location.protocol))try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist}),signal:AbortSignal.timeout(16000)});if(r.ok){const t=(await r.json()).text;if(t)return t}else if([404,405,501,503].includes(r.status))off=true}catch(e){}
  await new Promise(r=>setTimeout(r,650));return local(hist.at(-1).content)}
if(framed){addEventListener('message',e=>{if(e.source===parent&&e.data?.mz==='hub')ask.bridge=true});parent.postMessage({mz:'hello'},'*')}
const fab=$(`<button class="mz-fab" type="button" aria-expanded="false"><i>${M.logoSVG()}</i>Preguntale a Mozza</button>`);
const box=$(`<section class="mz-chat" aria-hidden="true" aria-label="Recepcionista con IA" data-lenis-prevent><div class="mz-ch">${M.logoSVG('l')}<div><b>Recepción Mozza</b><small>Asistente con IA</small></div><button class="mz-x" type="button" aria-label="Cerrar chat">×</button></div><div class="mz-log" role="log" aria-live="polite"></div><div class="mz-chips"></div><form class="mz-f"><input id="mz-chat-in" aria-label="Tu mensaje" placeholder="Escribí tu pregunta" autocomplete="off" maxlength="400"><button aria-label="Enviar">↑</button></form></section>`);
document.body.append(fab,box);const log=box.querySelector('.mz-log'),inp=box.querySelector('input'),hist=[];
const say=(t,c)=>{const m=$(`<div class="mz-m ${c}"></div>`);m.textContent=t;log.append(m);log.scrollTop=1e6;return m};
const clean=t=>t.replace(/\[\[[^\]]*\]?\]?/g,'').trim();
let busy=false;async function send(q){q=q.trim();if(!q||busy)return;busy=true;say(q,'u');hist.push({role:'user',content:q});const w=$('<div class="mz-m a w"><s></s><s></s><s></s></div>');log.append(w);log.scrollTop=1e6;let m;
  const show=t=>{w.remove();m??=say('','a');m.textContent=clean(t);log.scrollTop=1e6};let r;
  try{r=await ask(hist.slice(-12),show)}catch(e){r=e?.text||local(q)}
  show(r);hist.push({role:'assistant',content:r});const g=r.match(/\[\[pedido:([^\]]*)\]\]/);
  if(g){const ids=g[1].split(',').map(s=>s.trim()).filter(i=>M.drink(i));const b=$('<button type="button" class="mz-go">Armar pedido en WhatsApp</button>');b.onclick=()=>order(ids.length?{items:ids}:{});log.append(b);log.scrollTop=1e6}busy=false}
box.querySelector('.mz-chips').append(...['¿Qué me recomendás?','¿A qué hora abren?','No tomo café','Café para un evento'].map(t=>{const b=$('<button type="button"></button>');b.textContent=t;b.onclick=()=>send(t);return b}));
box.querySelector('form').onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value='';send(v)};
function chat(on=true){box.setAttribute('aria-hidden',!on);fab.setAttribute('aria-expanded',on);if(on){if(!log.children.length)say('¡Hola! Soy la recepción de Mozza. Te recomiendo algo, te paso horarios o te armo el pedido. ¿Qué se te antoja?','a');setTimeout(()=>matchMedia('(hover:hover)').matches&&inp.focus(),350)}}
fab.onclick=()=>chat(true);box.querySelector('.mz-x').onclick=()=>{chat(false);fab.focus()};addEventListener('keydown',e=>{if(e.key==='Escape'&&box.getAttribute('aria-hidden')==='false')chat(false)});
window.Mozza={order,chat,local};
document.addEventListener('click',e=>{const b=e.target.closest('[data-order]');if(b){e.preventDefault();const d=b.dataset.order;order(d&&M.drink(d)?{drink:d}:d?{kind:d}:{})}if(e.target.closest('[data-chat]'))chat(true)});
/* smooth scroll + shared bits */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;window.calm=calm;
if(window.gsap){if(window.ScrollTrigger)gsap.registerPlugin(ScrollTrigger);if(window.Lenis&&!calm&&!document.documentElement.hasAttribute('data-nolenis')){const l=window.lenis=new Lenis({lerp:.1,wheelMultiplier:1});l.on('scroll',()=>window.ScrollTrigger&&ScrollTrigger.update());gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0)}}
document.querySelectorAll('[data-campus]').forEach(el=>{el.innerHTML=M.campus.map(c=>{const s=M.status(c);return`<article class="cp"><h3>${c.id}</h3><p class="${s.open?'on':''}">${s.text}</p><p>Lun a vie ${c.wk[0]}:00 a ${c.wk[1]}:00<br>Sáb ${c.sa[0]}:00 a ${c.sa[1]}:00</p><div><a href="${c.map}" target="_blank" rel="noopener">Cómo llegar</a><button type="button" data-cp="${c.id}">Pedir acá</button></div></article>`}).join('');el.addEventListener('click',e=>{const b=e.target.closest('[data-cp]');if(b)order({kind:'retiro',campus:b.dataset.cp})})});
}
