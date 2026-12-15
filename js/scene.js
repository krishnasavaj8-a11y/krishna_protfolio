/* 3D world. Car hamesha x = 0 par rahe che, fakt aagal (-z) jaay che. */
const World = (() => {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('scene'), antialias: true }); }
  catch (e) { document.body.classList.add('no3d'); return { ok:false, update(){}, mouse(){}, setDay(){}, intro:{} }; }
  const small = innerWidth < 800;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090B);
  scene.fog = new THREE.Fog(0x08090B, 30, 100);
  const camera = new THREE.PerspectiveCamera(50, 1, .1, 300);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness:.7, ...o });
  const glow = new THREE.MeshBasicMaterial({ color:0xD8BE8A });
  const dark = mat(0x15171B), black = mat(0x050506);
  const add = (parent, geo, m, x=0, y=0, z=0) => { const o = new THREE.Mesh(geo, m); o.position.set(x,y,z); parent.add(o); return o; };
  const box = (p,w,h,d,m,x,y,z) => add(p, new THREE.BoxGeometry(w,h,d), m, x,y,z);

  const hemi = new THREE.HemisphereLight(0xdfe6ff, 0x14100a, .9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.2); sun.position.set(4,8,6); scene.add(sun);

  // Studio reflections: light panels no environment map
  const env = new THREE.Scene(); env.background = new THREE.Color(0x1a1d24);
  const panel = (c,w,h,d,x,y,z) => box(env,w,h,d,new THREE.MeshBasicMaterial({color:c}),x,y,z);
  panel(0xffffff,3,.2,14,0,8,0); panel(0xD8BE8A,.2,2,14,-9,2,0); panel(0xD8BE8A,.2,2,14,9,2,0); panel(0xbfd0ff,10,3,.2,0,5,10);
  const envMap = new THREE.PMREMGenerator(renderer).fromScene(env,.02).texture;

  // Road
  const road = box(scene, 60,.1,460, mat(0x0b0c0f,{roughness:.65,metalness:.4,transparent:true,opacity:.82}), 0,-.06,-180);
  for (let z=20; z>-390; z-=6) {
    box(scene,.1,.02,2.4,glow,-2.4,0,z); box(scene,.1,.02,2.4,glow,2.4,0,z);
  }
  for (let z=10; z>-390; z-=14) for (const s of [-1,1]) {
    box(scene,.5,7,.5,dark,s*8,3.5,z); box(scene,.08,4,.08,glow,s*7.7,3,z);
  }

  // Signboard: canvas texture
  function board(text, z) {
    const c = document.createElement('canvas'); c.width=1024; c.height=220;
    const g = c.getContext('2d');
    g.fillStyle='#08090B'; g.fillRect(0,0,1024,220);
    g.strokeStyle='#D8BE8A'; g.lineWidth=8; g.strokeRect(4,4,1016,212);
    g.fillStyle='#F5F2EA'; g.font='bold 84px sans-serif'; g.textAlign='center'; g.textBaseline='middle';
    g.fillText(text,512,110,960);
    add(scene, new THREE.PlaneGeometry(7,1.5), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}), 0,4.4,z);
    for (const s of [-1,1]) box(scene,.2,4.4,.2,dark,s*3.6,2.2,z-.1);
  }
  const frames = [];
  // Stop 1: floating gallery frames
  board('MY PORTFOLIO', -80);
  const fimgs = (typeof FRAME_IMAGES !== 'undefined' ? FRAME_IMAGES : []);
  const N = fimgs.length || 8;
  for (let i=0;i<N;i++) {
    const g = new THREE.Group(), s = i%2 ? 1 : -1;
    box(g,2.2,2.8,.08,glow,0,0,0); box(g,2.05,2.65,.1,dark,0,0,.02);
    if (fimgs[i]) { // tamara post (data: image, etle file:// ma pan chale)
      const cv=document.createElement('canvas'); cv.width=400; cv.height=500; const x=cv.getContext('2d'); x.fillStyle='#15171B'; x.fillRect(0,0,400,500);
      const tex=new THREE.CanvasTexture(cv), im=new Image();
      im.onload=()=>{ const k=Math.max(400/im.width,500/im.height), w=im.width*k, h=im.height*k; x.drawImage(im,(400-w)/2,(500-h)/2,w,h); tex.needsUpdate=true; };
      im.src=fimgs[i].src;
      const m=new THREE.Mesh(new THREE.PlaneGeometry(1.95,2.44), new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));
      m.position.z=.08; g.add(m);
    }
    g.position.set(s*(5+(i%3)*.6), 2.4+(i%3)*.5, -60-i*2.7); g.rotation.y = -s*.5;
    scene.add(g); frames.push(g);
  }
  // Stop 2: contact building
  board("LET'S CONNECT", -170);
  for (const s of [-1,1]) {
    box(scene,5,9,12,black,s*9,4.5,-170);
    for (let y=1.5;y<9;y+=1.5) box(scene,.05,.07,11,glow,s*6.45,y,-170);
  }
  // Stop 3: resume building
  board('MY RESUME', -260);
  for (let i=0;i<5;i++) for (const s of [-1,1]) {
    box(scene,2.5,3+i,2.5,dark,s*7,(3+i)/2,-248-i*5); box(scene,2.55,.1,2.55,glow,s*7,3+i,-248-i*5);
  }
  // Final: open road, horizon ring
  board('THANK YOU', -350);
  add(scene,new THREE.TorusGeometry(14,.12,8,80),glow,0,0,-385);

  // Tunnel arches between stops
  for (const start of [-105,-195,-285]) for (let i=0;i<9;i++) {
    const z=start-i*3.5;
    for (const x of [-5,5]) box(scene,.18,6,.18,i%2?glow:dark,x,3,z);
    box(scene,10.2,.18,.18,i%2?glow:dark,0,6,z);
  }

  // Particles
  const pts = new Float32Array((small?300:900)*3);
  for (let i=0;i<pts.length;i+=3) { pts[i]=(Math.random()-.5)*40; pts[i+1]=Math.random()*14; pts[i+2]=30-Math.random()*420; }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pts,3));
  scene.add(new THREE.Points(pg, new THREE.PointsMaterial({color:0xD8BE8A,size:.06})));

  // Black electric sedan (code thi banaveli approximation, official model nathi)
  const car = new THREE.Group(); scene.add(car);
  const paint = mat(0x1a1c21,{metalness:.9,roughness:.18,envMap,envMapIntensity:1.8});
  const glass = mat(0x34455c,{metalness:1,roughness:.05,envMap,envMapIntensity:1.8});
  // Fastback sedan: photo na reference par thi code thi banaveli (approximation)
  const curve = (pts, z) => { // smooth interpolation [z,value]
    let i = 0; while (i < pts.length-2 && z > pts[i+1][0]) i++;
    const a = pts[i], b = pts[i+1], t = Math.min(1, Math.max(0, (z-a[0])/(b[0]-a[0])));
    const p = pts[i-1]||a, n = pts[i+2]||b;
    const m0 = (b[1]-p[1])/(b[0]-p[0])*(b[0]-a[0]), m1 = (n[1]-a[1])/(n[0]-a[0])*(b[0]-a[0]), t2=t*t, t3=t2*t;
    return (2*t3-3*t2+1)*a[1] + (t3-2*t2+t)*m0 + (-2*t3+3*t2)*b[1] + (t3-t2)*m1;
  };
  function loft(z0, z1, section, m) {
    const N=120, R=64, pos=[], idx=[];
    for (let i=0;i<=N;i++) { const z=z0+(z1-z0)*i/N; for (let j=0;j<R;j++) pos.push(...section(z, j/R*Math.PI*2), z); }
    for (let i=0;i<N;i++) for (let j=0;j<R;j++) { const a=i*R+j, b=i*R+(j+1)%R, c=a+R, d=b+R; idx.push(a,b,c, b,d,c); }
    for (const [i,flip] of [[0,true],[N,false]]) { // end caps
      let cx=0, cy=0; for (let j=0;j<R;j++) { cx+=pos[(i*R+j)*3]/R; cy+=pos[(i*R+j)*3+1]/R; }
      const c=pos.length/3; pos.push(cx,cy,i?z1:z0);
      for (let j=0;j<R;j++) { const a=i*R+j, b=i*R+(j+1)%R; flip ? idx.push(c,b,a) : idx.push(c,a,b); }
    }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals();
    return add(car,g,m);
  }
  const pw = (v,e) => Math.sign(v)*Math.pow(Math.abs(v),e);
  const WZ = [-1.52, 1.48], WY = .42;
  const top  = [[-2.48,.58],[-2.3,.73],[-1.7,.87],[-1.0,.97],[0,.98],[1.0,1.01],[1.8,1.08],[2.3,1.07],[2.46,.93]];
  const wide = [[-2.48,.62],[-2.25,.86],[-1.5,.98],[0,.96],[1.5,.99],[2.2,.91],[2.46,.76]];
  const low  = [[-2.48,.40],[-2.2,.28],[0,.25],[2.0,.30],[2.46,.48]];
  loft(-2.48, 2.46, (z,a) => {
    const t=curve(top,z), b=curve(low,z), s=Math.sin(a), c=Math.cos(a), w=curve(wide,z);
    const x = w*pw(c,.32) * (s>0 ? 1-.07*s*s*s : 1-.05*s*s);
    let y = (t+b)/2 + (t-b)/2*pw(s,.42) + (s>0 ? .035*(1-c*c*c*c) : 0);
    if (Math.abs(x) > w*.66) for (const wz of WZ) { const d=Math.abs(z-wz); if (d<.52) y=Math.max(y, WY+Math.sqrt(.52*.52-d*d)); }
    return [x,y];
  }, paint);
  const roof = [[-1.2,.94],[-.75,1.22],[-.25,1.42],[.3,1.47],[.85,1.39],[1.45,1.23],[2.05,1.06]];
  const cabin = (grow, z) => {
    const r=Math.max(.95,curve(roof,z))+grow;
    return a => { const s=Math.sin(a), c=Math.cos(a), k=Math.max(0,s), y=.92+(s>0 ? (r-.92)*pw(s,.6) : s*.05);
      return [(curve(wide,z)*.86+grow) * pw(c,.55) * (1-.26*k*k), y]; };
  };
  loft(-1.2, 2.05, (z,a) => cabin(0,z)(a), glass);
  const trim = mat(0x07080a,{metalness:.8,roughness:.35,envMap});
  const line = (pts, r, m) => add(car, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),60,r,8), m);
  for (const s of [-1,1]) {
    // roof rails, window line, B pillar
    line([-1.18,-.75,-.25,.3,.85,1.45,2.02].map(z => { const [x,y]=cabin(.008,z)(s>0 ? 1.0 : Math.PI-1.0); return [x,y,z]; }), .028, paint);
    line([-1.1,-.4,.4,1.2,1.9].map(z => [s*(curve(wide,z)*.86+.005), curve(top,z)+.012, z]), .016, trim);
    line([0,.5,1,1.45].map((_,i) => { const a=[0,.35,.7,1.05][i]; const [x,y]=cabin(.01,.25)(s>0?a:Math.PI-a); return [x,y,.25+i*.03]; }), .035, trim);
    for (const z of [-.2,.85]) box(car,.025,.035,.24,trim,s*(curve(wide,z)+.002),.82,z);
    line([[s*.9,.95,-.88],[s*1.06,1.01,-.83]], .035, trim);
    const mir = add(car,new THREE.SphereGeometry(.14,24,16),paint,s*1.13,1.03,-.82); mir.scale.set(1.1,.6,.75);
    line([[s*.93,.3,-.95],[s*.95,.29,0],[s*.93,.3,.92]], .045, trim);
  }
  const wheels = [];
  const alloy = mat(0x5a5e66,{metalness:1,roughness:.28,envMap});
  for (const x of [-.87,.87]) for (const z of WZ) {
    const w = new THREE.Group(); w.position.set(x,WY,z); car.add(w);
    const out = Math.sign(x);
    add(w,new THREE.TorusGeometry(.31,.11,20,48),black).rotation.y = Math.PI/2;
    add(w,new THREE.CylinderGeometry(.29,.29,.16,32),trim).rotation.z = Math.PI/2;
    add(w,new THREE.TorusGeometry(.285,.022,10,48),alloy,out*.11).rotation.y = Math.PI/2;
    for (let i=0;i<5;i++) for (const o of [-.13,.13]) {
      const a=i*Math.PI*2/5+o, sp=box(w,.03,.27,.04,alloy,out*.11,Math.cos(a)*.145,Math.sin(a)*.145); sp.rotation.x=a;
    }
    add(w,new THREE.CylinderGeometry(.07,.07,.05,24),alloy,out*.12).rotation.z = Math.PI/2;
    wheels.push(w);
  }
  const red = new THREE.MeshBasicMaterial({color:0x8a1010});
  for (const s of [-1,1]) line([[s*.2,.86,2.47],[s*.55,.87,2.47],[s*.74,.88,2.42],[s*.86,.89,2.27]], .027, red);
  line([[-.68,1.075,2.3],[0,1.115,2.34],[.68,1.075,2.3]], .024, trim); // spoiler
  box(car,1.2,.2,.06,trim,0,.45,2.45);
  const white = new THREE.MeshBasicMaterial({color:0xffffff});
  for (const s of [-1,1]) line([[s*.38,.57,-2.5],[s*.62,.65,-2.42],[s*.8,.72,-2.25]], .022, white);
  const under = add(car,new THREE.PlaneGeometry(2.4,5),new THREE.MeshBasicMaterial({color:0xD8BE8A,transparent:true,opacity:.1}),0,.02,0);
  under.rotation.x = -Math.PI/2;

  // glossy floor reflection
  const mirror = car.clone(); mirror.scale.y = -1; mirror.position.y = -.12; mirror.remove(mirror.children[mirror.children.length-1]); scene.add(mirror);
  const rim = new THREE.PointLight(0xD8BE8A, .8, 12); scene.add(rim);

  const beams = new THREE.MeshBasicMaterial({color:0xfff3d0,transparent:true,opacity:.07,depthWrite:false,blending:THREE.AdditiveBlending});
  for (const x of [-.65,.65]) add(car,new THREE.PlaneGeometry(.9,5),beams,x,.03,-5).rotation.x = -Math.PI/2;
  const intro = { t:1, lights:1 };

  // Asli .glb model (assets/car/car-model.js) hoy to code vali car ni jagya e
  const M = window.CAR_MODEL;
  if (M && THREE.GLTFLoader) {
    const bytes = Uint8Array.from(atob(M.data), c => c.charCodeAt(0));
    new THREE.GLTFLoader().parse(bytes.buffer, '', gltf => {
      const model = gltf.scene, holder = new THREE.Group();
      model.rotation.y = (M.rotate||0) * Math.PI/180; holder.add(model);
      let b = new THREE.Box3().setFromObject(holder); const size = b.getSize(new THREE.Vector3());
      holder.scale.setScalar(4.9 / Math.max(size.x, size.z));
      b = new THREE.Box3().setFromObject(holder); const c = b.getCenter(new THREE.Vector3());
      holder.position.set(-c.x, -b.min.y, -c.z);
      model.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { m.envMap = envMap; m.needsUpdate = true; } });
      car.children.forEach(o => { if (o !== under && o.material !== beams) o.visible = false; });
      car.add(holder); mirror.visible = false;
      if (M.credit) { const t = document.createElement('small'); t.textContent = '3D car: ' + M.credit; t.style.cssText = 'position:fixed;left:8px;bottom:4px;z-index:9;font-size:10px'; document.body.appendChild(t); }
    }, err => console.warn('Car model load na thayu', err));
  }

  let mx=0, my=0, last=0;
  function resize(){ renderer.setSize(innerWidth,innerHeight,false); camera.aspect=innerWidth/innerHeight; camera.fov = camera.aspect<1?68:50; camera.updateProjectionMatrix(); }
  addEventListener('resize',resize); resize();

  return {
    ok:true, intro,
    setDay(day) {
      scene.background.set(day ? 0xbfd9ee : 0x08090B);
      scene.fog.color.set(day ? 0xbfd9ee : 0x08090B); scene.fog.far = day ? 160 : 100;
      hemi.color.set(day ? 0xffffff : 0xdfe6ff); hemi.groundColor.set(day ? 0x8d877a : 0x14100a);
      hemi.intensity = day ? 1.15 : .9; sun.intensity = day ? 1.6 : 1.2;
      road.material.color.set(day ? 0x565a62 : 0x0b0c0f);
      intro.beam = day ? 0 : 1;
    },
    mouse(x,y){ mx=x; my=y; },
    update(dist, braking, t) {
      const z = -dist;
      wheels.forEach(w => w.rotation.x -= (dist-last)/.42);
      last = dist;
      car.position.z = z; mirror.position.z = z; rim.position.set(0,2.8,z-2.5);
      red.color.set(braking ? 0xff2222 : 0x8a1010);
      frames.forEach((f,i)=> f.position.y = 2.4+(i%3)*.5+Math.sin(t+i)*.2);
      const k=1-intro.t, ang=k*2.7; // intro: aagal thi pachal
      camera.position.set((1.3+mx*1.2)*intro.t+Math.sin(ang)*7.8*Math.min(1,k*3), 2.9-my*.6-k*1.4, z+Math.cos(ang)*7.8);
      camera.lookAt(0,1.1-k*.4,z-3*intro.t);
      beams.opacity=.07*intro.lights*(intro.beam??1);
      renderer.render(scene,camera);
    }
  };
})();
