// Run both courses through their normal answer handlers and reload at checkpoints.
const assert = require('node:assert/strict');
const {boot} = require('./runtime.cjs');

function finishConversation(run) {
  run(`{
    for (let i = 0; i < 60 && lanePrepLive(laneToken); i++) {
      const {step, lesson} = lanePrepLive(laneToken);
      if (step.kind === 'check' && !lesson.choice) laneLessonChoose(step.words.indexOf(step.word), laneToken);
      laneLessonNext(laneToken);
    }
    const scene = laneScene(laneSceneId);
    lanePick('choice', scene.greet.answer, laneToken);
    laneCheck(laneToken);
    laneNext(laneToken);
    scene.build.words.forEach((_, i) => lanePick('add', i, laneToken));
    laneCheck(laneToken);
    laneNext(laneToken);
    for (let i = 0; i < 3; i++) {
      lanePick('left', i, laneToken);
      lanePick('right', i, laneToken);
    }
    laneNext(laneToken);
    lanePick('choice', scene.end.answer, laneToken);
    laneCheck(laneToken);
    laneNext(laneToken);
  }`);
}

function finishStory(run) {
  run(String.raw`{
    const questions = Journey.next().item.check;
    ChineseStories.check();
    for (const question of questions) {
      const html = document.getElementById('ink-page').innerHTML;
      const options = Array.from(html.matchAll(/class="ink-option"[^>]*>([^<]+)<\/button>/g), m => m[1]);
      const answer = options.indexOf(esc(question[2]));
      if (answer < 0) throw Error('Missing answer ' + question[2] + ' in ' + options.join(', '));
      ChineseStories.answer(answer);
      ChineseStories.next();
    }
  }`);
}

for (const script of ['simplified', 'traditional']) {
  let app = boot();
  app.run(`laneWelcomeSkip(laneToken); state.settings.script='${script}'`);
  for (const [course, total] of [['chinese-1', 40], ['chinese-2', 49]]) {
    app.run(`switchCourse('${course}', 'home')`);
    for (let n = 1; n <= total; n++) {
      const {run} = app;
      const id = run('Journey.next()?.id');
      const label = `${script} ${course} level ${n} (${id})`;
      assert.equal(run('state.settings.script'), script, label);
      assert.equal(run('Journey.next()?.n'), n, label);
      assert.equal(run('Journey.next().scene'), n <= 4, label);
      run('Journey.open(Journey.next().id)');
      if (n <= 4) finishConversation(run);
      else finishStory(run);
      assert(run(`Journey.marked(Journey.get('${id}'))`), 'Missing stamp for ' + label);
      const panel = n <= 4 ? app.html() : app.nodes.get('ink-page').innerHTML;
      assert(panel.includes('Back to my map'), label);
      if (n < total) assert(panel.includes(`Journey.open('${run('Journey.next().id')}')`), label);
      if (n % 10 === 0 || n === total) {
        assert.deepEqual(app.errors, []);
        app = boot(Object.fromEntries(app.storage));
        assert.equal(app.run('Journey.all().filter(Journey.marked).length'), n, label);
      }
    }
    assert.equal(app.run('Journey.next()'), undefined);
    console.log('Completed', script, course, total);
  }
  assert.equal(app.run('rxDesk().ink.done.length'), 81);
  assert.equal(app.run('Object.keys(laneData().stamps).length'), 8);
  assert.deepEqual(app.errors, []);
}
