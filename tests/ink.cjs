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
assert.deepEqual(app.errors,[]);
fs.mkdirSync(path.join(__dirname,'results'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'results','ink-views.json'),JSON.stringify(views));
console.log('PASS: 81 stories, 162 evidence checks, both scripts, word practice, progress, reset and course reader');
