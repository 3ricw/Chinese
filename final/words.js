function hear(word) {
 const synth=window.speechSynthesis;
 if (!synth || typeof SpeechSynthesisUtterance==='undefined') {el('message').textContent='Audio is unavailable on this device. Use the pinyin on the card.';return;}
 synth.cancel();
 const speech=new SpeechSynthesisUtterance(word.replaceAll('…','，'));
 speech.lang='zh-CN';speech.rate=.8;
 const voice=synth.getVoices().find(v=>/^zh[-_](CN|Hans)|^cmn/i.test(v.lang));
 if(voice)speech.voice=voice;
 speech.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))el('message').textContent='Mandarin audio is unavailable on this device. Use the pinyin on the card.';};
 synth.speak(speech);
}

const el=id=>document.getElementById(id);
const key='chinese.chi604.guide-characters.v1';
const forms=characters.map(row=>row[0]);
const fresh=()=>({seen:0,pending:[],recalled:[],revealed:false});
let state;
try{state=JSON.parse(localStorage.getItem(key))}catch{}
function valid(s){
 if(!s||!Number.isInteger(s.seen)||s.seen<0||s.seen>forms.length||!Array.isArray(s.pending)||!Array.isArray(s.recalled))return false;
 const all=new Set([...s.pending,...s.recalled]);
 return s.pending.length+s.recalled.length===s.seen && all.size===s.seen && forms.slice(0,s.seen).every(c=>all.has(c));
}
if(!valid(state))state=fresh();
function update(action, previousCharacter){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{el('message').textContent='Progress can be saved only while this tab stays open.'}
 render(action, previousCharacter);el('face').focus({preventScroll:true});
}
function add(parent,tag,text,cls){
 const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;parent.append(node);return node;
}
function button(parent,label,command,fn,primary=false){
 const node=add(parent,'button',label,primary?'btn primary':'btn');node.type='button';node.onclick=fn;Prep.bind(node,command);
}
function showSeals(stamp){
 const seals=el('recall-seals');
 seals.replaceChildren();
 for(const han of state.recalled.slice(-3)){
  const slot=add(seals,'li','');
  add(slot,'span',han,'ink-seal').lang='zh-Hans';
 }
 if(!stamp)return;
 const slot=seals.lastElementChild;
 const stampBox=slot.getBoundingClientRect();
 const cardBox=el('face').getBoundingClientRect();
 const seal=slot.firstElementChild;
 seal.style.setProperty('--flight-x',Math.round(cardBox.right-cardBox.width*.18-stampBox.left)+'px');
 seal.style.setProperty('--flight-y',Math.round(cardBox.top-stampBox.top+18)+'px');
 seal.classList.add('just-recalled');
}
function render(action, previousCharacter){
 const face=el('face'),tools=el('study-tools'),actions=el('actions');
 tools.replaceChildren();actions.replaceChildren();
 const done=state.recalled.length;
 el('deck').textContent='Final review characters';el('position').textContent=done+' / '+forms.length;
 el('progress').max=forms.length;el('progress').value=done;
 el('coverage').textContent=done+' recalled · '+(state.seen-done)+' in practice · '+(forms.length-state.seen)+' new';
 // Keep the character and the card in place while its answer opens.
 let sheet=face.firstElementChild;
 if(action!=='reveal'){
  face.replaceChildren();
  sheet=add(face,'div','','jy-question-card prep-sheet');
  sheet.classList.add(action==='retry'?'requeued':'dealt');
 }
 if(!action||action==='recall'||action==='restart')showSeals(action==='recall');
 face.classList.toggle('deck-finished',done===forms.length);
 if(done===forms.length){
  el('coach-title').textContent='Deck complete';el('guide-note').textContent='You recalled every character in your list.';
  const seal=add(sheet,'div','✓','completion-seal');
  seal.setAttribute('aria-hidden','true');
  add(sheet,'h2',done+' characters recalled','result');
  button(actions,'Practice again','advance',()=>{state=fresh();update('restart')},true);return;
 }
 const learn=state.seen<forms.length&&state.pending.length<3;
 const i=learn?state.seen:forms.indexOf(state.pending[0]);
 const [han,traditional,reading,meaning]=characters[i];
 el('coach-title').textContent=learn?'Meet the character':'Read from memory';
 el('guide-note').textContent=learn?'Look at its shape, then say the reading and meaning.':'Say its reading and meaning before you reveal.';
 if(action==='retry')el('guide-note').textContent=previousCharacter+' will come back. '+el('guide-note').textContent;
 if(action!=='reveal'){
  add(sheet,'h2',han,'prep-character').lang='zh-Hans';
  add(sheet,'div','','card-answer');
 }
 const answer=sheet.querySelector('.card-answer');
 answer.replaceChildren();
 if(learn||state.revealed){
  if(action==='reveal')answer.classList.add('just-revealed');
  add(answer,'p',reading,'reading');add(answer,'p',meaning,'meaning');
  if(traditional!==han)add(answer,'small','Traditional · '+traditional).lang='zh-Hant';
  const terms=guideTerms.filter(([word])=>word!==han&&word.includes(han));
  if(terms.length){
   const details=add(answer,'details','');add(details,'summary','In your guide');
   for(const [word,py,en] of terms)add(details,'p',word+' · '+py+' · '+en);
  }
 }
 // Context disambiguates polyphonic characters for the device's Mandarin voice.
 const context={得:'写得很好',为:'为什么',还:'还是',了:'看了',觉:'觉得',着:'看着'};
 button(tools,context[han]?'Listen in a phrase':'Listen','listen',()=>hear(context[han]||han));
 if(learn){
  button(actions,'Continue','advance',()=>{state.pending.push(han);state.seen++;state.revealed=false;update('advance')},true);
 }else if(!state.revealed){
  button(tools,'Pinyin hint','hint',()=>{if(!answer.querySelector('.hint-reading'))add(answer,'p',reading,'hint-reading')});
  button(actions,'Reveal answer','advance',()=>{state.revealed=true;update('reveal')},true);
 }else{
  const rate=remembered=>{
   state.pending.shift();if(remembered)state.recalled.push(han);else state.pending.push(han);
   state.revealed=false;update(remembered?'recall':'retry',han);
  };
  button(actions,'Study again','1',()=>rate(false));button(actions,'I remembered','3',()=>rate(true),true);
 }
}
render();
