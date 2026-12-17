// Ink stories share the app's state, views, history and audio. They don't award
// character mastery or modify the chapter curriculum.
const ChineseStories = (() => {
  const stories = INK_STORIES, lex = INK_LEXICON;
  const byID = new Map(stories.map(s=>[s.id,s]));
  const words = line => line.match(/[一-鿿¹]+|[^一-鿿¹\s]/gu) || [];
  const plain = token => token.replace(/¹/g,'');
  const traditional = () => state.settings.script==='traditional';
  const zh = token => traditional() ? lex.get(token)?.[0] || token : plain(token);
  const title = story => traditional()?story.tw:story.zh;
  const lineText = line => words(line).map(zh).join('');
  const levels = ['','Starter','Everyday','Growing','Challenge'];
  const themes = ['Night market','Campus','Rain','Food','Travel','Bookshop','Tea','Winter','Shanghai','Sleeper car','Noodles','Station','Canal','Photography','Mail','Kites','Cinema','Coast'];
  const seals=['市','校','雨','食','行','書','茶','雪','江','夜','麵','站','橋','影','信','風','映','海'];
  function passport(){
    return `<details class="ink-passport"><summary>Story passport <span>${desk().done.length} / ${stories.length} stamps</span></summary>
      <p>Get both answers right to stamp a story. Choose a scene to open its next unread story.</p>
      <div>${themes.map((name,i)=>{
        const group=stories.filter(s=>s.art===i),next=group.find(s=>!desk().done.includes(s.id))||group[0];
        const total=group.filter(s=>desk().done.includes(s.id)).length;
        return `<button onclick="ChineseStories.open('${next.id}')" data-full="${total===group.length}"><b lang="zh">${seals[i]}</b>
          <strong>${name}</strong><span>${total} / ${group.length}</span><i style="--pct:${100*total/group.length}%"></i></button>`;
      }).join('')}</div></details>`;
  }
  // Use stable source IDs in My words. The text of a broadcast is never
  // treated as an extra course reading or an earned story stamp.
  const sources=new Map([...byID,...FM_CALLS.map(c=>[c.id,c])]);
  const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>';
  const antenna='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M8 7a6 6 0 0 0 0 10m8 0a6 6 0 0 0 0-10M5 4a10 10 0 0 0 0 16m14 0a10 10 0 0 0 0-16"/></svg>';
  const branch=x=>Array.isArray(x)&&x.length<=2&&x.every(v=>v===0||v===1);
  function validateRadio(r){
    const state={paths:FM_CALLS.map((c,n)=>branch(r?.paths?.[n])?[...r.paths[n]]:[]),
      tapes:FM_CALLS.map((c,n)=>Number.isInteger(r?.tapes?.[n])?r.tapes[n]&15:0),
      channel:Number.isInteger(r?.channel)&&FM_CALLS[r.channel]?r.channel:0,
      listening:r?.listening===true,train:r?.train===true};
    state.paths.forEach((path,n)=>{
      if(path.length===2&&!(state.tapes[n]&(1<<(path[0]*2+path[1]))))state.paths[n]=[];
    });
    return state;
  }
  const radio=()=>desk().fm;
  const tapes=n=>radio().tapes[n].toString(2).split('1').length-1;
  const totalTapes=()=>FM_CALLS.reduce((sum,_,n)=>sum+tapes(n),0);
  const channelsHeard=()=>radio().tapes.filter(Boolean).length;
  const channel=()=>radio().channel;
  const path=()=>radio().paths[channel()];
  const caller=()=>FM_CALLS[channel()];
  const historyLines=(p=path())=>p.length===0?[0]:p.length===1?[0,1+p[0],3+p[0]]:[0,1+p[0],3+p[0],5+p[0]*2+p[1],9+p[0]*2+p[1]];
  const lastLine=()=>historyLines().at(-1);
  function nextCall(n){
    for(let delta=1;delta<=FM_CALLS.length;delta++){
      const k=(n+delta)%FM_CALLS.length;
      if(tapes(k)===0)return k;
    }
    return (n+1)%FM_CALLS.length;
  }
  const callArt=n=>`<span class="fm-art" style="--sx:${n%3*50}%;--sy:${Math.floor(n/3)*100}%" aria-hidden="true"></span>`;
  const wave=()=>'<span class="fm-waves" aria-hidden="true">'+[8,13,20,9,24,18,10,16,28,19,13,21,10,7,15,24,14,9,22,14,8].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.09}s"></i>`).join('')+'</span>';
  function front(){
    const current=path().length===2?nextCall(channel()):channel(),c=FM_CALLS[current];
    const train=radio().train;
    return `<section class="fm-home" id="fm-home">
      ${train?feature():`<section class="ink rail-feature fm-feature">
        <div class="rail-eyebrow">${antenna} Interactive audio drama</div>
        <h2>Midnight Radio</h2><div class="rail-hanzi" lang="zh">${traditional()?'午夜電台':'午夜电台'}</div>
        <p>${!totalTapes()&&!path().length?'Six callers. You’re the host. Your replies change how the night ends.':c.freq+' FM · '+c.title}</p>
        <div class="rail-buttons"><button class="rail-start" onclick="ChineseStories.tune(${current})">${radio().paths[current].length===1?'Resume call':radio().paths[current].length===2?'Revisit call':'Take a call'} ${icon('arrow')}</button>
          <button class="rail-route" onclick="ChineseStories.library('Radio')">All calls</button></div>
        <button class="rail-count" aria-label="Open radio collection" onclick="ChineseStories.library('Radio')">${wave()}${c.freq} FM</button>
      </section>`}
      <div class="ink fm-switch" role="group" aria-label="Featured series">
        <button aria-pressed="${!train}" onclick="ChineseStories.switchShow(false)">${antenna} Midnight Radio</button>
        <button aria-pressed="${train}" onclick="ChineseStories.switchShow(true)">${railIcon} The Night Train</button>
      </div></section>`;
  }
  function switchShow(train){
    radio().train=train;save();
    $('fm-home').outerHTML=front();
    $('fm-home').querySelector('[aria-pressed=true]')?.focus?.({preventScroll:true});
  }
  function station(){
    const heard=channelsHeard();
    return `<div class="ink ink-library fm-station">
      <button class="ink-link" onclick="ChineseStories.library('Stories')">${icon('back')} Reading room</button>
      <header class="fm-header"><div class="rail-eyebrow">${antenna} ${heard} of 6 callers · ${totalTapes()} / 24 endings</div>
        <h1>Midnight Radio</h1><p>Listen, then choose your reply in Chinese. Each caller has four endings. Tap a word in the transcript to save it.</p>
        <div class="fm-dial">${FM_CALLS.map((c,i)=>`<button aria-label="Tune to ${c.freq} FM" aria-pressed="${channel()===i}" onclick="ChineseStories.tune(${i})">${c.freq}</button>`).join('')}</div>
      </header>
      ${heard===6?bonus():''}
      <div class="fm-grid">${FM_CALLS.map((c,i)=>`<button class="fm-tile" onclick="ChineseStories.tune(${i})">${callArt(i)}
        <span class="fm-frequency">${c.freq} FM</span><span class="fm-copy"><small>${c.caller} &nbsp;·&nbsp; Level ${[1,1,2,2,3,4][i]}</small><strong>${c.title}</strong>
        <span class="fm-dots">${c.ends.map((_,k)=>`<i class="${radio().tapes[i]&(1<<k)?'lit':''}"></i>`).join('')}${radio().paths[i].length===1?'Resume call':tapes(i)+' / 4 endings'}</span></span></button>`).join('')}</div>
    </div>`;
  }
  function tune(n){
    if(!Number.isInteger(n)||!FM_CALLS[n])return;
    radio().channel=n;save();library('Call');if(radio().listening)playLine(lastLine());
  }
  function transcriptLine(c,i){
    return `<div class="fm-transcript"><div class="ink-zh" lang="zh">${typeset(c.lines[i][0],i,desk().pinyin,c.id)}</div>${desk().english?`<p>${esc(c.lines[i][1])}</p>`:''}</div>`;
  }
  const soundKey=i=>`<button class="fm-hear" aria-label="Play line ${i+1}" onclick="ChineseStories.playLine(${i})">${icon('sound')}</button>`;
  function replyLine(i){
    const [line,en]=caller().lines[i];
    const value=words(line).map(w=>desk().pinyin&&lex.has(w)?`<ruby>${zh(w)}<rt>${lex.get(w)[1]}</rt></ruby>`:zh(w)).join('');
    const heard=path().length===1&&(radio().tapes[channel()]&(1<<(i-5)));
    return `<div class="fm-reply"><button class="fm-send" onclick="ChineseStories.respond(${channel()},${path().length},${i})">
      <span><span lang="zh">${value}</span>${desk().english?`<small>${esc(en)}</small>`:''}${heard?'<small>Previously chosen</small>':''}</span>${icon('arrow')}</button>${soundKey(i)}</div>`;
  }
  function tapeShelf(n,k){
    const c=caller();
    return `<div class="fm-collection">
      <div class="fm-tape"><i></i><span>${c.freq} FM &nbsp; • &nbsp; TAKE ${code(k+1)}</span><i></i></div>
      <h2>${esc(c.ends[k])}</h2>
      <p>${tapes(n)} of 4 endings collected · ${channelsHeard()} of 6 callers</p>
      <div class="fm-takes">${c.ends.map((e,j)=>`<button ${radio().tapes[n]&(1<<j)?'':'disabled'} aria-pressed="${k===j}" onclick="ChineseStories.rewind(${j})">${radio().tapes[n]&(1<<j)?esc(e):'Take '+code(j+1)}</button>`).join('')}</div>
      <div class="ink-controls"><button class="ink-btn" onclick="ChineseStories.rewind(-1)">Start over</button>
        <button class="ink-action" onclick="ChineseStories.tune(${nextCall(n)})">Next caller ${icon('arrow')}</button></div>
        ${channelsHeard()===6?'<button class="ink-link" onclick="ChineseStories.library(\'Radio\')">Bonus broadcast unlocked</button>':''}
    </div>`;
  }
  function callScreen(){
    const n=channel(),c=caller(),i=lastLine(),p=path(),d=desk();
    const first=p.length===1?5+2*p[0]:1;
    return `<article class="ink fm-studio" id="fm-studio">
      <div class="rail-reader-nav"><button class="ink-link" onclick="ChineseStories.library('Radio')">${icon('back')} All calls</button>
        <button class="ink-link" onclick="ChineseStories.library('My words')">My words · ${d.saved.length}</button></div>
      <div class="fm-console">
        <div class="fm-portrait">${callArt(n)}<span class="fm-frequency">${c.freq} FM</span><div><span>${c.caller} calling</span><h1>${c.title}</h1></div></div>
        <div class="fm-panel">
          <div class="fm-monitor"><button id="fm-play" onclick="ChineseStories.playLine(${i})">${phones} <span id="fm-label">Listen</span> ${wave()}</button>
            <button class="fm-auto" aria-pressed="${radio().listening}" onclick="ChineseStories.pref('listening')">Listen first</button></div>
          <div id="fm-text" ${radio().listening?'hidden':''}>${transcriptLine(c,i)}</div>
          <button class="ink-link" id="fm-reveal" ${radio().listening?'':'hidden'} onclick="ChineseStories.revealText()">Show transcript</button>
          <div class="ink-controls">${['pinyin','english'].map(k=>`<button class="ink-btn" aria-pressed="${d[k]}" onclick="ChineseStories.pref('${k}')">${k==='pinyin'?'Pinyin':'English'}</button>`).join('')}
          ${p.length?`<button class="ink-link" onclick="ChineseStories.rewind(-2)">${icon('back')} Undo reply</button>`:''}</div>
          ${p.length<2?`<div class="fm-prompt">${mic} Your reply · ${p.length+1} / 2</div>${replyLine(first)}${replyLine(first+1)}`:tapeShelf(n,i-9)}
        </div>
      </div>
      ${p.length?`<details class="fm-history" ${p.length===2?'open':''}><summary>Call transcript</summary>${historyLines().map((j,k)=>`<div class="fm-exchange"><div><small>${k%2?'You':c.caller}</small>${transcriptLine(c,j)}</div>${soundKey(j)}</div>`).join('')}</details>`:''}
    </article>`;
  }
  function revealText(){
    if($('fm-text'))$('fm-text').hidden=false;
    if($('fm-reveal'))$('fm-reveal').hidden=true;
  }
  function refreshCall(auto=true){
    stop();$('view').innerHTML=callScreen();
    if(auto){
      $('fm-studio').scrollIntoView?.({block:'start'});
      $('fm-play')?.focus?.({preventScroll:true});
      if(radio().listening)playLine(lastLine());
    }
  }
  function pref(k){
    if(k==='listening'){
      radio().listening=!radio().listening;save();refreshCall(false);
      if(radio().listening)playLine(lastLine());
    }else if(['english','pinyin'].includes(k)){
      desk()[k]=!desk()[k];save();refreshCall(false);revealText();
    }
  }
  function respond(n,step,i){
    if(tab!=='Call'||n!==channel()||step!==path().length||step>1)return;
    const b=i-(step===0?1:5+2*path()[0]);
    if(![0,1].includes(b))return;
    path().push(b);
    if(path().length===2)radio().tapes[n]|=1<<(lastLine()-9);
    save();refreshCall();
  }
  function rewind(k){
    if(k===-2)path().pop();
    else if(k===-1)radio().paths[channel()]=[];
    else if(Number.isInteger(k)&&k>=0&&k<4&&radio().tapes[channel()]&(1<<k))radio().paths[channel()]=[k>>1,k%2];
    else return;
    save();refreshCall();
  }
  function playLine(i){
    const line=caller().lines[i];if(!line)return;
    const active=listening?.fm===i;stop();if(active)return;
    const token=listening={fm:i};
    const done=failed=>{
      if(listening!==token)return;
      listening=null;resetMonitor();if(failed)revealText();
    };
    if(i===lastLine()){
      $('fm-play')?.classList.add('playing');$('fm-label').textContent='Stop';
    }
    if(speak(lineText(line[0]),undefined,{kind:'reading',onEnd:()=>done(false),onError:()=>done(true)})===false)done(true);
  }
  function resetMonitor(){
    if($('fm-outro')){
      $('fm-outro').innerHTML=icon('sound')+' Play sign-off';
      document.querySelectorAll('#fm-script .speaking').forEach(el=>el.classList.remove('speaking'));
    }
    $('fm-play')?.classList.remove('playing');
    if($('fm-label'))$('fm-label').textContent='Listen';
  }
  // A short coda opens after at least one ending from each station.
  const dawn=[
    ['天亮了，最后一个电话是从电台门口打来的。','天亮了，最後一個電話是從電台門口打來的。','Day broke. The last call came from right outside the studio.'],
    ['“先别关门。我们给你带了早饭。”','「先別關門。我們給你帶了早飯。」','“Don’t lock up yet. We brought you breakfast.”'],
    ['门一开，小猫第一个跑了进来。脖子上的铃铛响了两声。','門一開，小貓第一個跑了進來。脖子上的鈴鐺響了兩聲。','The kitten ran in first, its bell ringing twice.'],
    ['安琪把蛋糕放在桌上。老陈指着窗外，公交车的灯还亮着。','安琪把蛋糕放在桌上。老陳指著窗外，公交車的燈還亮著。','An Qi put the cake on the table. Lao Chen pointed outside. The lights on his bus were still on.'],
    ['小李带来一朵向日葵，梅带来一张电影票。','小李帶來一朵向日葵，梅帶來一張電影票。','Xiao Li brought a sunflower, and Mei brought a movie ticket.'],
    ['只有小满没来。她把一只纸船留在了车上。','只有小滿沒來。她把一隻紙船留在了車上。','Only Xiaoman was missing. She’d left a paper boat on the bus.'],
    ['我打开纸船，里面写着：“今晚换我来听。你有什么想说的？”','我打開紙船，裡面寫著：「今晚換我來聽。你有什麼想說的？」','I unfolded it. “Tonight it’s my turn to listen. What’s on your mind?”'],
    ['我按下录音键，想了很久，才说了一句：“明天，你们还来吗？”','我按下錄音鍵，想了很久，才說了一句：「明天，你們還來嗎？」','I pressed record. After a long pause I said just one thing. “Will you come back tomorrow?”']
  ];
  function bonus(){
    return `<section class="fm-bonus"><div>${mic} <strong>Bonus broadcast · Daybreak</strong></div>
      <button id="fm-outro" class="ink-link" onclick="ChineseStories.signOff()">${icon('sound')} Play sign-off</button>
      <details id="fm-script"><summary>Read the final broadcast</summary>${dawn.map(([cn,tw,en],i)=>`<div id="fm-dawn-${i}"><p lang="zh">${traditional()?tw:cn}</p><span>${en}</span></div>`).join('')}</details>
    </section>`;
  }
  function signOff(){
    if(channelsHeard()<6||tab!=='Radio')return;
    const playing=listening?.dawn;stop();if(playing)return;
    const token=listening={dawn:true};
    $('fm-script').open=true;
    $('fm-outro').textContent='Stop';
    const next=i=>{
      if(token!==listening)return;
      if(i>0)$('fm-dawn-'+(i-1))?.classList.remove('speaking');
      if(!dawn[i])return stop();
      $('fm-dawn-'+i)?.classList.add('speaking');
      const fail=()=>{if(listening===token)stop()};
      if(speak(dawn[i][traditional()?1:0],undefined,{kind:'reading',onEnd:()=>next(i+1),onError:fail})===false)fail();
    };
    next(0);
  }
  // A concordance of exact segmented words. Never reveal an unseen radio ending
  // as a "new example". Saved radio words may point back to their original line.
  const concordance=new Map();
  for(const s of stories)s.lines.forEach(([l],i)=>{
    for(const w of new Set(words(l).filter(w=>lex.has(w)))){
      if(!concordance.has(w))concordance.set(w,[]);
      concordance.get(w).push([w,s.id,i]);
    }
  });
  const alternate=(w,id)=>(concordance.get(w)||[]).filter(row=>row[1]!==id);
  function example(w,id){
    const other=alternate(w,id);
    if(!other.length)return '';
    const [,next,j]=other[0],s=byID.get(next);
    return `<details class="fm-also"><summary>Also in ${other.length} other ${other.length===1?'sentence':'sentences'}</summary>
      <div lang="zh">${highlight(s.lines[j][0],w)}</div><p>${esc(s.lines[j][1])}</p>
      <button class="ink-link" onclick="closeModal();ChineseStories.open('${next}',${j})">${esc(s.title)} ${icon('arrow')}</button></details>`;
  }
  function highlight(line,w,blank=false){
    return words(line).map(t=>t!==w?zh(t):blank?'<span class="fm-blank" aria-label="missing word">•••</span>':`<mark>${zh(w)}</mark>`).join('');
  }
  function fmWord(w,id,i){
    const c=sources.get(id);
    if(!c?.caller||!lex.has(w)||!c.lines[i]||!words(c.lines[i][0]).includes(w))return;
    stop();personalMarkAssistance(plain(w));
    const [,py,en]=lex.get(w);
    studyModal(`<section class="ink ink-definition"><h2 lang="zh">${zh(w)}</h2><strong>${esc(py)}</strong><p>${esc(en)}</p>
      <div class="ink-controls"><button class="ink-btn" onclick="speak('${zh(w)}')">${icon('sound')} Listen</button>
      <button class="ink-action" onclick="ChineseStories.saveWord('${w}',${i},this,'${id}')">${has(w)?'Remove word':'Save word'}</button></div>
      <div class="ink-example" lang="zh">${highlight(c.lines[i][0],w)}</div><p>${esc(c.lines[i][1])}</p>${example(w,id)}</section>`);
  }
  function source(w,id,i){
    if(byID.has(id))openStory(id,i);else fmWord(w,id,i);
  }
  const echoDue=([w])=>(desk().schedule[w]?.[0]||0)<=Date.now();
  function echoCard(){
    const n=desk().saved.filter(echoDue).length;
    return `<button class="fm-echo" onclick="ChineseStories.contextRound()">
      <span>${phones}</span><span><strong>In context</strong><small>${n?n+' due · ':''}Find the missing word in a sentence</small></span>${icon('arrow')}</button>`;
  }
  function contextRound(passage=false){
    stop();const s=current();
    if(passage&&!s)return;
    const rows=passage?s.lines.flatMap(([line],i)=>words(line).filter(w=>lex.has(w)).map(w=>[w,s.id,i])):desk().saved;
    if(!rows.length)return;
    const unique=[...new Map(rows.map(r=>[plain(r[0]),r])).values()];
    const rank=r=>(!passage&&!echoDue(r)?8:0)+(alternate(r[0],r[1]).length?0:2)+(plain(r[0]).length===1?1:0);
    const chosen=shuffle(unique).sort((a,b)=>rank(a)-rank(b)).slice(0,5);
    const questions=chosen.map(row=>{
      const [w,id]=row,other=alternate(w,id),[,sourceId,i]=other.length?shuffle(other)[0]:row;
      const s=sources.get(sourceId),correct=zh(w),[,py,meaning]=lex.get(w);
      const forbidden=new Set(words(s.lines[i][0]).map(zh));
      const candidates=shuffle([...lex.keys()].filter(k=>!forbidden.has(zh(k))&&lex.get(k)[1]!==py&&lex.get(k)[2]!==meaning).map(zh));
      const opts=[...new Set([...candidates.filter(v=>v.length===correct.length),...candidates])].slice(0,2);
      return {context:true,w,s,i,correct,meaning,options:shuffle([correct,...opts])};
    });
    begin(questions,null,passage?'story-context':'context');
  }
  function contextPrompt(t,chosen){
    return `<div class="fm-question"><small>${esc(t.s.title)}</small>
      <div lang="zh">${highlight(t.s.lines[t.i][0],t.w,!chosen)}</div>
      <button class="ink-link" onclick="ChineseStories.playContext()">${icon('sound')} Hear sentence</button>
      <p>Find the word for <b>${esc(t.meaning)}</b>.</p></div>`;
  }
  function playContext(){
    const t=run?.list[run.at];if(!t?.context)return;
    stop();const token=listening={};
    const done=()=>{if(listening===token)listening=null};
    speak(lineText(t.s.lines[t.i][0]),undefined,{kind:'reading',onEnd:done,onError:done});
  }
  // Saved words use a separate, lightweight interval schedule. A retry is
  // feedback only. Repeating an early review cannot extend the interval.
  function schedule(t,correct){
    if(!t.context||run.mode!=='context'||run.retry||!has(t.w))return;
    const now=Date.now(),[due,level]=desk().schedule[t.w]||[0,0];
    if(correct&&due>now)return;
    const next=correct?Math.min(5,level+1):0;
    desk().schedule[t.w]=[now+[10/1440,1,3,7,14,30][next]*86400000,next];
    save();
  }
  const desk = () => rxDesk().ink ??= validate();
  let tab='Stories', filter='All', query='', run=null, listening=null;
  function validate(raw={}) {
    const data = {pins:[],done:[],saved:[],pos:{},schedule:{},fm:validateRadio(raw?.fm),last:'',pinyin:false,english:false,focus:false};
    if(!raw||typeof raw!=='object')return data;
    for(const key of ['pins','done'])data[key]=stories.filter(s=>Array.isArray(raw[key])&&raw[key].includes(s.id)).map(s=>s.id);
    const seen=new Set();
    for(const row of Array.isArray(raw.saved)?raw.saved:[]){
      if(!Array.isArray(row))continue;
      const [word,id,i]=row,line=sources.get(id)?.lines[Number.isInteger(i)?i:-1];
      if(line&&lex.has(word)&&!seen.has(word)&&words(line[0]).includes(word)){
        data.saved.push([word,id,i]);seen.add(word);
        const timing=raw.schedule?.[word];
        if(Array.isArray(timing)&&Number.isSafeInteger(timing[0])&&timing[0]>=0&&timing[0]<=Date.now()+31*86400000&&Number.isInteger(timing[1])&&timing[1]>=0&&timing[1]<=5)data.schedule[word]=timing.slice(0,2);
      }
    }
    for(const s of stories){
      const pos=raw.pos?.[s.id];
      if(Number.isInteger(pos)&&pos>=0)data.pos[s.id]=Math.min(s.lines.length-1,pos);
    }
    if(byID.has(raw.last))data.last=raw.last;
    for(const k of ['pinyin','english','focus'])data[k]=raw[k]===true;
    return data;
  }
  const has = key => desk().saved.some(([w])=>w===key);
  const book = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-3-2-6-2.5-10-1v14c4-1.5 7-1 10 1 3-2 6-2.5 10-1V5c-4-1.5-7-1-10 1v14"/></svg>';
  const bookmark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/></svg>';
  const art = s => '<span aria-hidden="true" class="ink-art '+(s.art>=9?'rail-art':'')+'" style="--x:'+(s.art%3*50)+'%;--y:'+(Math.floor(s.art%9/3)*50)+'%"></span>';
  const count = s => s.lines.reduce((n,[line])=>n+line.match(/[一-鿿]/g).length,0);
  function pin(s) {
    return `<button class="ink-pin" data-pin="${s.id}" aria-label="Bookmark ${esc(s.title)}" aria-pressed="${desk().pins.includes(s.id)}" onclick="ChineseStories.pin('${s.id}',this)">${bookmark}</button>`;
  }
  function togglePin(id,el){
    const d=desk(),on=!d.pins.includes(id);
    d.pins=on?[...d.pins,id]:d.pins.filter(x=>x!==id);save();
    el.setAttribute('aria-pressed',String(on));
    if(currentView==='read'&&filter==='Saved')results();
    toast(on?'Story bookmarked':'Bookmark removed');
  }
  function card(s){
    const d=desk(),done=d.done.includes(s.id),started=s.id in d.pos;
    return `<article class="ink-card"><button class="ink-cover" onclick="ChineseStories.open('${s.id}')">
      ${art(s)}<span class="ink-card-label">${done?'✓ Read':started?'Resume · '+(d.pos[s.id]+1)+'/'+s.lines.length:s.episode?'Episode '+code(s.episode):'Level '+s.level}</span>
      <span class="ink-caption"><strong lang="zh">${title(s)}</strong><b>${esc(s.title)}</b><small>${themes[s.art]} <em>·</em> ${count(s)} characters</small></span>
      </button>${pin(s)}</article>`;
  }
  // The ticket, itinerary and home banner derive from the same saved story IDs.
  const series=stories.filter(s=>s.episode).sort((a,b)=>a.episode-b.episode);
  const railIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M12 3v8M8 15h1m6 0h1M8 18l-3 3m11-3 3 3M7 21h10"/></svg>';
  const phones='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg>';
  const code = n=>String(n).padStart(2,'0');
  const stamped=s=>desk().done.includes(s.id);
  const unlock = s => [...(traditional()?'別忘了你和海的約定':'别忘了你和海的约定')][s.episode-1];
  const journey=()=>series.find(s=>!stamped(s))||series[0];
  const trainName=()=>traditional()?'夜行列車':'夜行列车';
  function feature(onRoute=false){
    const routeAction=onRoute?"document.querySelector('.rail-map ol').scrollIntoView({block:'start'})":"ChineseStories.library('Route')";
    const s=journey(),complete=series.every(stamped),inProgress=s.id in desk().pos;
    return `<section class="ink rail-feature" aria-label="The Night Train">
      <div class="rail-sky" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="rail-eyebrow">${railIcon} A mystery in nine parts</div>
      <h2>The Night Train</h2><div class="rail-hanzi" lang="zh">${trainName()}</div>
      <p>${complete?'All nine clues collected. Open the route to read your message.':s.episode===1?'A red envelope. Your name. A train bound for the sea.':'Episode '+code(s.episode)+' · '+esc(s.title)}</p>
      <div class="rail-buttons"><button class="rail-start" onclick="ChineseStories.open('${s.id}')">${complete?'Read again':inProgress?'Continue reading':s.episode===1?'Board the train':'Read part '+s.episode} ${icon('arrow')}</button>
      <button class="rail-route" onclick="${routeAction}">${onRoute?'Episodes':'View route'}</button></div>
      <button class="rail-count" aria-label="Open episode route, ${series.filter(stamped).length} of 9 complete" onclick="${routeAction}"><span aria-hidden="true">${series.map(e=>`<i class="${stamped(e)?'punched':s===e?'current':''}"></i>`).join('')}</span>${series.filter(stamped).length} / 9</button>
    </section>`;
  }
  function ticket(){
    const complete=series.every(stamped);
    return `<section class="rail-ticket">
      <div class="rail-strip">${railIcon}<strong>Night Train</strong><span>Ticket &nbsp; № 009</span></div>
      <div class="rail-paper"><div class="rail-clues" lang="zh">${series.map(s=>`<b class="${stamped(s)?'found':''}">${stamped(s)?unlock(s):'·'}</b>`).join('')}</div>
      <p>${complete?'Don’t forget your promise to the sea.':'Answer both questions in each episode to reveal a character.'}</p></div>
    </section>`;
  }
  function itinerary(){
    const next=journey();
    return `<section class="rail-map"><button class="ink-link" onclick="ChineseStories.library('Stories')">${icon('back')} All stories</button>
      ${feature(true)}${ticket()}
      <ol>${series.map(s=>`<li data-state="${stamped(s)?'done':next===s?'next':'later'}"><span class="rail-point">${stamped(s)?'✓':code(s.episode)}</span>
      <button class="rail-stop" onclick="ChineseStories.open('${s.id}')">${art(s)}<span><small>${themes[s.art]} · Level ${s.level}</small>
      <strong lang="zh">${title(s)}</strong><span>${esc(s.title)}</span></span>${icon('chevron')}</button></li>`).join('')}</ol></section>`;
  }
  function selectRoute(){
    return `<button class="rail-mini" onclick="ChineseStories.library('Route')">
      <span>${railIcon} Serial mystery</span><strong>The Night Train</strong><small>${series.filter(stamped).length} of 9 episodes complete ${icon('arrow')}</small></button>`;
  }
  let shelfPage=0;
  function picks(){
    const last=byID.get(desk().last),favorites=[];
    const offset=selectedCourseId==='chinese-2'?1:0;
    for(let i=0;i<9;i++){
      const art=9+((i*4+8)%9);
      const group=stories.filter(s=>s.art===art&&!s.episode);
      const order=group.slice(offset).concat(group.slice(0,offset));
      favorites.push(order.find(s=>!stamped(s))||order[0]);
    }
    if(last&&!stamped(last)){
      const at=favorites.findIndex(s=>s.art===last.art);
      if(at!==-1)favorites.splice(at,1);
      favorites.unshift(last);
    }
    return favorites.slice(3*shelfPage,3*shelfPage+3);
  }
  function turnShelf(step){
    shelfPage=(shelfPage+step+3)%3;
    const rail=$('rail-picks');if(!rail)return;
    rail.innerHTML=picks().map(card).join('');rail.scrollLeft=0;
  }
  function shelf(){
    shelfPage=0;
    return `<section class="ink ink-shelf" aria-label="Stories">
      <div class="ink-head"><h2>Short stories</h2><div class="rail-links">
        <button class="rail-step" aria-label="Previous stories" onclick="ChineseStories.turnShelf(-1)">${icon('back')}</button>
        <button class="rail-step" aria-label="More stories" onclick="ChineseStories.turnShelf(1)">${icon('arrow')}</button>
        <button class="ink-link" onclick="ChineseStories.library('Stories',true)">All ${stories.length} ${icon('arrow')}</button></div></div>
      <div class="ink-grid" id="rail-picks" aria-live="polite">${picks().map(card).join('')}</div></section>`;
  }
  function library(next='Stories',reset=false){
    tab=next;run=null;stop();
    if(reset){filter='All';query=''}
    if(currentView!=='read')navigate('read');
    else {render();window.scrollTo({top:0})}
  }
  const tabs = () => `<div class="ink-tabs" role="group" aria-label="Reading collections">${['Stories','My words','Course texts'].map(t=>`<button aria-pressed="${t===tab}" onclick="ChineseStories.library('${t}')">${t}${t==='My words'&&desk().saved.length?' · '+desk().saved.length:''}</button>`).join('')}</div>`;
  const courseLibrary=renderRead;
  function render(){
    stop();
    if(tab==='Radio'||tab==='Call'){
      $('view').innerHTML=tab==='Radio'?station():callScreen();return;
    }
    if(tab==='Route'){
      $('view').innerHTML='<div class="ink ink-library">'+itinerary()+'</div>';return;
    }
    if(tab==='Course texts'){
      courseLibrary();
      $('view').insertAdjacentHTML('afterbegin','<div class="ink ink-before">'+tabs()+'</div>');return;
    }
    const d=desk();
    $('view').innerHTML=`<section class="ink ink-library"><div class="ink-head"><h1>Reading room</h1><span>${d.done.length} / ${stories.length} read</span></div>
      ${tabs()}
      ${tab==='My words'?bank():`<div class="fm-series"><button class="rail-mini fm-mini" onclick="ChineseStories.library('Radio')"><span>${antenna} Audio drama</span><strong>Midnight Radio</strong><small>${totalTapes()} of 24 endings ${icon('arrow')}</small></button>${selectRoute()}</div><div class="ink-find">${icon('search')}<input type="search" value="${esc(query)}" aria-label="Search stories" placeholder="Search English, 汉字 or pinyin" oninput="ChineseStories.search(this.value)"><button aria-label="Random unread story" onclick="ChineseStories.random()">Surprise me</button></div>
      <div class="ink-filters" role="group" aria-label="Story filters">${['All','New','Saved','Unread',1,2,3,4].map(t=>`<button aria-pressed="${filter===t}" onclick="ChineseStories.filter('${t}',this)">${typeof t==='number'?'Level '+t:t}</button>`).join('')}</div>
      ${passport()}<div id="ink-results">${matches()}</div>`}</section>`;
  }
  const fold = s => s.toLowerCase().normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f\s’']/g,'');
  function pool(){
    const q=fold(query),d=desk();
    const list=stories.filter(s=>{
      if(filter==='New'&&s.art<9)return false;
      if(filter==='Saved'&&!d.pins.includes(s.id)||filter==='Unread'&&d.done.includes(s.id)||typeof filter==='number'&&s.level!==filter)return false;
      return !q||fold([s.title,s.zh,s.tw,themes[s.art],s.episode?'The Night Train 夜行列车 夜行列車':'',...s.lines.flatMap(([l,en])=>[en,plain(l),words(l).map(t=>lex.get(t)?.[0]||t).join(''),words(l).map(t=>lex.get(t)?.[1]||'').join('')])].join('|')).includes(q);
    });
    if(q)return list;
    // Interleave new scenes with the originals so adjacent covers vary.
    return list.sort((a,b)=>Number(b.id===d.last)-Number(a.id===d.last)||Number(stamped(a))-Number(stamped(b))||a.level-b.level||a.art%9-b.art%9||b.art-a.art);
  }
  function matches(){
    const list=pool();
    return `<p class="ink-info" role="status">${list.length} ${list.length===1?'story':'stories'}${typeof filter==='number'?' · '+levels[filter]:''}</p>`+
      (list.length?'<div class="ink-grid">'+list.map(card).join('')+'</div>':
      `<div class="ink-empty">${filter==='Saved'&&!query?'Bookmark a cover to keep it here.':'No matches for these filters.'}<button class="ink-action" onclick="ChineseStories.library('Stories',true)">Browse all stories</button></div>`);
  }
  function results(){$('ink-results').innerHTML=matches()}
  function setFilter(t,el){
    filter=Number(t)||t;
    el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));results();
  }
  function random(){
    const list=pool(),newOnes=list.filter(s=>!desk().done.includes(s.id));
    if(!list.length)return toast('Clear your search or try another level.');
    const source=newOnes.length?newOnes:list;openStory(source[Math.floor(Math.random()*source.length)].id);
  }
  function openStory(id,line){
    const s=byID.get(id);if(!s)return;
    stop();stopReadingAudio();labStop();inkStop();run=null;
    if(currentView!=='reader'||!byID.has(activeReading))rememberPage('reader',true);
    if(currentView==='home'){tab=s.episode?'Route':'Stories';query='';filter='All'}
    const d=desk();d.last=id;d.pos[id]=line??(d.done.includes(id)?0:d.pos[id]??0);
    activeReading=id;currentView='reader';save();chrome();reader(id);
    window.scrollTo({top:0,behavior:'instant'});
    if(d.pos[id]&&!d.focus)reveal(d.pos[id]);
  }
  const current = () => currentView==='reader'&&byID.get(activeReading);
  const pos = s => desk().pos[s.id]??0;
  function reveal(i){$('ink-line-'+i)?.scrollIntoView?.({block:'center'})}
  function typeset(line,i,pinyin,sourceId){
    // Bind opening and closing punctuation to a word so a line never starts with a comma.
    const tokens=words(line),parts=[];
    let prefix='';
    for(let j=0;j<tokens.length;j++){
      const w=tokens[j];
      if(!lex.has(w)){prefix+=w;continue}
      let end='';
      while(j+1<tokens.length&&!lex.has(tokens[j+1])&&tokens[j+1]!=='“')end+=tokens[++j];
      const token=`<button class="ink-token" data-word="${w}" data-saved="${has(w)}" onclick="ChineseStories.${sourceId?"fmWord('"+w+"','"+sourceId+"',"+i+")":"lookup('"+w+"',"+i+")"}">${pinyin?`<ruby>${zh(w)}<rt>${lex.get(w)[1]}</rt></ruby>`:zh(w)}</button>`;
      parts.push(prefix||end?`<span class="ink-phrase">${prefix}${token}${end}</span>`:token);
      prefix='';
    }
    return parts.join('')+prefix;
  }
  function sentence(s,i){
    const [line,en]=s.lines[i],d=desk();
    return `<div class="ink-line" id="ink-line-${i}" data-current="${pos(s)===i}">
      <button class="ink-audio" aria-label="Listen to sentence ${i+1}" onclick="ChineseStories.play(${i})">${icon('sound')}</button>
      <div><div class="ink-zh" lang="zh">${typeset(line,i,d.pinyin)}</div>
      ${d.english?`<p>${esc(en)}</p>`:''}</div></div>`;
  }
  function body(s){
    const d=desk(),i=pos(s),last=i===s.lines.length-1;
    return `<div class="rail-lines" aria-label="Go to a line">${s.lines.map((_,n)=>`<button aria-label="Line ${n+1}" aria-current="${n===i?'step':'false'}" onclick="ChineseStories.jump(${n})"></button>`).join('')}</div><div class="ink-lines" style="--ink-size:${state.settings.size}px">${d.focus?sentence(s,i):s.lines.map((_,j)=>sentence(s,j)).join('')}</div>
      <div class="ink-foot">${d.focus?`<button class="ink-btn" ${i?'':'disabled'} onclick="ChineseStories.move(-1)">Previous</button><span>${i+1} / ${s.lines.length}</span>`:''}
      ${!d.focus||last?`<button class="ink-action" onclick="ChineseStories.check()">Check understanding ${icon('arrow')}</button>`:`<button class="ink-action" onclick="ChineseStories.move(1)">Next ${icon('arrow')}</button>`}</div>`;
  }
  function reader(id){
    const s=byID.get(id),d=desk();
    $('view').innerHTML=`<article class="ink ink-reader"><div class="rail-reader-nav"><button class="ink-link" onclick="ChineseStories.library('${s.episode?'Route':'Stories'}')">${icon('back')} ${s.episode?'Episode route':'Stories'}</button>
      <button class="ink-link" onclick="ChineseStories.earTraining()">${phones} Listen &amp; match</button></div>
      <div class="ink-banner">${art(s)}${pin(s)}<div><small>${s.episode?'Part '+code(s.episode)+' / 09 · ':''}Level ${s.level} &nbsp; · &nbsp; ${count(s)} characters</small><h1 lang="zh">${title(s)}</h1><span>${esc(s.title)}</span></div></div>
      <div id="ink-page"><div class="ink-controls">
      <button class="ink-btn" id="ink-play" onclick="ChineseStories.play()">${icon('sound')} Listen</button>
      ${[['pinyin','Pinyin'],['english','English'],['focus','Focus']].map(([k,l])=>`<button class="ink-btn" aria-pressed="${d[k]}" title="${k==='focus'?'Read one line at a time':l}" onclick="ChineseStories.toggle('${k}',this)">${l}</button>`).join('')}
      <button class="ink-btn" aria-label="Change text size" onclick="ChineseStories.size()">Aa</button></div>
      <p class="ink-info">Tap any word to hear it, see its meaning or save it.</p>
      <div id="ink-body">${body(s)}</div></div></article>`;
  }
  function redraw(){const s=current();if(s&&$('ink-body'))$('ink-body').innerHTML=body(s)}
  function toggle(k,btn){
    stop();const d=desk();d[k]=!d[k];btn.setAttribute('aria-pressed',String(d[k]));save();redraw();
  }
  function size(){const sizes=[23,27,32];setSetting('size',sizes[(sizes.indexOf(state.settings.size)+1)%3]);redraw()}
  function jump(i){
    const s=current();if(!s||!s.lines[i])return;
    move(i-pos(s));if(!desk().focus)reveal(i);
  }
  function move(n){
    stop();const s=current(),i=pos(s)+n;if(!s.lines[i])return;desk().pos[s.id]=i;save();redraw();
  }
  function stop(){
    if(!listening)return;
    listening=null;resetMonitor();studioSpeechToken++;window.speechSynthesis?.cancel();studioSpeechPhase='idle';studioSpeaking='';
    if($('ink-play'))$('ink-play').innerHTML=icon('sound')+' Listen';
  }
  function play(single){
    const was=listening;stop();if(was&&single==null)return;
    const s=current();if(!s)return;
    const ticket=listening={};
    const next=i=>{
      if(ticket!==listening||current()!==s)return;
      if(!s.lines[i])return stop();
      desk().pos[s.id]=i;save();redraw();
      $('ink-play').textContent='Stop';
      if(single==null&&!desk().focus)reveal(i);
      speak(lineText(s.lines[i][0]),undefined,{kind:'reading',onEnd:()=>{if(ticket===listening)single==null?next(i+1):stop()},onError:()=>{if(ticket===listening)stop()}});
    };
    next(single??(pos(s)===s.lines.length-1?0:pos(s)));
  }
  function lookup(w,i){
    stop();const s=current();desk().pos[s.id]=i;save();
    document.querySelectorAll('.rail-lines button').forEach((el,n)=>el.setAttribute('aria-current',n===i?'step':'false'));
    document.querySelectorAll('.ink-line').forEach(el=>el.dataset.current=String(el.id==='ink-line-'+i));
    const [,py,en]=lex.get(w);
    personalMarkAssistance(plain(w));
    studyModal(`<section class="ink ink-definition"><h2 lang="zh">${zh(w)}</h2><strong>${esc(py)}</strong><p>${esc(en)}</p>
      <div class="ink-controls"><button class="ink-btn" onclick="speak('${zh(w)}')">${icon('sound')} Listen</button>
      <button class="ink-action" onclick="ChineseStories.saveWord('${w}',${i},this)">${has(w)?'Remove word':'Save word'}</button></div>
      <div class="ink-example" lang="zh">${lineText(s.lines[i][0])}</div><p>${esc(s.lines[i][1])}</p>
      ${example(w,s.id)}${[...new Set(plain(w))].filter(c=>cardByChar[c]).map(c=>`<button class="ink-btn" onclick="openStudyCharacter('${c}')">Study ${text(c)} ${icon('arrow')}</button>`).join('')}</section>`);
  }
  function saveWord(w,i,el,id){
    const d=desk(),remove=has(w);
    if(remove){d.saved=d.saved.filter(([key])=>key!==w);delete d.schedule[w]}
    else d.saved.unshift([w,id||current().id,i]);
    save();
    if(el){el.textContent=remove?'Save word':'Remove word';
      document.querySelectorAll('.ink-token').forEach(b=>{if(b.dataset.word===w)b.dataset.saved=String(!remove)})}
    else render();
    toast(remove?'Removed from My words':'Saved to My words');
  }
  function bank(){
    const list=desk().saved;
    if(!list.length)return '<div class="ink-empty">'+book+'Tap a word in a story and choose Save word to practice it here.<button class="ink-action" onclick="ChineseStories.library(\'Stories\',true)">Find a story</button></div>';
    return `<div id="ink-page">${echoCard()}<div class="ink-head"><h2>My words</h2><button class="ink-link" onclick="ChineseStories.earTraining(true)">${phones} Listen &amp; match</button><button class="ink-action" onclick="ChineseStories.drill()">Practice ${Math.min(list.length,10)} ${icon('arrow')}</button></div>
      ${list.map(([w,id,i])=>`<div class="ink-wordrow"><button class="ink-btn" aria-label="Listen to ${zh(w)}" onclick="speak('${zh(w)}')">${icon('sound')}</button>
        <button class="ink-context" onclick="ChineseStories.source('${w}','${id}',${i})"><strong lang="zh">${zh(w)}</strong> ${lex.get(w)[1]} · ${esc(lex.get(w)[2])}<small>${esc(sources.get(id).title)} ↗</small></button>
        <button class="ink-btn" aria-label="Remove ${zh(w)}" onclick="ChineseStories.saveWord('${w}')">${icon('close')}</button></div>`).join('')}</div>`;
  }
  // A short sound-to-print round. Use words in the current passage or saved words,
  // with distractors of similar length. Recognition here never grants course XP.
  function earTraining(saved=false){
    stop();
    const s=current(),list=saved?desk().saved:s?.lines.flatMap(([line],i)=>words(line).filter(k=>lex.has(k)).map(w=>[w,s.id,i]));
    if(!list?.length)return;
    const items=new Map();
    for(const row of list)if(!items.has(plain(row[0])))items.set(plain(row[0]),row);
    const choices=[...lex.keys()].filter(w=>!w.includes('¹'));
    const pool=shuffle([...items.values()]).sort((a,b)=>Number(plain(a[0]).length===1)-Number(plain(b[0]).length===1));
    const questions=pool.slice(0,saved?10:5).map(([w,id,i])=>{
      const [,py,meaning]=lex.get(w),correct=zh(w);
      const otherSounds=shuffle(choices.filter(k=>lex.get(k)[1].toLowerCase()!==py.toLowerCase()).map(zh).filter(v=>v!==correct));
      const similar=otherSounds.filter(v=>v.length===correct.length);
      const options=[...new Set([...similar,...otherSounds])].slice(0,2);
      return {w,i,s:sources.get(id),sound:true,correct,meaning,options:shuffle([correct,...options])};
    });
    begin(questions,null,saved?'saved':'passage');hear();
  }
  function hear(){
    const quiz=run,t=quiz?.list[quiz.at];
    if(!t?.sound||!$('rail-play'))return;
    stop();
    const token=listening={};
    const finish=()=>{
      if(token!==listening)return;
      listening=null;
      $('rail-play')?.classList.remove('playing');
    };
    const fallback=()=>{
      if(token!==listening)return;
      finish();
      if(run===quiz&&$('rail-gloss'))$('rail-gloss').open=true;
    };
    $('rail-play').classList.add('playing');
    const ok=speak(zh(t.w),undefined,{kind:'reading',onEnd:finish,onError:fallback});
    if(ok===false)fallback();
  }
  function soundPrompt(t){
    return `<h2>Which word did you hear?</h2>
      <button class="rail-play" id="rail-play" onclick="ChineseStories.hear()">${phones}
        <span aria-hidden="true">${[8,16,24,13,28,21,10,18,30,16,8,13,22,17,7].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*70}ms"></i>`).join('')}</span> Replay</button>
      <details id="rail-gloss"><summary>Meaning hint</summary>${esc(t.meaning)}</details>`;
  }
  function drill(){
    const deck=shuffle([...desk().saved]).slice(0,10),choices=[...lex.keys()];
    if(!deck.length)return;
    begin(deck.map(([w,id,i])=>{
      const answer=lex.get(w)[2],others=shuffle(choices.filter(k=>lex.get(k)[2]!==answer));
      return {s:sources.get(id),i,q:zh(w),correct:answer,options:shuffle([answer,...[...new Set(others.map(k=>lex.get(k)[2]))].slice(0,2)]),w};
    }),null);
  }
  function check(){
    const s=current();if(!s)return;
    stop();begin(s.check.map(([i,q,a,b,c])=>({s,i,q,correct:a,options:shuffle([a,b,c])})),s);
  }
  function begin(list,story,mode=null){
    run={list,story,mode,at:0,right:0,chosen:null};paint();
    $('ink-page').scrollIntoView?.({block:'start'});
  }
  function paint(){
    const {list,story,at,right,chosen}=run,t=list[at],hit=chosen===t?.correct;
    const context=run.mode==='context'||run.mode==='story-context';
    const listeningRound=Boolean(run.mode)&&!context,fromPassage=run.mode==='passage'||run.mode==='story-context';
    const leave=fromPassage?'ChineseStories.returnToText()':story?'ChineseStories.reread()':"ChineseStories.library('My words')";
    const back=`<button class="ink-link" onclick="${leave}">${icon('back')} ${fromPassage?'Back to story':story?'Read again':'My words'}</button>`;
    let html='';
    if(!t){
      const perfect=right===list.length;
      if(story&&perfect&&!desk().done.includes(story.id)){desk().done.push(story.id);save()}
      const next=story&&(story.episode?series[story.episode]:stories.find(s=>!s.episode&&!stamped(s)&&s.id!==story.id&&s.level===story.level));
      html=`<div class="ink-finish"><b lang="zh">${perfect?(story?(story.episode?unlock(story):seals[story.art]):'好'):text('练')}</b><h2>${right} / ${list.length} correct</h2><p>${perfect?(story?themes[story.art]+' · Level '+story.level+' stamp earned':'Practice complete'):'Try the missed answers again.'}</p>
        ${story?.episode&&perfect?ticket():''}
        ${story&&perfect?`<button class="ink-link" onclick="ChineseStories.contextRound(true)">${phones} Practice in context</button>`:''}
        <button class="ink-action" onclick="${!perfect?(story?'ChineseStories.check()':'ChineseStories.retry()'):next?"ChineseStories.open('"+next.id+"')":story?(story.episode?"ChineseStories.library('Route')":"ChineseStories.library('Stories')"):listeningRound?'ChineseStories.earTraining('+(!fromPassage)+')':context?'ChineseStories.contextRound('+fromPassage+')':'ChineseStories.drill()'}">${perfect?(story?(story.episode?(next?'Next episode':'View route'):(next?'Next story':'All stories')):'Practice again'):'Try again'} ${icon('arrow')}</button></div>`;
    }else{
      html=`<p class="ink-info">${story?'Story check':context?'In context':listeningRound?'Listen &amp; match':'Word practice'} · ${at+1} of ${list.length}</p>
        ${context?contextPrompt(t,chosen):listeningRound?soundPrompt(t):`<h2 ${t.w?'lang="zh"':''}>${esc(t.q)}</h2>`}
        ${t.options.map((opt,i)=>`<button class="ink-option" ${listeningRound||context?'lang="zh"':''} ${chosen!==null?'disabled':''} data-mark="${chosen===null?'':opt===t.correct?'right':opt===chosen?'wrong':''}" onclick="ChineseStories.answer(${i})">${chosen===null?'':opt===t.correct?'✓ ':opt===chosen?'✕ ':''}${esc(opt)}</button>`).join('')}
        ${chosen===null?'':`<div class="ink-proof" role="status"><b>${hit?'Correct':'Answer · '+esc(t.correct)}${t.w?' · '+lex.get(t.w)[1]:''}${listeningRound?' · '+esc(t.meaning):''}</b>
          <div lang="zh">${lineText(t.s.lines[t.i][0])}</div>${esc(t.s.lines[t.i][1])}</div>
          <button class="ink-action" onclick="ChineseStories.next()">${at===list.length-1?'Results':'Continue'} ${icon('arrow')}</button>`}`;
    }
    $('ink-page').innerHTML='<div class="ink-quiz" tabindex="-1">'+back+html+'</div>';
    $('ink-page').querySelector('.ink-quiz')?.focus?.({preventScroll:true});
  }
  function answer(i){
    const t=run?.list[run.at];if(!t||run.chosen!==null||!t.options[i])return;
    stop();run.chosen=t.options[i];schedule(t,run.chosen===t.correct);if(run.chosen===t.correct)run.right++;else t.missed=true;paint();
  }
  function next(){if(!run?.chosen)return;stop();run.at++;run.chosen=null;paint();if(run.mode)hear();$('ink-page').scrollIntoView?.({block:'start'})}
  function retry(){begin(run.list.filter(t=>t.missed).map(t=>({...t,missed:false,options:shuffle(t.options)})),null,run.mode);run.retry=true;if(run.mode)hear()}
  return {validate,front,switchShow,tune,pref,revealText,playLine,respond,rewind,fmWord,source,signOff,contextRound,playContext,feature,jump,turnShelf,earTraining,hear,returnToText:()=>{stop();run=null;reader(activeReading);window.scrollTo({top:0})},book,shelf,library,render,reader,lookup,saveWord,play,stop,toggle,size,move,check,drill,answer,next,retry,random,
    pin:togglePin,open:openStory,filter:setFilter,search:q=>{query=q;results()},hasStory:id=>byID.has(id),
    reread:()=>{run=null;desk().pos[activeReading]=0;save();reader(activeReading);window.scrollTo({top:0})}};
})();

// Register the backup extension once its implementation exists. This also
// keeps the early migration independent of native browser globals.
const validateCourseDesk=rxValidate;
rxValidate=function(raw){
  const clean=validateCourseDesk(raw);
  clean.ink=ChineseStories.validate(raw?.ink);
  return clean;
};
rxDesk().ink=ChineseStories.validate(window.__inkDesk);
delete window.__inkDesk;
renderRead=ChineseStories.render;
const inkCourseReader=renderReader;
renderReader=function(id){return ChineseStories.hasStory(id)?ChineseStories.reader(id):inkCourseReader(id)};
const inkChrome=chrome;
chrome=function(...args){ChineseStories.stop();return inkChrome(...args)};
const inkNav=mainNavigationMarkup;
mainNavigationMarkup=function(mobile=false){
  const markup=inkNav(mobile),reading=['read','reader'].includes(currentView);
  const entry=`<button type="button" class="${reading?'active ':''}ink-nav" ${reading?'aria-current="page"':''} onclick="ChineseStories.library('Stories')">${ChineseStories.book}<span>Read</span></button>`;
  const base=reading?markup.replace(/\bactive\b/g,'').replace(/ aria-current="page"/g,''):markup;
  if(mobile){
    const nav=base.replace(/<button[^>]*bx-nav-arcade[^>]*>[\s\S]*?<\/button>/,entry);
    return ['arcade','game'].includes(currentView)?nav.replace('class=" bx-nav-tools ', 'aria-current="page" class="active bx-nav-tools '):nav;
  }
  const action="ChineseStories.library('Stories')";
  if(typeof AX_PRIMARY!=='undefined'&&!AX_PRIMARY.includes(action))AX_PRIMARY.splice(2,0,action);
  return base.replace(/<button[^>]*scroll-nav-tab/,match=>entry+match);
};
