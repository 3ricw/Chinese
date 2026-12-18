const assert=require('node:assert/strict');
const {boot}=require('./runtime.cjs');
let app=boot();
const run=code=>app.run(code);
function tap(name){
 const markup=app.nodes.get('overlay').innerHTML;
 const hit=[...markup.matchAll(/onclick="(WordSteps\.[^"]+)"/g)].find(m=>m[1].startsWith('WordSteps.'+name));
 assert(hit, name);
 run(hit[1]);
 return hit[1];
}
run('laneWelcomeSkip(laneToken)');
assert.equal(run('Journey.all().length'),89);
assert.equal(run('Journey.get("meeting").n'),41);
assert.equal(run('courseChapters().length'),21);
assert.equal(run('currentCourse().lessons.length'),21);
assert.equal(run('Object.values(COURSE_EXPANSION.words).flat().length'),169);
assert.equal(run('WordSteps.entries("c2-17").find(w=>w.word==="还").py'),'huán');
assert.equal(run('WordSteps.entries("c2-20").find(w=>w.word==="地").py'),'de');
let count=0;
for(const [id] of run("CHAPTERS")){
 const items=run("WordSteps.entries('"+id+"')");
 assert.equal(new Set(items.map(v=>v.word)).size,items.length);
 for(const item of items){
   assert(item.word && item.py && item.en && item.gloss && item.line.includes(item.word),id+item.word);
   assert((item.other||run("courseTraditional("+JSON.stringify(item.line)+")")).includes(item.traditional),id+item.word);
   count++;
 }
 const ordered=run("uniqueCards('"+id+"').map(c=>c.character).join('')");
 assert.equal(ordered,run("COURSE_SEQUENCE['"+id+"']"));
}
assert.equal(count,482);
for(const script of ['simplified','traditional']){
 app=boot();run("laneWelcomeSkip(laneToken);state.settings.script='"+script+"';WordSteps.open('c2-17')");
 tap('start(');
 tap('reveal');
 const stale=tap('rate(false');
 run(stale);
 assert.equal(run("rxDesk().wordSteps.sessions['c2-17'].at"),1);
 app=boot(Object.fromEntries(app.storage));
 run('WordSteps.open()');
 assert(app.nodes.get('overlay').innerHTML.includes(script==='traditional'?'報紙':'报纸'));
 for(let i=0;i<5;i++){
   tap('reveal');
   if(i===2)assert(app.nodes.get('overlay').innerHTML.includes('Try again'));
   tap('rate(true');
 }
 const k="rxDesk().wordSteps.grades['c2-17|租房子']";
 assert.equal(run(k+".stage"),0);
 assert.equal(run("rxDesk().wordSteps.grades['c2-17|报纸'].stage"),1);
 assert.equal(run("Object.keys(state.cards).length"),0);
 assert.equal(run("WordSteps.planned('c2-17').fresh.length"),38);
 run(k+".due=1");
 assert.equal(run("WordSteps.planned('c2-17').queue[0]"),'租房子');
 run("closeModal();startSession('all','1')");
 assert.equal(run("session.queue.slice(0,3).map(c=>c.character).join('')"),'你好我');
 run("checkpointCurrent();navigate('learn');startSession('all','c2-19');checkpointCurrent();navigate('learn')");
 assert.equal(run("session?.id||savedResume?.chapter"),'c2-19');
 app=boot(Object.fromEntries(app.storage));
 assert(run("chapterResumeLink('1')&&chapterResumeLink('c2-19')"));
 run("ensureLessonCourse('1');resumeSession()");
 assert.equal(run("session.id"),'1');
 assert.deepEqual(app.errors,[]);
}
console.log('Passed both scripts and saves for',count,'word cards.');
