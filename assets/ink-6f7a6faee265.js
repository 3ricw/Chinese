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
  const desk = () => rxDesk().ink ??= validate();
  let tab='Stories', filter='All', query='', run=null, listening=null;
  function validate(raw={}) {
    const data = {pins:[],done:[],saved:[],pos:{},last:'',pinyin:false,english:false,focus:false};
    if(!raw||typeof raw!=='object')return data;
    for(const key of ['pins','done'])data[key]=stories.filter(s=>Array.isArray(raw[key])&&raw[key].includes(s.id)).map(s=>s.id);
    const seen=new Set();
    for(const row of Array.isArray(raw.saved)?raw.saved:[]){
      if(!Array.isArray(row))continue;
      const [word,id,i]=row,line=byID.get(id)?.lines[Number.isInteger(i)?i:-1];
      if(line&&lex.has(word)&&!seen.has(word)&&words(line[0]).includes(word)){
        data.saved.push([word,id,i]);seen.add(word);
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
      ${tab==='My words'?bank():`${selectRoute()}<div class="ink-find">${icon('search')}<input type="search" value="${esc(query)}" aria-label="Search stories" placeholder="Search English, 汉字 or pinyin" oninput="ChineseStories.search(this.value)"><button aria-label="Random unread story" onclick="ChineseStories.random()">Surprise me</button></div>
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
  function typeset(line,i,pinyin){
    // Bind opening and closing punctuation to a word so a line never starts with a comma.
    const tokens=words(line),parts=[];
    let prefix='';
    for(let j=0;j<tokens.length;j++){
      const w=tokens[j];
      if(!lex.has(w)){prefix+=w;continue}
      let end='';
      while(j+1<tokens.length&&!lex.has(tokens[j+1])&&tokens[j+1]!=='“')end+=tokens[++j];
      const token=`<button class="ink-token" data-word="${w}" data-saved="${has(w)}" onclick="ChineseStories.lookup('${w}',${i})">${pinyin?`<ruby>${zh(w)}<rt>${lex.get(w)[1]}</rt></ruby>`:zh(w)}</button>`;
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
    listening=null;studioSpeechToken++;window.speechSynthesis?.cancel();studioSpeechPhase='idle';studioSpeaking='';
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
      ${[...new Set(plain(w))].filter(c=>cardByChar[c]).map(c=>`<button class="ink-btn" onclick="openStudyCharacter('${c}')">Study ${text(c)} ${icon('arrow')}</button>`).join('')}</section>`);
  }
  function saveWord(w,i,el){
    const d=desk(),remove=has(w);
    if(remove)d.saved=d.saved.filter(([key])=>key!==w);
    else d.saved.unshift([w,current().id,i]);
    save();
    if(el){el.textContent=remove?'Save word':'Remove word';
      document.querySelectorAll('.ink-token').forEach(b=>{if(b.dataset.word===w)b.dataset.saved=String(!remove)})}
    else render();
    toast(remove?'Removed from My words':'Saved to My words');
  }
  function bank(){
    const list=desk().saved;
    if(!list.length)return '<div class="ink-empty">'+book+'Tap a word in a story and choose Save word to practice it here.<button class="ink-action" onclick="ChineseStories.library(\'Stories\',true)">Find a story</button></div>';
    return `<div id="ink-page"><div class="ink-head"><h2>My words</h2><button class="ink-link" onclick="ChineseStories.earTraining(true)">${phones} Listen &amp; match</button><button class="ink-action" onclick="ChineseStories.drill()">Practice ${Math.min(list.length,10)} ${icon('arrow')}</button></div>
      ${list.map(([w,id,i])=>`<div class="ink-wordrow"><button class="ink-btn" aria-label="Listen to ${zh(w)}" onclick="speak('${zh(w)}')">${icon('sound')}</button>
        <button class="ink-context" onclick="ChineseStories.open('${id}',${i})"><strong lang="zh">${zh(w)}</strong> ${lex.get(w)[1]} · ${esc(lex.get(w)[2])}<small>${esc(byID.get(id).title)} ↗</small></button>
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
      return {w,i,s:byID.get(id),sound:true,correct,meaning,options:shuffle([correct,...options])};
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
      return {s:byID.get(id),i,q:zh(w),correct:answer,options:shuffle([answer,...[...new Set(others.map(k=>lex.get(k)[2]))].slice(0,2)]),w};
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
    const listeningRound=Boolean(run.mode),fromPassage=run.mode==='passage';
    const leave=fromPassage?'ChineseStories.returnToText()':story?'ChineseStories.reread()':"ChineseStories.library('My words')";
    const back=`<button class="ink-link" onclick="${leave}">${icon('back')} ${fromPassage?'Back to story':story?'Read again':'My words'}</button>`;
    let html='';
    if(!t){
      const perfect=right===list.length;
      if(story&&perfect&&!desk().done.includes(story.id)){desk().done.push(story.id);save()}
      const next=story&&(story.episode?series[story.episode]:stories.find(s=>!s.episode&&!stamped(s)&&s.id!==story.id&&s.level===story.level));
      html=`<div class="ink-finish"><b lang="zh">${perfect?(story?(story.episode?unlock(story):seals[story.art]):'好'):text('练')}</b><h2>${right} / ${list.length} correct</h2><p>${perfect?(story?themes[story.art]+' · Level '+story.level+' stamp earned':'Practice complete'):'Try the missed answers again.'}</p>
        ${story?.episode&&perfect?ticket():''}
        <button class="ink-action" onclick="${!perfect?(story?'ChineseStories.check()':'ChineseStories.retry()'):next?"ChineseStories.open('"+next.id+"')":story?(story.episode?"ChineseStories.library('Route')":"ChineseStories.library('Stories')"):listeningRound?'ChineseStories.earTraining('+(!fromPassage)+')':'ChineseStories.drill()'}">${perfect?(story?(story.episode?(next?'Next episode':'View route'):(next?'Next story':'All stories')):'Practice again'):'Try again'} ${icon('arrow')}</button></div>`;
    }else{
      html=`<p class="ink-info">${story?'Story check':listeningRound?'Listen &amp; match':'Word practice'} · ${at+1} of ${list.length}</p>
        ${listeningRound?soundPrompt(t):`<h2 ${t.w?'lang="zh"':''}>${esc(t.q)}</h2>`}
        ${t.options.map((opt,i)=>`<button class="ink-option" ${listeningRound?'lang="zh"':''} ${chosen!==null?'disabled':''} data-mark="${chosen===null?'':opt===t.correct?'right':opt===chosen?'wrong':''}" onclick="ChineseStories.answer(${i})">${chosen===null?'':opt===t.correct?'✓ ':opt===chosen?'✕ ':''}${esc(opt)}</button>`).join('')}
        ${chosen===null?'':`<div class="ink-proof" role="status"><b>${hit?'Correct':'Answer · '+esc(t.correct)}${t.w?' · '+lex.get(t.w)[1]:''}${listeningRound?' · '+esc(t.meaning):''}</b>
          <div lang="zh">${lineText(t.s.lines[t.i][0])}</div>${esc(t.s.lines[t.i][1])}</div>
          <button class="ink-action" onclick="ChineseStories.next()">${at===list.length-1?'Results':'Continue'} ${icon('arrow')}</button>`}`;
    }
    $('ink-page').innerHTML='<div class="ink-quiz" tabindex="-1">'+back+html+'</div>';
    $('ink-page').querySelector('.ink-quiz')?.focus?.({preventScroll:true});
  }
  function answer(i){
    const t=run?.list[run.at];if(!t||run.chosen!==null||!t.options[i])return;
    stop();run.chosen=t.options[i];if(run.chosen===t.correct)run.right++;else t.missed=true;paint();
  }
  function next(){if(!run?.chosen)return;stop();run.at++;run.chosen=null;paint();if(run.mode)hear();$('ink-page').scrollIntoView?.({block:'start'})}
  function retry(){begin(run.list.filter(t=>t.missed).map(t=>({...t,missed:false,options:shuffle(t.options)})),null,run.mode);if(run.mode)hear()}
  return {validate,feature,jump,turnShelf,earTraining,hear,returnToText:()=>{stop();run=null;reader(activeReading);window.scrollTo({top:0})},book,shelf,library,render,reader,lookup,saveWord,play,stop,toggle,size,move,check,drill,answer,next,retry,random,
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
