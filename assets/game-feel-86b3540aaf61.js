// Game feel: reactions to what the learner just did. This layer only watches.
// It never changes answers, progress or saves, and stays still for reduced motion.
const GameFeel=(()=>{
  let combo=0,tapped=null,tappedAt=0,owner=null,seen=new Set(),layer=null,bar={};
  const still=()=>typeof axMotionReduced==='function'&&axMotionReduced();
  const caught=()=>{
    const out=new Set(laneData().recognized);
    for(const w of LANE_WORDS.keys())if(w.length===1&&state.cards[w]?.memoryStage>=2)out.add(w);
    return out;
  };
  const remember=()=>{if(owner!==state){owner=state;seen=caught();combo=0}};
  const stage=()=>{
    if(!layer?.isConnected){layer=document.createElement('div');layer.className='gf-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer)}
    return layer;
  };
  const put=(cls,html,ms)=>{const el=document.createElement('div');el.className=cls;el.innerHTML=html;stage().appendChild(el);setTimeout(()=>el.remove(),ms);return el};
  const origin=()=>{
    const el=document.querySelector('.is-right,.right,.correct,[data-mark=right]')||(Date.now()-tappedAt<1500&&tapped?.isConnected?tapped:null);
    const b=el?.getBoundingClientRect?.();
    return b?.width?{x:b.left+b.width/2,y:b.top+b.height/2,el}:{x:innerWidth/2,y:innerHeight*.45,el:null};
  };
  const play=(el,frames,opts)=>{try{return el?.animate?.(frames,opts)}catch{}};

  function burst(x,y,n=12,glyphs=''){
    const box=put('gf-burst','',1100);box.style.left=x+'px';box.style.top=y+'px';
    for(let i=0;i<n;i++){
      const p=document.createElement('i'),a=Math.PI*2*(i+Math.random()*.6)/n,d=60+Math.random()*70,g=Array.from(glyphs)[i%Math.max(1,glyphs.length)];
      if(g){p.textContent=g;p.className='gf-glyph'}p.dataset.c=i%3;box.appendChild(p);
      play(p,[{transform:'translate(-50%,-50%) scale(.3)',opacity:1},
        {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-26}px) rotate(${a*60}deg) scale(1)`,opacity:1,offset:.45,easing:'cubic-bezier(.4,0,1,1)'},
        {transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+70}px) rotate(${a*120}deg) scale(.5)`,opacity:0}],{duration:760+Math.random()*260,easing:'cubic-bezier(.1,.8,.3,1)',fill:'both'});
    }
  }
  function hit(){
    combo++;const at=origin();if(still())return;
    burst(at.x,at.y,Math.min(22,10+combo*2));
    play(at.el,[{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(.98)'},{transform:'scale(1)'}],{duration:320,easing:'ease-out'});
    if(combo>1){
      const el=put('gf-combo'+(combo>=5?' is-hot':''),`<b>${combo}</b><span lang="zh">${LyricHan.to('连击',state.settings.script==='traditional'?'traditional':'simplified')}</span>`,1000);
      el.style.left=Math.max(70,Math.min(innerWidth-70,at.x))+'px';el.style.top=Math.max(70,at.y-52)+'px';
    }
  }
  function miss(){
    combo=0;if(still())return;
    const el=document.querySelector('.is-wrong,.wrong,[data-mark=wrong]')||(tapped?.isConnected?tapped:document.querySelector('.ln-exercise'));
    play(el,[0,-9,8,-6,4,0].map(x=>({transform:`translateX(${x}px)`})),{duration:340,easing:'ease-out'});
  }
  // A new character drops in, wobbles, and is sealed into the collection.
  function capture(word){
    const entry=LANE_WORDS.get(word);if(!entry||still())return;
    put('gf-caught',`<div class="gf-tile"><strong lang="zh">${esc(laneZh(word))}</strong><i lang="zh">收</i></div>${PalTalk.art('cheer','is-hop')}<p><b>You can read <span lang="zh">${esc(laneZh(word))}</span></b><span>${esc(entry.py)} · ${esc(entry.meaning)}</span></p>`,2250);
  }
  function victory(big){
    if(still())return;
    const words=[...caught()].slice(-12).join('')||'好';
    const n=innerWidth<600?26:44,box=put('gf-rain','',3000);
    for(let i=0;i<n;i++){
      const p=document.createElement('i'),g=Array.from(words)[i%Array.from(words).length];
      if(i%2){p.textContent=laneZh(g);p.className='gf-glyph'}p.dataset.c=i%3;p.style.left=Math.random()*100+'%';box.appendChild(p);
      play(p,[{transform:'translateY(-40px) rotate(0)',opacity:1},{transform:`translateY(${innerHeight+60}px) translateX(${(Math.random()-.5)*160}px) rotate(${(Math.random()-.5)*900}deg)`,opacity:.9}],{duration:1500+Math.random()*1300,delay:Math.random()*350,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'});
    }
    if(big)put('gf-flash','',500);
  }
  // Level start: practice squares snap shut and spiral open on the level's character.
  function encounter(glyph,title){
    if(still())return;
    const cols=innerWidth<600?5:9,rows=Math.ceil(innerHeight/(innerWidth/cols)),cells=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const dx=x-(cols-1)/2,dy=y-(rows-1)/2;
      cells.push(`<i style="--d:${Math.round((Math.hypot(dx,dy)*46+(Math.atan2(dy,dx)+Math.PI)*24))}ms"></i>`);
    }
    const el=put('gf-encounter',`<div class="gf-cells" style="grid-template-columns:repeat(${cols},1fr)">${cells.join('')}</div><div class="gf-card"><strong lang="zh">${esc(laneZh(glyph))}</strong><span>${esc(title)}</span>${PalTalk.art('bright','is-hop')}</div>`,1650);
    el.onclick=()=>el.remove();
  }
  // Characters speak like a story game: the line arrives a character at a time.
  function speakLine(line){
    if(!line||line.dataset.typed)return;line.dataset.typed='1';let n=0;
    const walk=node=>{
      if(node.nodeType===3){
        const box=document.createDocumentFragment();
        for(const ch of node.textContent){const s=document.createElement('span');s.className='gf-ch';s.style.animationDelay=(n++*55)+'ms';s.textContent=ch;box.appendChild(s)}
        node.replaceWith(box);
      }else if(node.tagName==='RUBY'){node.classList.add('gf-ch');node.style.animationDelay=(n*55)+'ms';n+=Array.from(node.firstChild?.textContent||'').length}
      else [...node.childNodes].forEach(walk);
    };
    [...line.childNodes].forEach(walk);
    const who=line.closest('.ln-dialogue')?.querySelector('.ln-avatar');
    play(who,[{transform:'translateY(0)'},{transform:'translateY(-5px) rotate(-3deg)'},{transform:'translateY(0)'}],{duration:260,iterations:Math.max(1,Math.min(6,Math.ceil(n*55/260)))});
  }
  function arrived(){
    remember();
    const el=document.querySelector('.ln-progress');
    if(el&&!still()){
      // Rendering replaces the bar, so carry its last width across.
      const i=el.querySelector('i'),key=el.getAttribute('aria-label'),from=bar[key],to=i?.style.width;
      if(i&&from&&from!==to&&parseFloat(from)<parseFloat(to))play(i,[{width:from},{width:to}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'});
      bar[key]=to;
    }
    if(!still())document.querySelectorAll('.ln-enter .ln-bubble strong[lang=zh]').forEach(speakLine);
  }

  function strip(){
    const have=[...caught()].filter(w=>LANE_WORDS.has(w)),show=have.slice(-5);
    return `<button type="button" class="gf-strip" onclick="GameFeel.open()" aria-haspopup="dialog">
      <span class="gf-pals" lang="zh" aria-hidden="true">${(show.length?show:['?','?','?']).map((w,i)=>`<i class="${show.length?'':'is-unknown'}" style="--i:${i}">${esc(laneZh(w))}</i>`).join('')}</span>
      <span class="gf-strip-text"><strong>My characters</strong><small>${have.length} of ${LANE_WORDS.size} you can read</small></span>${icon('arrow')}</button>`;
  }
  function open(){
    const have=caught(),all=[...LANE_WORDS.keys()],n=all.filter(w=>have.has(w)).length;
    showCompanionModal(`<div class="gf-dex"><header><h2>My characters</h2><p>You can read ${n} of ${all.length}. Read one correctly in a lesson, without help, to add it.</p>
      <div class="progress" role="progressbar" aria-label="Characters you can read" aria-valuemin="0" aria-valuemax="${all.length}" aria-valuenow="${n}"><span style="width:${100*n/all.length}%"></span></div></header>
      <div id="gf-entry" role="status"></div>
      <div class="gf-grid">${all.map((w,i)=>have.has(w)
        ?`<button type="button" class="is-caught" onclick="GameFeel.show(${i})" aria-label="${esc(laneZh(w))}, ${esc(LANE_WORDS.get(w).meaning)}"><small>${String(i+1).padStart(3,'0')}</small><b lang="zh">${esc(laneZh(w))}</b></button>`
        :`<span aria-label="Number ${i+1}, not read yet"><small>${String(i+1).padStart(3,'0')}</small><b aria-hidden="true">?</b></span>`).join('')}</div></div>`,true,'My characters');
  }
  function show(i){
    const w=[...LANE_WORDS.keys()][i],e=LANE_WORDS.get(w);if(!e||!$('gf-entry'))return;
    $('gf-entry').innerHTML=`<strong lang="zh">${esc(laneZh(w))}</strong><span><b>${esc(e.py)}</b>${esc(e.meaning)}</span>`;
    $('gf-entry').scrollIntoView?.({block:'nearest'});speak(laneZh(w));
  }

  // Every graded activity already reports its result through this one call.
  const sound=playStudySound;
  playStudySound=function(kind){
    sound(kind);
    try{
      remember();
      if(kind==='correct'||kind==='milestone'){
        const now=caught(),fresh=[...now].filter(w=>!seen.has(w)&&LANE_WORDS.has(w));seen=now;
        // The screen redraws after this call, so react once the answer is marked.
        requestAnimationFrame(()=>{hit();if(kind==='milestone')victory(false);if(fresh.length)capture(fresh.at(-1))});
      }else if(kind==='retry')requestAnimationFrame(miss);
      else if(kind==='complete'){combo=0;requestAnimationFrame(()=>victory(true))}
    }catch{}
  };
  const begin=laneStart;
  laneStart=function(id){
    const scene=laneScene(id??laneNextStop().id);begin(id);
    try{remember();if(scene&&currentView==='lane')encounter(scene.seal,scene.title)}catch{}
  };
  document.addEventListener('pointerdown',e=>{tapped=e.target?.closest?.('button,[role=button]');tappedAt=Date.now();remember()},{passive:true,capture:true});
  if(typeof MutationObserver==='function'&&$('view'))new MutationObserver(arrived).observe($('view'),{childList:true});
  return {strip,open,show,hit,miss,burst,victory,capture,encounter,caught,still};
})();
