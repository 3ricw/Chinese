// Pixel companions, icons and the app mark. The companions keep the designs of the app's
// original drawings, drawn small by hand on one 32x32 grid.
const PixelPals=(()=>{
  const N=32,K='#1d2b26';
  // c body, p belly and mask, g gold, s/t shell, m aqua, r blush; d, q, h and n are shaded sides.
  const INK={
    dragon:{c:'#56a96c',d:'#2f7550',l:'#97d59b',a:'#b5dd96',p:'#eef5d6',q:'#c6dba6',g:'#eab54f',h:'#b9802c',r:'#f2a093'},
    phoenix:{c:'#d8583f',d:'#a13a2c',l:'#f58d62',p:'#ffe6cb',q:'#f0bd8e',g:'#f7c04a',h:'#d98a2a',n:'#ffe6cb',r:'#ff9f8f'},
    turtle:{c:'#6aa9d3',d:'#3c78a4',l:'#abdcf0',p:'#ebf7f5',q:'#a9cfdc',g:'#f8cc5a',s:'#2c5b7f',t:'#4585ad',m:'#8ce6d8',n:'#4cb3b4',r:'#f2a093'}
  };
  // Older turtles turn a deeper river blue.
  const GROWN={turtle:[{},{c:'#4aa5dc',d:'#2a74aa',l:'#a2e2f6',s:'#25508c',t:'#2f86bd'},{c:'#3a97d6',d:'#2268a2',l:'#93e2f2',s:'#1e4486',t:'#2b78bc'}]};
  // Left halves; the right side mirrors them. `more` adds the parts that are not symmetrical.
  const S={
    dragon:[
      {eye:[10, 11],mouth:16,more:[[24,18,"d..d"],[24,19,"dddd"],[24,20,".dd"],[24,21,".cc"],[24,22,".cc"],[23,23,".ccd"],[23,24,"ccd"],[22,25,"ccd"]],half:`
........g..g
........gg.g
.........ggg
..........g
..........g.cccc
...cc....ccccccc
...cacc.cclllccc
....caa.cllccccc
.....caccccccccc
......cccccccccc
.......ccccccccc
.......ccccccccc
.......ccccccppp
.......cccpppppp
.......crrpppppp
........cppppppp
.........cpppppp
..........cppppp
...........ddddd
.........ccccppp
........cccppppp
........cc.pqqqq
........cc.ppppp
.........ccpqqqq
........cccppppp
.......ccccc.ppp
.......cccccc.dd
.......lclcc`},
      {eye:[10, 13],mouth:18,more:[[25,20,"p..p"],[25,21,"pppp"],[25,22,".pp"],[25,23,".cc"],[25,24,".cc"],[24,25,".ccd"],[23,26,".ccd"],[22,27,"cccd"],[22,28,"cd"]],half:`
.......g..g
.......g..g
.......gg.g
........ggg
..........g
...c......g.cccc
...cc....ccccccc
...cac..cclllccg
...caac.cllccccg
....caa.cccccccc
.....ccccccccccc
.......ccccccccc
.......ccccccccc
.......ccccccccc
.......ccccccppp
.......cccpppppp
.....p.crrpppppp
....ppp.cppppppp
......pp.cpppppp
..........cppppp
...........ddddd
.........ccccppp
........cccppppp
.......ccccpqqqq
.......cc.cppppp
..........cpqqqq
.........ccppppp
........cccpqqqq
.......ccccc.ppp
.......lclcc..dd`},
      {eye:[10, 13],mouth:18,more:[[26,21,"p..p"],[26,22,"pppp"],[26,23,".ppg"],[26,24,".cc"],[26,25,".ccg"],[25,26,".ccd"],[24,27,".ccdg"],[23,28,"cccd"]],half:`
......g...g
...g..g..gg
...gg.gg.g
....ggg.gg
......gggg
..c......gg.cccc
..cc.....ccccccc
..cac...cclllccg
..caac..cllccccg
...caac.cccccccc
....cccccccccccc
.......ccccccccc
....pp.ccccccccc
.....ppccccccccc
....pp.ccccccppp
.....p.cccpppppp
.......crrpppppp
.....ggggppppppp
....gg...cpppppp
....g.....cppppp
...........ddddd
.........ccccppp
.......ccccppppp
......ccccpqqqqq
......cc.cpppppp
......lc.cpqqqqq
.........cpppppp
.......ccccpqqqq
......cccccc.ppp
......lclclc..dd`}],
    phoenix:[
      {eye:[11, 12],mouth:-1,beak:1,half:`
...............c
..............cc
..............cg
..........c...cg
..........cc..gg
..........ccc.gg
...........ccccg
..........cccccc
.........ccccccc
........cclllccc
........cllccccc
.......ccccccccc
.......cccccpppp
.......ccppppppp
.......cpppppppp
.......crrpppppg
........cppppphg
.........cpppppp
..........cccccc
.....ccc.ddddddd
....cccccdccpppp
....clcccdcppppp
....cdlccdcpqpqp
.....cdcddcppppp
.....ccd..cppppp
......c..cccpppp
........ccc.cccc
........c....g
............gg`},
      {eye:[11, 13],mouth:-1,beak:1,half:`
...............g
...............g
..........g...gg
..........gg..gg
..........ggg.gh
...........hgghh
...........hhhhh
..........cccccc
.........ccccccc
........cclllccc
........cllccccc
.......ccccccccc
.......ccccccccc
.......cccccpppp
.......ccppppppp
.......cpppppppp
.......crrpppppg
........cppppphg
.........cpppppp
....cc....cccccc
...cccc..ddddddd
...cgccc.dccpppp
...cggcccdcppppp
...ccggccdcpqpqp
....ccggcdcppppp
.....cccd.cppppp
.......g..ccpppp
......ggg..ccccc
.....ggg.gg..h
......g..g..hh`},
      {eye:[11, 13],mouth:-1,beak:1,half:`
...............g
..........g....g
..........gg..gg
..........ggg.gg
...........ggghg
........gg.hgghh
..........hhhhhh
..........cccccc
.........ccccccc
..c......clllccc
..cc....ccllcccc
..ccc...cccccccc
..cgcc..cccccccc
..cggc..ccccpppp
..ccgcc.ccpppppp
...cggccccpppppp
..cccggccrrpppng
..cccgggccpppphg
...ccccggcpppppp
....cccccg.ccccc
...ccccccddddddd
....cccc.dcppppp
.....ccccdcpppgg
.......ccdcpqpgh
.........dcppppg
.......gg.cpqpqp
.....ggggg.cpppp
...gggggg.ggcccc
..ggggh..ggg.h
...gg...ggg.hh`}],
    turtle:[
      {eye:[11, 9],mouth:14,half:`
............cccc
..........cccccc
.........cclllcc
........cclllccc
........cclccccc
.......ccccccccc
.......ccccccccc
.......ccccccccc
.......ccccccccc
.......cccccpppp
.......cccpppppp
.......crrpppppp
........cppppppp
.........cpppppp
..........dddddd
.........ssspppp
........sttspppp
.....ccssttsppqp
....ccssttsppppp
...cccsssttspqpp
...cc..sttssppqq
........sttttspp
.........sssssss
........cccc
.......cccc`},
      {eye:[11, 13],mouth:18,more:[[2,17,".cc"],[2,18,"cccc"],[2,19,"clcc"],[2,20,"cclcc"],[2,21,".cccc"],[2,22,"..ccc"],[2,23,"...cc"],[26,21,"ccc"],[26,22,"cccc"],[26,23,"ccllc"],[26,24,".cccc"],[26,25,"..cc"]],half:`
...............m
..........mm..mm
.........mmmm.mm
..........mmmnmm
...........mmnmn
............mnmn
............cccc
..........cccccc
.........cclllcc
........cclllccc
........cclccccc
.......ccccccccc
.......ccccccccc
.......ccccccccc
.......cccccpppp
.......cccpppppp
.......crrpppppp
........cppppppp
.........cpppppp
..........dddddd
.........ssssmmm
........stttsmmg
.......ssttssmmg
.......sttttsmmm
.......sssttsmnn
.......sttttssmm
........sttttsss
.........sssssss
........cccc
.......lccc`},
      {eye:[11, 13],mouth:18,half:`
........mm.....m
.......mmmm...mm
........mmmn..mm
....mm...mmn..mn
...mmmmm..mmn.mn
.....mmmmnmmnmnn
.......mmnnccccc
..........cccccc
.........cclllcc
........cclllccc
........cclccccc
.......ccccccccc
.......ccccccccc
..cc...ccccccccc
.cccc..cccccpppp
.cllcc.cccpppppp
.cclcc.crrpppppp
..cclcc.cppppppp
..ccclcc.cpppppp
...cccccc.dddddd
....cccccsssmmmm
......csttgsmmmg
.......stttsmmgg
......ssttssmnmg
......sssttsmmnn
......sttttssmmm
.......stttgssss
........ssssssss
.......cccc..sss
......llcc`}]
  };
  const built={};
  // Expand one drawing to the full grid, then trace its outline.
  function grid(id,stage){
    const key=id+stage;if(built[key])return built[key];
    const d=S[id][stage],g=Array.from({length:N},()=>Array(N).fill('')),rows=d.half.slice(1).split('\n'),top=N-1-rows.length;
    rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'){g[y+top][x]=c;g[y+top][N-1-x]=c}}));
    for(const [x,y,s] of d.more||[])[...s].forEach((c,i)=>{const gx=x+i,gy=y+top;if(c!=='.'&&g[gy]&&gx<N&&!g[gy][gx])g[gy][gx]=c});
    const edge=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!g[y][x]&&[[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>g[y+b]?.[x+a]))edge.push([x,y]);
    for(const [x,y] of edge)g[y][x]='K';
    return built[key]={n:N,g,ink:{...INK[id],...GROWN[id]?.[stage],K},eye:[d.eye[0],d.eye[1]+top],mouth:d.mouth<0?-1:d.mouth+top,beak:d.beak};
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
  // Closed lids repaint the skin behind each eye, then add a lash line.
  function lids(b){
    const [x,y]=b.eye,R=b.n-x-2,patch=b.g.map((r,j)=>r.map((c,i)=>((i>=x&&i<x+2)||(i>=R&&i<R+2))&&j>=y&&j<y+3?c:''));
    return `<g class="pal-lids">${runs(patch,b.ink)}${box(x,y+2,2,1,'#1b2320')}${box(R,y+2,2,1,'#1b2320')}</g>`;
  }
  function art(id,stage=0,mood='idle',cls=''){
    if(!S[id])id='dragon';stage=Math.max(0,Math.min(2,Number(stage)||0));
    const b=grid(id,stage),s=STARTERS.find(x=>x.id===id),[eye,,extra]=FACE[mood]||FACE.idle,n=b.n;
    const float=extra==='stars'?parse(FLOAT.star,FP,-2,5)+parse(FLOAT.star,FP,n-5,1):extra?parse(FLOAT[extra],FP,n-5,0):'';
    return `<svg class="companion-art pal ${cls}" data-pal="${id}" data-mood="${mood}" viewBox="0 0 33 33" shape-rendering="crispEdges" role="img" aria-label="${s.name}, ${s.forms[stage]}"><path class="pal-shadow" fill="#0b1f1840" d="M${n/2-7} ${n-1}h14v1h-14z"/><g class="pal-body">${runs(b.g,b.ink)}${face(b,mood)}${['open','soft'].includes(eye)?lids(b):''}</g>${float?`<g class="pal-float" aria-hidden="true">${float}</g>`:''}</svg>`;
  }
  // The hatchlings again, small enough to follow the traveller on the map.
  const WALK={
    dragon:`.....g......g
....g.g....g.g
......g....g
...cc.cccccc.cc
...caccccccccac
....clhccccccc
....cccccccccc
....ccKppppKcc
....ccKppppKcc
....crppppppr
c....cppppppc
cd...xxxxxxxx
.cc.ccpppppcc
..ccccpPPPpccc
...cc.cc..ccc`,
    phoenix:`........c
.......cg..c
.....c.cgcgc
.....cccccccc
....clhccccccc
....cccccccccc
....ccKppppKcc
....ccKpggpKcc
....crppggprc
.....cppppppc
..cc..xxxxxx.cc
..clccpppppccdc
c..dccpPPppccd
.cc..ddddddd
......g...g`,
    turtle:`......cccccc
.....clhccccc
....cclccccccc
....cccccccccc
....ccKppppKcc
....ccKppppKcc
....crppppppr
...ssxppppppxss
..suttxxxxxxttus
.cstttSppppStttsc
.ccsttSpPPpSttscc
...ssssSSSSssss
....cc......cc`
  };
  const walkGrid={};
  function walker(id){
    if(walkGrid[id])return walkGrid[id];
    const ink={P:INK[id].q,D:INK[id].d,x:INK[id].d,S:INK[id].s,u:INK[id].l,...INK[id],h:INK[id].l,K},g=['',...WALK[id].split('\n'),''].map(r=>[...('.'+r).padEnd(19,'.')].map(c=>c==='.'?'':ink[c])),e=[];
    g.forEach((r,y)=>r.forEach((c,x)=>{if(!c&&[[0,1],[1,0],[0,-1],[-1,0]].some(([a,b])=>g[y+b]?.[x+a]))e.push([x,y])}));
    for(const [x,y] of e)g[y][x]=ink.K;
    return walkGrid[id]=g;
  }
  function paintWalker(ctx,id,x,y,left,step){
    const g=walker(id);x=Math.round(x)-3;y=Math.round(y)+14-g.length-(step?1:0);
    g.forEach((r,j)=>r.forEach((c,i)=>{if(c){ctx.fillStyle=c;ctx.fillRect(x+(left?18-i:i),y+j,1,1)}}));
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
