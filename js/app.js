const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- JOURNEY ---------- */
const STOPS = [
  { at:68,  title:'MY PORTFOLIO', sub:'EXPLORE MY CREATIVE WORK', btn:'EXPLORE PORTFOLIO', view:'portfolio' },
  { at:158, title:"LET'S CONNECT", sub:'CONTACT ME', btn:'CONTACT ME', view:'contact' },
  { at:248, title:'MY RESUME', sub:'GET TO KNOW ME', btn:'VIEW RESUME', view:'resume' },
  { at:338, title:'THANK YOU', sub:'FOR EXPLORING MY CREATIVE WORLD. · KRISHNA SAVAJ · GRAPHIC DESIGNER', btn:'RESTART JOURNEY' }
];
// IDLE, DRIVING, APPROACHING_STOP, STOPPED, EXPLORING, CONTINUING, FINISHED
const MOVING=['DRIVING','CONTINUING','APPROACHING_STOP'];
let state='IDLE', before='IDLE', dist=0, speed=0, next=0, braking=false, atStop=false;
try { const s = JSON.parse(sessionStorage.getItem('ks')); if (s) ({dist,next,state,atStop} = s); } catch(e){}
const save = () => { try { sessionStorage.setItem('ks', JSON.stringify({dist,next,atStop,state: state==='EXPLORING'?before:state})); } catch(e){} };

function drive() {
  if (state==='EXPLORING' || MOVING.includes(state)) { braking=false; return; }
  if (atStop) { if (next<STOPS.length-1) next++; atStop=false; state='CONTINUING'; } else state='DRIVING';
  if (!muted) { ensureAudio(); setSound(true); }
  braking=false; $('#hero').hidden=true; $('#sign').hidden=true;
  if (!World.ok) { if (lapping()) { next=0; dist=0; } arrive(); }
}
// Thank You pachi: car aagal jay, pachi fari My Portfolio taraf
const END=STOPS[STOPS.length-1].at, WARP=END+38;
const lapping = () => next===STOPS.length-1 && !atStop && dist>=END;
function newLap() {
  dist=0; next=0; save();
  gsap.fromTo('#warp',{opacity:1},{opacity:0,duration:.9});
}
function stop() { if (MOVING.includes(state)) braking=true; }
function arrive() {
  dist=STOPS[next].at; speed=0; braking=false; atStop=true;
  state = next===STOPS.length-1 ? 'FINISHED' : 'STOPPED';
  showSign(); save(); horn();
}
function showSign() {
  const s=STOPS[next], end=next===STOPS.length-1;
  $('#signNo').textContent = end ? 'FINAL DESTINATION' : 'STOP 0'+(next+1);
  $('#signTitle').textContent=s.title; $('#signSub').textContent=s.sub;
  $('#signExplore').textContent=s.btn;
  $('#signExplore').onclick = () => end ? restart() : openView(s.view);
  $('#signNext').hidden=false; $('#sign').hidden=false;
  gsap.from('#sign',{opacity:0,duration:.5});
}
function restart() {
  closePanel(); $('#warp').style.opacity=0; state='IDLE'; dist=speed=next=0; braking=atStop=false;
  $('#sign').hidden=true; $('#hero').hidden=false; save();
}
function jump(i) { closePanel(); $('#warp').style.opacity=0; next=i; $('#hero').hidden=true; arrive(); }

let prev=performance.now();
function loop(now) {
  const dt=Math.min((now-prev)/1000,.05); prev=now;
  if (MOVING.includes(state)) {
    const lap = lapping();
    const left = lap ? Infinity : STOPS[next].at-dist;
    let target = 16;
    if (left<22) { state='APPROACHING_STOP'; target=Math.max(1.5, left*.7); }
    if (braking) target=0;
    speed += Math.max(-22*dt, Math.min(7*dt, target-speed));
    dist += speed*dt;
    if (lap) $('#warp').style.opacity=Math.max(0,Math.min(1,(dist-WARP+14)/14));
    if (lap && dist>=WARP) newLap();
    else if (!lap && dist>=STOPS[next].at-.05) arrive();
    else if (braking && speed<=.01) { speed=0; braking=false; state='IDLE'; save(); }
  }
  World.update(dist, braking || state==='APPROACHING_STOP' || speed===0, now/1000);
  $('#car').style.left = `calc(${Math.min(dist,END)/END*100}% - 6px)`;
  if ($('#panel').hidden) $('#progress').style.width = Math.min(dist,END)/END*100+'%';
  hum(); music();
  requestAnimationFrame(loop);
}

/* ---------- PANEL VIEWS (history stack = BACK button) ---------- */
let stack=[];
function openView(view, arg, fromNav) {
  if (state!=='EXPLORING') { before=MOVING.includes(state)?'IDLE':state; state='EXPLORING'; speed=0; }
  if (fromNav) stack=[];
  stack.push([view,arg]); render();
}
function render() {
  const [view,arg]=stack[stack.length-1];
  $('#content').innerHTML = VIEWS[view](arg);
  $('#panel').hidden=false; $('#panel').scrollTop=0;
  $('#back').style.visibility = stack.length>1 ? 'visible':'hidden';
  if (view==='playground') Playground.init();
  FX.enter(view);
  if (view==='resume') gsap.from('.skill i',{scaleX:0,duration:1,stagger:.06});
}
function closePanel() {
  if ($('#panel').hidden) return;
  FX.leave(); $('#light').hidden=true;
  $('#panel').hidden=true; stack=[]; state=before;
}

const OLD = {'product-design':'product-packaging','packaging-design':'product-packaging',mockup:'product-packaging','gujarati-post':'advertisement',catalogue:'printing-media',brochure:'printing-media',standee:'banner-standee'};
const catOf = (sw,c) => SOFTWARE[sw].cats.find(x=>x[0]===c);
const catProjects = (sw,c) => PROJECTS.filter(p=>p.software===sw && (p.category===c || (!catOf(sw,p.category) && OLD[p.category]===c)));
const slots = (sw,c) => { // upload na hoy tya khali slot
  const [,title,,,,n=3,subs]=catOf(sw,c), list=catProjects(sw,c);
  const empty=Array.from({length:Math.max(0,n-list.length)},(_,i)=>{ const k=list.length+i; return {empty:true,title:`${subs?subs[k%subs.length]:title} · Slot ${k+1}`}; });
  return list.concat(empty);
};
const SKILLS=['Adobe Photoshop','CorelDRAW','Adobe Illustrator','Graphic Design','Social Media Design','Advertisement Design','Typography','Packaging Design','Print Design','Creative Composition'];
const skillList = () => SKILLS.map(s=>`<div class="skill">${s}<i></i></div>`).join('');
const about = `<p class="muted">I am a passionate Graphic Designer and Visual Creator who turns a simple idea into a visual that people notice and remember.<br><br>I specialize in creating advertisements, branding, social media creatives, posters, packaging designs and print media.<br><br>My goal is to create unique, meaningful and visually engaging designs.</p>`;
const link = (label,url) => url ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : `<span class="btn ghost">${label}: COMING SOON</span>`;
const contacts = () => [
  link(CONFIG.phone ? '📞 '+CONFIG.phone.replace(/^\+91(\d{5})(\d{5})$/,'+91 $1 $2') : 'CALL', CONFIG.phone && 'tel:'+CONFIG.phone.replace(/[^\d+]/g,'')),
  link(CONFIG.whatsapp ? '💬 WHATSAPP' : 'WHATSAPP',CONFIG.whatsapp && 'https://wa.me/'+CONFIG.whatsapp.replace(/\D/g,'')),
  link(CONFIG.email ? '✉️ '+CONFIG.email : 'EMAIL',CONFIG.email && 'mailto:'+CONFIG.email)].join(' ');
const lines = a => a.length ? a.map(x=>`<p class="muted">${esc(x)}</p>`).join('') : '<p class="muted">Details coming soon.</p>';

// Upar farti 3D ring: software na badha post, click karo to te post khule
const ring = sw => {
  const items=[]; SOFTWARE[sw].cats.forEach(([id,t])=>catProjects(sw,id).forEach((p,i)=>items.push({k:`${sw}/${id}/${i}`,p,t})));
  if(!items.length) return '';
  return `<div class="ringwrap"><div class="ring" style="--n:${items.length}">${items.map((o,i)=>
    `<button class="ringitem" style="--k:${i}" data-go="project" data-arg="${o.k}" title="${esc(o.p.title)} · ${esc(o.t)}"><img loading="lazy" src="${esc(o.p.thumbnail||o.p.image||(o.p.frames||[])[0]||o.p.animation||'')}" alt="${esc(o.p.title)}"><span>${esc(o.t)}</span></button>`).join('')}</div></div>
  <p class="muted ringhint">Koi pan post par click karo. Niche folder ma pan badhi design che.</p>`;
};

const VIEWS = {
  portfolio: () => `<h2>MY PORTFOLIO</h2><div class="grid software">${Object.entries(SOFTWARE).map(([k,s])=>
    `<button class="card soft" data-go="software" data-arg="${k}"><span class="icon">${s.icon}</span><strong>${s.name.toUpperCase()}</strong><span class="muted">${s.cats.length} categories</span></button>`).join('')}</div>
    <h3>The Creative Universe</h3>${FX.universe()}`,
  software: sw => `<h2>${SOFTWARE[sw].name}</h2>${ring(sw)}<h3>📁 Folders</h3><div class="grid">${SOFTWARE[sw].cats.map(([id,t,d],i)=>
    `<button class="card reveal" data-go="gallery" data-arg="${sw}/${id}"><small>${String(i+1).padStart(2,'0')}</small><strong>${t}</strong><span class="muted">${d}</span></button>`).join('')}</div>`,
  gallery: key => { const [sw,c]=key.split('/'), [,t,d,fx]=catOf(sw,c);
    return `<h2>${t}</h2><p class="muted">${d}</p><div class="grid fx-${fx}">${slots(sw,c).map((p,i)=>
      `<button class="card reveal" style="--i:${i}" data-go="project" data-arg="${key}/${i}">${FX.art(p,fx)}<small>${String(i+1).padStart(2,'0')}</small><strong>${esc(p.title)}</strong></button>`).join('')}</div>`; },
  project: key => { const [sw,c,i]=key.split('/'), list=slots(sw,c), n=+i, p=list[n], [,t,,fx,mock]=catOf(sw,c);
    const nav = (d,l) => `<button class="btn ghost" data-swap="${sw}/${c}/${(n+d+list.length)%list.length}">${l}</button>`;
    return `<h2>${esc(p.title)}</h2><small>${t} · ${String(n+1).padStart(2,'0')}</small>
    <div class="stage fx-${fx}">${FX.stage(p,fx)}</div>
    ${mock?`<h3>3D mockup preview · drag to rotate</h3>${FX.mockup(p,mock)}`:''}
    ${p.mockup?`<h3>Mockup presentation</h3><img class="preview" data-full="${esc(p.mockup)}" src="${esc(p.mockup)}" alt="Mockup">`:''}
    <p class="muted">${esc(p.description||'')}</p><h3>Software</h3><p>${esc(p.tools||SOFTWARE[sw].name)}</p>
    <h3>Dimensions</h3><p>${esc(p.dimensions||'—')}</p>
    <div>${nav(-1,'← PREVIOUS')} ${nav(1,'NEXT →')} <button class="btn ghost" data-go="gallery" data-arg="${sw}/${c}">📁 ${esc(t)} FOLDER</button></div><h3>Related designs</h3><div class="grid">${list.map((r,j)=>j===n?'':
      `<button class="card" data-swap="${sw}/${c}/${j}">${esc(r.title)}</button>`).join('')}</div>`; },
  about: () => `<h2>ABOUT ME</h2><h3>Krishna Savaj · Graphic Designer &amp; Visual Creator</h3>${about}<h3>"Turning ideas into creative visuals."</h3>`,
  contact: () => `<h2>LET'S CREATE SOMETHING AMAZING.</h2><p class="muted">Have a creative project in mind? Let's work together.</p><div>${contacts()}</div>`,
  resume: () => `<h2>MY RESUME</h2><h3>01 Personal Profile</h3><p>Krishna Savaj · Graphic Designer</p><h3>02 About Me</h3>${about}
    <h3>03 Education</h3>${lines(CONFIG.education)}<h3>04 Graphic Design Skills</h3>${skillList()}
    <h3>05 Software Knowledge</h3><p>Adobe Photoshop · CorelDRAW · Adobe Illustrator</p>
    <h3>06 Experience / Projects</h3>${lines(CONFIG.experience)}<h3>07 Contact Details</h3><div>${contacts()}</div>
    <div>${CONFIG.resumePdf?`<a class="btn" href="${esc(CONFIG.resumePdf)}" download>DOWNLOAD RESUME PDF</a>`:'<span class="btn ghost">RESUME PDF: COMING SOON</span>'}</div>`,
  playground: () => Playground.view()
};

/* ---------- LIGHTBOX ---------- */
let imgs=[], at=0;
const showImg = i => { at=(i+imgs.length)%imgs.length; $('#limg').src=imgs[at].src; $('#limg').alt=imgs[at].title; $('#light').hidden=false; gsap.fromTo('#limg',{opacity:0,scale:.92},{opacity:1,scale:1,duration:.35}); };

/* ---------- SOUND ---------- */
let audio, osc, osc2, filt, gain, soundOn=false, muted=false;
function ensureAudio() {
  if (!audio) {
    audio=new (window.AudioContext||window.webkitAudioContext)();
    osc=audio.createOscillator(); osc2=audio.createOscillator(); filt=audio.createBiquadFilter(); gain=audio.createGain();
    osc.type='sawtooth'; osc2.type='square'; filt.type='lowpass'; gain.gain.value=0;
    osc.connect(filt); osc2.connect(filt); filt.connect(gain).connect(audio.destination); osc.start(); osc2.start();
  }
  if (audio.state==='suspended') audio.resume();
}
// Tamari potani mp3 (CONFIG.musicFile): gadi chale tyare vage, ubhi rahe tyare band
let song=null;
if (CONFIG.musicFile) { song=new Audio(CONFIG.musicFile); song.loop=true; song.volume=0; }
function setSound(on) { soundOn=on; $('#sound').textContent='SOUND: '+(on?'ON':'OFF'); }
// engine awaz: gati sathe vadhe, ubhi hoy tyare band
function hum() {
  if (!audio) return;
  const run = soundOn && speed>0.05, t=audio.currentTime;
  osc.frequency.setTargetAtTime(38+speed*5.5,t,.08); osc2.frequency.setTargetAtTime(19+speed*2.7,t,.08);
  filt.frequency.setTargetAtTime(160+speed*38,t,.1);
  gain.gain.setTargetAtTime(run ? .035+speed*.0016 : 0,t,.15);
}
function music() {
  if (!song) return;
  const want = soundOn && speed>0.05 ? .55 : 0;
  song.volume = Math.max(0, Math.min(1, song.volume + Math.sign(want-song.volume)*Math.min(.02,Math.abs(want-song.volume))));
  if (want>0 && song.paused) song.play().catch(()=>{});
  else if (song.volume<=.001 && !song.paused) song.pause();
}
// horn: be var "pee-pee"
function horn() {
  if (!soundOn || !audio) return;
  const t=audio.currentTime, g=audio.createGain(), f=audio.createBiquadFilter();
  f.type='bandpass'; f.frequency.value=900; f.Q.value=.6; g.gain.value=0; g.connect(f).connect(audio.destination);
  for (const hz of [415,523]) { const o=audio.createOscillator(); o.type='sawtooth'; o.frequency.value=hz; o.connect(g); o.start(t); o.stop(t+.85); }
  for (const st of [0,.4]) { g.gain.setTargetAtTime(.16,t+st,.012); g.gain.setTargetAtTime(0,t+st+.27,.015); }
}
function blip() { if (!soundOn) return; const o=audio.createOscillator(), g=audio.createGain(); o.frequency.value=660; g.gain.setValueAtTime(.04,audio.currentTime); g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.08); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+.09); }

/* ---------- EVENTS ---------- */
document.addEventListener('click', e => {
  const b=e.target.closest('button,[data-full]'); if (!b) return;
  const d=b.dataset;
  if (d.act) ({drive,stop,restart,horn:()=>{ ensureAudio(); if (!soundOn && !muted) setSound(true); horn(); }})[d.act]();
  if (d.open) openView(d.open,null,true);
  if (d.go) openView(d.go,d.arg);
  if (d.swap) { stack[stack.length-1]=['project',d.swap]; render(); }
  if (d.full) {
    const [sw,c]=stack[stack.length-1][1].split('/');
    imgs=catProjects(sw,c).flatMap(p=>[p.image,p.mockup].filter(Boolean).map(src=>({src,title:p.title})));
    showImg(Math.max(0,imgs.findIndex(x=>x.src===d.full)));
  }
  if (b.closest('nav') && b.id!=='sound') $('nav').classList.remove('open');
});
$('#burger').onclick=()=>$('nav').classList.toggle('open');
$('#back').onclick=()=>{ stack.pop(); render(); };
$('#close').onclick=closePanel;
$('#signNext').onclick=drive;
$('#top').onclick=()=>$('#panel').scrollTo({top:0,behavior:'smooth'});
$('#lx').onclick=()=>$('#light').hidden=true;
$('#lp').onclick=()=>showImg(at-1);
$('#ln').onclick=()=>showImg(at+1);
$('#sound').onclick=()=>{
  ensureAudio(); muted=soundOn; setSound(!soundOn); if (soundOn) horn();
};
$('#panel').addEventListener('scroll',()=>{ const p=$('#panel'); $('#progress').style.width=p.scrollTop/Math.max(1,p.scrollHeight-p.clientHeight)*100+'%'; });
document.addEventListener('submit',e=>{
  e.preventDefault();
  const f=new FormData(e.target), text=`Name: ${f.get('name')}\nEmail: ${f.get('from')}\n\n${f.get('msg')}`;
  if (CONFIG.email) location.href=`mailto:${CONFIG.email}?subject=Portfolio%20enquiry&body=${encodeURIComponent(text)}`;
  else if (CONFIG.whatsapp) window.open(`https://wa.me/${CONFIG.whatsapp.replace(/\D/g,'')}?text=${encodeURIComponent(text)}`,'_blank');
  $('#note').textContent = CONFIG.email||CONFIG.whatsapp ? 'Your message is ready. Press send in the app that opens.' : 'The contact form is not connected yet. Message was not sent.';
});
document.addEventListener('keydown',e=>{
  if (!$('#light').hidden) { if(e.key==='Escape')$('#light').hidden=true; if(e.key==='ArrowLeft')showImg(at-1); if(e.key==='ArrowRight')showImg(at+1); return; }
  if (!$('#panel').hidden) { if(e.key==='Escape')closePanel(); return; }
  const k=e.key.toLowerCase();
  if (k==='w'||k==='arrowup') { e.preventDefault(); drive(); }
  if (k==='s'||k==='arrowdown') { e.preventDefault(); stop(); }
  if (k==='h') { if (!audio) ensureAudio(); if (!soundOn && !muted) setSound(true); horn(); }
});
document.addEventListener('pointermove',e=>{
  $('#cursor').style.left=e.clientX+'px'; $('#cursor').style.top=e.clientY+'px';
  World.mouse(e.clientX/innerWidth-.5, e.clientY/innerHeight-.5);
  const c=e.target.closest('.card');
  document.querySelectorAll('.card').forEach(x=>{ if(x!==c) x.style.transform=''; });
  if (c) { const r=c.getBoundingClientRect(); c.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${(.5-(e.clientY-r.top)/r.height)*8}deg)`; }
});

STOPS.slice(0,3).forEach((s,i)=>{ const b=document.createElement('button'); b.style.left=`calc(${s.at/338*100}% - 5px)`; b.title=s.title; b.setAttribute('aria-label','Go to '+s.title); b.onclick=()=>jump(i); $('#map').appendChild(b); });
if (dist>0) $('#hero').hidden=true;
if (atStop) { state = next===STOPS.length-1?'FINISHED':'STOPPED'; showSign(); } else state='IDLE';
let day=false;
try { day = localStorage.getItem('ksDay')==='1'; } catch(e){}
function setMode() {
  document.body.classList.toggle('day',day); World.setDay(day);
  $('#mode').textContent = day ? '🌙 NIGHT' : '☀️ DAY';
}
$('#mode').onclick=()=>{ day=!day; setMode(); try { localStorage.setItem('ksDay',day?'1':'0'); } catch(e){} };
setMode();
FX.intro(dist>0);
requestAnimationFrame(loop);

// Hero: mouse thi 3D depth, button upar cursor motu
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.addEventListener('pointermove', e => {
  $('#cursor').classList.toggle('big', !!e.target.closest('button,a,input,textarea'));
  if (e.pointerType !== 'mouse') return;
  $('#hero').style.transform = `perspective(900px) rotateY(${(e.clientX/innerWidth-.5)*7}deg) rotateX(${(.5-e.clientY/innerHeight)*5}deg)`;
});
