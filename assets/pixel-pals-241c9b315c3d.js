// Pixel companions, icons and the app mark. Original art: every sprite is a small grid drawn here.
const PixelPals=(()=>{
  const K='#1d2b26';
  const INK={
    dragon:{c:'#4fae6d',d:'#2f7f52',l:'#93dc9c',p:'#f6f0c8',q:'#dccf96',g:'#f2c14e',h:'#c98a2b',a:'#c4e67c',b:'#7fb64c',r:'#f09a86'},
    phoenix:{c:'#df5b3f',d:'#a93a2c',l:'#f58d5c',p:'#ffe3b3',q:'#f0bd7e',g:'#f8c647',h:'#d98a26',a:'#ffd968',b:'#f2913d',r:'#ff9f8f'},
    turtle:{c:'#62b4d6',d:'#3c86ad',l:'#a5e0ee',p:'#eef4d6',q:'#c9d6a4',g:'#7a9a52',h:'#547339',a:'#a9c46c',b:'#3f5a33',r:'#f2a093'}
  };
  // Left halves; the right side mirrors them. `more` adds the parts that are not symmetrical.
  const S={
    dragon:[
      {eye:[7,9],mouth:14,half:`
............
....g.......
..g.gg......
...ggg......
....hg......
.....hcccccc
.aa.ccclllcc
.baaccllcccc
..baccccccccc
...bcccccccc
....cccccccc
....cccccccc
....crrccpppp
.....ccppppp
......cppppp
.......ddccc
......cccppp
.....cccpppp
.....c.cqqqq
.......cpppp
......dcqqqq
.....ccccppp
.....cccc.dd`,more:[[17,17,'...cc'],[17,18,'..cccc'],[17,19,'.cc..cc'],[17,20,'cc...aa'],[17,21,'....aaba']]},
      {eye:[9,10],mouth:15,half:`
......g.......
...g..gg......
...gg.gg......
....gggg......
.....hgg......
......hhcccccc
.aa..cccclllcc
.aaaacccllcccc
.bbaacccccccccc
...bbccccccccc
.....ccccccccc
.....ccccccccc
.....ccccccccc
.....crrccpppp
......ccpppppp
.......cpppppp
........ddcccc
.......cccpppp
......ccccpppp
.....cc.cqqqqq
.....c..cppppp
........cqqqqq
.......dcppppp
......ccccqqqq
......ccccc.pp
.....lclcl..dd`,more:[[18,15,'......aa'],[19,16,'....aaaa'],[19,17,'....bcab'],[19,18,'....cc'],[19,19,'...ccc'],[19,20,'..cccd'],[19,21,'.cccd'],[19,22,'cccd'],[19,23,'ccd']]},
      {eye:[11,10],mouth:15,half:`
......g...g.....
....g.g..gg.....
....ggg.ggg.....
.....gggggh.....
......hgggh.....
.......hhcccccc.
.aaa..ccccllllcc
.baaaaccclllcccc
..bbaaccccccccccc
....bbcccccccccc
......cccccccccc
......cccccccccc
......cccccccccc
......crrccppppp
.......ccppppppp
........cppppppp
.aa......ddcccccc
aaba....ggggpppp
.aabb..cccgggpgg
..aacccccqqqqqgg
...bbccccppppppp
.....cc..qqqqqqq
.........ppppppp
........cqqqqqqq
.......cccpppppp
......cccccqqqqq
......cccccc.ppp
.....lclclcc.ddd`,more:[[23,15,'.....aa'],[23,16,'....abaa'],[22,17,'......bcba'],[23,18,'.....ccb'],[22,19,'.....cccd'],[22,20,'....cccd'],[22,21,'...cccd'],[22,22,'..cccd'],[22,23,'.cccd'],[22,24,'cccd']]}],
    phoenix:[
      {eye:[7,9],mouth:-1,half:`
..........a.
.......a..a.
.......a.aab
........aabb
.......bbbcc
.....ccccccc
....ccclllcc
...cccllcccc
...ccccccccc
...ccccccccc
...ccccccccc
...ccccccccc
...crrcccccg
...ccccccchg
....ccpppppp
..dccppppppp
.ddccppppppp
.dd.cppqppqp
.d..cppppppp
.....ccppppp
......ccdddd
........g...
.......ggg..`,beak:1},
      {eye:[9,11],mouth:-1,half:`
...........a..
.........a.aa.
........aa.aab
........ab.abb
.........bbbbb
.......bbbcccc
......cccccccc
.....cccclllcc
....ccccllcccc
....cccccccccc
....cccccccccc
....cccccccccc
....cccccccccc
....cccccccccc
.a..crrccccccg
.ba.ccccccccgg
.bba.cccpppphg
.cbbdccppppppp
.ccccdcppppppp
..cccdcppqppqp
..ddcdcppppppp
...ddccppqppqp
.....dcppppppp
......ccdppppp
.......ccddddd
.........h....
........ggg...`,more:[[19,20,'...ab'],[18,22,'..cbba'],[17,23,'..ccbbaa'],[18,24,'..ccbba'],[20,25,'.cba']],beak:1},
      {eye:[11,11],mouth:-1,half:`
.............a..
..........a..aa.
.........aa.aaab
.........abaabbb
..........bbbbbb
........bbbbcccc
.......ccccccccc
......cccclllccc
......ccclllcccc
.....ccccccccccc
.....ccccccccccc
.a...ccccccccccc
.aa..ccccccccccc
.baa.ccccccccccc
.bbaacrrcccccccg
.cbbaccccccccccg
.ccbbbccccpppphg
..ccbbccpppppppp
.accccdcpppppppp
.aacccdcppqppqpp
..bbccdcpppppppp
...bbcdcpqppqppq
....cc.cpppppppp
........cppppppp
........ccdppppp
.........ccddddd
...........h....
..........ggg...`,more:[[5,25,'..aabbc'],[5,26,'.abbcc'],[5,27,'aab.'],[20,24,'.cbba'],[20,25,'.ccbbaa'],[21,26,'..ccbba'],[23,27,'..baa']],beak:1}],
    turtle:[
      {eye:[7,8],mouth:13,half:`
............
............
............
......cccccc
.....cccllcc
....cccllccc
....cccccccc
....cccccccc
....cccccccc
....cccccccc
....cccccccc
....crrccccc
.....ccccccc
...bbbcccccc
..bgggbddddd
.bggaagqpppp
.bgaaggqpppp
.bggggbqqqqq
..bbgbcqpppp
.cccbbcqpppp
ccccc.dqqqqq
.ccc..cccddd
......cccc..`},
      {eye:[9,9],mouth:14,half:`
.............a
............ab
............ba
.......ccccccc
......ccclllcc
.....cccllcccc
.....ccccccccc
.....ccccccccc
.....ccccccccc
.....ccccccccc
.....ccccccccc
.....ccccccccc
.....crrcccccc
......cccccccc
....bbbccccccc
..bbggggbddddd
.bggaaaggqpppp
.bgaaggagqpppp
bggaggggaqqqqq
bggaaggabqpppp
bbggggggbqpppp
.bbgggbbcqqqqq
.ccbbbccdqpppp
ccccc.ccccqqqq
.lcl..ccccdddd
......lclcc...`},
      {eye:[11,9],mouth:14,half:`
......a......a..
.....aba....ab..
......b.a...aba.
........ccccccaa
.......cccllllcc
......ccclllcccc
......cccccccccc
......cccccccccc
......cccccccccc
......cccccccccc
......cccccccccc
......cccccccccc
......crrccccccc
..a....ccccccccc
.aba.bbbcccccccc
..bbbggggbdddddd
.bggaaagggqppppp
bggaaggaagqppppp
bgaagggggaqqqqqq
bgaggaaggaqppppp
bggagaagabqppppp
bbggagggggqqqqqq
.bbggggbbcqppppp
.ccbbbbcccqppppp
ccccc..cccdqqqqq
cccc..cccccddddd
.lcl..ccccc.....
......lclcl.....`}]
  };
  const W=[24,28,32],built={};
  // Expand one sprite to a square grid, then trace its outline.
  function grid(id,stage){
    const key=id+stage;if(built[key])return built[key];
    const n=W[stage],d=S[id][stage],g=Array.from({length:n},()=>Array(n).fill(''));
    const rows=d.half.slice(1).split('\n'),top=n-1-rows.length;
    rows.forEach((r,y)=>{for(let x=0;x<n/2;x++){const c=r[x];if(c&&c!=='.'){g[y+top][x]=c;g[y+top][n-1-x]=c}}});
    for(const [x,y,s] of d.more||[])[...s].forEach((c,i)=>{const gx=x+i,gy=y+top;if(c!=='.'&&g[gy]&&gx<n&&!g[gy][gx])g[gy][gx]=c});
    const edge=[];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!g[y][x]&&[[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>g[y+b]?.[x+a]))edge.push([x,y]);
    for(const [x,y] of edge)g[y][x]='K';
    return built[key]={n,g,top,eye:[d.eye[0],d.eye[1]+top],mouth:d.mouth<0?-1:d.mouth+top,beak:d.beak};
  }
  const runs=(g,pal)=>{ // one path per colour keeps the markup small
    const by={};
    g.forEach((r,y)=>{for(let x=0;x<r.length;){const c=r[x];let e=x+1;while(e<r.length&&r[e]===c)e++;if(c)(by[c]??=[]).push(`M${x} ${y}h${e-x}v1h${x-e}z`);x=e}});
    return Object.entries(by).map(([c,p])=>`<path fill="${pal[c]||c}" d="${p.join('')}"/>`).join('');
  };
  const parse=(text,pal,x0=0,y0=0)=>{const g=text.trim().split('\n').map(r=>[...r].map(c=>c==='.'?'':c));return `<g transform="translate(${x0} ${y0})">${runs(g,pal)}</g>`};
  const box=(x,y,w,h,c)=>`<path fill="${c}" d="M${x} ${y}h${w}v${h}h${-w}z"/>`;
  // Faces: every mood is an eye shape, a mouth and sometimes something floating beside the head.
  const FACE={idle:['open','smile'],happy:['joy','grin','heart'],encourage:['open','smile'],thinking:['up','flat','ask'],celebrate:['joy','grin','stars'],
    wink:['wink','smile','star'],proud:['shut','grin','star'],steady:['open','flat'],focused:['low','flat'],sparkle:['star','grin','stars'],
    bright:['wide','grin','star'],delighted:['joy','grin','heart'],relieved:['shut','smile','note'],curious:['up','oh','ask'],supportive:['soft','smile','heart'],
    listening:['shut','smile','note'],cheer:['joy','grin','stars'],saved:['wink','smile','mark'],ready:['open','smile','bang'],recovered:['joy','grin','star'],sleep:['shut','flat','zz'],sad:['soft','flat','drop']};
  const FLOAT={
    heart:`.rr.rr.\nrrrrrrr\nrrrrrrr\n.rrrrr.\n..rrr..\n...r...`,star:`...g...\n...g...\n.ggwgg.\n...g...\n...g...`,
    ask:`.www.\nw...w\n...w.\n..w..\n.....\n..w..`,bang:`gg\ngg\ngg\ngg\n..\ngg`,note:`..www\n..w.w\n..w.w\nwww.w\nww.ww`,zz:`wwww\n..w.\n.w..\nwwww`,
    mark:`gggg\ngggg\ngggg\ngggg\ng..g`,drop:`..t.\n.tt.\ntttt\ntttt\n.tt.`};
  const FP={r:'#ef6a5a',g:'#f8c647',w:'#fff6dc',t:'#8fd3ee'};
  function face(b,mood){
    const [eye,mouth]=FACE[mood]||FACE.idle,[x,y]=b.eye,n=b.n,R=n-x-2,k='#1b2320',w='#fff';let o='';
    const each=(f)=>{o+=f(x,0)+f(R,1)};
    const open=(X,dy=0,h=3)=>box(X,y+dy,2,h,k)+box(X,y+dy,1,1,w);
    if(eye==='open')each(X=>open(X));
    else if(eye==='wide')each(X=>box(X,y-1,2,4,k)+box(X,y-1,1,2,w));
    else if(eye==='up')each(X=>box(X,y-1,2,3,k)+box(X+1,y-1,1,1,w));
    else if(eye==='low')each(X=>box(X,y+1,2,2,k));
    else if(eye==='soft')each(X=>box(X,y+1,2,2,k)+box(X,y+1,1,1,w));
    else if(eye==='shut')each(X=>box(X-(X===x?1:0),y+2,3,1,k));
    else if(eye==='joy')each(X=>{const a=X===x?X-1:X;return box(a,y+2,1,1,k)+box(a+1,y+1,1,1,k)+box(a+2,y+2,1,1,k)});
    else if(eye==='star')each(X=>box(X-1,y+1,4,1,FP.g)+box(X,y,2,3,FP.g)+box(X,y+1,1,1,w));
    else if(eye==='wink')o+=open(x)+box(R,y+2,3,1,k);
    const m=n/2,my=b.mouth;
    if(b.beak){if(['grin','oh'].includes(mouth))o+=box(m-1,y+5,2,1,'#8d2f22')}
    else if(mouth==='grin')o+=box(m-2,my,4,1,k)+box(m-1,my+1,2,1,'#c8463a');
    else if(mouth==='flat')o+=box(m-1,my,2,1,k);
    else if(mouth==='oh')o+=box(m-1,my,2,2,k);
    else o+=box(m-2,my-1,1,1,k)+box(m-1,my,2,1,k)+box(m+1,my-1,1,1,k);
    return o;
  }
  const lids=(b,id)=>{const [x,y]=b.eye,c=INK[id].c;return `<g class="pal-lids">${box(x,y-1,2,3,c)}${box(b.n-x-2,y-1,2,3,c)}${box(x,y+2,2,1,'#1b2320')}${box(b.n-x-2,y+2,2,1,'#1b2320')}</g>`};
  function art(id,stage=0,mood='idle',cls=''){
    if(!S[id])id='dragon';stage=Math.max(0,Math.min(2,Number(stage)||0));
    const b=grid(id,stage),s=STARTERS.find(x=>x.id===id),[eye,,extra]=FACE[mood]||FACE.idle,n=b.n;
    const float=extra==='stars'?parse(FLOAT.star,FP,-2,3)+parse(FLOAT.star,FP,n-4,0):extra?parse(FLOAT[extra],{...FP},n-4,0):'';
    return `<svg class="companion-art pal ${cls}" data-pal="${id}" data-mood="${mood}" viewBox="-2 -1 ${n+5} ${n+1}" shape-rendering="crispEdges" role="img" aria-label="${s.name}, ${s.forms[stage]}"><path class="pal-shadow" fill="#0b1f1840" d="M${n/2-7} ${n-1}h14v1h-14z"/><g class="pal-body">${runs(b.g,{...INK[id],K})}${face(b,mood)}${['open','soft'].includes(eye)?lids(b,id):''}</g>${float?`<g class="pal-float" aria-hidden="true">${float}</g>`:''}</svg>`;
  }
  // The little walker that follows the traveller on the map: two steps each, facing right.
  const WALK={
    dragon:[`...g.g......\n....gg......\n...cccccc...\n..cccccwkc..\n..ccccckkc..\n..accccpppp.\n.aacccccpp..\nac.cccpp....\ncccccppp....\n.ccccqqp....\n..cc..cc....`],
    phoenix:[`....a.a.....\n.....bb.....\n...cccccc...\n..cccccwkc..\n..ccccckkcg.\n..cccccccgg.\n.abccccppp..\nabbccdcppp..\n.abbcccppp..\n...cccccc...\n....g..g....`],
    turtle:[`............\n......cccc..\n.....ccwkcc.\n.....cckkcc.\n..bbbcccccc.\n.bgagbccpp..\nbgaagabcc...\nbgagggbcp...\nbbggggbcp...\n.ccbbbcc....\n.cc...cc....`]};
  const walkGrid={};
  function walker(id){
    if(walkGrid[id])return walkGrid[id];
    const g=WALK[id][0].split('\n').map(r=>[...r].map(c=>c==='.'?'':c)),n=[...Array(13)].map(()=>Array(14).fill(''));
    g.forEach((r,y)=>r.forEach((c,x)=>{if(c)n[y+1][x+1]=c==='k'?'#1b2320':c==='w'?'#fff':INK[id][c]}));
    const e=[];n.forEach((r,y)=>r.forEach((c,x)=>{if(!c&&[[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>n[y+b]?.[x+a]))e.push([x,y])}));for(const [x,y] of e)n[y][x]=K;
    return walkGrid[id]=n;
  }
  function paintWalker(ctx,id,x,y,left,step){
    const g=walker(id);x=Math.round(x);y=Math.round(y)-(step?1:0);
    g.forEach((r,j)=>r.forEach((c,i)=>{if(c){ctx.fillStyle=c;ctx.fillRect(x+(left?13-i:i),y+j,1,1)}}));
  }
  // The app mark: 中 as a hanging shop sign.
  const MARK=`
..gggggggggggg..
.gjjjjjjjjjjjjg.
gjjjjjjjjjjjjjjg
gjjjjjjwwjjjjjjg
gjjjjjjwwjjjjjjg
gjjwwwwwwwwwwjjg
gjjwwwwwwwwwwjjg
gjjwwjjwwjjwwjjg
gjjwwjjwwjjwwjjg
gjjwwwwwwwwwwjjg
gjjwwwwwwwwwwjjg
gjjjjjjwwjjjjjjg
gjjjjjjwwjjjjjjg
geeeeeewweeeeeeg
.geeeeeeeeeeeeg.
..gggggggggggg..`;
  const MP={g:'#f8c647',j:'#17795a',e:'#0f5a43',w:'#fffaeb'};
  const mark=()=>`<svg class="px-mark" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${runs(MARK.trim().split('\n').map(r=>[...r].map(c=>c==='.'?'':c)),MP)}</svg>`;
  return {art,mark,paintWalker,walker,FACE,ids:Object.keys(S),INK};
})();

// Where the companion shows up. It only reads progress; it never changes answers or saves.
const PalTalk=(()=>{
  const on=()=>typeof cleanBuddyEnabled==='function'&&cleanBuddyEnabled();
  const art=(mood='happy',cls='')=>on()?`<span class="pal-spot ${cls}" aria-hidden="true">${PixelPals.art(state.companion.starter,state.companion.stage,mood)}</span>`:'';
  // Short lines worth reading. Tap once for pinyin and English, again for a new line.
  const LINES=[['我们走吧！','我們走吧！','Wǒmen zǒu ba!','Let’s go!'],['今天读什么？','今天讀什麼？','Jīntiān dú shénme?','What are we reading today?'],['加油！','加油！','Jiāyóu!','You can do it!'],
    ['我饿了。','我餓了。','Wǒ è le.','I’m hungry.'],['你看，那只猫！','你看，那隻貓！','Nǐ kàn, nà zhī māo!','Look, that cat!'],['一起看书吧。','一起看書吧。','Yìqǐ kàn shū ba.','Let’s read together.'],
    ['慢慢来。','慢慢來。','Mànmàn lái.','Take it slow.'],['你认识这个字吗？','你認識這個字嗎？','Nǐ rènshi zhège zì ma?','Do you know this character?'],['我喜欢这里。','我喜歡這裡。','Wǒ xǐhuan zhèlǐ.','I like it here.'],
    ['再来一个！','再來一個！','Zài lái yí gè!','One more!'],['外面真漂亮。','外面真漂亮。','Wàimiàn zhēn piàoliang.','It’s so pretty outside.'],['听歌吗？','聽歌嗎？','Tīng gē ma?','Want to listen to a song?']];
  let at=Math.floor(Date.now()/36e5)%LINES.length,shown=false;
  const trad=()=>state.settings.script==='traditional'?1:0;
  // A paused answer stays hidden, so skip any line that would show one of its characters.
  function line(){
    const hide=typeof rxHomeProtectedCharacters==='function'?rxHomeProtectedCharacters():new Set();
    for(let i=0;i<LINES.length;i++){const l=LINES[(at+i)%LINES.length];if(![...l[0],...l[1]].some(c=>hide.has(c))){at=(at+i)%LINES.length;return l}}
    return null;
  }
  const mood=()=>{const done=Number(state.activity[dayKey()]?.cards)||0,goal=Number(state.settings.goal)||20,h=new Date().getHours();return done>=goal?'cheer':h>=23||h<5?'sleep':shown?'happy':'idle'};
  function words(){
    const l=line();
    if(!l)return '<strong>Your lesson is saved.</strong><small>Pick up where you left off.</small>';
    return `<strong lang="zh">${l[trad()]}</strong><small>${shown?`<i>${l[2]}</i> ${l[3]}`:'Tap for pinyin'}</small>`;
  }
  function home(){
    if(!state.companion.enabled)return '';
    if(!on())return `<button type="button" class="pal-say is-invite" onclick="openCompanionSelection()"><span class="pal-trio" aria-hidden="true">${PixelPals.ids.map(i=>PixelPals.art(i,0,'happy')).join('')}</span><span class="pal-words"><strong>Choose a companion</strong><small>It walks the map and studies with you.</small></span></button>`;
    return `<div class="pal-home"><button type="button" class="pal-pet" onclick="PalTalk.pet()" aria-label="Pet ${esc(starterData().name)}">${art(mood())}</button><button type="button" class="pal-say" onclick="PalTalk.talk()"><span class="pal-words" aria-live="polite">${words()}</span></button></div>`;
  }
  function refresh(m){
    const box=document.querySelector('.pal-home');if(!box)return;
    box.querySelector('.pal-words').innerHTML=words();box.querySelector('.pal-pet').innerHTML=art(m||mood(),'is-hop');
  }
  function talk(){
    if(shown){shown=false;at=(at+1)%LINES.length}else shown=true;
    refresh(shown?'happy':'curious');
  }
  function pet(){
    refresh('delighted');if(typeof PixelMap==='object')PixelMap.love?.();
  }
  return {on,art,home,talk,pet};
})();
