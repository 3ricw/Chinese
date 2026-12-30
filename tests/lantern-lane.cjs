// Exercise the shipped modules, storage validation, route selection and reward ledger.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {boot} = require('./runtime.cjs');
const checks = [], views = [];
function test(label, run) { run(); checks.push(label); }
function shot(a, name) { views.push({name:'lantern/'+name,html:a.html()}); }
const app=boot(), run=app.run, overlay=()=>app.nodes.get('overlay').innerHTML;
function finishPrep(run) {
  run(`for(let n=0; n<50 && lanePrepLive(laneToken); n++){
    const {step,lesson}=lanePrepLive(laneToken);
    if(step.kind==='check' && !lesson.choice) laneLessonChoose(step.words.indexOf(step.word),laneToken);
    laneLessonNext(laneToken);
  }`);
  assert.equal(run('lanePrepLive(laneToken)'),null);
}
test('a first visit asks one small question at a time and brings a companion by default',()=>{
  const a=boot(),q=a.run,html=()=>a.nodes.get('overlay').innerHTML,count=re=>(html().match(re)||[]).length;
  assert.equal(q('onboardingStep'),'lane-welcome');
  assert(html().includes('Choose your companion'));assert.equal(count(/class="wl-pal"/g),3);
  assert.equal(count(/aria-pressed="true"/g),1);assert(!html().includes('<input'));
  q("var stale=laneToken;laneWelcomePal('turtle',laneToken);laneWelcomePal('phoenix',stale);laneWelcomePal('cat',laneToken)");
  assert.equal(q('laneWelcomeDraft.pal'),'turtle');assert(html().includes('慢慢来。'));
  assert.equal(q('state.companion.starter'),null);
  q('laneWelcomeStep(1,laneToken)');assert.equal(count(/class="wl-choice"/g),2);
  q("laneWelcomeForms('traditional',laneToken)");
  assert.equal(q('state.settings.script'),'traditional');assert.equal(count(/class="wl-choice"/g),3);
  q('laneWelcomeStep(0,laneToken)');assert(html().includes('慢慢來。'));
  q('laneWelcomeStep(2,laneToken);laneWelcomeBegin(laneToken)');
  assert(q("currentView==='lane'&&laneSceneId==='gate'&&state.profile.setupDone&&state.companion.enabled&&state.companion.starter==='turtle'&&state.companion.roster.turtle.xp===0"));
  assert.equal(q('bx.xp'),0);assert.equal(q('Object.keys(state.cards).length'),0);
  assert(boot(Object.fromEntries(a.storage)).run("onboardingStep===null&&state.companion.starter==='turtle'&&state.settings.script==='traditional'"));
  assert.deepEqual(a.errors,[]);
});
test('skipping the welcome still brings the highlighted companion',()=>{
  const a=boot();a.run('laneWelcomeSkip(laneToken)');
  assert(a.run("currentView==='home'&&state.profile.setupDone&&state.companion.enabled&&state.companion.starter==='dragon'"));
});
test('class and speaking learners reach their lesson without a second setup',()=>{
  const a=boot(),q=a.run,html=()=>a.nodes.get('overlay').innerHTML;
  q('laneWelcomeStep(2,laneToken);laneWelcomeClass(laneToken)');
  assert(html().includes('Pick your first lesson')&&html().includes('id="jy-lesson"')&&!html().includes('jy-paces'));
  const again=boot(Object.fromEntries(a.storage));
  assert(again.run("onboardingStep==='trail'&&trailDraft.quick&&trailDraft.step===1"));
  q('trailSetupBack(trailViewToken)');assert(html().includes('How much can you read?'));
  q("laneWelcomeClass(laneToken);trailSetupPick('lesson','c2-13',trailViewToken);trailSetupNext(trailViewToken)");
  assert(q("currentView==='trail'&&trailRun().lesson==='c2-13'&&selectedCourseId==='chinese-2'&&state.companion.starter==='dragon'"));
  const b=boot(),v=b.run;
  v('laneWelcomeStep(2,laneToken);laneWelcomeSpoken(laneToken)');assert(v('!!trailDraft.test'));
  v("while(!trailDraft.test.result)readingAnswer(-1,trailViewToken);var suggested=trailDraft.test.result;readingUse(trailViewToken)");
  assert(v("currentView==='trail'&&trailRun().lesson===suggested&&state.profile.setupDone&&!Object.keys(state.cards).length"));
  assert.deepEqual([...a.errors,...b.errors],[]);
});
test('companions switched off by the old welcome are offered once; a chosen off stays off',()=>{
  const a=boot();a.run('laneWelcomeSkip(laneToken);save()');
  const load=change=>{
    const data=Object.fromEntries(a.storage);let hit=0;
    for(const [key,value] of Object.entries(data)){
      let raw;try{raw=JSON.parse(value)}catch{continue}
      if(raw?.companion){change(raw.companion);data[key]=JSON.stringify(raw);hit++}
    }
    assert(hit);return boot(data);
  };
  const off=c=>{c.starter=null;c.originalStarter=null;c.roster={};c.enabled=false};
  assert(load(off).run('state.companion.enabled&&!state.companion.starter&&onboardingStep===null'));
  assert(load(c=>{off(c);c.optedOut=true}).run('!state.companion.enabled'));
  assert(load(c=>{c.enabled=false}).run("!state.companion.enabled&&state.companion.starter==='dragon'"));
  a.run('setCompanionMode(false)');
  assert(boot(Object.fromEntries(a.storage)).run('!state.companion.enabled&&state.companion.optedOut'));
});
run('laneWelcome(true)');
test('both individual characters appear with readings, meanings and separate audio before the greeting',()=>{
  assert.equal(run('onboardingStep'),'lane-welcome');
  assert(overlay().includes('Learn to read Chinese')&&overlay().includes('See my map'));
  for(const value of ['nǐ','hǎo','>you<','>good<','Hear 你"','Hear 好"'])assert(overlay().includes(value),value);
  assert(!overlay().includes('Hear 你好"'));
  run("var greetSpoken=[];var originalSpeaker=speak;speak=word=>greetSpoken.push(word);laneWelcomeSound(0,laneToken);laneWelcomeSound(1,laneToken)");
  assert.equal(run("greetSpoken.join('/')"),'你/好');
  assert(!overlay().includes('Check my reply'));
});
run("var initialXP=bx.xp;var firstToken=laneToken;laneWelcomeNext(laneToken);laneWelcomeNext(firstToken)");
test('the second screen models the combined word without crediting mastery',()=>{
  assert(overlay().includes('Meet Lin')&&overlay().includes('nǐ hǎo')&&overlay().includes('>hello<'));
  assert.equal((overlay().match(/class="ln-word-card"/g)||[]).length,1);
  run("laneWelcomeSound(1,firstToken);laneWelcomeSound(0,laneToken);speak=originalSpeaker");
  assert.equal(run("greetSpoken.join('/')"),'你/好/你好');
  assert.equal(run('bx.xp'),run('initialXP'));assert.equal(run('Object.keys(state.cards).length'),0);
});
test('greeting Lin produces a reply once and respects pinyin and audio settings',()=>{
  run("var beforeHello=laneToken;laneWelcomeGreet(beforeHello);laneWelcomeGreet(beforeHello);laneSetPinyin('none',laneToken)");
  assert(run('laneWelcomeDraft.replied'));assert(overlay().includes('Hello! I’m Xiao Lin.')&&!overlay().includes('<rt'));
  run("speak=word=>greetSpoken.push(word);laneWelcomeHearLin(laneToken);speak=originalSpeaker;laneSetPinyin('new',laneToken)");
  assert.equal(run("greetSpoken.at(-1)"),'你好！我叫小林。');assert.equal(run('bx.xp'),run('initialXP'));
});
const direct=boot(), dr=direct.run;
test('direct lesson entry presents personalization before starting the lesson',()=>{
  dr("laneWelcomeSetup(laneToken);trailSetupNext(trailViewToken);trailSetupNext(trailViewToken)");
  assert(dr("trailDraft.step===2&&!state.profile.setupDone"));
  dr("trailSetupPick('companion',false,trailViewToken);trailSetupNext(trailViewToken)");
  assert(dr("currentView==='lane'&&laneSceneId==='gate'&&selectedCourseId==='chinese-1'&&state.profile.setupDone&&!state.companion.starter&&laneData().lessons.gate.at===0"));
  assert.equal(boot(Object.fromEntries(direct.storage)).run('onboardingStep'),null);
});
run("laneWelcomeNext(laneToken);trailSetupNext(trailViewToken)");
test('starting fresh offers a single path',()=>{
  assert(overlay().includes('Your first conversation')&&!overlay().includes('Chinese 2'));
  assert.equal(run("trailSetupPick('course','chinese-2',trailViewToken)"),false);
  assert.equal(run("trailSetupPick('lesson','c2-13',trailViewToken)"),false);
});
run("trailSetupNext(trailViewToken);trailSetupName('Eric',trailViewToken);trailSetupPick('starter','turtle',trailViewToken);trailSetupNext(trailViewToken)");
test('fresh learner opens the first character lesson and keeps their profile choices',()=>assert(run("selectedCourseId==='chinese-1'&&laneSceneId==='gate'&&lanePrepLive(laneToken).step.kind==='learn'&&state.profile.name==='Eric'&&state.companion.starter==='turtle'")));
run("lanePick('choice',0,laneToken);laneCheck(laneToken);laneLessonNext(laneToken);laneLessonNext(laneToken);laneLessonChoose(1,laneToken);laneSetPinyin('none',laneToken)");
test('a first incorrect meaning gets feedback and switching pinyin preserves it',()=>{
  assert(run("laneData().lessons.gate.at===1&&laneData().lessons.gate.choice==='好'&&laneData().runs.gate.choice===null"));
  assert(app.html().includes('Try again')&&!app.html().includes('<rt'));
});
const paused=boot(Object.fromEntries(app.storage));paused.run("laneStart('gate')");
test('saved reading feedback resumes with pinyin preference, a retry cannot credit first-try recognition',()=>{
  assert(paused.html().includes('Try again')&&!paused.html().includes('<rt'));
  paused.run("laneLessonNext(laneToken);laneLessonChoose(0,laneToken);laneLessonNext(laneToken);laneLessonChoose(1,laneToken);laneSetPinyin('new',laneToken)");
  assert(paused.run("!laneData().recognized.includes('你')&&laneData().recognized.includes('好')&&lanePinyin('好').indexOf('<rt')===-1&&lanePinyin('你').includes('nǐ')"));
});
run("switchCourse('chinese-2','home');laneStart('meeting')");finishPrep(run);
run("laneHelp(laneToken);var m=laneScene('meeting');lanePick('choice',m.greet.answer,laneToken);var duplicate=laneToken;laneCheck(duplicate);laneCheck(duplicate);");
test('helped answer is saved once and earns no XP',()=>assert(run("laneData().runs.meeting.first[0]==='help'&&laneData().runs.meeting.xp===0&&state.activity[dayKey()].cards===1")));
const saved=Object.fromEntries(app.storage);
const reload=boot(saved), rr=reload.run;
test('a saved learner reaches Home and can resume feedback',()=>{assert.equal(rr('onboardingStep'),null);rr("laneStart('meeting')");assert.equal(rr('laneData().runs.meeting.feedback'),true);assert(reload.html().includes('Show translation')===false);});
rr("laneNext(laneToken);lanePick('add',0,laneToken);lanePick('add',1,laneToken);lanePick('remove',0,laneToken);navigate('home')");
test('tile reordering and pause survive a reload',()=>{const resumed=boot(Object.fromEntries(reload.storage));resumed.run("laneStart('meeting')");assert.equal(resumed.run("laneData().runs.meeting.tiles.join(',')"),'1');});
rr("switchCourse('chinese-1','home');laneStart('gate')");
test('returning to the beginner route resumes the reading checkpoint',()=>assert(rr("laneData().lessons.gate.at===1&&laneData().runs.gate.pos===0&&laneData().runs.gate.first[0]===null")));
rr("navigate('home');laneWelcome(true);laneWelcomeSkip(laneToken)");
test('replaying or skipping welcome preserves the profile and active runs',()=>assert(rr("state.profile.name==='Eric'&&state.companion.starter==='turtle'&&laneData().runs.meeting.pos===1")));
for (const script of ['simplified','traditional']) {
  const a=boot(), r=a.run;
  r("laneWelcomeSkip(laneToken);state.settings.script='"+script+"'");
  {
    assert.equal(r('laneStops().length'),8);
    const ids=Array.from(r('laneStops().map(s=>s.id)'));
    for(const id of ids){
      r("laneStart('"+id+"')");shot(a,script+'/'+id+'/characters');finishPrep(r);shot(a,script+'/'+id+'/start');
      test(script+'/'+id+' starts with four different tasks',()=>assert.equal(r('laneData().runs[laneSceneId].queue.join()'),'0,1,2,3'));
      r("var scene=laneScene(laneSceneId),current=laneData().runs[laneSceneId];lanePick('choice',(scene.greet.answer+1)%3,laneToken);laneCheck(laneToken)");
      test(id+' mistake is queued for a later revisit',()=>assert.equal(r('current.queue.join()'),'0,1,2,3,0'));
      r("laneNext(laneToken);scene.build.words.forEach((_,i)=>lanePick('add',i,laneToken));laneCheck(laneToken)");
      test(id+' sentence assembly is graded against the whole ordered sentence',()=>assert.equal(r('current.feedback'),true));
      r("laneNext(laneToken);lanePick('left',0,laneToken);lanePick('right',1,laneToken);for(let i=0;i<3;i++){lanePick('left',i,laneToken);lanePick('right',i,laneToken)}");
      test(id+' a corrected mismatched pair earns no first-try credit',()=>assert(r("current.first[2]==='miss'&&current.queue.join()==='0,1,2,3,0,2'")));
      r("laneNext(laneToken);lanePick('choice',scene.end.answer,laneToken);laneCheck(laneToken);laneNext(laneToken);lanePick('choice',scene.greet.answer,laneToken);laneCheck(laneToken);laneNext(laneToken);for(let i=0;i<3;i++){lanePick('left',i,laneToken);lanePick('right',i,laneToken)};var beforeXP=bx.xp;var oldToken=laneToken;laneNext(oldToken);laneNext(oldToken);laneRender()");
      test(id+' only one stamp is granted and re-rendering is credit-neutral',()=>assert(r('current.pos===current.queue.length&&laneData().stamps[laneSceneId].days===1&&bx.xp===beforeXP')));
      test(id+' conversation practice leaves individual character mastery alone',()=>assert.equal(r('Object.keys(state.cards).length'),0));
      shot(a,script+'/'+id+'/finish');
      const copy=boot(Object.fromEntries(a.storage));
      test(id+' earned stamp and XP survive profile validation',()=>assert(copy.run("laneData().stamps['"+id+"'].last===dayKey()&&laneData().runs['"+id+"'].xp>=0")));
    }
  }
  test(script+' all eight finished scenes stay accessible in both courses',()=>assert.equal(r("Object.keys(laneData().stamps).length"),8));
  r("laneData().stamps.cinema.next='2020-01-01'");
  test('a completed scene becomes eligible for spaced retrieval',()=>assert(r("laneDue().some(s=>s.id==='cinema')")));
  test('elapsed local-day practice and same-day replay use the capped ledger',()=>{
    r("const total=bx.xp;laneStart('cinema');const sc=laneScene('cinema');lanePick('choice',sc.greet.answer,laneToken);laneCheck(laneToken);");
    assert(r('labToday().xp<=120'));
    const before=r('bx.xp');r('laneCheck(laneToken)');assert.equal(r('bx.xp'),before);
  });
  test(script+' browser runtime mock logged no errors',()=>assert.deepEqual(a.errors,[]));
}
const classApp=boot(), c=classApp.run;
c("laneWelcome(true);laneWelcomeNext(laneToken);laneWelcomeNext(laneToken);trailSetupPick('intent','class',trailViewToken);trailSetupNext(trailViewToken);trailSetupPick('course','chinese-2',trailViewToken);trailSetupPick('lesson','c2-13',trailViewToken);trailSetupNext(trailViewToken);trailSetupNext(trailViewToken)");
test('class learners start their actual chapter and can pause a character trail',()=>assert(c("currentView==='trail'&&trailRun().lesson==='c2-13'&&selectedCourseId==='chinese-2'")));
c("while(!trailRun().done){const r=trailRun(),s=trailStep(),args=[r.id,r.pos,trailViewToken];if(s.kind==='choose'&&!r.feedback)trailChoose(s.ch,...args);else if(s.kind==='recall'&&!r.revealed)trailReveal(...args);else if(s.kind==='recall'&&!r.feedback)trailRate('good',...args);else trailNext(...args)}");
test('a full character trail finishes with scheduled character reviews',()=>assert(c('trailRun().done&&Object.values(state.cards).some(s=>s.due>Date.now())')));
test('two more sets continue in the selected chapter without repeating the preceding set or awarding completion twice',()=>{
  c("trailPause();openChapter('c2-13');trailBegin('c2-13')");
  for(let n=0;n<2;n++){
    c(`while(!trailRun().done){
      const r=trailRun(),s=trailStep(),args=[r.id,r.pos,trailViewToken];
      if(s.kind==='choose'&&!r.feedback)trailChoose(s.ch,...args);
      else if(s.kind==='recall'&&!r.revealed)trailReveal(...args);
      else if(s.kind==='recall'&&!r.feedback)trailRate('good',...args);else trailNext(...args);
    }`);
    const completed=c('trailRun().id'),token=c('trailViewToken'),xp=c('bx.xp'),sessions=c('trailData().days[dayKey()].sessions');
    const previous=new Set(Array.from(c('trailRun().steps.map(s=>s.ch)')));
    c(`trailNextSet('${completed}',${token});trailNextSet('${completed}',${token})`);
    assert(c("currentView==='trail' && trailRun().lesson==='c2-13' && !trailRun().done && trailRun().pos===0"));
    assert(Array.from(c('trailRun().steps.map(s=>s.ch)')).every(ch=>!previous.has(ch)));
    assert.equal(c('bx.xp'),xp);assert.equal(c('trailData().days[dayKey()].sessions'),sessions);
  }
  const resumed=boot(Object.fromEntries(classApp.storage));resumed.run("openChapter('c2-13');trailBegin('c2-13')");
  assert.equal(resumed.run('trailRun().id'),c('trailRun().id'));
  c('trailPause()');assert.equal(c('currentView'),'chapter');
});
const cross=boot(), cx=cross.run;
cx("laneWelcomeSkip(laneToken);startSession('all','1',['你']);checkpointCurrent();navigate('home')");
test('a paused chapter precedes the conversation in reading and tab order',()=>assert(cross.html().indexOf('class="rx-home-start"')<cross.html().indexOf('class="ln-home"')));
cx("laneStart('gate')");finishPrep(cx);cx("laneHelp(laneToken)");
test('revealing an overlapping translation marks the paused chapter as assisted',()=>assert(cx("savedResume.data.usedHint===true")));
cx("navigate('home');laneStart('tea')");finishPrep(cx);cx("navigate('tools');personalMarkAssistance('茶 · tea');laneStart('tea')");
test('using a matching lookup during a paused conversation is recorded as help',()=>assert(cx("laneData().runs.tea.helped")));
const corrupt=boot().run;
test('malformed queues and foreign scene keys are discarded on import',()=>assert.equal(corrupt("Object.keys(laneValidate({runs:{fake:laneNewRun(1),gate:{...laneNewRun(1),queue:['0',1,2,3]}}}).runs).length"),0));
test('traditional food and meeting characters have independent spellings',()=>{corrupt("state.settings.script='traditional'");assert.equal(corrupt("laneZh('一碗面，见面，面条')"),'一碗麵，見面，麵條');});
test('pre-update in-flight conversations and completed stamps migrate independently',()=>{
  const legacy={runs:{gate:{...JSON.parse(corrupt('JSON.stringify(laneNewRun(17))')),pos:1,tiles:[1]}},stamps:{tea:{last:'2026-11-12',next:'2026-11-13',days:1}}};
  assert(corrupt(`(()=>{const d=laneValidate(${JSON.stringify(legacy)});return d.runs.gate.pos===1&&d.runs.gate.tiles[0]===1&&d.lessons.gate.at===laneLessonSteps('gate').length&&d.lessons.tea.at===laneLessonSteps('tea').length&&d.pinyin==='new'})()`));
});
test('all prompts, options, feedback and rehearsal have readings for every Chinese token',()=>{
  assert(corrupt(`LANE_SCENES.every(s=>[s.greet.line,s.end.line,...s.greet.choices,...s.end.choices,s.greet.why,s.end.why,s.build.why,...s.build.words,...s.build.extras,...s.pairs.map(p=>p[0]),...LANE_CHAPTERS[s.id].flat()].every(line=>laneTokens(line).every(w=>!/[一-鿿]/.test(w)||LANE_WORDS.has(w))))`));
});
test('pinyin modes use lexical boundaries, familiar cards and traditional script',()=>{
  corrupt("laneData().recognized=['苹果'];state.cards['我']={memoryStage:2};laneData().pinyin='new'");
  assert(corrupt("lanePinyin('我买苹果').includes('mǎi')&&!lanePinyin('我买苹果').includes('píngguǒ')&&!lanePinyin('我买苹果').includes('wǒ')&&lanePinyin('我买苹果').includes('蘋果')"));
  corrupt("laneData().pinyin='all'");assert(corrupt("lanePinyin('我买苹果').includes('píngguǒ')&&lanePinyin('我买苹果').includes('wǒ')"));
  corrupt("laneData().pinyin='none'");assert.equal(corrupt("lanePinyin('我买苹果。')"),'我買蘋果。');
});
test('an existing learner can review prerequisites and return to the same conversation turn',()=>{
  rr("switchCourse('chinese-2','home');laneStart('meeting');laneReviewLesson(laneToken);laneLessonNext(laneToken);navigate('home');laneStart('meeting')");
  assert(rr("laneData().lessons.meeting.at===1&&laneData().runs.meeting.tiles[0]===1"));finishPrep(rr);
  assert(rr("laneLive(laneToken).q===1&&laneLive(laneToken).r.tiles[0]===1"));
});
const multiple=boot(), mr=multiple.run;
mr("laneWelcomeSkip(laneToken);openChapter('2');trailBegin('2');trailNext(trailRun().id,trailRun().pos,trailViewToken);trailPause();openChapter('1');trailBegin('1');");
test('chapter buttons open the chapter requested and keep other guided lessons paused',()=>{
  assert(mr("trailRun().lesson==='1'&&trailData().runs['2'].pos===1"));
  const back=boot(Object.fromEntries(multiple.storage));back.run("openChapter('2');trailBegin('2')");
  assert(back.run("trailRun().lesson==='2'&&trailRun().pos===1&&trailData().runs['1'].lesson==='1'"));
  back.run("trailPause()");assert.equal(back.run('currentView'),'chapter');
});
// Follow the shipped map with a clean learner and again with restored progress.
const atlas = boot(), mapRun = atlas.run;
mapRun("laneWelcomeSkip(laneToken);var seenIds=new Set()");
{
  const course='mandarin',count=89;
  mapRun(`navigate('home')`);
  test(course+' has one ordered, playable map and safe previews',()=>{
    assert.equal(mapRun("Journey.all().length"),count);
    assert(mapRun("Journey.all().every((l,i)=>l.n===i+1&&l.item&&!seenIds.has(l.id)&&seenIds.add(l.id))"));
    assert(mapRun("Journey.all().filter(l=>l.scene).map(l=>l.n).join()==='1,2,3,4,41,42,43,44'"));
    const before=mapRun("JSON.stringify([laneData(),rxDesk().ink,bx.xp,state.activity])");
    mapRun("Journey.all().forEach(l=>Journey.board(l.id))");
    assert.equal(mapRun("JSON.stringify([laneData(),rxDesk().ink,bx.xp,state.activity])"),before);
    shot(atlas,'path-'+course);
  });
}
test('each existing story and scene occurs exactly once',()=>{
  assert(mapRun("seenIds.size===89&&[...INK_STORIES,...LANE_SCENES].every(s=>seenIds.has(s.id))"));
});
test('one path remembers the latest level without losing earlier pauses',()=>{
  mapRun("Journey.open('meeting');switchCourse('chinese-1','home');Journey.open('ink-1');ChineseStories.jump(2);navigate('home')");
  const copy=boot(Object.fromEntries(atlas.storage));
  assert(copy.run("Journey.next().id==='ink-1'&&rxDesk().ink.pos['ink-1']===2"));
  assert(copy.run("switchCourse('chinese-2','home');Journey.next().id==='ink-1'&&lanePreparing('meeting')"));
  assert(copy.run("Journey.open('gate');currentView==='lane'&&laneSceneId==='gate'"));
});
test('story checks advance the route only on success and keep earlier levels open',()=>{
  mapRun("Journey.open('ink-1');ChineseStories.check();ChineseStories.answer(0);ChineseStories.next()");
  assert(mapRun("!Journey.marked(Journey.get('ink-1'))"));
  mapRun(String.raw`ChineseStories.check();for(const question of Journey.get('ink-1').item.check){
    const options=Array.from(document.getElementById('ink-page').innerHTML.matchAll(/class="ink-option"[^>]*>([^<]+)<\/button>/g),m=>m[1]);
    const answer=options.indexOf(question[2]);
    if(answer<0)throw Error('No correct option in rendered story');
    ChineseStories.answer(answer);ChineseStories.next();
  }`);
  assert(mapRun("Journey.next().n===6&&Journey.marked(Journey.get('ink-1'))&&!Journey.marked(Journey.get('gate'))"));
  assert(mapRun("document.getElementById('ink-page').innerHTML.includes('Level 5 complete')"));
  assert.equal(boot(Object.fromEntries(atlas.storage)).run("Journey.next().n"),6);
});
test('one continuous path offers replay after all levels',()=>{
  mapRun("navigate('home');Journey.all().forEach(l=>l.scene?laneStamp(l.id):rxDesk().ink.done.includes(l.id)||rxDesk().ink.done.push(l.id))");
  assert(mapRun("Journey.all().every(l=>Journey.marked(l))"));
  const previous=mapRun("bx.xp");
  mapRun("laneData().runs={}");
  assert(mapRun("!Journey.next()&&Journey.board().includes('Replay a world')"));
  assert.equal(mapRun("bx.xp"),previous);
  assert.deepEqual(atlas.errors,[]);
});


test('reading placement covers every boundary without grading the learner',()=>{
  const app=boot(), r=app.run, overlay=()=>app.nodes.get('overlay').innerHTML;
  r("laneWelcomeSetup(laneToken);trailSetupPick('intent','spoken',trailViewToken);trailSetupNext(trailViewToken)");
  assert(overlay().includes('Check my reading') && overlay().includes('id="jy-lesson"'));
  const snapshot=()=>r('JSON.stringify([state,bx,selectedCourseId])');
  const saved=Object.fromEntries(app.storage), before=snapshot();
  r('readingStart(trailViewToken);var oldView=trailViewToken;readingAnswer(-1,oldView);readingAnswer(0,oldView);readingAnswer(4,trailViewToken)');
  assert.equal(r('trailDraft.test.answers.length'),1);
  r('readingExit(trailViewToken)');
  assert.equal(snapshot(),before);
  assert.deepEqual(Object.fromEntries(app.storage),saved);
  for(const script of ['simplified','traditional']){
    r("state.settings.script='"+script+"'");
    const start=snapshot();
    // Model every possible first unfamiliar lesson. Force a tie-break
    // in each round and sometimes pick a wrong meaning instead of passing.
    for(let boundary=0;boundary<=21;boundary++){
      r("readingStart(trailViewToken)");
      const seen=new Set();
      while(!r('trailDraft.test.result')){
        const test=r('trailDraft.test');
        const glyph=r('han(trailDraft.test.card)');
        assert(overlay().includes('>'+glyph+'<')&&!overlay().includes('speak('));
        assert(!seen.has(glyph) && seen.size<15);
        seen.add(glyph);
        assert.equal(new Set(test.choices.map(c=>c.meaning)).size,4);
        const correct=test.choices.indexOf(test.card);
        assert(correct>=0);
        const n=test.hits+test.misses;
        const choice=n===0 ? (correct+1)%4 : n===1||test.index<boundary ? correct : -1;
        r('readingAnswer('+choice+',trailViewToken)');
      }
      assert.equal(r('trailDraft.test.result'),r('currentCourse().lessons['+Math.min(boundary,20)+']'));
      assert(!overlay().includes('c2-'));
      assert.equal(snapshot(),start);
      assert.deepEqual(Object.fromEntries(app.storage),saved);
    }
    r('readingExit(trailViewToken)');
  }
  r("readingStart(trailViewToken);while(!trailDraft.test.result)readingAnswer(-1,trailViewToken)");
  assert.equal(r('trailDraft.test.result'),'I');
  r("readingStart(trailViewToken);while(!trailDraft.test.result)readingAnswer(trailDraft.test.choices.indexOf(trailDraft.test.card),trailViewToken);readingExit(trailViewToken,true)");
  assert.equal(r('trailDraft.lesson'),'c2-20');
  assert.deepEqual(Object.fromEntries(app.storage),saved);
  r("trailSetupPick('lesson','3',trailViewToken);trailSetupNext(trailViewToken);trailSetupNext(trailViewToken)");
  assert.equal(r('trailRun().lesson'),'3');
  assert.deepEqual(app.errors,[]);
});

test('returning readers keep their map, reviews and paused cards across placement and reload',()=>{
  const app=boot(), r=app.run;
  r(`laneWelcomeSkip(laneToken);Journey.note('ink-1');laneStamp('gate');
    trailBegin('3');trailNext(trailRun().id,0,trailViewToken);trailPause();
    trailSetup(false);trailSetupPick('intent','spoken',trailViewToken);trailSetupNext(trailViewToken)`);
  const before=r('JSON.stringify([state,bx])'), saved=Object.fromEntries(app.storage);
  const finish=`readingStart(trailViewToken);
    while(!trailDraft.test.result)readingAnswer(trailDraft.test.index<7?trailDraft.test.choices.indexOf(trailDraft.test.card):-1,trailViewToken);
    readingExit(trailViewToken,true)`;
  r(finish);
  assert.equal(r('trailDraft.lesson'),'7');
  assert.equal(r('JSON.stringify([state,bx])'),before);
  assert.deepEqual(Object.fromEntries(app.storage),saved);
  r('trailSetupSkip(trailViewToken)');
  assert.equal(r('trailRun().pos'),1);
  r("trailSetup(false);trailSetupPick('intent','spoken',trailViewToken);trailSetupNext(trailViewToken)");
  const old=r('trailRun().id');
  r(finish+';trailSetupNext(trailViewToken);trailSetupNext(trailViewToken)');
  assert.equal(r('trailRun().lesson'),'7');
  const copy=boot(Object.fromEntries(app.storage));
  assert.equal(copy.run("trailData().runs['3'].id"),old);
  assert.equal(copy.run("trailData().runs['3'].pos"),1);
  assert.equal(copy.run("rxDesk().pathLast"),'ink-1');
  assert.equal(copy.run("Journey.all().filter(Journey.marked).length"),1);
  assert.equal(copy.run("Object.keys(state.cards).length"),0);
  assert.deepEqual(copy.errors,[]);
});

const folder=path.join(__dirname,'results');fs.mkdirSync(folder,{recursive:true});
fs.writeFileSync(path.join(folder,'lantern-lane-views.json'),JSON.stringify(views));
fs.writeFileSync(path.join(folder,'lantern-lane.json'),JSON.stringify({checks:checks.length,failed:0}));
console.log(JSON.stringify({checks:checks.length,failed:0,views:views.length}));
