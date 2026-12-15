/* Animations, mockups, GIF player, Creative Universe, intro */
const FX = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io, raf, timers=[];
  const empty = '<span class="blank">YOUR DESIGN<br>COMING SOON</span>';
  const img = (src,alt,extra='') => `<img loading="lazy" src="${esc(src)}" alt="${esc(alt)}" ${extra}>`;
  const face = p => p.empty ? empty : img(p.image||p.animation||(p.frames||[])[0]||'', p.title);

  // category-wise construction overlays (SVG stroke animation)
  const LINES = {
    golden:'<circle cx="38" cy="50" r="30"/><circle cx="68" cy="50" r="18.5"/><circle cx="80" cy="39" r="11.5"/><path d="M5 20H95V76H5ZM61 20V76M61 55H95"/>',
    grid:'<path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100M0 0L100 100M100 0L0 100"/>',
    draw:'<path d="M8 80C20 40 30 90 45 60S70 20 92 45M15 25q10-15 20 0t20 0M65 75l8-14 8 14z"/><circle cx="76" cy="20" r="8"/>'
  };
  const overlay = fx => LINES[fx] ? `<svg class="lines" viewBox="0 0 100 100" aria-hidden="true">${LINES[fx].replace(/<(path|circle)/g,'<$1 pathLength="1"')}</svg>` : '';
  const art = (p,fx) => `<span class="art">${fx==='gif'&&!p.empty ? img(p.thumbnail||p.animation||p.image,p.title) : p.thumbnail&&!p.empty ? img(p.thumbnail,p.title) : face(p)}${overlay(fx)}</span>`;

  function stage(p,fx) {
    if (fx==='gif') return player(p);
    if (p.before) return compare(p);
    if (p.empty) return `<span class="art big">${empty}${overlay(fx)}</span>`;
    return `<span class="art big">${img(p.image,p.title,`class="preview" data-full="${esc(p.image)}"`)}${overlay(fx)}</span>`;
  }
  const compare = p => `<div class="compare" style="--cut:50%"><div class="after">${p.empty?'<span class="blank">AFTER</span>':img(p.image,'After')}</div>
    <div class="before">${p.before?img(p.before,'Before'):`<span class="blank">BEFORE${p.empty?'':'<br>(add a "before" image)'}</span>`}</div>
    <input type="range" min="0" max="100" value="50" aria-label="Before and after slider"></div>`;

  const player = p => {
    const frames=p.frames||[];
    if (p.empty || (!frames.length && !p.animation)) return `<span class="art big">${empty}</span><div class="player"><button disabled>▶ PLAY</button><input type="range" disabled aria-label="Timeline"></div>`;
    return `<div class="gif" data-frames="${esc(JSON.stringify(frames))}" data-src="${esc(p.animation||'')}" data-poster="${esc(p.thumbnail||'')}">
      <img class="screen" src="${esc(frames[0]||p.animation)}" alt="${esc(p.title)}"><canvas class="screen" hidden></canvas>
      <div class="player"><button class="pp">❚❚ PAUSE</button><input type="range" min="0" max="${Math.max(0,frames.length-1)}" value="0" aria-label="Timeline" ${frames.length?'':'disabled'}></div>
      <div class="strip">${frames.map((f,i)=>`<button data-frame="${i}">${img(f,'Frame '+(i+1))}</button>`).join('')}</div></div>`;
  };
  function initGif() {
    const g=document.querySelector('.gif'); if (!g) return;
    const frames=JSON.parse(g.dataset.frames), im=g.querySelector('img'), cv=g.querySelector('canvas'), btn=g.querySelector('.pp'), range=g.querySelector('input');
    let i=0, playing=true;
    const show = n => { i=n; range.value=n; im.src=frames[n]; };
    if (frames.length) timers.push(setInterval(()=>{ if(playing) show((i+1)%frames.length); },200));
    btn.onclick=()=>{
      playing=!playing; btn.textContent=playing?'❚❚ PAUSE':'▶ PLAY';
      if (frames.length) return;
      // GIF pause: poster hoy to te, nahi to current drawable frame
      if (!playing) {
        if (g.dataset.poster) im.src=g.dataset.poster;
        else { cv.width=im.naturalWidth; cv.height=im.naturalHeight; cv.getContext('2d').drawImage(im,0,0); cv.hidden=false; im.hidden=true; }
      } else { im.src=g.dataset.src; im.hidden=false; cv.hidden=true; }
    };
    range.oninput=()=>{ playing=false; btn.textContent='▶ PLAY'; show(+range.value); };
    g.querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>{ playing=false; btn.textContent='▶ PLAY'; show(+b.dataset.frame); });
  }

  // CSS 3D mockups
  function mockup(p,type) {
    const f=face(p); let inner;
    if (type==='box') inner=`<i class="f front">${f}</i><i class="f back">${f}</i><i class="f right"></i><i class="f left"></i><i class="f top"></i><i class="f bottom"></i>`;
    else if (type==='book') inner=`<i class="f front">${f}</i><i class="f back"></i><i class="f right paperedge"></i><i class="f left"></i>`;
    else if (type==='bottle') {
      const strips = Array.from({length:24},(_,k)=>`<i class="slice" style="--k:${k}">${p.empty?'':`<b style="background-image:url('${encodeURI(p.image||'').replace(/'/g,'%27')}');background-position:${k/23*100}% center"></b>`}</i>`).join('');
      inner=`<i class="cap"></i>${strips}${p.empty?'<i class="tag">YOUR LABEL</i>':''}`;
    }
    else if (type==='card') inner=`<i class="f front">${f}</i><i class="f back"><span class="blank">BACK SIDE</span></i>`;
    else if (type==='standee') inner=`<i class="f front">${f}</i><i class="pole"></i><i class="foot"></i>`;
    else if (type==='stack') inner=`<i class="sheet s1"></i><i class="sheet s2"></i><i class="sheet s3">${f}</i>`;
    else inner=`<i class="leaf base"><span class="blank">INSIDE</span></i><i class="leaf cover">${f}</i>`; // pages / unfold
    return `<div class="scene3d"><div class="obj ${type}">${inner}</div></div>`;
  }
  function initMock() {
    document.querySelectorAll('.scene3d').forEach(s=>{
      const o=s.firstElementChild; let ry=-25, drag=false, x=0, t=0;
      const flat=/pages|unfold|stack|standee/.test(o.className);
      const set=v=>o.style.transform=`rotateX(-8deg) rotateY(${v}deg)`;
      set(ry);
      s.onpointerdown=e=>{ drag=true; x=e.clientX; s.setPointerCapture(e.pointerId); };
      s.onpointermove=e=>{ if(drag){ ry+=(e.clientX-x)*.6; x=e.clientX; set(ry); } };
      s.onpointerup=s.onpointercancel=()=>drag=false;
      if (!still) timers.push(setInterval(()=>{ if(!drag){ t+=.03; if(flat) set(ry+Math.sin(t)*14); else set(ry+=.6); } },33));
    });
  }

  // THE CREATIVE UNIVERSE
  function universe() {
    const items=[];
    for (const [sw,s] of Object.entries(SOFTWARE)) for (const [c,t] of s.cats) {
      const list=catProjects(sw,c);
      list.forEach((p,i)=>items.push({p,t,arg:`${sw}/${c}/${i}`,go:'project'}));
    }
    // upload ochha hoy to category na khali frames
    const fill=[['photoshop','advertisement'],['photoshop','product-packaging'],['coreldraw','poster'],['coreldraw','label'],['illustrator','vector-background'],['illustrator','book-cover'],['illustrator','golden-ratio-logo']];
    for (const [sw,c] of fill) if (items.length<9) items.push({t:catOf(sw,c)[1],arg:`${sw}/${c}`,go:'gallery'});
    return `<div id="universe"><canvas></canvas>${items.slice(0,12).map((it,i)=>
      `<button class="float" data-go="${it.go}" data-arg="${it.arg}" style="--x:${8+(i%4)*27+(i%3)*2}%;--y:${6+Math.floor(i/4)*32+(i%2)*5}%;--z:${(i*53)%160-100}px;--d:${-i*.9}s">
      ${it.p?img(it.p.thumbnail||it.p.image||(it.p.frames||[])[0]||it.p.animation,it.p.title):`<span class="blank">${it.t}</span>`}</button>`).join('')}</div>`;
  }
  function initUniverse() {
    const u=document.getElementById('universe'); if (!u) return;
    const cv=u.querySelector('canvas'), g=cv.getContext('2d'), nodes=[...u.querySelectorAll('.float')];
    (function draw(){
      if (!u.isConnected) return;
      const r=u.getBoundingClientRect(); if (cv.width!==u.clientWidth) { cv.width=u.clientWidth; cv.height=u.clientHeight; }
      g.clearRect(0,0,cv.width,cv.height); g.strokeStyle='#D8BE8A40'; g.fillStyle='#D8BE8A';
      const pts=nodes.map(n=>{ const b=n.getBoundingClientRect(); return [b.x+b.width/2-r.x, b.y+b.height/2-r.y]; });
      const t=performance.now()/2500;
      g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p)); g.stroke();
      pts.slice(1).forEach((p,i)=>{ const k=(t+i*.17)%1, a=pts[i]; g.fillRect(a[0]+(p[0]-a[0])*k-2,a[1]+(p[1]-a[1])*k-2,4,4); });
      if (!still) raf=requestAnimationFrame(draw);
    })();
  }

  function letters(el) {
    const text=el.textContent; el.setAttribute('aria-label',text);
    el.innerHTML=text.split(' ').map(w=>`<span class="word" aria-hidden="true">${[...w].map(c=>`<span class="ch">${esc(c)}</span>`).join('')}</span>`).join(' ');
    const chs=el.querySelectorAll('.ch'); if (chs.length) gsap.from(chs,{yPercent:110,duration:.6,stagger:.025,ease:'power3.out'});
  }
  function leave() { cancelAnimationFrame(raf); timers.forEach(clearInterval); timers=[]; io&&io.disconnect(); }
  function enter(view) {
    leave();
    const h=document.querySelector('#content h2'); if (h && !still) letters(h);
    if (!still) gsap.fromTo('#content',{opacity:0,scale:view==='software'?.82:.98},{opacity:1,scale:1,duration:view==='software'?.7:.4,ease:'power3.out',clearProps:'all'});
    if (view==='portfolio' && !still) gsap.from('.soft',{y:60,rotationX:-25,opacity:0,stagger:.18,duration:.7,clearProps:'all'});
    io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{root:document.getElementById('panel'),threshold:.1});
    document.querySelectorAll('.reveal,.stage').forEach(x=>io.observe(x));
    initGif(); initMock(); initUniverse();
  }

  document.addEventListener('input',e=>{ const c=e.target.closest('.compare'); if(c) c.style.setProperty('--cut',e.target.value+'%'); });
  // magnetic buttons, parallax, hover sound
  document.addEventListener('pointermove',e=>{
    if (still || e.pointerType!=='mouse') return;
    document.querySelectorAll('.btn').forEach(b=>{
      const r=b.getBoundingClientRect(), dx=e.clientX-r.x-r.width/2, dy=e.clientY-r.y-r.height/2;
      b.style.translate = Math.hypot(dx,dy)<r.width*.7 ? `${dx*.18}px ${dy*.25}px` : '';
    });
    const c=e.target.closest('.card');
    if (c) { const r=c.getBoundingClientRect(); c.style.setProperty('--px',(e.clientX-r.x)/r.width); c.style.setProperty('--py',(e.clientY-r.y)/r.height); }
  });
  document.addEventListener('pointerover',e=>{ const b=e.target.closest('button,a'); if(b && !b.contains(e.relatedTarget)) blip(); });

  // CINEMATIC INTRO
  function intro(resume) {
    const L=document.getElementById('loader'), skip=document.getElementById('skip');
    let seen=false; try { seen=sessionStorage.getItem('ksIntro'); sessionStorage.setItem('ksIntro','1'); } catch(e){}
    const done=()=>{ tl&&tl.kill(); L.remove(); skip.remove(); World.intro.t=1; World.intro.lights=1; document.body.classList.remove('intro'); };
    let tl;
    if (still || seen || resume) return done();
    document.body.classList.add('intro');
    World.intro.t=0; World.intro.lights=0;
    const h=L.querySelector('h2'); h.innerHTML=[...'KRISHNA SAVAJ'].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('');
    const cv=document.getElementById('dust'), g=cv.getContext('2d'); cv.width=innerWidth; cv.height=innerHeight;
    const dots=Array.from({length:140},()=>[Math.random()*cv.width,Math.random()*cv.height]), o={k:0};
    const drawDust=()=>{ g.clearRect(0,0,cv.width,cv.height); g.fillStyle='#D8BE8A'; dots.forEach(([x,y],i)=>g.fillRect(x+(cv.width*(.2+.6*i/140)-x)*o.k, y+(cv.height/2-y)*o.k,2,2)); };
    tl=gsap.timeline({onComplete:done})
      .fromTo('#loader i',{scaleX:0},{scaleX:1,duration:.8},.3)
      .to(o,{k:1,duration:1.3,onUpdate:drawDust},.7)
      .from('#loader h2 span',{opacity:0,y:30,filter:'blur(8px)',stagger:.07,duration:.5},1.5)
      .to('#dust',{opacity:0,duration:.6},1.7)
      .from('#loader p',{opacity:0,letterSpacing:'1.2em',duration:.7},2.6)
      .to(L,{opacity:0,duration:1.2},3.7)
      .to(World.intro,{lights:1,duration:.3},4.7)
      .to(World.intro,{t:1,duration:2.2,ease:'power2.inOut'},5.2);
    skip.onclick=done;
  }
  return { art, stage, mockup, universe, enter, leave, intro };
})();
