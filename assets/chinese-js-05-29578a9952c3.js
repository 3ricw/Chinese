/* Lesson-specific word cards. Keep words separate from single-character mastery.
   Keys use the printed headword, so changing the teaching order never loses a review. */
const WordSteps = (() => {
 const decks = new Map(), day = 86400000;
 let lesson, showing=false, serial=0;
 function entries(id) {
   if (decks.has(id)) return decks.get(id);
   const order=COURSE_SEQUENCE[id],rank=w=>{
     const pos=[...w].map(ch=>order.indexOf(ch)).filter(i=>i>=0);
     return pos.length?Math.max(...pos):999;
   };
   const rows=COURSE_PHRASES[id] || WORDS[id].slice().sort((a,b)=>rank(a[0])-rank(b[0]));
   const list=rows.map(([word,py,en,traditional,line,other,gloss])=>{
     const e=EXAMPLE_CONTEXT[word],sentence=e?.sentence;
     return {word,py,en,traditional:traditional||e?.traditional||courseTraditional(word),line:line||sentence?.[0],
       other:other||e?.traditionalSentence,gloss:gloss||sentence?.[2]};
   });
   decks.set(id,list);
   return list;
 }
 function validate(raw) {
   const clean={sessions:{},grades:{},last:null};
   if(!raw||typeof raw!=='object')return clean;
   for(const [id] of CHAPTERS) {
     if(id===raw.last)clean.last=id;
     const valid=new Set(entries(id).map(w=>w.word));
     for(const w of valid) {
       const key=id+'|'+w,g=raw.grades?.[key];
       if(Number.isInteger(g?.stage)&&g.stage>=0&&g.stage<=6&&Number.isSafeInteger(g.due)&&g.due>=0&&g.due<Date.now()+100*day)
         clean.grades[key]={stage:g.stage,due:g.due};
     }
     const r=raw.sessions?.[id];
     if(!r||!Array.isArray(r.queue)||!r.queue.length||r.queue.length>10||!r.queue.every(w=>valid.has(w))
       ||!Number.isInteger(r.at)||r.at<0||r.at>=r.queue.length)continue;
     const missed=Array.isArray(r.missed)?[...new Set(r.missed.filter(w=>valid.has(w)&&r.queue.slice(0,r.at).includes(w)))]:[];
     clean.sessions[id]={queue:r.queue.slice(),at:r.at,missed};
   }
   return clean;
 }
 function data(){const d=rxDesk();return d.wordSteps??=validate()}
 function grade(w,id=lesson){return rxDesk().wordSteps?.grades[id+'|'+w]}
 function planned(id) {
   const words=entries(id).map(w=>w.word),now=Date.now();
   const due=words.filter(w=>grade(w,id)?.due<=now).sort((a,b)=>grade(a,id).due-grade(b,id).due);
   const fresh=words.filter(w=>!grade(w,id));
   return {words,due,fresh,queue:due.concat(fresh).slice(0,5)};
 }
 function prompt(id) {
   if(data().sessions[id])return ' · Resume';
   const n=planned(id).due.length;
   return n?' · '+n+' due':'';
 }
 function nextSet(id){
   const ids=CHAPTERS.map(row=>row[0]),others=ids.filter(k=>k!==id);
   const due=others.find(k=>planned(k).due.length);
   const target=due||ids.slice(ids.indexOf(id)+1).find(k=>planned(k).fresh.length);
   if(!target)return '';
   const label=(due?'Review ':'Next · ')+lessonLabel(target);
   return `<button class="btn primary" onclick="WordSteps.open('${target}')">${esc(label)} ${icon('arrow')}</button>`;
 }
 function link(id){
   const {words,fresh,due}=planned(id);
   const label=rxDesk().wordSteps?.sessions[id]?'Resume words':due.length?due.length+' due':fresh.length?words.length+' words':'Practice again';
   return `<button type="button" class="btn word-launch" onclick="WordSteps.open('${id}')">${icon('layers')} Word cards · ${label}</button>`;
 }
 function open(id) {
   lesson=id||data().last||(state.lastChapter==='I'?'1':state.lastChapter);
   if(!courseForLesson(lesson))lesson='1';
   data().last=lesson;save();
   showing=false;
   draw();
 }
 function start(mix=false) {
   const p=planned(lesson);
   const queue=mix?shuffle(p.words.slice()).slice(0,5):p.queue;
   if(!queue.length||data().sessions[lesson])return;
   data().sessions[lesson]={queue,at:0,missed:[]};showing=false;save();draw();
 }
 function reveal(key) {
   if(key!==serial||!data().sessions[lesson])return;
   showing=true;draw();
 }
 function rate(good,key){
   const r=data().sessions[lesson];
   if(!showing||key!==serial||!r)return;
   const word=r.queue[r.at],old=grade(word),now=Date.now(),k=lesson+'|'+word;
   if(!good){
     if(!r.missed.includes(word)){
       r.missed.push(word);
       r.queue.splice(Math.min(r.at+3,r.queue.length),0,word);
     }
     data().grades[k]={stage:0,due:now+600000};
   }else if(!r.missed.includes(word)&&(!old||old.due<=now)){
     const stage=Math.min(6,(old?.stage||0)+1);
     data().grades[k]={stage,due:now+[0,1,3,7,14,30,60][stage]*day};
   }
   showing=false;
   r.at++;
   const done=r.at===r.queue.length;
   if(done)delete data().sessions[lesson];
   save();draw(done?r:null);
 }
 // A single isolated glyph can produce a different reading in system voices.
 const audioPhrases={'c2-17|还':'还押金','c2-20|地':'高兴地走','c2-17|当':'当押金','c2-19|假':'放假'};
 function say(word){
   const r=data().sessions[lesson],item=entries(lesson).find(v=>v.word===r?.queue[r.at]);
   if(item&&showing)speak(!word&&item.line?item.line:(audioPhrases[lesson+'|'+item.word]||item.word));
 }
 function draw(done){
   const key=++serial,r=data().sessions[lesson],p=planned(lesson),list=entries(lesson),traditional=state.settings.script==='traditional';
   const form=v=>traditional?v.traditional:v.word;
   let body;
   if(r){
     const item=list.find(v=>v.word===r.queue[r.at]),line=traditional?(item.other||text(item.line||'')):item.line;
     const glyph=form(item),progress=Math.round(100*r.at/r.queue.length);
     const context=line&&line.includes(glyph)?esc(line).replace(esc(glyph),'<b>'+esc(glyph)+'</b>'):esc(line||'');
     body=`<div class="ws-count"><span>${r.missed.includes(item.word)?'Try again':lessonLabel(lesson)}</span>${r.at+1} / ${r.queue.length}</div>
      <div class="ws-track"><i style="width:${progress}%"></i></div>
      <div class="ws-face"><strong lang="zh" style="--chars:${Math.max(4,glyph.length)}">${esc(glyph)}</strong>${showing?`
       <button class="textbtn" onclick="WordSteps.say(true)" aria-label="${audioPhrases[lesson+'|'+item.word]?'Hear in a phrase':'Hear word'}">${icon('sound')} ${esc(item.py)}</button><h3>${esc(item.en)}</h3>
       ${line?`<button class="ws-example" onclick="WordSteps.say(false)"><span lang="zh">${context} ${icon('sound')}</span><small>${esc(item.gloss)}</small></button>`:''}`:
       '<p>Say it aloud. What does it mean?</p>'}</div>
      <div class="ws-buttons">${showing?`<button class="btn" onclick="WordSteps.rate(false,${key})">Again</button><button class="btn primary" onclick="WordSteps.rate(true,${key})">Got it ${icon('check')}</button>`:`<button class="btn primary" onclick="WordSteps.reveal(${key})">Show answer</button>`}</div>`;
   }else{
     const n=p.words.length-p.fresh.length,up=p.queue;
     const summary=done?(done.missed.length?'Review in 10 minutes · '+done.missed.map(w=>form(list.find(v=>v.word===w))).join(' · '):up.length?'Set complete. Ready for the next few words?':'You’re caught up. Your next review is scheduled.'):'';
     const action=up.length?`<button class="btn primary" onclick="WordSteps.start()">${p.due.length?'Review':n?'Continue':'Start'} · ${up.length} ${up.length===1?'card':'cards'} ${icon('arrow')}</button>`:nextSet(lesson);
     body=`<div class="ws-count"><span>${n} / ${list.length} tried</span><span>${p.due.length} due</span></div>
       <div class="ws-track"><i style="width:${100*n/list.length}%"></i></div>
       <div class="ws-intro"><p>${esc(summary||(up.length?'Read related words together. Missed words come back for a second try.':'You’re caught up for now.'))}</p>
       ${up.length?`<div lang="zh">${up.map(w=>esc(form(list.find(v=>v.word===w)))).join('<i>→</i>')}</div>`:''}</div>
       <div class="ws-buttons">${action}<button class="btn${action?'':' primary'}" onclick="WordSteps.start(true)">Shuffle</button></div>
       <details><summary>All ${list.length} words</summary>${list.map(item=>`<div class="ws-line"><b lang="zh">${esc(form(item))}</b><span>${esc(item.py)}<small>${esc(item.en)}</small></span></div>`).join('')}</details>`;
   }
   showCompanionModal(`<section class="word-steps">
     <header><h2>${done?'Set complete':'Word cards'}</h2><button class="iconbtn" onclick="closeModal()" aria-label="Save and close word cards">${icon('close')}</button></header>
     <select class="input" aria-label="Word card chapter" onchange="WordSteps.open(this.value)">${CHAPTERS.map(([id,t])=>`<option value="${id}" ${id===lesson?'selected':''}>${esc(lessonLabel(id)+(id==='I'?'':' · '+t))}${prompt(id)}</option>`).join('')}</select>
     ${body}</section>`,false,'Word cards');
   document.querySelector('.word-steps .ws-buttons button.primary')?.focus({preventScroll:true});
 }
 document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||
      !document.querySelector('.word-steps .ws-face')||e.target?.tagName==='SELECT')return;
   if(e.key===' '&&!showing){
     e.preventDefault();e.stopPropagation();reveal(serial);
   }else if(showing&&(e.key==='1'||e.key==='2')){
     e.preventDefault();e.stopPropagation();rate(e.key==='2',serial);
   }
 },true);
 return {validate,entries,link,open,start,rate,reveal,say,planned};
})();

/* Discovery update: connect familiar characters, focused review, and reading. */
const RX_VERSION=1;
function rxDefaults(){return {version:RX_VERSION,saved:[],positions:{},focus:false}}
function rxValidate(raw){
 const out=rxDefaults();if(!raw||typeof raw!=='object')return out;
 const ids=new Set(READINGS.map(r=>r.id));
 out.saved=[...new Set(Array.isArray(raw.saved)?raw.saved.filter(id=>typeof id==='string'&&ids.has(id)):[])].slice(0,READINGS.length);
 if(raw.positions&&typeof raw.positions==='object')for(const [id,pos]of Object.entries(raw.positions)){
  const r=READINGS.find(r=>r.id===id);if(r&&Number.isInteger(pos)&&pos>=0)out.positions[id]=Math.min(pos,r.lines.length-1)
 }
 out.focus=raw.focus===true;
 if(raw.wordSteps)out.wordSteps=WordSteps.validate(raw.wordSteps);
 if(typeof raw.pathLast==='string'&&(/^(?:ink|rail)-[0-9]{1,2}$/.test(raw.pathLast)||laneScene(raw.pathLast)))out.pathLast=raw.pathLast;
 return out
}
function rxDesk(){return state.readingDesk??=(rxDefaults())}
const rxValidateStateBase=validateState;
validateState=function(raw){const clean=rxValidateStateBase(raw);clean.readingDesk=rxValidate(raw?.readingDesk);return clean};
// Read the optional extension after the original state migration; older backups simply get an empty shelf.
window.__inkDesk=window.__rxReadingDesk?.ink;state.readingDesk=rxValidate(window.__rxReadingDesk);
if(!rxDesk().pathLast&&typeof window.__inkDesk?.mapPlace?.[selectedCourseId]==='string'){
 const prior=window.__inkDesk.mapPlace[selectedCourseId];
 if(/^(?:rail|ink)-[0-9]{1,2}$/.test(prior)||laneScene(prior))rxDesk().pathLast=prior;
}delete window.__rxReadingDesk;save();

function rxFit(r){
 const chars=[...new Set((r?.lines||[]).flatMap(l=>[...l[0]]).filter(ch=>/[\u3400-\u9fff]/.test(ch)))];
 const unknown=chars.filter(ch=>!cardByChar[ch]||!familiar(cardByChar[ch]));
 return {chars,unknown,known:chars.length-unknown.length,percent:chars.length?Math.round((chars.length-unknown.length)/chars.length*100):0}
}
function rxReadingPicks(limit=3){
 const order=courseChapters().map(c=>c[0]),focus=Math.max(0,order.indexOf(courseFocusId())),hasFamiliar=uniqueCards().some(familiar);
 return courseReadings().filter(r=>hasFamiliar||r.lesson===currentCourse().lessons[0]).map((r,index)=>{const fit=rxFit(r),chapter=Math.max(0,order.indexOf(r.lesson));return {r,fit,index,score:fit.percent-(state.read[r.id]?24:0)-Math.max(0,chapter-focus)*8-fit.unknown.length*.6}})
 .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,limit)
}
function rxRecoveryCards(){
 const now=Date.now();return uniqueCards().filter(c=>state.cards[c.character]?.seen>0).sort((a,b)=>{
  const score=c=>{const p=state.cards[c.character];return (state.quizMisses[c.character]?100:0)+(p.due<=now?40:0)+(!familiar(c)?25:0)};
  return score(b)-score(a)||(state.cards[a.character].last||0)-(state.cards[b.character].last||0)
 }).slice(0,5)
}
function rxStartRecovery(){
 const cards=rxRecoveryCards();if(!cards.length){startSession('learn',currentCourse().lessons[0]);return}
 startSession('all',null,cards.map(c=>c.character));if(!session)return;
 session.mode='missed';session.reasons=Object.fromEntries(cards.map(c=>[c.character,state.quizMisses[c.character]?'Recent miss':state.cards[c.character].due<=Date.now()?'Due for review':'Keep the shape familiar']));
 session.targetedPractice=true;checkpointSession('cards',session);renderSession()
}
// A first-time learner stays on the same route as the greeting. Only
// completed steps earn a checkmark, and unfinished course sessions win.
function rxConversationAction(){
 const j=trailData(),data=laneData(),scene=laneNextStop(),run=data.runs[scene.id],stops=laneStops();
 const paused=run&&(run.pos<run.queue.length||lanePreparing(scene.id));
 if(!paused&&!(j.enrolled&&j.intent==='beginner'&&!data.stamps[scene.id]))return null;
 const step=laneLessonSteps(scene.id)[data.lessons[scene.id]?.at||0],stage=step?.stage??3;
 const label='Lesson '+(stops.findIndex(c=>c.id===scene.id)+1)+' of '+stops.length;
 return {route:true,stage,eyebrow:label+(paused?' · In progress':' · Up next'),title:scene.title,
   copy:['Learn the characters.','Put the characters together.','Read a short exchange.','Choose your replies.'][stage],
   button:paused?'Resume lesson':'Start lesson',action:`laneStart('${scene.id}')`,meta:scene.place};
}
function rxLessonMap(action){
 const phase=savedResume?.data?.memoryCoach?.steps?.[savedResume.data.pos]?.phase;
 let steps,at;
 if(action.route){
  steps=['Characters','Words','Practice','Talk'];at=action.stage;
 }else if(action.action.startsWith("startSession('learn'")||action.action==='resumeSession()'&&phase){
  steps=['Learn','Match','Recall'];at=phase==='recall'?2:phase==='choose'?1:0;
 }else return '';
 return `<ol class="lesson-map" aria-label="Lesson order">${steps.map((name,i)=>`<li${i===at?' aria-current="step"':''} class="${i<at?'past':''}"><b>${i<at?'✓':i+1}</b>${name}</li>`).join('')}</ol>`;
}
function rxNextAction(){
 // Home has one job: resume real unfinished practice, or start this chapter.
 // Review and catch-up remain deliberate options in More and Tools.
 const practice=labHomeAction();if(practice?.action==='labResume()')return practice;
 if(savedResume)return {eyebrow:'Your saved practice',title:'Pick up where you stopped',copy:'Your place is saved. Continue when you’re ready.',button:'Resume practice',action:'resumeSession()',meta:'Your saved session'};
 const small=trailHomeAction();if(small)return small;
 const conversation=rxConversationAction();if(conversation)return conversation;
 const chapterId=courseFocusId(),info=CHAPTERS.find(c=>c[0]===chapterId)||CHAPTERS[0],plan=memoryLearningPlan(chapterId);
 const studied=uniqueCards().filter(c=>state.cards[c.character]?.seen>0).length;
 if(studied<6&&plan.fresh.length){
  const n=plan.fresh.length;
  return {eyebrow:(studied?'Next small set':'Start here')+' · '+currentCourse().name,title:studied?`Meet ${n} new characters`:`Meet your first ${n} characters`,copy:'See the shapes and meanings, then try reading from memory.',button:`Learn ${n} characters`,action:`startSession('learn','${chapterId}')`,meta:'Guided introduction',first:!studied};
 }
 return {eyebrow:chapterId==='I'?'Foundations':lessonLabel(chapterId),title:info[1],copy:'Read each character before revealing. Then rate your recall.',button:'Start chapter',action:`startSession('all','${chapterId}')`,meta:info[1]}
}

let rxBuddyTap=0;
function rxPetBuddy(){
 if(!cleanBuddyEnabled())return;rxBuddyTap++;
 const moods=['happy','thinking','celebrate'],mood=moods[rxBuddyTap%3];
 cleanReactionIndex++;const art=$('rx-home-buddy-art');if(art)art.innerHTML=cleanReactionArt(mood);
 if(typeof axReactBuddy==='function')axReactBuddy();
 const note=$('rx-buddy-note');if(note)note.textContent=state.settings.companionMessages===false?'':[
 'Try writing the tricky one before revealing it.','Try reading it once before you listen.','Try comparing the left and right parts.'
 ][rxBuddyTap%3];
 if(typeof personalityReact==='function')personalityReact('feed_tip','home-pet-'+rxBuddyTap,{mood,visualOnly:true})
}
function rxBookCard(r,{compact=false}={}){
 const fit=rxFit(r),saved=rxDesk().saved.includes(r.id),chapterIndex=Math.max(0,courseChapters().findIndex(c=>c[0]===r.lesson));
 const glyphs=[...new Set(r.lines.flatMap(l=>[...l[0]]).filter(ch=>/[\u3400-\u9fff]/.test(ch)))].slice(0,2).map(text).join('');
 return `<article class="rx-book ${compact?'rx-book-small':''}" style="--rx-book-shift:${chapterIndex%3}"><button class="rx-book-open" type="button" onclick="openReading('${r.id}')" aria-label="Read ${esc(r.title)}"><div class="rx-book-cover" aria-hidden="true"><span class="rx-book-chapter">${r.lesson==='I'?'Foundations':lessonLabel(r.lesson)}</span><span lang="zh">${esc(glyphs)}</span><i>${icon('read')}</i></div><div class="rx-book-copy"><span class="rx-book-fit">${fit.percent}% of characters familiar</span><h3>${esc(r.title)}</h3><p>${esc(r.subtitle)}</p><span class="small muted">${r.lines.length} paragraphs · ${state.read[r.id]?'Read again':'Open passage'} ${icon('arrow')}</span></div></button><button type="button" class="iconbtn rx-book-save ${saved?'is-saved':''}" aria-label="${saved?'Remove saved reading':'Save reading'}: ${esc(r.title)}" aria-pressed="${saved}" onclick="rxToggleReading('${r.id}')">${icon('star')}</button><button type="button" class="textbtn rx-book-prep" onclick="rxPreviewReading('${r.id}')">${fit.unknown.length?'Preview '+fit.unknown.length+' unfamiliar characters':'Preview vocabulary'} ${icon('chevron')}</button></article>`
}
function rxToggleReading(id){
 if(!READINGS.some(r=>r.id===id))return;const d=rxDesk(),has=d.saved.includes(id);d.saved=has?d.saved.filter(x=>x!==id):[...d.saved,id];save();
 document.querySelectorAll('.rx-book-save,.rx-reader-save').forEach(b=>{if(b.getAttribute?.('onclick')===`rxToggleReading('${id}')`){b.setAttribute('aria-pressed',String(!has));b.classList.toggle('is-saved',!has);const r=READINGS.find(r=>r.id===id);b.setAttribute('aria-label',`${has?'Save reading':'Remove saved reading'}: ${r.title}`)}});
 if(currentView==='read'&&rxLibraryFilter==='saved')updateReadingLibrary();
 toast(has?'Removed from your reading list':'Saved to your reading list')
}
function rxPreviewReading(id){
 const r=READINGS.find(r=>r.id===id);if(!r)return;markReadingAssistance();const fit=rxFit(r),chars=(fit.unknown.length?fit.unknown:fit.chars).slice(0,12);
 studyModal(`<section class="rx-prep"><span class="eyebrow">Before you read</span><h2>${esc(r.title)}</h2><p class="small muted">${fit.unknown.length?`${fit.unknown.length} unfamiliar characters. Start with a few below; tap any one for help.`:'You have recalled all the characters in this passage. Try reading without pinyin.'}</p><div class="rx-prep-grid">${chars.map(ch=>{const c=cardByChar[ch]||extra[ch],support=r.support?.find(x=>x[0]===ch);return `<button class="rx-prep-word" onclick="openStudyCharacter('${ch}')"><strong lang="zh">${esc(text(ch))}</strong><span>${esc(c?.pinyin||support?.[1]||'Look up')}</span><small>${esc(c?.meaning||support?.[2]||'Supporting character')}</small></button>`}).join('')}</div><button class="btn primary full" onclick="rxOpenReadingFromLookup('${id}')">Read the passage ${icon('arrow')}</button></section>`)
}
function rxClearOverlay(){lookupCardHistory=[];closeModal()}
function rxOpenReadingFromLookup(id){if(!READINGS.some(r=>r.id===id))return;rxClearOverlay();openReading(id)}
function rxHomeGoalMarkup(){
 const today=state.activity[dayKey()]?.cards||0,goal=state.settings.goal||20,pct=Math.min(100,Math.round(today/goal*100));
 return `<button class="rx-home-goal" onclick="navigate('stats')" aria-label="Daily practice: ${today} of ${goal} checks. Open progress"><span><strong>${pct>=100?'Daily goal complete':'Today’s practice'}</strong><span>${today} / ${goal}</span></span><span class="rx-goal-track" aria-hidden="true"><span style="width:${pct}%"></span></span></button>`
}
function rxHomeMoreMarkup(){
 const due=dueCards().length;
 return `<details class="rx-home-more"><summary>${icon('review')}<span><strong>Review &amp; help</strong></span>${icon('chevron')}</summary><div class="rx-home-more-body"><div class="ax-list" aria-label="More learning options"><button type="button" class="ax-row" onclick="navigate('review')"><span class="ax-tile ax-indigo">${icon('review')}</span><span class="ax-row-text"><strong>Review</strong><small>${due?`${due} due now`:'Recall quizzes and similar shapes'}</small></span>${icon('chevron')}</button><button type="button" class="ax-row" onclick="catchupOpen()"><span class="ax-tile ax-green">${icon('target')}</span><span class="ax-row-text"><strong>Catch up on chapters</strong><small>Review missed lessons</small></span>${icon('chevron')}</button><button type="button" class="ax-row" onclick="rxOpenHomeHelp()"><span class="ax-tile ax-orange">${icon('learn')}</span><span class="ax-row-text"><strong>How to use the app</strong><small>Learning steps, tools, and ratings</small></span>${icon('chevron')}</button></div></div></details>`
}

/* A small window into the current lesson adds useful context, not another task.
   Showing or opening these shapes never submits a recall answer. */
function rxHomeProtectedCharacters(){
 const protectedChars=new Set(),collect=data=>{
  if(!data||data.done)return;
  // Session payloads already pass backup/resume validation. This bounded,
  // conservative scan also covers compound-word and traditional answers.
  try{for(const ch of JSON.stringify(data).slice(0,160000))if(/[\u3400-\u9fff]/.test(ch))protectedChars.add(ch)}catch{}
 };
 for(const value of [savedResume?.data,session,writeSession,quizSession,state.scrollSession,state.commonWords?.session,...Object.values(state.learningLab?.trail?.runs||{})])collect(value);
 for(const record of Object.values(state.courses?.records||{})){collect(record.resume?.data);collect(record.scrollSession)}
 for(const run of Object.values(state.learningLab?.runs||{}))collect(run);
 return protectedChars;
}
function rxHomeExplore(ch){
 const c=allUniqueCards().find(c=>c.character===ch);if(!c)return;
 if(typeof personalMarkAssistance==='function')personalMarkAssistance(c.character+text(c.character)+c.word+text(c.word));
 openStudyCharacter(c.character);
}
function rxHomeChapterMarkup(){
 const id=courseFocusId(),info=courseChapters().find(c=>c[0]===id),cards=uniqueCards(id);
 if(!info||!cards.length)return '';
 const practiced=cards.filter(c=>(state.cards[c.character]?.seen||0)>0).length;
 // Stable for a day; revisiting Home doesn't shuffle the content underneath you.
 const day=Math.floor(new Date(dayKey()+'T12:00:00').getTime()/86400000),offset=((day%cards.length)+cards.length)%cards.length,blocked=rxHomeProtectedCharacters();
 const preview=Array.from({length:cards.length},(_,i)=>cards[(offset+i)%cards.length]).filter(c=>![...c.character,...text(c.character)].some(ch=>blocked.has(ch))).slice(0,3);
 return `<section class="rx-home-chapter" aria-labelledby="rx-home-chapter-title"><div class="rx-chapter-heading"><div><span class="eyebrow">Inside ${esc(lessonLabel(id))}</span><h2 id="rx-home-chapter-title">${esc(info[1])}</h2><p>${practiced} of ${cards.length} characters practiced</p></div><button type="button" class="textbtn" onclick="openChapter('${id}')">Open lesson ${icon('arrow')}</button></div>${preview.length?`<div class="rx-chapter-shapes" style="--rx-shape-count:${preview.length}" aria-label="A few shapes from this lesson">${preview.map(c=>`<button type="button" class="rx-chapter-shape" onclick="rxHomeExplore('${c.character}')" aria-label="Explore ${esc(text(c.character))}: ${esc(c.pinyin)}, ${esc(c.meaning)}"><strong lang="zh">${esc(text(c.character))}</strong><span><b>${esc(c.pinyin)}</b><small>${esc(c.meaning)}</small></span>${icon('chevron')}</button>`).join('')}</div><p class="rx-chapter-hint">Tap a shape for examples, memory cues, and your notes.</p>`:`<ol class="rx-chapter-path" aria-label="How this lesson works"><li><span>1</span><strong>Meet the shapes</strong><small>Notice the parts.</small></li><li><span>2</span><strong>Recall without help</strong><small>Try before revealing.</small></li><li><span>3</span><strong>Revisit later</strong><small>Return on another day.</small></li></ol>`}</section>`;
}

function rxHomeGuideMarkup(){
 return `<aside class="rx-home-guide" aria-labelledby="rx-guide-title"><details class="rx-guide-disclosure"><summary><span class="rx-guide-summary-copy"><strong id="rx-guide-title">How to learn here</strong><span>Meet · recall · revisit</span></span>${icon('chevron')}</summary><div class="rx-guide-body"><ol><li><span class="rx-guide-icon" aria-hidden="true">${icon('picture')}</span><div><strong>Meet it</strong><p>See the shape, sound, and meaning.</p></div></li><li><span class="rx-guide-icon" aria-hidden="true">${icon('cover')}</span><div><strong>Read it without help</strong><p>Try first. Reveal, then rate.</p></div></li><li><span class="rx-guide-icon" aria-hidden="true">${icon('review')}</span><div><strong>Come back to it</strong><p>Review on later days.</p></div></li></ol><button class="textbtn" onclick="rxOpenHomeHelp()" data-ui-sound="open">Show me around ${icon('arrow')}</button></div></details></aside>`;
}
/* The map is an index over existing exercises, not a second progress ledger.
   Numbers name ink stories. Negative numbers name rail stories. */
const Journey=(()=>{
 const routes=[
  [
   ['Lantern Lane','gate','tea','street','market'],
   ['Night market',1,7,4,-11],
   ['After class',2,6,-13,-14],
   ['Rain or shine',3,8,-16,9],
   ['Weekend plans',-12,-15,-17,-10],
   ['On the coast',5,-18,14,-19],
   ['At the café',16,-20,13,10],
   ['Against the clock',11,-21,12,-25],
   ['City lights',-22,18,-23,-26],
   ['Postcards',-24,15,17,-27]
  ],[
   ['Around town','meeting','books','noodles','cinema'],
   ['After hours',19,21,22,25],
   ['Station stories',-28,-30,20,23],
   ['Lost letters',24,-32,-33,26],
   ['The crossing',27,-31,-34,-36],
   ['Memory lane',-29,-35,28,29],
   ['Homecoming',30,31,-38,34],
   ['One more stop',32,-37,-39,-40],
   ['The missing piece',33,35,-41,-42],
   ['Last light',36,-43,-44,-45],
   ['The Night Train',-1,-2,-3,-4],
   ['Journey’s end',-5,-6,-7,-8,-9]
  ]
 ];
 const stories=new Map(INK_STORIES.map(s=>[s.id,s]));
 const seals='市校雨食行书茶雪江夜面站桥影信风映海'.split('');
 const maps=[routes.flat()].map(route=>{
   let n=0;
   return route.map(([name,...ids],index)=>({name,index,levels:ids.map((key,i)=>{
     const scene=typeof key==='string',id=scene?key:key<0?'rail-'+(-key):'ink-'+key;
     const item=scene?laneScene(id):stories.get(id);
     return {scene,id,item,n:++n,world:index,i};
   })}));
 });
 const route=()=>maps[0];
 const all=()=>route().flatMap(w=>w.levels);
 const get=id=>all().find(x=>x.id===id);
 const marked=l=>l.scene?!!laneData().stamps[l.id]:!!rxDesk().ink?.done.includes(l.id);
 const paused=l=>{
   if(!l.scene)return !marked(l)&&rxDesk().ink?.pos[l.id]!=null;
   const r=laneData().runs[l.id];
   return !!r&&(r.pos<r.queue.length||lanePreparing(l.id));
 };
 function next(){
   const levels=all(),bookmark=get(rxDesk().pathLast)||get(rxDesk().ink?.mapPlace?.[selectedCourseId]);
   if(bookmark&&paused(bookmark))return bookmark;
   if(bookmark&&marked(bookmark)){
     const order=levels.slice(bookmark.n).concat(levels.slice(0,bookmark.n));
     return order.find(l=>!marked(l));
   }
   const chats=levels.filter(l=>l.scene&&paused(l)).sort((a,b)=>laneData().runs[b.id].touched-laneData().runs[a.id].touched);
   return chats[0]||levels.find(x=>!marked(x));
 }
 function note(id){
   if(!get(id))return;
   const desk=rxDesk().ink??=ChineseStories.validate();
   rxDesk().pathLast=id;desk.mapPlace??={};desk.mapPlace[laneScene(id)?.course||selectedCourseId]=id;
 }
 function open(id){
   const l=get(id);if(!l)return;
   if(l.scene)laneStart(id);
   else {note(id);ChineseStories.open(id,undefined,true)}
 }
 function stamp(l){
   const raw=l.scene?l.item.seal:seals[l.item.art];
   const zh=laneZh(raw);
   return state.settings.script==='traditional'?({风:'風',桥:'橋'})[zh]||zh:zh;
 }
 function status(l){
   if(paused(l))return 'In progress';
   return marked(l)?'Completed':'';
 }
 const path=(points)=>{
   let line='M'+points[0].join(' ');
   for(let i=1;i<points.length;i++){
     const [x,y]=points[i],[a,b]=points[i-1],mid=(x+a)/2;
     line+=' C'+[mid,b,mid,y,x,y].join(' ');
   }
   return line;
 };
 function trail(world,show,active){
   const list=world.levels,points=list.map((l,i)=>[13+74*i/(list.length-1),i%2?59:34]);
   const line=path(points),completed=list.findIndex(l=>!marked(l));
   const through=completed<0?list.length:completed+1;
   return `<div class="map-track" data-world="${world.index}" role="group" aria-label="Level map">
    <svg class="map-road" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
     <path d="${line}"/>
     ${through>1?`<path class="walked" d="${path(points.slice(0,through))}"/>`:''}
    </svg>
    ${list.map((l,i)=>{
     const here=active===l,selected=l===show,done=marked(l),[x,y]=points[i];
     const label='Level '+l.n+', '+l.item.title+(here?', current level':'')+(status(l)?', '+status(l):'');
     return `<button type="button" class="map-stop${done?' collected':''}${here?' current':''}" style="left:${x}%;top:${y}%" onclick="Journey.${selected&&active?'open':'pick'}('${l.id}')" aria-controls="level-choice" aria-pressed="${selected}" ${here?'aria-current="step"':''} aria-label="${esc(label)}">
      <span class="map-coin" lang="zh" aria-hidden="true">${esc(stamp(l))}</span>
      ${done?`<span class="map-check" aria-hidden="true">${icon('check')}</span>`:''}
      <span class="map-num" aria-hidden="true">${l.n}</span>
     </button>`;
    }).join('')}
   </div>`;
 }
 function stages(l){
   let labels=['Read','Check','Stamp'],stage=marked(l)?3:0;
   if(l.scene){
     labels=['Characters','Words','Practice','Talk'];
     const step=laneLessonSteps(l.id)[laneData().lessons[l.id]?.at||0];
     stage=marked(l)&&!paused(l)?4:step?.stage??3;
   }
   return `<ol class="lesson-map" aria-label="Level steps">${labels.map((name,i)=>`<li${i===stage?' aria-current="step"':''} class="${i<stage?'past':''}">${name}</li>`).join('')}</ol>`;
 }
 function describe(l){
   if(paused(l)&&l.scene)return lanePathStatus(l.item)==='Ready for conversation'?'Continue your conversation with '+l.item.person+'.':'Continue where you left off with '+l.item.person+'.';
   if(l.scene)return 'Learn '+LANE_CHAPTERS[l.id][0].map(w=>laneZh(w)).join(' · ')+' and talk to '+l.item.person+'.';
   return (paused(l)?'Continue at line '+(rxDesk().ink.pos[l.id]+1)+' of '+l.item.lines.length:'Read '+l.item.lines.length+' lines')+', then answer '+l.item.check.length+' questions.';
 }
 function board(id){
   const current=next(),finished=!current;
   const list=all(),l=get(id)||current||list[list.length-1],world=route()[l.world];
   const isSelected=!!id&&l!==current,done=marked(l),pending=paused(l),complete=finished&&!id;
   const action=complete?"Journey.worlds()":`Journey.open('${l.id}')`;
   const label=complete?'Replay a world':pending?(l.scene?'Resume lesson':'Resume story'):done?'Replay level '+l.n:'Start level '+l.n;
   const progress=world.levels.filter(marked).length;
   const title=complete?currentCourse().name+' complete':l.item.title;
   const hint=complete?'All '+list.length+' levels cleared. Your stamps are saved.':describe(l);
   return `<section class="rx-hero level-detail" id="level-choice" aria-label="Selected level">
     <span class="level-glyph${done?' has-stamp':''}" lang="zh" aria-hidden="true">${esc(stamp(l))}</span>
     <div class="feed-home-copy"><div class="map-label">${complete?'All stamps collected':'Game level '+l.n+' · '+(status(l)||(l.scene?'Conversation':'Story'))}</div>
      <h2 aria-live="polite">${esc(title)}</h2>
      <p class="rx-hero-description" id="rx-task-details">${esc(hint)}</p></div>
     ${complete?'':stages(l)}
     <div class="ax-hero-actions"><button class="btn primary" aria-describedby="rx-task-details" onclick="${action}" data-ui-sound="open">${label} ${icon('arrow')}</button>
      ${isSelected?`<button class="map-return" onclick="Journey.pick()">${current?'Back to '+current.n:'Done'}</button>`:''}</div>
    </section>
    <div class="map-scenery">
     <header class="map-header">
       <div><h1>${world.name}</h1><span>World ${world.index+1} of ${route().length}<em> · ${progress}/${world.levels.length} cleared</em></span></div>
       <nav aria-label="Worlds"><button type="button" class="map-turn" onclick="Journey.world(${world.index-1})" ${world.index?'':'disabled'} aria-label="Previous world">${icon('back')}</button>
       <button type="button" class="map-turn" onclick="Journey.world(${world.index+1})" ${world.index+1<route().length?'':'disabled'} aria-label="Next world">${icon('arrow')}</button>
       <button type="button" onclick="Journey.worlds()" aria-haspopup="dialog" aria-label="All worlds">Map</button></nav>
     </header>
     ${trail(world,l,current)}
    </div>
    ${PalTalk.home()}`;
 }
 function pick(id){
   const root=document.getElementById('journey-map');
   if(!root||currentView!=='home'||id&&!get(id))return;
   root.innerHTML=board(id);
   if(typeof PixelMap==='object')PixelMap.mount();
   root.querySelector?.('.map-stop[aria-pressed=true]')?.focus?.({preventScroll:true});
 }
 function worlds(){
   const levels=all(),n=next(),done=levels.filter(marked).length;
   showCompanionModal(`<div class="world-picker">
     <header><div><span>${esc(currentCourse().name)} · ${done} of ${levels.length} levels</span><h2>All worlds</h2></div>
     <button type="button" class="iconbtn" onclick="closeModal()" aria-label="Close map">${icon('close')}</button></header>
     <p>Tap a town to travel there.</p>
     <div class="px-region" role="group" aria-label="World map">${route().map(w=>{
       const full=w.levels.every(marked),here=n?.world===w.index;
       return `<button type="button" class="${full?'is-clear':''}${here?' is-here':''}" onclick="Journey.world(${w.index})" aria-label="World ${w.index+1}, ${w.name}${here?', you are here':full?', cleared':''}"><b>${full?'✓':w.index+1}</b></button>`;
     }).join('')}</div>
     <div class="world-list">${route().map(w=>{
       const count=w.levels.filter(marked).length,here=n?.world===w.index;
       const first=w.levels[0],last=w.levels.at(-1);
       return `<button type="button" onclick="Journey.world(${w.index})" ${here?'aria-current="step"':''}><b>${w.index+1}</b><span>${w.name}<small>Levels ${first.n}–${last.n}${here?' · You are here':''}</small></span><span>${count===w.levels.length?'✓':count+'/'+w.levels.length}</span>${icon('chevron')}</button>`;
     }).join('')}</div>
   </div>`,false,'All worlds');
   if(typeof PixelMap==='object')PixelMap.region();
   else document.querySelector('.world-list [aria-current]')?.scrollIntoView?.({block:'nearest'});
 }
 function world(i){
   const w=route()[i];if(!w)return;
   closeModal();
   const n=next();
   pick(n?.world===i?n.id:(w.levels.find(l=>!marked(l))||w.levels[0]).id);
   $('view').scrollTop=0;
 }
 function finish(id){
   const l=get(id);if(!l)return '';
   const w=route()[l.world],n=next(),complete=w.levels.every(marked);
   return `<div class="level-receipt">${PalTalk.art(complete?'cheer':'celebrate','is-hop')}
    <strong>${complete?'World '+(w.index+1)+' complete':'Level '+l.n+' complete'}</strong>
    <div aria-hidden="true">${w.levels.map(s=>`<b class="${marked(s)?'has-stamp':''}">${marked(s)?'✓':s.n}</b>`).join('')}</div>
    <button class="ink-action" onclick="navigate('home')">Back to my map ${icon('arrow')}</button>
    ${n?`<button class="textbtn" onclick="Journey.open('${n.id}')">Level ${n.n} · ${esc(n.item.title)} ${icon('arrow')}</button>`:''}
   </div>`;
 }
 return {all,get,next,marked,worldOf:i=>route()[i],board,pick,worlds,world,note,open,finish};
})();


function rxOpenHomeHelp(){
 studyModal(`<section class="rx-home-help"><span class="eyebrow">How to play</span><h2>Follow your map</h2>
 <p>Tap a shop on Home and your traveller walks there. The gold sign is your next level. Learn a few characters, build words and use them in a conversation. Finish to collect a stamp.</p>
 <p>After four conversations, read a short story. Tap a word for help, then check your understanding. A perfect check earns the story stamp. You can retry as often as you like.</p>
 <p>All worlds lets you jump ahead or replay levels. Course has textbook chapters. Scroll, music and Daily Five are optional practice.</p>
 <p>Open Tools for the dictionary, handwriting and your saved notes.</p>
 <details><summary>How do I rate a flashcard?</summary><p>Pick Again / 1 if you missed it, Almost / 2 if you hesitated, or Got it / 3 if you read it on your own. Hints, notes, and audio count as help.</p></details>
 <button class="btn primary" onclick="rxClearOverlay()">Got it</button></section>`);
}
renderHome=function(){
 document.body.classList.remove('feed-focus');
 const completed=Math.max(0,Number(state.activity[dayKey()]?.cards)||0),goal=Math.max(1,Number(state.settings.goal)||20);
 const dailyProgress=Math.min(100,Math.round(100*completed/goal));
 const action=rxNextAction(),buddy=cleanBuddyEnabled();
 const resume=!action.route&&(savedResume||action.action==='labResume()'||action.action==="navigate('trail')");
 $('view').innerHTML=`<div class="flow-home feed-home rx-home rx-home-calm rx-home-minimal map-home">
  <div class="rx-greeting"><h2>${state.profile.name?'Welcome, '+esc(state.profile.name):'Your learning path'}</h2><button class="textbtn" onclick="rxOpenHomeHelp()">How it works ${icon('chevron')}</button></div>
  <div class="rx-home-start"><div id="journey-map">${Journey.board()}</div></div>
  ${resume?`<button class="home-continue" onclick="${action.action}"><span>${icon('layers')} ${esc(action.button)} · ${esc(action.meta)}</span>${icon('arrow')}</button>`:''}
  <div class="map-side"><div class="map-side-title"><h2>Extra practice</h2>  ${rxDesk().ink?.music?.tracks.length?`<button class="home-continue" onclick="ChineseStories.library('Music');SongRoom.panel('saved')"><span>My songs · ${rxDesk().ink.music.tracks.length}</span></button>`:''}<button class="textbtn rx-home-progress" onclick="navigate('stats')" aria-label="Your progress. ${completed} of ${goal} daily checks"><span class="desk-ring" style="--filled:${dailyProgress}%" aria-hidden="true"></span>Today ${completed}/${goal}</button></div>
  ${typeof GameFeel==='object'?GameFeel.strip():''}
  <div class="home-shortcuts simple-pair">
    ${typeof SongRoom==='undefined'?'':SongRoom.banner()}
    ${typeof ChineseStories==='undefined'?'':ChineseStories.todayCard()}
  </div>
  <details class="path-more"><summary>${icon('layers')} More practice ${icon('chevron')}</summary>
  ${typeof ChineseStories==='undefined'?'':ChineseStories.quick()}

  <div class="home-options">
  <details class="home-fold" id="home-stories"><summary>${icon('read')} Stories &amp; radio ${icon('chevron')}</summary><div class="home-sections">
  ${typeof ChineseStories==='undefined'?'':ChineseStories.front()}
  ${typeof ChineseStories==='undefined'?'':ChineseStories.shelf()}

  </div></details>
  <details class="home-fold" id="home-study"><summary>${icon('layers')} My chapter ${icon('chevron')}</summary><div class="home-sections">
  <div class="path-chapter"><span>${esc(currentCourse().name)} · ${esc(lessonLabel(courseFocusId()))}</span>
   ${!action.route?`<div>${esc(action.title)}</div><button class="ink-btn" onclick="${action.action}">${esc(action.button)}</button>`:''}
   <button class="ink-btn" onclick="openScrollQuickAccess()">${scrollNavIcon()} Open Scroll</button></div>
  ${typeof axHomeMetrics==='function'?axHomeMetrics():''}
  ${rxHomeChapterMarkup()}
  <details class="ln-character-route"><summary>Character practice ${icon('chevron')}</summary>${trailHomeMarkup()}</details>
  <div class="ink-pet" ${buddy?"":"hidden"}><div class="rx-companion-scene"><div class="rx-buddy-stage">${buddy?`<button class="feed-home-companion rx-buddy" onclick="rxPetBuddy()" aria-label="Greet your companion"><span id="rx-home-buddy-art">${cleanReactionArt('happy')}</span></button>`:`<span class="rx-quiet-glyph" lang="zh" aria-hidden="true">讀</span>`}</div>${buddy?`<button class="textbtn rx-buddy-name" onclick="openJourney()">${esc(starterData().forms[state.companion.stage])} · Lv. ${companionLevel()} ${icon('chevron')}</button><p class="rx-buddy-note" id="rx-buddy-note" aria-live="polite" ${state.settings.companionMessages===false?'hidden':''}>Tap to say hello</p>`:''}</div></div>

  </div></details>
  <details class="home-fold" id="home-talk"><summary>${icon('sound')} Conversations ${icon('chevron')}</summary><div class="home-sections">
  ${laneHomeMarkup()}

  </div></details>
  ${rxHomeMoreMarkup()}
  </div>
  </details></div><div class="flow-home-footer"><div id="flow-save-status">${flowSaveStatus()}</div></div>
 </div>`;
 if(typeof PixelMap==='object')PixelMap.mount();cleanSyncHeaderBuddy();if(bxNotice){toast(bxNotice);bxNotice=''}
};

/* Reading shelf: recommendations and saved passages reuse the original chapter folders. */
let rxLibraryFilter='all';
readingStoryCards=function(readings){return `<div class="story-grid rx-library-books">${readings.map(r=>rxBookCard(r)).join('')}</div>`};
const rxReadingMatchBase=libraryReadingMatches;
libraryReadingMatches=function(r){return rxReadingMatchBase(r)&&(rxLibraryFilter!=='saved'||rxDesk().saved.includes(r.id))&&(rxLibraryFilter!=='comfortable'||rxFit(r).percent>=80)};
const rxReadBase=renderRead;
renderRead=function(...args){
 rxReadBase(...args);const shelf=`<section class="rx-reading-discover"><div class="rx-section-heading"><div><span class="eyebrow">Chosen from your progress</span><h2>Start with these</h2></div></div><div class="rx-book-grid rx-book-grid-three">${rxReadingPicks(3).map(x=>rxBookCard(x.r,{compact:true})).join('')}</div></section><div class="rx-library-filters" role="group" aria-label="Reading collections">${[['all','All passages'],['saved','Saved'],['comfortable','80%+ familiar']].map(([value,label])=>`<button class="btn ${rxLibraryFilter===value?'primary':''}" aria-pressed="${rxLibraryFilter===value}" onclick="rxSetReadingFilter('${value}')">${label}</button>`).join('')}<span>Familiarity counts characters, not vocabulary comprehension.</span></div>`;
 $('view').querySelector('.reading-library-controls')?.insertAdjacentHTML('beforebegin',shelf);updateReadingLibrary()
};
function rxSetReadingFilter(value){if(!['all','saved','comfortable'].includes(value))return;rxLibraryFilter=value;renderRead()}
const rxFolderBase=readingFolderMarkup;
readingFolderMarkup=function(){if(rxLibraryFilter==='all')return rxFolderBase();const folders=courseChapters().map(([id,title])=>{const matches=READINGS.filter(r=>r.lesson===id&&libraryReadingMatches(r));return matches.length?`<details class="reading-folder" open><summary><span class="reading-folder-icon">${icon('folder')}</span><span class="reading-folder-label"><strong>${id==='I'?'Foundations':`${lessonLabel(id)} · ${esc(title)}`}</strong><span class="small muted">${matches.length} ${matches.length===1?'passage':'passages'}</span></span>${icon('chevron')}</summary><div class="reading-folder-body">${readingStoryCards(matches)}</div></details>`:''}).join('');return folders||`<section class="panel rx-empty"><h2>${rxLibraryFilter==='saved'?'Your reading list is empty':'No passages match yet'}</h2><p class="muted">${rxLibraryFilter==='saved'?'Tap the star on a passage to save it here.':'Keep learning, or browse all passages with vocabulary help.'}</p><button class="btn" onclick="rxSetReadingFilter('all')">Browse all passages</button></section>`};

/* Focus view keeps the same passage, quizzes, audio and clickable characters. */
function rxReadingIndex(id){const r=READINGS.find(r=>r.id===id);return r?Math.min(r.lines.length-1,Math.max(0,rxDesk().positions[id]||0)):0}
function rxFocusToolbar(id){const r=READINGS.find(r=>r.id===id),d=rxDesk(),i=rxReadingIndex(id);if(!r)return '';return `<div class="rx-focus-toolbar"><div class="rx-mode-pair" role="group" aria-label="Reading layout"><button class="${!d.focus?'active':''}" aria-pressed="${!d.focus}" onclick="rxSetReaderFocus('${id}',false)">${icon('read')} Passage</button><button class="${d.focus?'active':''}" aria-pressed="${d.focus}" onclick="rxSetReaderFocus('${id}',true)">${icon('target')} Focus</button></div><span>${d.focus?'One paragraph at a time':'Read the full passage'}</span><button class="textbtn" onclick="rxPreviewReading('${id}')">Preview vocabulary</button><button type="button" class="iconbtn rx-reader-save ${d.saved.includes(id)?'is-saved':''}" aria-label="${d.saved.includes(id)?'Remove saved reading':'Save reading'}: ${esc(r.title)}" aria-pressed="${d.saved.includes(id)}" onclick="rxToggleReading('${id}')">${icon('star')}</button></div>${d.focus?`<div class="rx-focus-steps" aria-label="Passage paragraphs">${r.lines.map((_,n)=>`<button type="button" class="${n===i?'active':''}" aria-label="Paragraph ${n+1} of ${r.lines.length}" ${n===i?'aria-current="step"':''} onclick="rxMoveReading('${id}',${n})"><span>${n+1}</span></button>`).join('')}</div>`:''}`}
const rxReaderBase=renderReader;
renderReader=function(id){
 rxReaderBase(id);$('view').querySelector('.reader-controls')?.insertAdjacentHTML('afterend',courseReadingNote(id));const r=READINGS.find(r=>r.id===id);if(!r)return;const focus=rxDesk().focus,i=rxReadingIndex(id),reader=$('view').querySelector('.reader');reader?.classList.toggle('rx-focus-reader',focus);
 $('view').querySelector('.reader-controls')?.insertAdjacentHTML('beforebegin',rxFocusToolbar(id));
 if(focus){$('view').querySelectorAll('.reader-line').forEach((el,index)=>{el.hidden=index!==i;el.setAttribute('aria-hidden',String(index!==i))});
  $('reading-quiz')?.insertAdjacentHTML('beforebegin',`<div class="rx-focus-footer"><button class="btn" ${i===0?'disabled':''} onclick="rxMoveReading('${id}',${i-1})">${icon('back')} Previous</button><span role="status">Paragraph ${i+1} / ${r.lines.length}</span><button class="btn primary" onclick="${i<r.lines.length-1?`rxMoveReading('${id}',${i+1})`:`startReadingQuiz('${id}')`}">${i<r.lines.length-1?'Next paragraph':'Take the quiz'} ${icon('arrow')}</button></div>`);
  const play=$('read-along-play');if(play){play.innerHTML=icon('sound')+' Listen to paragraph';play.setAttribute('onclick',`rxListenParagraph('${id}')`)}
  $('read-along-pause')?.remove();const status=$('read-along-status');if(status)status.textContent='Paragraph '+(i+1);
 }
};
function rxSetReaderFocus(id,value){if(currentView!=='reader'||activeReading!==id||!READINGS.some(r=>r.id===id)||typeof value!=='boolean')return;stopReadingAudio();window.speechSynthesis?.cancel();rxDesk().focus=value;save();renderReader(id)}
function rxMoveReading(id,index){const r=READINGS.find(r=>r.id===id);if(currentView!=='reader'||activeReading!==id||!r||!Number.isInteger(index)||index<0||index>=r.lines.length)return;stopReadingAudio();window.speechSynthesis?.cancel();rxDesk().positions[id]=index;save();renderReader(id);$('view').querySelector('.reader-line:not([hidden])')?.scrollIntoView?.({block:'nearest',behavior:'auto'})}
function rxListenParagraph(id){const r=READINGS.find(r=>r.id===id);if(currentView!=='reader'||activeReading!==id||!r)return;stopReadingAudio();markReadingAssistance();speak(r.lines[rxReadingIndex(id)][0])}

/* A character now leads back into the passages where it appears. */
const rxPaneBase=cleanStudyPane;
cleanStudyPane=function(c,tab){const base=rxPaneBase(c,tab);if(tab!=='usage')return base;const mentions=courseReadings().filter(r=>r.lines.some(l=>l[0].includes(c.character))).sort((a,b)=>rxFit(b).percent-rxFit(a).percent).slice(0,3);return base+(mentions.length?`<details class="clean-study-section rx-in-context"><summary>Read ${esc(han(c))} in a passage</summary><div>${mentions.map(r=>`<button class="rx-context-link" onclick="rxOpenReadingFromLookup('${r.id}')"><span><strong>${esc(r.title)}</strong><small>${rxFit(r).percent}% of characters familiar</small></span>${icon('arrow')}</button>`).join('')}</div></details>`:'')};

/* Extend the existing lookup so its hint / assistance accounting stays intact. */
const RX_ACTIONS=[['Course','Chapters and guided learning',"navigate('learn')"],['Scroll','New shapes and quick checks','openScrollQuickAccess()'],['Reading','Passages and saved reading list',"navigate('read')"],['Review','Due characters and targeted practice',"navigate('review')"],['Writing','Draw, type or use paper',"navigate('write')"],['Listening','Recognize a character by sound','startListeningPractice()'],['Arcade','Tones, sentences and more',"navigate('arcade')"],['Progress','Your practice history',"navigate('stats')"],['Settings','Appearance, audio and backups',"navigate('settings')"],['Chapter practice','Stories, puzzles, writing, decks and skills',"navigate('lab')"],['Visual library','Picture cues, plain characters and components','vmOpenLibrary()'],['Memory notes','Your own notes, pictures, mnemonics and reminders','personalOpenNotebook()'],['Apple Watch','Browser word search, saved words, topics, and native Watch setup','wristOpenSetup()'],['Catch up on chapters','A cross-course plan for missed lessons and later recall','catchupOpen()']];
function rxSearchItems(query){const q=normalize(String(query||'').slice(0,100));return {actions:RX_ACTIONS.map((a,index)=>({a,index})).filter(x=>!q||normalize(x.a[0]+' '+x.a[1]).includes(q)).slice(0,q?4:3),readings:q?courseReadings().filter(r=>normalize(r.title+' '+r.subtitle+' '+r.lines.map(l=>l.join(' ')).join(' ')).includes(q)).slice(0,3):[]}}
const RX_FIND_TYPES=[['all','All'],['characters','Characters'],['words','Words'],['readings','Readings'],['actions','Activities']];
let rxFindType='all',rxFindTurn=0,rxFindRows=[],rxFindActive=0;
const rxFindWordIndex=new Map(),rxFindReadingIndex=new Map();
function rxFindOpen(){return $('overlay').innerHTML.includes('id="flow-lookup-input"')}
function rxFindData(query){
 const raw=String(query||'').slice(0,100).trim(),q=normalize(raw),wordKey=typeof cwNorm==='function'?cwNorm(raw):q;
 const cards=quickLookupCards(raw),actions=raw?rxSearchItems(raw).actions:[9,1,3].map(index=>({index,a:RX_ACTIONS[index]}));
 const shortcuts=[
   ['search','Lyric Room','Find songs and learn from their lyrics','music lyrics songs youtube 听歌 聽歌 音乐 音樂 歌词 歌詞'],
   ['saved','My songs','Open saved songs','music saved favorites favourite 歌曲 收藏'],
   ['lists','Playlists','Add a YouTube or Spotify playlist','music youtube spotify 歌單 歌单']
 ];
 if(raw&&q.length)for(const [key,title,detail,tags] of shortcuts){
   if(normalize(title+' '+tags).includes(q))actions.push({index:key,a:[title,detail]});
 }
 const readings=raw?courseReadings().filter(r=>{if(!rxFindReadingIndex.has(r.id))rxFindReadingIndex.set(r.id,normalize(r.title+' '+r.subtitle+' '+r.lines.map(l=>l.join(' ')).join(' ')));return rxFindReadingIndex.get(r.id).includes(q)}):rxReadingPicks(3).map(x=>x.r);
 const words=typeof CW_WORDS==='undefined'?[]:raw?wordKey?CW_WORDS.filter(w=>{if(!rxFindWordIndex.has(w.id))rxFindWordIndex.set(w.id,cwNorm(w.s+' '+w.t+' '+w.p+' '+w.en));return rxFindWordIndex.get(w.id).includes(wordKey)}).sort((a,b)=>Number(b.s===raw||b.t===raw)-Number(a.s===raw||a.t===raw)):[]:cwDesk().saved.map(id=>CW_BY_ID[id]).filter(Boolean);
 return {
  actions:actions.map(({a,index})=>({kind:'actions',key:index,title:a[0],detail:a[1]})),
  characters:cards.map(c=>({kind:'characters',key:c.character,title:han(c),reading:c.pinyin,detail:c.meaning})),
  words:words.map(w=>({kind:'words',key:w.id,title:cwText(w),reading:w.p,detail:w.en})),
  readings:readings.map(r=>({kind:'readings',key:r.id,title:r.title,detail:r.subtitle}))
 };
}
quickLookupMarkup=function(query){
 const data=rxFindData(query),raw=String(query||'').slice(0,100).trim(),turn=++rxFindTurn;
 if(!RX_FIND_TYPES.some(([id])=>id===rxFindType))rxFindType='all';
 const keys=rxFindType==='all'?(raw?['characters','words','readings','actions']:['actions','characters','words']):[rxFindType];
 rxFindRows=[];rxFindActive=0;
 const filters=`<div class="rx-find-filters" role="group" aria-label="Search types">${RX_FIND_TYPES.map(([id,label])=>`<button type="button" aria-pressed="${id===rxFindType}" onclick="rxSetFindType('${id}')">${label}</button>`).join('')}</div>`;
 const groups=keys.map(kind=>{
  const rows=data[kind].slice(0,rxFindType==='all'?kind==='readings'?3:4:12);if(!rows.length)return '';
  const label=RX_FIND_TYPES.find(([id])=>id===kind)[1];
  return `<div class="rx-find-group" role="group" aria-label="${label}"><div class="rx-find-group-heading"><span class="eyebrow">${label}</span><span>${rows.length}${data[kind].length>rows.length?' shown':''}</span></div>${rows.map(row=>{
   const index=rxFindRows.push(row)-1,zh=['characters','words'].includes(kind);
   return `<button type="button" class="rx-find-result" role="option" id="rx-find-${turn}-${index}" aria-selected="${index===0}" tabindex="-1" data-rx-find="${index}" onclick="rxChooseFind(${turn},${index})"><span class="rx-find-copy"><strong ${zh?'lang="zh"':''}>${esc(row.title)}</strong>${row.reading?`<span class="rx-find-reading">${esc(row.reading)}</span>`:''}<small>${esc(row.detail||'')}</small></span>${icon(zh?'chevron':kind==='readings'?'read':'arrow')}</button>`;
  }).join('')}${data[kind].length>rows.length&&rxFindType==='all'?(()=>{const index=rxFindRows.push({kind:'filter',key:kind})-1;return `<button type="button" class="rx-find-more" role="option" id="rx-find-${turn}-${index}" aria-selected="false" tabindex="-1" data-rx-find="${index}" onclick="rxChooseFind(${turn},${index})">More ${label.toLowerCase()} ${icon('arrow')}</button>`})():''}</div>`;
 }).join('');
 const input=$('flow-lookup-input');if(rxFindRows.length)input?.setAttribute('aria-activedescendant',`rx-find-${turn}-0`);else input?.removeAttribute('aria-activedescendant');
 const count=rxFindRows.filter(row=>row.kind!=='filter').length;
 return `${filters}<div class="rx-find-status-row"><p class="rx-find-status" id="rx-find-status" role="status">${count?`${count} results shown${rxFindType==='all'?'':' · '+RX_FIND_TYPES.find(([id])=>id===rxFindType)[1]}`:'No matching results'}</p>${raw||rxFindType!=='all'?'<button class="textbtn" aria-label="Clear search and filters" onclick="rxResetFind()">Reset</button>':''}</div><div class="rx-find-list" id="rx-find-list" role="listbox" aria-label="Search results">${groups}</div>${groups?'':`<div class="rx-find-empty"><strong>${raw?'Try a shorter search':'Nothing saved here yet'}</strong><p>${raw?'Search either Chinese script, English, or pinyin.':'Find something first, then save it for later.'}</p><button class="btn" onclick="rxResetFind()">${raw?'Clear search & filters':'Show suggested activities'}</button></div>`}<p class="rx-find-keyboard"><kbd>↑</kbd><kbd>↓</kbd> Move <kbd>Enter</kbd> Open <kbd>Esc</kbd> Close</p>`;
};
function rxSetFindType(type){
 if(!rxFindOpen()||!RX_FIND_TYPES.some(([id])=>id===type))return;
 rxFindType=type;updateQuickLookup(flowLookupQuery);$('flow-lookup-input')?.focus({preventScroll:true});
}
function rxResetFind(){if(!rxFindOpen())return;rxFindType='all';$('flow-lookup-input').value='';updateQuickLookup('');$('flow-lookup-input').focus({preventScroll:true})}
function rxSetFindActive(index){
 if(!rxFindOpen()||!rxFindRows.length||!Number.isInteger(index))return;
 rxFindActive=(index+rxFindRows.length)%rxFindRows.length;
 $('flow-lookup-results')?.querySelectorAll('[data-rx-find]').forEach(el=>el.setAttribute('aria-selected',String(Number(el.dataset.rxFind)===rxFindActive)));
 const id=`rx-find-${rxFindTurn}-${rxFindActive}`;$('flow-lookup-input')?.setAttribute('aria-activedescendant',id);$(id)?.scrollIntoView?.({block:'nearest'});
}
function rxFindKey(event){
 if(!rxFindOpen()||event.isComposing||event.repeat&&event.key==='Enter'||event.ctrlKey||event.metaKey||event.altKey)return;
 if(!['ArrowDown','ArrowUp','Enter'].includes(event.key))return;
 event.preventDefault();event.stopPropagation?.();
 if(event.key==='Enter'){rxChooseFind(rxFindTurn,rxFindActive);return}
 rxSetFindActive(rxFindActive+(event.key==='ArrowDown'?1:-1));
}
function rxChooseFind(turn,index){
 if(!rxFindOpen()||turn!==rxFindTurn||!Number.isInteger(index)||!rxFindRows[index])return;
 const row=rxFindRows[index];
 if(row.kind==='characters')openStudyCharacter(row.key);
 else if(row.kind==='words')cwDetail(row.key);
 else if(row.kind==='readings')rxOpenReadingFromLookup(row.key);
 else if(row.kind==='actions'&&['search','saved','lists'].includes(row.key)){
   rxClearOverlay();ChineseStories.library('Music');if(row.key!=='search')SongRoom.panel(row.key);
 }
 else if(row.kind==='actions')rxRunAction(row.key);
 else if(row.kind==='filter')rxSetFindType(row.key);
}
function rxRunAction(index){if(!Number.isInteger(index)||!RX_ACTIONS[index])return;rxClearOverlay();const actions=[()=>navigate('learn'),()=>openScrollQuickAccess(),()=>navigate('read'),()=>navigate('review'),()=>navigate('write'),()=>startListeningPractice(),()=>navigate('arcade'),()=>navigate('stats'),()=>navigate('settings'),()=>navigate('lab'),()=>vmOpenLibrary()];actions[index]()}
const rxQuickBase=openQuickLookup;
openQuickLookup=function(...args){
 if(!rxFindOpen())rxFindType='all';rxQuickBase(...args);if(!rxFindOpen())return;
 const modal=document.querySelector('.practice-detail-modal'),h=modal?.querySelector('h2');if(h)h.textContent='Quick find';
 const input=$('flow-lookup-input');
 for(const [key,value]of Object.entries({placeholder:'Character, word, pinyin, activity, or passage','aria-label':'Find characters, words, readings, and activities',role:'combobox','aria-autocomplete':'list','aria-controls':'rx-find-list','aria-expanded':'true',onkeydown:'rxFindKey(event)'}))input?.setAttribute(key,value);
 if(rxFindRows.length)input?.setAttribute('aria-activedescendant',`rx-find-${rxFindTurn}-${rxFindActive}`);else input?.removeAttribute('aria-activedescendant');
};
const rxToolsBase=renderTools;
renderTools=function(...args){rxToolsBase(...args);$('view').querySelector('.flow-tools')?.classList.add('rx-tools');$('view').querySelector('.heading')?.insertAdjacentHTML('afterend',`<button type="button" class="rx-tools-search" onclick="openQuickLookup()">${icon('search')}<span>Find a character, passage, or activity</span><kbd>Ctrl K</kbd></button>`);if(typeof vmToolMarkup==='function')$('view').querySelector('.flow-tool-grid')?.insertAdjacentHTML('beforeend',vmToolMarkup())};

try{if(currentView==='home')renderHome()}catch(e){console.error(e)}
