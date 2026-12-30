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
assert.equal(run('READINGS.length'),81);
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
  for(const [query,artist] of [['Jay Chou',''],['周杰伦',''],['晴天','Jay Chou'],['Trying','Someone'],['Someone','Someone'],['泡沫','']]){
  const terms=run('SongRoom.searchTerms('+JSON.stringify(query)+',SongRoom.queryPlan('+JSON.stringify(query)+',null,'+JSON.stringify(artist)+'))');
  assert(terms.length>0);
  for(const term of terms){
    const params=new URLSearchParams(term);
    assert(params.get('q')||params.get('track_name'),term);
    if(query==='Jay Chou'||query==='周杰伦')assert(params.get('q'),term);
  }
}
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
assert(!app.html().includes('1. Choose music'));
assert(!app.html().includes('2. Add lyrics'));
assert.equal(run("SongRoom.local('qīng tiān')[0].i"),0);
assert.equal(run("SongRoom.local('周杰伦 晴天')[0].i"),0);
assert.equal(run("SongRoom.local('周杰倫')[0].score"),3);
assert.equal(run("SongRoom.local('Jay Chou').length"),62);
// Every built-in recording needs a unique, valid video, and both scripts must find it.
const shelf=JSON.parse(run("(()=>{SongRoom.home();return JSON.stringify([...document.getElementById('view').innerHTML.matchAll(/SongRoom\\.pick\\((\\d+)\\)/g)].map(m=>+m[1]))})()"));
assert.equal(new Set(shelf).size,327);
for(const q of ['后来','後來','hòulái','Later'])assert(run("SongRoom.local("+JSON.stringify(q)+").some(x=>x.score>=4)"),q);
// Song links: YouTube Music and Spotify tracks only, never look-alike hosts.
const spId='11dFghVXANMlKmJXsNCbNl';
for(const url of ['spotify:track:'+spId,'https://open.spotify.com/track/'+spId+'?si=x','open.spotify.com/intl-de/track/'+spId])assert.equal(run("SongRoom.playerLink("+JSON.stringify(url)+")"),'sp:'+spId);
for(const url of ['https://open.spotify.com.example.org/track/'+spId,'https://open.spotify.com/album/'+spId,'https://user@open.spotify.com/track/'+spId,'javascript:alert(1)'])assert.equal(run("SongRoom.playerLink("+JSON.stringify(url)+")"),'');
const linkSave=JSON.parse(run("JSON.stringify(SongRoom.validate({links:{a:'sp:"+spId+"',b:'abcdefghijk',c:'sp:bad',d:'<x>',e:3},stars:{a:3,b:9,c:'2'}}))"));
assert.deepEqual(linkSave.links,{a:'sp:'+spId,b:'abcdefghijk'});assert.deepEqual(linkSave.stars,{a:3});
assert(!('links' in JSON.parse(run("JSON.stringify(SongRoom.validate({}))"))),'old saves keep their shape');
assert.equal(run("SongRoom.recording({trackName:'晴天',artistName:'Jay Chou'}).ids[0]"),'SJKoWAd5ySo');
assert(!run("SongRoom.recording({trackName:'晴天 (Live)',artistName:'Jay Chou'})"));
assert(!run("SongRoom.recording({trackName:'晴天',artistName:'Someone else'})"));
const ranked=run(`SongRoom.rank([{trackName:'Test',artistName:'Someone',plainLyrics:'月亮'},null,{trackName:'Test',artistName:'Someone',syncedLyrics:'[00:04.5]月亮'},{trackName:'Test',artistName:'Other',syncedLyrics:'credit\\n[00:05]晚风'}, {trackName:'Test',plainLyrics:' '}],'Test')`);
assert.equal(ranked.length,2);
assert.equal(ranked[0].lines[0].t,4.5);
assert.equal(ranked[1].lines[0].t,5);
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
assert.equal(music('playlistURL','https://music.youtube.com/watch?v=abcdefghijk&list=PL12345678&si=ignore').id,'PL12345678');
assert.equal(music('playlistURL','https://open.spotify.com/intl-us/playlist/37i9dQZF1DXcBWIGoYBM5M?si=test').kind,'spotify');
for(const x of ['https://youtube.com.evil.example/watch?list=PLabcdefghijk','https://open.spotify.com/track/37i9dQZF1DXcBWIGoYBM5M','https://youtu.be/x?list=%22script%22','https://x@youtube.com/?list=PL123456789','javascript:alert(1)'])assert(!music('playlistURL',x));
for(const [title,artist,id,old] of [['遇見','孫燕姿','m4nu_F_9dWU','vf5aWy6BaYM'],['以後別做朋友','Eric Chou','Ew4VvF0DPMc','aDqmZ2u8DxE'],['年少有为','李荣浩','Dnj5Tcpev0Q','CdkKTiHdIMk']]){
  const c=music('recording',{trackName:title,artistName:artist});
  assert.equal(c.ids[0],id);assert(!c.ids.includes(old));
  assert.equal(music('validate',{tracks:[{kind:'yt',title,video:old,from:true,body:'月亮'}]}).tracks[0].video,id);
  assert.equal(music('validate',{tracks:[{kind:'yt',title,video:old,from:false,body:'月亮'}]}).tracks[0].video,old);
}
for(const tag of [' (Cover)',' (Live)','【钢琴版】',' [混音]',' (翻唱)',' (Sped Up)',' - Karaoke',' - Remix',' (原唱 周杰倫)'])assert(!music('recording',{trackName:'晴天'+tag,artistName:'周杰倫'}));
for(const [query,artist] of [['Jay Chou',''],['周杰伦',''],['晴天','Jay Chou'],['Trying','Someone'],['Someone','Someone'],['泡沫','']]){
  const terms=run('SongRoom.searchTerms('+JSON.stringify(query)+',SongRoom.queryPlan('+JSON.stringify(query)+',null,'+JSON.stringify(artist)+'))');
  assert(terms.length>0);
  for(const term of terms){
    const params=new URLSearchParams(term);
    assert(params.get('q')||params.get('track_name'),term);
    if(query==='Jay Chou'||query==='周杰伦')assert(params.get('q'),term);
  }
}
const options=[
  {trackName:'晴天',artistName:'Other',syncedLyrics:'[00:01]太阳'},
  {trackName:'晴天 (Live)',artistName:'周杰伦',syncedLyrics:'[00:02]月亮'},
  {trackName:'晴天',artistName:'周杰倫',plainLyrics:'下雨'}
];
for(const q of ['Jay Chou','晴天 周杰伦','Zhou Jie Lun Qing Tian']){
  const found=run(`(()=>{const p=SongRoom.queryPlan('${q}');return SongRoom.rank(${JSON.stringify(options)},'${q}',p.target,p)})()`);
  assert.equal(found.length,2,q);assert.equal(found[0].artistName,'周杰倫');
  assert.equal(found[1].label,'Live');assert(!found[1].recording);
}
const many=Array.from({length:75},(_,i)=>({title:'Title '+i,kind:'clock',body:'我'}));
const v=music('validate',{tracks:many,lists:[{kind:'mine',name:'Test',ids:['t1','t1','t61']},{kind:'yt',name:'broken',id:'<svg>'}]});
assert.equal(v.tracks.length,60);assert.equal(new Set(v.tracks.map(t=>t.id)).size,60);assert.equal(v.lists.length,1);assert.equal(v.lists[0].ids.length,1);
run("SongRoom.panel('saved');SongRoom.load(0);SongRoom.membership();$('mix-new-name').value='Practice';SongRoom.createAndAdd()");
assert.equal(run("rxDesk().ink.music.lists[0].ids[0]===rxDesk().ink.music.tracks[0].id"),true);
run("SongRoom.home();SongRoom.kind('clock');$('song-name').value='second';$('song-body').value='月亮';SongRoom.open();SongRoom.storeSong();SongRoom.include(0,{checked:true},0);SongRoom.showList(0);SongRoom.load(1);SongRoom.nextSong(1)");
assert(app.html().includes('second'));
run("SongRoom.panel('lists');SongRoom.newList('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=secret');$('mix-name').value='Weekend';SongRoom.addList()");
assert(!run("JSON.stringify(rxDesk().ink.music)").includes('secret'));
const musicReload=boot({[key]:app.storage.get(key)});
assert.equal(musicReload.run('rxDesk().ink.music.lists[1].ids.length'),2);
assert.equal(musicReload.run('rxDesk().ink.music.lists[0].kind'),'spotify');
run("SongRoom.panel('saved');SongRoom.remove(0)");
assert.equal(run('rxDesk().ink.music.lists[1].ids.length'),1);
run("SongRoom.home();SongRoom.kind('yt');$('song-name').value='Moon <3';$('song-video').value='abcdefghijk';$('song-body').value='月亮';SongRoom.open()");
assert(app.html().includes('Moon &lt;3'));assert(!app.html().includes('${esc('));snap('YouTube title');
run('SongRoom.home()');
run("SongRoom.home();SongRoom.kind('clock');$('song-body').value='我爱你\\n月亮';SongRoom.open();SongRoom.stamp();SongRoom.undo()");
assert(app.nodes.get('song-tools').textContent.includes('Mark line 1'));
run("ChineseStories.library('My words')");
assert(app.html().includes('Lyric words'));
run("SongRoom.fromBank();SongRoom.practice(true);SongRoom.answer(0);SongRoom.next()");
assert(app.nodes.get('song-bank').innerHTML.includes('correct'));
run("navigate('home');openQuickLookup();updateQuickLookup('playlist');rxChooseFind(rxFindTurn,rxFindRows.findIndex(r=>r.key==='lists'))");
assert(app.html().includes('mix-lists'));snap('Playlists');
run('resetProgress()');
assert.equal(run('rxDesk().ink?.music?.words.length||0'),0);
// Both reading forms share one recording and one set of word boundaries.
const fast=boot(),f=fast.run;
f("laneWelcomeStep(1,laneToken);laneWelcomeForms('traditional',laneToken);laneWelcomeBegin(laneToken)");
assert(f("currentView==='lane'&&laneSceneId==='gate'&&state.profile.setupDone&&state.settings.script==='traditional'"));
f("laneLessonNext(laneToken);navigate('home')");
assert.equal(f('rxNextAction().button'),'Resume lesson');
assert.equal(f('rxNextAction().stage'),0);
assert(fast.html().includes('aria-current="step"'));
const reboot=boot(Object.fromEntries(fast.storage)),again=reboot.run;
again("navigate('home')");
assert.equal(again('state.settings.script'),'traditional');
again(again('rxNextAction().action'));
assert(again("currentView==='lane'&&laneData().lessons.gate.at===1"));
assert.equal(f("LyricHan.to('🌙 聽著風，頭髮、發現、裡面、乾杯、皇后、著名、妳、音樂、牽著手，乾坤 3:07')"),
  '🌙 听着风，头发、发现、里面、干杯、皇后、著名、你、音乐、牵着手，乾坤 3:07');
assert.equal(f("LyricHan.to('头发、发现、皇后、后来、公里、里面、面包、见面、牵着手','traditional')"),
  '頭髮、發現、皇后、後來、公里、裡面、麵包、見面、牽著手');
assert.equal(f("LyricHan.to('🌙音乐裡的 ABC','original')"),'🌙音乐裡的 ABC');
assert(f("SongRoom.searchTerms('远方的风',SongRoom.queryPlan('远方的风')).includes('q='+encodeURIComponent('遠方的風'))"));
assert(f("SongRoom.rank([{artistName:'東風',trackName:'遠方的風',plainLyrics:'遠方'}],'远方的风',null,SongRoom.queryPlan('远方的风',null,'东风')).length===1"));
const lyricHTML=()=>fast.nodes.get('song-lines').innerHTML;
f("state.settings.script='simplified';ChineseStories.library('Music');SongRoom.kind('clock');$('song-name').value='電車';$('song-body').value='[00:02.50]頭髮與晚風\\n[00:07]🎶 牽著你的手\\n[00:12]头发';SongRoom.open();SongRoom.jump(1,false);SongRoom.storeSong()");
assert(lyricHTML().includes('头发')&&lyricHTML().includes('牵着')&&lyricHTML().includes('zh-Hans'));
f("SongRoom.details(0,0);SongRoom.saveWord();SongRoom.script('original')");
assert(lyricHTML().includes('頭髮')&&lyricHTML().includes('头发'));
assert.equal((lyricHTML().match(/data-saved="true"/g)||[]).length,2);
assert(fast.nodes.get('song-word').innerHTML.includes('头发'));
f("SongRoom.script('traditional');SongRoom.script('invalid')");
assert(lyricHTML().includes('zh-Hant')&&!lyricHTML().includes('头发'));
assert(lyricHTML().includes('id="song-line-1" aria-current="true"'));
assert(f("state.settings.script==='simplified'&&rxDesk().ink.music.words.length===1&&rxDesk().ink.music.tracks[0].body.includes('[00:02.500]頭髮與晚風')"));
f("SongRoom.edit()");
assert(fast.nodes.get('song-body').value.includes('🎶 牽著你的手'));
f("SongRoom.vocab()");
assert(fast.html().includes('头发与晚风'));
f("SongRoom.practice(true)");
assert(fast.nodes.get('song-bank').innerHTML.includes('<mark>•••</mark>与晚风'));
f("SongRoom.exitQuiz();state.settings.script='traditional';SongRoom.vocab();SongRoom.practice(true)");
assert(fast.nodes.get('song-bank').innerHTML.includes('<mark>•••</mark>與晚風'));
assert.deepEqual(fast.errors,[]);
// Exact album versions, old saved timers, and a complete recognition round.
const demoName='永不失联的爱 [原创概念版] - Unbreakable Love (demo)';
for(const name of [demoName,'永不失聯的愛 [原創概念版]','Unbreakable Love (Demo)']){
  assert.equal(music('recording',{artistName:'Eric Chou',trackName:name}).ids[0],'VVMvzBcSgrc');
}
assert.equal(music('recording',{artistName:'周兴哲',trackName:'永不失联的爱'}).ids[0],'ewU4mcWplxQ');
assert(!music('recording',{artistName:'Other Artist',trackName:demoName}));
assert(!music('recording',{artistName:'Eric Chou',trackName:demoName+' (Live)'}));
const savedDemo={id:'t14',kind:'clock',title:demoName+' · Eric Chou',body:'[00:01.000]發呆',from:true,shift:1.5};
const migrated=music('validate',{tracks:[savedDemo],lists:[{kind:'mine',name:'Eric',ids:['t14']}]});
assert.equal(migrated.tracks[0].video,'VVMvzBcSgrc');
assert.equal(migrated.tracks[0].id,migrated.lists[0].ids[0]);
assert.equal(migrated.tracks[0].body,savedDemo.body);
assert.equal(migrated.tracks[0].shift,1.5);
for(const props of [{timer:true},{from:false},{title:'Other Song · Other'}]){
  assert.equal(music('validate',{tracks:[{...savedDemo,...props}]}).tracks[0].kind,'clock');
}
const metadata={kind:'song',trackName:'晚風',artistName:'新星',trackViewUrl:'https://music.apple.com/us/album/track/1234?i=5678&ignored=a',trackId:5678,trackTimeMillis:231000};
const matchApple=item=>run("SongRoom.appleMatch({artistName:'新星',trackName:'晚风',duration:230},["+JSON.stringify({...metadata,...item})+"])");
assert.equal(matchApple({}),'https://embed.music.apple.com/us/album/track/1234?i=5678');
for(const bad of [{artistName:'Other'},{collectionName:'Live'},{trackName:'晚風 (Demo)'},{trackName:'晚風 (Cover)'},{trackId:8765},{trackTimeMillis:33000},{trackViewUrl:'https://music.apple.com.example.org/us/album/track/1234?i=5678'}])assert.equal(matchApple(bad),'');
const deckApp=boot(),drun=deckApp.run;
drun("laneWelcomeSkip(laneToken);ChineseStories.library('Music');SongRoom.kind('clock');$('song-body').value='晚風\\n發呆';SongRoom.open();SongRoom.cards()");
const flash=()=>deckApp.nodes.get('lyric-cards').innerHTML;
const turn=fn=>+flash().match(new RegExp(fn+'[(]([0-9]+)'))[1];
assert(flash().includes('晚风')&&!flash().includes('wǎnfēng')&&!flash().includes('evening breeze'));
drun('SongRoom.flipCard('+turn('flipCard')+')');
assert(flash().includes('wǎnfēng')&&flash().includes('evening breeze')&&flash().includes('晚風'));
const firstGrade=turn('gradeCard');
drun('SongRoom.gradeCard('+firstGrade+',false);SongRoom.gradeCard('+firstGrade+',true)');
assert(flash().includes('发呆'));
assert.equal(drun("rxDesk().ink.music.words.length"),1);
for(let i=0;i<2;i++){
  drun('SongRoom.flipCard('+turn('flipCard')+')');
  drun('SongRoom.gradeCard('+turn('gradeCard')+',true)');
}
assert(flash().includes('2 words reviewed'));
const grades=drun('rxDesk().ink.music.reviews');
assert.equal(grades['晚风|wǎnfēng'][1],0);
assert.equal(grades['发呆|fādāi'][1],1);
assert(Math.abs(grades['晚风|wǎnfēng'][0]-Date.now()-600000)<30000);
drun("SongRoom.leaveCards();navigate('home')");
const returnDeck=boot(Object.fromEntries(deckApp.storage));
assert.equal(returnDeck.run('SongRoom.reviewCount()'),0);
assert.equal(returnDeck.run('rxDesk().ink.music.words.length'),2);
returnDeck.run("rxDesk().ink.music.reviews['晚风|wǎnfēng'][0]=1;ChineseStories.library('Music');SongRoom.reviewSaved()");
assert(returnDeck.nodes.get('song-bank').innerHTML.includes('晚风'));
assert.equal(returnDeck.run('SongRoom.reviewCount()'),1);
assert.deepEqual(deckApp.errors,[]);
assert.deepEqual(returnDeck.errors,[]);

assert.deepEqual(app.errors,[]);
fs.mkdirSync(path.join(__dirname,'results'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'results','ink-views.json'),JSON.stringify(views));
console.log('PASS: Lyric Room, LRC timing, saved songs and vocabulary, Daily Five, 24 radio endings, context reviews, 81 stories, 162 evidence checks, both scripts, word practice, progress, reset and course reader');
