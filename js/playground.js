/* PLAYGROUND: shabd, rang, font, mouse thi akshar bhagey, ane poster download */
const Playground = (() => {
  const FONTS = [['Serif','Georgia, "Times New Roman", serif','600'],['Italic','Georgia, "Times New Roman", serif','italic 600'],['Bold Sans','"Segoe UI", Arial, sans-serif','900'],['Mono','"Courier New", monospace','700']];
  const TEXT = ['#D8BE8A','#F5F2EA','#FFFFFF','#08090B'];
  const BG = ['#08090B','#15171B','#D8BE8A','#F5F2EA'];
  const st = { word:'CREATE', font:0, color:0, bg:0 };
  const swatch = (list,key) => list.map((c,i)=>`<button type="button" class="sw${st[key]===i?' on':''}" data-pg="${key}" data-i="${i}" style="background:${c}" aria-label="${key} ${c}"></button>`).join('');
  const fontCss = () => { const [,fam,w]=FONTS[st.font]; return `${w.includes('italic')?'italic ':''}${w.replace('italic ','')} ${fam}`; };
  const view = () => `<h2>PLAYGROUND</h2><p class="muted">Type a word, pick a font and colours, then move your mouse (or finger) over the letters. Download it as a poster.</p>
    <div class="pg">
      <input id="word" maxlength="14" value="${esc(st.word)}" aria-label="Your word">
      <div class="pg-row"><span>FONT</span>${FONTS.map(([n],i)=>`<button type="button" class="chip${st.font===i?' on':''}" data-pg="font" data-i="${i}">${n}</button>`).join('')}</div>
      <div class="pg-row"><span>TEXT</span>${swatch(TEXT,'color')}<span>BACKGROUND</span>${swatch(BG,'bg')}</div>
      <div id="pgStage" aria-label="Interactive text"></div>
      <button type="button" class="btn" id="pgDl">DOWNLOAD POSTER (PNG)</button>
    </div>`;

  function paint() {
    const el=document.getElementById('pgStage'); if (!el) return;
    const [,fam,w]=FONTS[st.font];
    el.style.cssText=`background:${BG[st.bg]};color:${TEXT[st.color]};font-family:${fam};font-weight:${w.replace('italic ','')};font-style:${w.includes('italic')?'italic':'normal'}`;
    el.innerHTML=[...st.word].map(c=>`<span>${c===' '?'&nbsp;':esc(c)}</span>`).join('');
    const n=[...st.word].length||1; el.style.fontSize=`clamp(36px,${Math.min(16,110/n)}vw,${Math.min(220,1500/n)}px)`;
  }
  function download() {
    const S=1080, c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d');
    g.fillStyle=BG[st.bg]; g.fillRect(0,0,S,S);
    const word=(st.word||' ').toUpperCase(); let size=360; g.font=`${fontCss().replace(/^(italic )?(\S+) /,(m,i,w)=>`${i||''}${w} ${size}px `)}`;
    while (g.measureText(word).width>S*.84 && size>40) { size-=8; g.font=g.font.replace(/\d+px/,size+'px'); }
    g.fillStyle=TEXT[st.color]; g.textAlign='center'; g.textBaseline='middle'; g.fillText(word,S/2,S/2);
    g.font='600 26px "Segoe UI", Arial, sans-serif'; g.globalAlpha=.7; g.fillText('KRISHNA SAVAJ · GRAPHIC DESIGNER',S/2,S-60);
    c.toBlob(b=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='krishna-savaj-poster.png'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000); });
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function repel(e) {
    const el=document.getElementById('pgStage'); if (!el || still) return;
    el.querySelectorAll('span').forEach(s=>{
      const r=s.getBoundingClientRect(), dx=r.x+r.width/2-e.clientX, dy=r.y+r.height/2-e.clientY, d=Math.hypot(dx,dy)||1, R=150;
      if (d<R) { const f=(R-d)/R*70; s.style.transform=`translate(${dx/d*f}px,${dy/d*f}px) rotate(${dx/d*f*.4}deg)`; s.style.transition='transform .08s'; }
      else if (s.style.transform) { s.style.transform=''; s.style.transition='transform .6s cubic-bezier(.2,1.6,.4,1)'; }
    });
  }
  function reset() { document.querySelectorAll('#pgStage span').forEach(s=>{ s.style.transform=''; s.style.transition='transform .6s cubic-bezier(.2,1.6,.4,1)'; }); }
  function init() {
    paint();
    const stage=document.getElementById('pgStage'); stage.addEventListener('pointermove',repel); stage.addEventListener('pointerleave',reset);
    document.getElementById('word').addEventListener('input',e=>{ st.word=e.target.value; paint(); });
    document.getElementById('pgDl').onclick=download;
    document.querySelectorAll('[data-pg]').forEach(b=>b.onclick=()=>{
      st[b.dataset.pg]=+b.dataset.i;
      document.querySelectorAll(`[data-pg="${b.dataset.pg}"]`).forEach(x=>x.classList.toggle('on',x===b)); paint();
    });
  }
  return { view, init };
})();
