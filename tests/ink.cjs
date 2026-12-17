const assert = require('node:assert/strict');
const {boot}=require('./runtime.cjs');
const fs=require('node:fs'), path=require('node:path');
const app=boot(), run=app.run, views=[];
const snap=name=>views.push({name,html:app.html()});
const call=script=>run(script);
run("laneWelcomeSkip(laneToken);ChineseStories.library('Stories',true)");
const stories=run("INK_STORIES"), key=run('KEY');
assert.equal(new Set(stories.map(s=>s.id)).size,81);
assert.equal((app.html().match(/class="ink-card"/g)||[]).length,81);
assert.equal(run('READINGS.length'),76);
assert.equal(run('INK_STORIES.every(s=>s.lines.every(([line])=>line.match(/[一-鿿¹]+/gu).every(k=>INK_LEXICON.has(k))))'),true);
snap('Library');
run("navigate('home');ChineseStories.startFive()");
assert(app.html().includes('peak-choices'));
snap('Daily Five');
run("ChineseStories.chooseFive(0,0);ChineseStories.chooseFive(1,0)");
assert.equal(run("rxDesk().ink.days[dayKey()].length"),1);
const mid=boot({[key]:app.storage.get(key)});
mid.run("ChineseStories.startFive()");
assert(mid.html().includes('02 / 05'));
run('ChineseStories.advanceFive()');
for(let n=1;n<5;n++){
  run(`ChineseStories.chooseFive(${n%2},${n})`);
  assert(app.html().includes('class="ink-action peak-next"'));
  snap('Daily '+n);run('ChineseStories.advanceFive()');
}
snap('Daily score');
assert(app.html().includes('peak-result'));
const first=run('JSON.stringify(rxDesk().ink.days)');
run("ChineseStories.startFive('extra')");
for(let n=0;n<5;n++)run(`ChineseStories.chooseFive(0,${n});ChineseStories.advanceFive()`);
assert.equal(run('JSON.stringify(rxDesk().ink.days)'),first);
assert.equal(run('Object.keys(state.cards).length'),0);
assert.equal(run("Object.keys(ChineseStories.validate({days:{bad:[], '2026-12-15':[1,7], '2026-12-16':[1,1,1,1,1,1]}}).days).length"),0);
run("ChineseStories.library('Stories',true)");

assert.equal(stories.filter(s=>s.id.startsWith('ink-')).length,36);
assert.deepEqual(stories.filter(s=>s.episode).map(s=>s.episode).join(','),'1,2,3,4,5,6,7,8,9');
run("ChineseStories.library('Route')");
assert.equal((app.html().match(/class="rail-stop"/g)||[]).length,9);
assert.equal((app.html().match(/class="found"/g)||[]).length,0);
snap('Episode route');
run("ChineseStories.open('rail-1');ChineseStories.jump(2)");
assert.equal(run("rxDesk().ink.pos['rail-1']"),2);
run("const testSpeak=speak;let uttered=[];speak=(word,rate,callbacks)=>{uttered.push(word);callbacks.onError();return false};ChineseStories.earTraining()");
for(let i=0;i<5;i++){
  const html=app.nodes.get('ink-page').innerHTML;
  const options=[...html.matchAll(/onclick="ChineseStories.answer\(\d\)">([^<]*)</g)].map(m=>m[1]);
  assert.equal(new Set(options).size,3);
  assert.equal(app.nodes.get('rail-gloss').open,true);
  const answer=options.indexOf(run('uttered.at(-1)'));
  assert(answer>=0);
  run(`ChineseStories.answer(${i===0?(answer+1)%3:answer});ChineseStories.next()`);
}
assert(app.nodes.get('ink-page').innerHTML.includes('4 / 5 correct'));
run('ChineseStories.retry()');
assert(app.nodes.get('ink-page').innerHTML.includes('1 of 1'));
run("speak=testSpeak;ChineseStories.returnToText()");
assert.equal(run('rxDesk().ink.done.length'),0);
assert.equal(run("rxDesk().ink.pos['rail-1']"),2);
const shows=run('FM_CALLS');
assert.equal(shows.length,6);
run("ChineseStories.library('Radio')");
assert.equal((app.html().match(/class="fm-tile"/g)||[]).length,6);
snap('Midnight Radio');
assert.equal(run("FM_CALLS.every(s=>s.lines.every(([l,e])=>e&&l.match(/[一-鿿¹]+/gu).every(w=>INK_LEXICON.has(w))))"),true);
for(const script of ['simplified','traditional']){
  run(`state.settings.script='${script}';rxDesk().ink.pinyin=true;rxDesk().ink.english=true`);
  for(const [n,c] of shows.entries()){
    assert.equal(c.lines.length,13);
    assert.equal(new Set(c.ends).size,4);
    run(`ChineseStories.tune(${n})`);
    for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){
      run('ChineseStories.rewind(-1)');
      assert(app.html().includes('class="fm-send"'));
      run(`ChineseStories.respond(${n},0,${a+1});ChineseStories.respond(${n},0,${a+1})`);
      assert.equal(run(`rxDesk().ink.fm.paths[${n}].length`),1);
      snap('Reply '+n+a+b+script);
      run(`ChineseStories.respond(${n},1,${5+2*a+b})`);
      assert(app.html().includes(c.ends[2*a+b]));
      assert(!app.html().includes('¹</ruby>'));
      assert.equal((app.html().match(/class="fm-exchange"/g)||[]).length,5);
      snap('Tape '+n+a+b+script);
    }
    run('ChineseStories.rewind(-2);ChineseStories.rewind(0)');
    assert.equal(run(`rxDesk().ink.fm.paths[${n}].join('')`),'00');
  }
}
assert.equal(run("rxDesk().ink.fm.tapes.join(',')"),'15,15,15,15,15,15');
run("ChineseStories.library('Radio')");
assert(app.html().includes('Daybreak'));
run("let dawnCount=0;speak=(v,rate,callbacks)=>{dawnCount++;callbacks.onEnd();return true};ChineseStories.signOff();speak=testSpeak");
assert.equal(run("dawnCount"),8);
snap('Sign-off');
run("ChineseStories.tune(0);speak=(v,rate,callbacks)=>{callbacks.onError();return false};ChineseStories.pref('listening')");
assert.equal(app.nodes.get('fm-text').hidden,false);
run("speak=testSpeak;ChineseStories.pref('listening');ChineseStories.rewind(-1);ChineseStories.respond(0,0,1);ChineseStories.fmWord('书店','fm-1',0);ChineseStories.saveWord('书店',0,{},'fm-1');closeModal();ChineseStories.library('My words')");
assert(app.html().includes('The Yellow Umbrella'));
run('ChineseStories.drill();ChineseStories.answer(0);ChineseStories.next();ChineseStories.earTraining(true);ChineseStories.answer(0);ChineseStories.next();ChineseStories.contextRound()');
const context=()=>app.nodes.get('ink-page').innerHTML;
assert(context().includes('fm-blank'));
assert(!context().includes('The Yellow Umbrella'));
const correctWord=()=>[...context().matchAll(/onclick="ChineseStories.answer\((\d)\)">([^<]*)</g)].find(m=>m[2]==='書店')[1];
run(`ChineseStories.answer(${correctWord()})`);
assert.equal(run('rxDesk().ink.schedule["书店"][1]'),1);
assert(context().includes('<mark>書店</mark>'));
run('ChineseStories.next();ChineseStories.contextRound()');
run(`ChineseStories.answer(${(Number(correctWord())+1)%3});ChineseStories.next();ChineseStories.retry()`);
run(`ChineseStories.answer(${correctWord()});ChineseStories.next()`);
assert.equal(run('rxDesk().ink.schedule["书店"][1]'),0);
assert.equal(run('Object.keys(state.cards).length'),0);
const radioSnapshot=boot({[key]:app.storage.get(key)});
assert.equal(radioSnapshot.run("rxDesk().ink.fm.paths[0].join('')"),'0');
assert.equal(radioSnapshot.run("rxDesk().ink.saved[0][1]"),'fm-1');
assert.equal(radioSnapshot.run("rxDesk().ink.schedule['书店'][1]"),0);
run("ChineseStories.library('My words');ChineseStories.saveWord('书店');ChineseStories.open('rail-1');ChineseStories.contextRound(true)");
assert(context().includes('fm-blank'));
assert.equal(run('Object.keys(rxDesk().ink.schedule).length'),0);
run("ChineseStories.returnToText();ChineseStories.library('Stories',true)");

for(const story of stories){
  const {id,lines,check}=story;
  assert.equal(check.length,2);
  for(const [i,p,...choices] of check){
    assert(lines[i]&&p);assert.equal(new Set(choices).size,3);
  }
  for(const script of ['simplified','traditional']){
    run(`state.settings.script='${script}';rxDesk().ink.pinyin=true;rxDesk().ink.english=true;ChineseStories.open('${id}')`);
    assert(app.html().includes(script==='simplified'?story.zh:story.tw));
    assert(!app.html().includes('¹</ruby>'));
    assert.equal((app.html().match(/<rt>/g)||[]).length,lines.flatMap(([l])=>l.match(/[一-鿿¹]+/gu)).length);
    snap(id+script);
  }
  run("ChineseStories.check()");
  for(const [,question,...answers] of check){
    const page=app.nodes.get('ink-page').innerHTML;
    const order=[...page.matchAll(/onclick="ChineseStories.answer\(\d\)">([^<]*)</g)].map(m=>m[1].replaceAll('&#39;',"'"));
    assert.equal(order.length,3);assert(order.includes(answers[0]),question);
    run(`ChineseStories.answer(${order.indexOf(answers[0])});ChineseStories.answer(0)`);
    assert(app.nodes.get('ink-page').innerHTML.includes('Correct'));
    run('ChineseStories.next()');
  }
  assert(run(`rxDesk().ink.done.includes('${id}')`));
}
assert.equal(run('rxDesk().ink.done.length'),81);
run("ChineseStories.library('Route')");
assert.equal((app.html().match(/class="found"/g)||[]).length,9);
assert(app.html().includes('promise to the sea'));
snap('Finished ticket');
assert.equal(run('Object.keys(state.cards).length'),0);
run("ChineseStories.library('Stories');ChineseStories.search('yèshì')");
assert(app.nodes.get('ink-results').innerHTML.includes('Night Market'));
run("ChineseStories.search('zzzz');");assert(app.nodes.get('ink-results').innerHTML.includes('No matches'));
run("ChineseStories.library('Stories',true);ChineseStories.open('ink-1');ChineseStories.pin('ink-1',document.createElement('button'));ChineseStories.toggle('focus',document.createElement('button'));ChineseStories.move(1);ChineseStories.lookup('饺子',1);ChineseStories.saveWord('饺子',1,{});closeModal();ChineseStories.library('My words')");
assert(app.html().includes('餃子'));snap('Words');
run('ChineseStories.drill();ChineseStories.answer(0);ChineseStories.next()');
assert(app.nodes.get('ink-page').innerHTML.includes('correct'));
const persisted=JSON.parse(app.storage.get(key));
const restored=boot({[key]:JSON.stringify(persisted)});
assert.deepEqual(JSON.parse(restored.run('JSON.stringify(rxDesk().ink)')),persisted.readingDesk.ink);
assert.deepEqual(JSON.parse(run('JSON.stringify(validateState(JSON.parse(JSON.stringify(state))).readingDesk.ink)')),persisted.readingDesk.ink);
assert.equal(run("ChineseStories.validate({saved:[['我','ink-1',0],['我','ink-1',0],['<x>','ink-1',0],null],done:['bad'],pos:{'ink-1':999}}).saved.length"),1);
assert.equal(run("ChineseStories.validate({pos:{'ink-1':999}}).pos['ink-1']"),4);
run("ChineseStories.library('Course texts');openReading(READINGS[0].id)");
assert(app.html().includes('reader-controls'));
run('resetProgress()');assert.equal(run("rxDesk().ink?.done.length||0"),0);
run("ChineseStories.library('Music')");
assert(app.html().includes('Try 窗外'));snap('Lyric Room');
const music=(fn,value)=>run('SongRoom.'+fn+'('+JSON.stringify(value)+')');
for(const url of ['https://youtu.be/abcdefghijk?t=60','music.youtube.com/watch?v=abcdefghijk','https://www.youtube.com/shorts/abcdefghijk'])assert.equal(music('youtube',url),'abcdefghijk');
for(const url of ['youtube.com.example.org/watch?v=abcdefghijk','javascript:alert(1)','https://youtu.be/short'])assert.equal(music('youtube',url),'');
assert.deepEqual(JSON.parse(JSON.stringify(music('parse','[ar:test]\n[offset:+250]\n[01:02.5][00:03.75]晚风\n[00:03.75]Evening breeze'))),[{t:3.5,text:'晚风 / Evening breeze'},{t:62.25,text:'晚风'}]);
assert.throws(()=>music('parse','[00:01]月亮\n晚风'));
assert.throws(()=>music('parse','我\n'.repeat(401)));
assert.equal(music('tokenize','晚風')[0].en,'evening breeze');
assert.equal(run("SongRoom.currentLine([{t:1},{t:2},{t:null}],1.9)"),0);
assert.equal(run("SongRoom.currentLine([{t:1},{t:2}],0)"),-1);
assert.equal(run("SongRoom.validate({tracks:[{kind:'yt',video:'bad',title:'a',body:'你'}],words:[['<img>']]}).tracks.length"),0);
run("SongRoom.demo();$('song-audio').pause=()=>{};SongRoom.details(0,0);SongRoom.saveWord()");
assert(app.nodes.get('song-lines').textContent.includes('wǎnfēng'));
assert.equal(run("rxDesk().ink.music.words[0][0]"),'晚风');snap('Timed song');
run("SongRoom.home();SongRoom.kind('clock');$('song-body').value='[00:00.00]我爱你\\n[00:04.23]月亮<img onerror=x>';SongRoom.open();SongRoom.jump(1,false);SongRoom.shift(0.5);SongRoom.storeSong()");
assert(!app.nodes.get('song-lines').innerHTML.includes('<img'));
assert.equal(run("rxDesk().ink.music.tracks[0].shift"),0.5);
run("SongRoom.edit()");
assert(app.nodes.get('song-body').value.includes('[00:04.230]'));
const restoredMusic=boot({[key]:app.storage.get(key)});
assert.equal(restoredMusic.run('rxDesk().ink.music.words[0][3]'),'晚风吹过车窗');
assert.equal(restoredMusic.run('rxDesk().ink.music.tracks.length'),1);
run("SongRoom.home();SongRoom.kind('clock');$('song-body').value='我爱你\\n月亮';SongRoom.open();SongRoom.stamp();SongRoom.undo()");
assert(app.nodes.get('song-tools').textContent.includes('Mark line 1'));
run("ChineseStories.library('My words')");
assert(app.html().includes('Lyric words'));
run("SongRoom.fromBank();SongRoom.practice(true);SongRoom.answer(0);SongRoom.next()");
assert(app.nodes.get('song-bank').innerHTML.includes('correct'));
run('resetProgress()');
assert.equal(run('rxDesk().ink?.music?.words.length||0'),0);
assert.deepEqual(app.errors,[]);
fs.mkdirSync(path.join(__dirname,'results'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'results','ink-views.json'),JSON.stringify(views));
console.log('PASS: Lyric Room, LRC timing, saved songs and vocabulary, Daily Five, 24 radio endings, context reviews, 81 stories, 162 evidence checks, both scripts, word practice, progress, reset and course reader');
