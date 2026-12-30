// Pixel overworld for My map. Every tile and sprite is drawn here in code.
// It is a picture behind the level buttons: Journey still owns levels and saves.
const PixelMap=(()=>{
  const T=16,ROWS=9;
  // ground, trees, what lies along the south edge, building kinds, roof, weather
  const LANDS=[
    ['grass','round','pond',[0,2,1,3],'red',''],          // Lantern Lane
    ['stone','round','stalls',[3,1,3,0],'red','night'],    // Night market
    ['grass','round','fence',[4,0,1,2],'jade','leaves'],   // After class
    ['grass','willow','river',[0,1,2,0],'blue','rain'],    // Rain or shine
    ['grass','blossom','field',[0,3,1,2],'gold','petals'], // Weekend plans
    ['sand','palm','sea',[1,3,0,2],'blue','gulls'],        // On the coast
    ['autumn','maple','fence',[1,0,2,1],'red','leaves'],   // At the café
    ['stone','round','rails',[4,1,0,4],'jade',''],         // Against the clock
    ['stone','round','river',[4,4,1,2],'blue','night'],    // City lights
    ['grass','pine','lake',[0,2,1,0],'gold','gulls'],      // Postcards
    ['grass','round','stalls',[1,4,3,0],'jade',''],        // Around town
    ['stone','willow','pond',[1,3,4,0],'red','night'],     // After hours
    ['grass','pine','rails',[4,0,1,2],'red','leaves'],     // Station stories
    ['grass','pine','forest',[0,2,0,1],'jade','fireflies'],// Lost letters
    ['grass','willow','river',[2,0,1,2],'red','petals'],   // The crossing
    ['autumn','maple','pond',[0,1,2,0],'gold','leaves'],   // Memory lane
    ['grass','round','field',[0,0,1,2],'jade',''],         // Homecoming
    ['snow','pine','rails',[4,1,0,2],'red','snow'],        // One more stop
    ['grass','bamboo','forest',[2,0,2,1],'jade','leaves'], // The missing piece
    ['sand','palm','lake',[2,1,0,3],'red','dusk'],         // Last light
    ['snow','pine','rails',[4,0,1,2],'blue','snow night'], // The Night Train
    ['snow','blossom','lake',[0,2,1,2,2],'red','petals']   // Journey’s end
  ];
  const GROUND={
    grass:['#8fd19a','#7dc48b','#5fae76','#b4e3ae'],autumn:['#e3cb84','#d5b76b','#b98f49','#f0dfa4'],
    sand:['#f5e2b0','#e9d096','#cfb074','#fdf1cf'],snow:['#eef6f3','#d9e9e5','#b3cfca','#ffffff'],
    stone:['#d3dccf','#c3cebf','#a2b0a1','#e4ebdf']
  };
  const ROOF={red:['#c4472d','#8f2d1b','#e8795a'],jade:['#238561','#155640','#4fb98d'],blue:['#4d7d92','#2f5364','#7fb0c0'],gold:['#e0a02c','#a36c14','#f7cb5d']};
  const K='#26302b',WALL='#fff0d0',WALL2='#e4cc9d',WOOD='#8b5731',WOOD2='#5f381d',GOLD='#f8c647',WATER='#4fb5b3',WATER2='#3a9a9c',FOAM='#b6ece1';
  let g,view=null,hero=null,frame=0;
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
  const still=()=>typeof axMotionReduced==='function'&&axMotionReduced();
  const dark=()=>document.documentElement.dataset.theme==='dark';
  const rng=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

  // ---- sprites as text. Letters pick a colour, a dot is clear.
  const HEAD={
    down:['...kkkkkk...','..khhhhhhk..','.khhhhhhhhk.','.khhhhhhhhk.','.khsshhsshk.','.kskssssksk.','.kssssssssk.','..kssssssk..'],
    up:['...kkkkkk...','..khhhhhhk..','.khhhhhhhhk.','.khhhhhhhhk.','.khhhhhhhhk.','.khhhhhhhhk.','.khhhhhhhhk.','..khhhhhhk..'],
    side:['...kkkkkk...','..khhhhhhk..','.khhhhhhhhk.','.khhhhhhhhk.','.khhhhssssk.','.khhhsssksk.','.khhsssssk..','..kssssssk..']
  };
  const BODY={
    down:['..krrrrrrk..','.kjjrrjjgjk.','.kjjjjjgjjk.','.ksjjjgjjsk.','..kjjjjjjk..'],
    up:['..krrrrrrk..','.kjgjjjjjjk.','.kjjgjjjjjk.','.ksjjgggjsk.','..kjjgggjk..'],
    side:['..krrrrrrk..','..kjjrjjjk..','..kjjsjjjk..','..kggsjjjk..','..kggjjjjk..']
  };
  const LEGS=[['..kppkkppk..','..kpk..kpk..','..kkk..kkk..'],['..kppkkppk..','..kpk..kkk..','..kkk.......'],['..kppkkppk..','..kkk..kpk..','.......kkk..']];
  const LOOK=[{h:'#3b2920',s:'#f8cda0',r:'#c4472d',j:'#1c8b62',g:GOLD,p:'#38495a'},{h:'#262320',s:'#f3c193',r:'#f8c647',j:'#c4472d',g:'#8f2d1b',p:'#5f381d'},
    {h:'#6f6a62',s:'#f8cda0',r:'#fff0d0',j:'#4d7d92',g:'#2f5364',p:'#38495a'},{h:'#4a2a1c',s:'#eab684',r:'#238561',j:'#f2dfb6',g:'#cfb074',p:'#8b5731'}];
  const CAT=['k..k.......k','kookk.....k.','koooook...k.','kokoookkkk..','.koooooook..','..kooooook..','..kok..kok..','..kk...kk...'];
  const DUCK=['..kkk.....','.kwwwk....','.kwkwkkk..','goowwwwwk.','.kwwwwwwwk','..kkkkkkk.'];
  const paint=(rows,x,y,col,flip)=>rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c!=='.'){g.fillStyle=c==='k'?K:col[c]||c;g.fillRect((x|0)+(flip?r.length-1-i:i),(y|0)+j,1,1)}}});
  function person(x,y,dir,step,look){
    const side=dir==='left'||dir==='right',d=side?'side':dir,bob=step?1:0,flip=dir==='left';
    R(x+2,y+15,9,2,'#26302b40');
    paint([...HEAD[d],...BODY[d]],x,y+(bob?-1:0),LOOK[look],flip);paint(LEGS[step],x,y+13-(bob?1:0),LOOK[look],flip);
  }

  // ---- scenery
  // A leafy clump: row widths, centred, with a lit left side and a dark foot.
  function blob(cx,y,rows,[mid,dk,lt]){
    rows.forEach((w,j)=>{
      const x=cx-(w>>1);R(x-1,y+j,w+2,1,K);
      R(x,y+j,w,1,j>rows.length*.68?dk:mid);
      if(j>1&&j<rows.length*.6)R(x+1,y+j,Math.max(1,w*.3),1,j%3?lt:mid);
      if(j>3&&j%4===2)R(x+w*.6,y+j,2,1,dk);
    });
    R(cx-(rows[0]>>1),y-1,rows[0],1,K);R(cx-(rows.at(-1)>>1),y+rows.length,rows.at(-1),1,K);
  }
  const LEAF={round:['#349a63','#1f6f47','#62c283'],willow:['#5fae5c','#3d8347','#93d47c'],blossom:['#f3a7a0','#cf6f6b','#ffd6cb'],maple:['#d8632f','#a13c1c','#f59b4b'],pine:['#2a7d5b','#17543f','#4fa77d'],palm:['#3fa86c','#25744a','#7ad08e']};
  function bush(kind,x,y,snowy){const c=LEAF[kind]||LEAF.round;R(x-6,y-1,13,2,'#26302b33');blob(x,y-10,[6,10,12,14,14,14,14,12],c);if(kind==='blossom'||kind==='round'){R(x-4,y-6,2,2,GOLD);R(x+2,y-4,2,2,'#fff6e0')}if(snowy)R(x-4,y-10,8,2,'#fff')}
  function tree(kind,x,y,snowy){ // x,y: foot of the trunk
    R(x-7,y-2,14,3,'#26302b33');
    if(kind==='bamboo'){
      for(const [dx,h] of [[-6,26],[-1,31],[4,24]]){R(x+dx,y-h,3,h,'#1f6f47');R(x+dx,y-h,2,h,'#74c36b');for(let k=5;k<h;k+=7)R(x+dx,y-k,3,1,'#1f6f47');
        R(x+dx-3,y-h+3,4,2,'#349a63');R(x+dx+2,y-h+8,4,2,'#349a63');R(x+dx-2,y-h-2,5,2,'#62c283')}
      return;
    }
    if(kind==='pine'){
      R(x-2,y-5,4,5,WOOD2);
      for(const [top,w] of [[-28,8],[-21,12],[-13,16]])for(let j=0;j<9;j++){const q=Math.max(2,Math.round(w*(j+2)/10));R(x-(q>>1)-1,y+top+j,q+2,1,K);R(x-(q>>1),y+top+j,q,1,j>6?LEAF.pine[1]:LEAF.pine[0]);
        if(snowy&&j<4)R(x-(q>>1),y+top+j,q,1,'#fff');else R(x-(q>>1),y+top+j,q*.35,1,LEAF.pine[2])}
      return;
    }
    if(kind==='palm'){
      for(let j=0;j<18;j++)R(x-1+(j>9?1:0),y-j,3,1,j%4?WOOD:WOOD2);
      for(const [dx,dy,w] of [[-10,-20,10],[1,-21,11],[-8,-25,8],[2,-26,8],[-4,-28,9]]){R(x+dx,y+dy-1,w,5,K);R(x+dx+1,y+dy,w-2,3,LEAF.palm[0]);R(x+dx+1,y+dy,w-2,1,LEAF.palm[2])}
      R(x-1,y-20,3,3,WOOD2);return;
    }
    R(x-3,y-7,6,7,K);R(x-2,y-7,4,7,WOOD);R(x+1,y-7,1,7,WOOD2);
    blob(x,y-24,[6,10,12,14,14,16,16,16,16,16,14,14,12,12,8],LEAF[kind]);
    if(kind==='willow')for(let k=-7;k<8;k+=3)R(x+k,y-11,1,5+(k&1)*2,LEAF.willow[1]);
    if(snowy)R(x-5,y-24,10,3,'#fff');
  }
  function roof(x,y,w,h,[mid,dk,lt],snowy){
    // Upturned eaves: the last rows flare out and the tips lift.
    for(let j=0;j<h;j++){const q=Math.round(w*(.52+.48*Math.pow(j/(h-1),1.35))),a=x+((w-q)>>1);
      R(a-1,y+j,q+2,1,K);R(a,y+j,q,1,j>h-4?dk:mid);for(let k=a+2;k<a+q-1;k+=4)R(k,y+j,1,1,j>h-4?K:dk);if(j<2)R(a,y+j,q,1,lt)}
    R(x-3,y+h-6,3,3,K);R(x-2,y+h-5,3,2,lt);R(x+w,y+h-6,3,3,K);R(x+w-1,y+h-5,3,2,lt);R(x,y+h,w,1,K);
    if(snowy){const q=Math.round(w*.52);R(x+((w-q)>>1),y,q,4,'#fff');for(let k=0;k<q;k+=5)R(x+((w-q)>>1)+k,y+4,3,2,'#fff')}
  }
  // Buildings are 48 by 48. The middle is left plain for the character sign.
  function building(kind,x,y,col,snowy,lit){
    const glass=lit?'#ffe68a':'#8fd0d0',win=(a,b)=>{R(a,b,7,9,K);R(a+1,b+1,5,7,glass);R(a+3,b+1,1,7,K);R(a+1,b+4,5,1,K)};
    R(x+2,y+45,46,4,'#26302b38');
    const door=()=>{R(x+18,y+35,12,13,K);R(x+19,y+36,10,12,col[1]);R(x+24,y+36,1,12,K);R(x+22,y+41,1,2,GOLD);R(x+26,y+41,1,2,GOLD)};
    const wall=(top,c=WALL,c2=WALL2)=>{R(x+3,y+top,42,48-top,K);R(x+4,y+top,40,47-top,c);R(x+4,y+43,40,4,c2);R(x+4,y+top,40,2,c2)};
    if(kind===1){ // shop with a striped awning
      R(x+2,y+3,44,9,K);R(x+3,y+4,42,7,col[0]);R(x+3,y+4,42,2,col[2]);wall(11);win(x+6,y+19);win(x+35,y+19);door();
      for(let k=0;k<46;k+=6){R(x+1+k,y+31,6,6,K);R(x+1+k,y+31,k%12?6:6,5,k%12?'#fff6e0':col[0]);R(x+2+k,y+36,4,1,k%12?'#fff6e0':col[0])}
      if(snowy)R(x+3,y+2,42,3,'#fff');
    }else if(kind===2){ // two-tier pavilion
      R(x+15,y+2,18,12,K);R(x+16,y+3,16,10,WALL);roof(x+11,y-6,26,9,col,snowy);R(x+23,y-10,2,4,GOLD);
      wall(20);roof(x+1,y+10,46,11,col,false);R(x+7,y+21,3,26,col[0]);R(x+38,y+21,3,26,col[0]);door();
    }else if(kind===3){ // market tent
      for(let j=0;j<14;j++){const q=14+j*2.5|0,a=x+24-(q>>1);R(a-1,y+4+j,q+2,1,K);for(let k=0;k<q;k++)R(a+k,y+4+j,1,1,((k-q/2)/(q/8)|0)%2?'#fff6e0':col[0])}
      for(let k=0;k<46;k+=6){R(x+1+k,y+18,6,5,K);R(x+1+k,y+18,6,4,k%12?'#fff6e0':col[0])}
      R(x+4,y+22,3,26,WOOD2);R(x+41,y+22,3,26,WOOD2);R(x+7,y+22,34,14,'#6b4a35');R(x+2,y+36,44,12,K);R(x+3,y+37,42,10,WOOD);R(x+3,y+37,42,2,'#b57a48');
      for(let k=0;k<6;k++)R(x+6+k*7,y+33,4,4,[GOLD,'#e8795a','#62c283'][k%3]);
    }else if(kind===4){ // tall block
      R(x+5,y-3,38,51,K);R(x+6,y-2,36,49,'#cfdcd2');R(x+37,y-2,5,49,'#a9bcb0');R(x+3,y-5,42,4,K);R(x+4,y-4,40,2,col[0]);
      for(let b=2;b<34;b+=8)for(const a of [8,34]){R(x+a,y+b,6,6,K);R(x+a+1,y+b+1,4,4,(a+b)%3?glass:'#5d8d92')}
      R(x+21,y-11,2,6,K);R(x+20,y-12,4,2,col[0]);door();if(snowy)R(x+4,y-6,40,2,'#fff');
    }else{ // house
      wall(12);win(x+6,y+24);win(x+35,y+24);door();roof(x+1,y,46,15,col,snowy);
    }
  }
  function lantern(x,y){R(x,y-19,2,19,K);R(x,y-19,8,2,K);R(x+4,y-17,7,8,K);R(x+5,y-16,5,6,'#d9482f');R(x+5,y-14,5,1,GOLD);R(x+7,y-9,1,3,GOLD)}

  // ---- layout: shops alternate north and south of a road made of tiles.
  function plan(world,w,h){
    const n=world.levels.length,min=n>4?11:9;
    let s=Math.floor(2*Math.min(w/(T*min),h/(T*ROWS)))/2;s=Math.max(1,Math.min(3,s||1));
    const cols=Math.max(min,Math.ceil(w/(T*s))),rows=Math.max(ROWS,Math.ceil(h/(T*s))),full=Math.min(cols,Math.floor(w/(T*s))||cols);
    const r0=rows>ROWS+1?Math.floor((rows-ROWS)/2):0,c0=Math.floor((cols-full)/2);
    const stops=world.levels.map((l,i)=>({l,x:c0+Math.round(1+(full-3)*i/(n-1)),row:r0+(i%2?7:3)}));
    const busy=new Set(),road=new Map(),key=(x,y)=>x+','+y;
    for(const p of stops)for(let y=p.row-3;y<p.row;y++)for(let x=p.x-1;x<=p.x+1;x++)busy.add(key(x,y));
    const legs=[],lay=(a,b)=>{const out=[];let [x,y]=a;out.push([x,y]);while(x!==b[0]||y!==b[1]){if(x!==b[0])x+=Math.sign(b[0]-x);else y+=Math.sign(b[1]-y);out.push([x,y])}return out};
    for(let i=1;i<n;i++){
      const a=stops[i-1],b=stops[i],lo=Math.min(a.row,b.row)+1,hi=Math.max(a.row,b.row),mid=(a.x+b.x)/2;let best=null;
      for(let c=c0;c<c0+full;c++){let ok=true;for(let y=lo;y<hi;y++)if(busy.has(key(c,y)))ok=false;if(ok&&(best===null||Math.abs(c-mid)<Math.abs(best-mid)))best=c}
      if(best===null)best=Math.round(mid);
      legs.push([...lay([a.x,a.row],[best,a.row]),...lay([best,a.row],[best,b.row]).slice(1),...lay([best,b.row],[b.x,b.row]).slice(1)]);
    }
    const first=stops[0],last=stops.at(-1),enter=lay([-1,first.row],[first.x,first.row]),leave=lay([last.x,last.row],[cols,last.row]);
    const mark=(list,v)=>list.forEach(([x,y])=>{if(!road.has(key(x,y)))road.set(key(x,y),v)});
    legs.forEach((leg,i)=>mark(leg,i));mark(enter,-1);mark(leave,n);
    return {s,cols,rows,r0,stops,legs,enter,leave,road,busy,key,n};
  }

  // The part that never moves is drawn once.
  function land(world,p,mk){
    const [ground,wood,south,kinds,roofName,air]=LANDS[world.index%LANDS.length],[g1,g2,g3,g4]=GROUND[ground],rand=rng(world.index*977+p.cols*31+p.rows),snowy=ground==='snow';
    const {cols,rows,road,busy,key,r0}=p,things=[],water=[],lights=[],base=r0+8;
    const cv=document.createElement('canvas');cv.width=cols*T;cv.height=rows*T;const old=g;g=cv.getContext('2d');
    const wet=(x,y)=>(['sea','lake','river','pond'].includes(south)&&y>=base+(south==='river'?0:0)&&!(south==='river'&&y>base+1)&&(south!=='pond'||(x>cols*.5&&x<cols-1)))||
      (south==='lake'&&r0>1&&y<r0-1);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      const X=x*T,Y=y*T;R(X,Y,T,T,(x+y)%2?g1:g2);
      if(ground==='stone'){R(X,Y+15,T,1,g3);R(X+15,Y,1,T,g3);R(X+7,Y,1,8,g3);R(X,Y+7,T,1,g3)}
      else for(let k=0;k<2;k++){const a=X+rand()*13,b=Y+rand()*13;if(snowy)R(a,b,2,1,g3);else{R(a,b,1,2,g3);R(a+2,b,1,2,g3);R(a+1,b+1,1,2,g3)}}
      if(wet(x,y)){water.push([X,Y]);R(X,Y,T,T,WATER);if(!wet(x,y-1)){R(X,Y,T,2,K+'55');R(X,Y+2,T,2,FOAM)}if(!wet(x-1,y)&&x>0){R(X,Y,2,T,FOAM)}if(!wet(x+1,y)&&x<cols-1)R(X+14,Y,2,T,FOAM)}
    }
    // Road, with stones set in gold where the levels are cleared.
    const dirt=snowy?['#cdb897','#b49c78','#e3d3b8']:ground==='stone'?['#efd9a6','#cdae74','#fbeccb']:['#f3dfae','#cfb176','#fff1cd'];
    for(const [k,leg] of road){
      const [x,y]=k.split(',').map(Number);if(x<0||x>=cols)continue;
      const X=x*T,Y=y*T,on=(a,b)=>road.has(key(a,b));
      R(X,Y,T,T,dirt[0]);R(X+3,Y+4,3,2,dirt[2]);R(X+10,Y+10,3,2,dirt[2]);R(X+11,Y+3,2,1,dirt[1]);R(X+4,Y+11,2,1,dirt[1]);
      if(!on(x,y-1)){R(X,Y,T,2,dirt[1])}if(!on(x,y+1)){R(X,Y+14,T,2,dirt[1])}if(!on(x-1,y))R(X,Y,2,T,dirt[1]);if(!on(x+1,y)&&x<cols-1)R(X+14,Y,2,T,dirt[1]);
      if(leg>=0&&leg<p.n&&mk(world.levels[Math.min(leg,p.n-1)])){R(X+6,Y+6,4,4,'#c98f1b');R(X+6,Y+6,3,3,GOLD)}
    }
    if(south==='rails'){const Y=base*T;R(0,Y,cols*T,T,'#b9a98a');for(let x=0;x<cols*T;x+=6)R(x,Y+3,3,11,WOOD2);R(0,Y+5,cols*T,2,'#dfe7e2');R(0,Y+7,cols*T,1,K);R(0,Y+11,cols*T,2,'#dfe7e2');R(0,Y+13,cols*T,1,K)}
    if(south==='field')for(let y=base;y<rows;y++)for(let x=0;x<cols;x++){const X=x*T,Y=y*T;R(X,Y,T,T,'#8dbb66');for(let k=1;k<T;k+=5){R(X,Y+k,T,2,'#5f9a4c');for(let q=1;q<T;q+=4)R(X+q,Y+k-1,1,3,x%4<2?'#f3cf63':'#b7e08a')}if(x%4===3)R(X+14,Y,2,T,'#a77d47')}
    // Things that stand up are sorted by where they touch the ground.
    const free=(x,y)=>x>=0&&x<cols&&y>=0&&y<rows&&!road.has(key(x,y))&&!busy.has(key(x,y))&&!wet(x,y)&&!(south==='rails'&&y===base)&&!(south==='field'&&y>=base);
    const put=(y,fn)=>things.push({y,fn});
    p.stops.forEach((q,i)=>{const X=(q.x-1)*T,Y=(q.row-3)*T,kind=kinds[i%kinds.length];put(Y+48,lit=>building(kind,X,Y,ROOF[i%2&&roofName!=='jade'?roofName:i%2?'gold':roofName],snowy,lit));
      if(kind!==3)lights.push([X+10,Y+28,7],[X+38,Y+28,7]);else lights.push([X+24,Y+30,14])});
    const dense=south==='forest'?.95:.62;
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      if(!free(x,y))continue;const X=x*T,Y=y*T,near=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>road.has(key(x+a,y+b))),r=rand();
      const edge=y<r0||y>=base||x===0||x===cols-1||!near;
      if(south==='stalls'&&y===base&&x%3===1&&free(x+1,y)&&free(x-1,y)){put(Y+15,()=>{R(X-5,Y+1,27,14,K);R(X-4,Y+8,25,6,WOOD);for(let k=0;k<25;k+=5)R(X-4+k,Y+2,5,5,k%10?'#fff6e0':ROOF.red[0])});continue}
      if(south==='stalls'&&y===base)continue;
      if(south==='fence'&&y===base){put(Y+10,()=>{R(X,Y+4,T,2,WOOD);R(X,Y+8,T,2,WOOD);R(X+2,Y+1,3,11,WOOD2);R(X+10,Y+1,3,11,WOOD2)});continue}
      if(r<(/night/.test(air)?.3:.13)&&near&&ground!=='sand'&&(x+y)%2===0&&!p.stops.some(q=>q.x===x&&q.row===y-1)){put(Y+14,()=>lantern(X+4,Y+14));lights.push([X+11,Y,11]);continue}
      if(edge&&r<dense){const dx=Math.floor(rand()*4)-2,dy=Math.floor(rand()*3),low=rand()<.22;put(Y+15-dy,()=>(low?bush:tree)(wood,X+8+dx,Y+15-dy,snowy));continue}
      if(r<.72){ // flowers, tall grass, shells or stones
        const flower=['#e8795a','#fff6e0',GOLD][(x+y)%3];
        if(ground==='stone'){put(Y+12,()=>{R(X+3,Y+5,10,8,K);R(X+4,Y+6,8,6,WOOD);R(X+3,Y+1,10,5,'#1f6f47');R(X+4,Y+1,3,3,flower);R(X+9,Y+2,3,3,flower)})}
        else if(ground==='snow'||r>.67){R(X+3,Y+7,9,6,K);R(X+4,Y+7,7,5,'#a9b8ae');R(X+4,Y+7,4,2,'#dfe7e2')}
        else if(ground==='sand'){R(X+4,Y+8,5,3,'#fff6e0');R(X+5,Y+8,1,3,'#e8795a');R(X+7,Y+8,1,3,'#e8795a')}
        else if((x*7+y*3)%4===0)for(let a=0;a<T-4;a+=5)for(let b=2;b<T-3;b+=6){R(X+a+1,Y+b,1,4,g3);R(X+a+2,Y+b-1,1,5,'#2f8f5b');R(X+a+3,Y+b,1,4,g3)}
        else for(const [a,b] of [[3,4],[10,9],[4,12]]){R(X+a,Y+b,3,3,flower);R(X+a+1,Y+b+1,1,1,WOOD);R(X+a+1,Y+b+3,1,2,g3)}
      }
    }
    things.sort((a,b)=>a.y-b.y);g=old;
    return {cv,things,water,lights,south,air,base,snowy,ground};
  }

  // ---- drawing one frame
  function light(x,y,r){for(const [k,a] of [[1,.17],[.68,.22],[.38,.4]]){const q=Math.round(r*k);g.fillStyle='rgba(255,214,110,'+a+')';for(let j=-q;j<=q;j+=2){const w=Math.round(Math.sqrt(q*q-j*j)/2)*2;g.fillRect(x-w,y+j,w*2,2)}}}
  function draw(v,t){
    const {p,m}=v,W=p.cols*T,H=p.rows*T;g=v.ctx;const calm=still(),k=calm?0:t;
    const night=dark()||/night/.test(m.air),dusk=/dusk/.test(m.air)&&!night;
    g.drawImage(m.cv,0,0);
    for(const [X,Y] of m.water){const a=(Math.floor(k/420)+X/16+Y/8)%4;R(X+a*3,Y+5,5,1,FOAM);R(X+(11-a*2),Y+11,4,1,WATER2)}
    const list=[];
    const base=m.base*T;
    if(m.south==='rails'&&!calm){const at=(k/11)%(W+900)-240;if(at<W+10)list.push({y:base+14,fn:()=>train(at,base-6,night)})}
    if((m.south==='sea'||m.south==='lake')&&p.rows>m.base){const x=calm?W*.6:(k/70)%(W+60)-40,y=base+2+(Math.floor(k/600)%2);list.push({y:base+20,fn:()=>{R(x+13,y-14,2,15,WOOD2);for(let j=0;j<11;j++)R(x+15,y-13+j,2+j,1,j%4===3?'#cfb074':'#fff6e0');R(x,y,28,2,K);R(x+2,y+2,24,4,WOOD);R(x+4,y+6,20,2,WOOD2)}})}
    if(m.south==='pond'||m.south==='river')for(let i=0;i<2;i++){const x=W*(.62+i*.16)+Math.sin(k/1700+i*2)*12,y=base+3+i*3;list.push({y:base+14,fn:()=>paint(DUCK,x,y,{w:'#fff6e0',o:'#e08a2c',g:'#e08a2c'},Math.cos(k/1700+i*2)>0)})}
    // The people you talk to wait beside their door. Yours has a "!" overhead.
    p.stops.forEach((q,i)=>{if(!q.l.scene)return;const x=q.x*T+17,y=(q.row-1)*T+3,turn=calm?'down':['down','down','left','down'][Math.floor(k/1300+i*1.7)%4];
      list.push({y:y+17,fn:()=>{person(x,y,turn,0,1+(q.l.n+i)%3)}})});
    v.cat??={x:p.cols*T*.5,dir:1};
    {const lane=p.stops[0].row,cx=calm?W*.55:W*.5+Math.sin(k/5200)*W*.3,flip=Math.cos(k/5200)<0;if(p.n&&p.road.has(p.key(Math.floor((cx+6)/T),lane)))list.push({y:lane*T+7,fn:()=>paint(CAT,cx,lane*T-2,{o:'#e59a45'},!flip)})}
    const h=v.at;list.push({y:h.y+17,fn:()=>person(h.x,h.y,h.dir,h.moving?1+Math.floor(k/110)%2:0,0)});
    const f=v.pal;if(f&&PalTalk.on()){
      const hop=calm?0:h.moving?Math.floor(k/110)%2:k<v.love?Math.floor(k/90)%3:Math.floor(k/2600)%2&&k%2600<240?1:0;
      list.push({y:f.y+16.5,fn:()=>{R(f.x+2,f.y+15,9,1,'#0b1f1840');PixelPals.paintWalker(g,state.companion.starter,f.x,f.y+3-hop,f.left,0);
        if(k<v.love)for(const [a,b] of [[0,0],[1,0],[3,0],[4,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]])R(f.x+4+a,f.y-5+b-Math.floor((v.love-k<900?900-(v.love-k):0)/220),1,1,'#ef5a4a')}});
    }
    const all=m.things.concat(list).sort((a,b)=>a.y-b.y);for(const e of all)e.fn(night);
    if(night||dusk){
      g.globalCompositeOperation='multiply';R(0,0,W,H,dusk?'#ffc79a':'#7089d6');g.globalCompositeOperation='source-over';
      if(night)for(const [x,y,r] of m.lights)light(x,y,r+(calm?0:Math.floor(k/300+x)%2));
      if(night)light(h.x+6,h.y+8,17);
    }
    const now=p.stops.find(q=>q.l===v.next);
    if(now){const x=now.x*T+8,y=(now.row-3)*T-8+(calm?0:[0,1,2,1][Math.floor(k/170)%4]);R(x-5,y,11,2,K);for(let j=0;j<6;j++){R(x-5+j,y+1+j,11-j*2,2,K)}for(let j=0;j<4;j++)R(x-3+j,y+1+j,7-j*2,1,GOLD)}
    if(!calm)weather(m.air,k,W,H);
  }
  function train(x,y,night){for(let i=0;i<4;i++){const X=x-i*46;R(X,y,44,17,K);R(X+1,y+1,42,15,i?'#238561':'#c4472d');R(X+1,y+1,42,3,i?'#4fb98d':'#e8795a');R(X+1,y+11,42,2,GOLD);for(let a=4;a<38;a+=9)R(X+a,y+5,6,5,night?'#ffe68a':'#c9eee6');for(const a of [6,14,28,36])R(X+a,y+16,5,4,K);if(i)R(X+44,y+12,2,2,K);else R(X+41,y+8,3,3,'#ffe68a')}}
  function weather(air,k,W,H){
    const many=n=>Array.from({length:n},(_,i)=>i),fr=v=>v-Math.floor(v);
    if(/rain/.test(air))for(const i of many(42)){const y=fr(k/640+i*.377)*H,x=fr(i*.618+k/9000)*W-y*.12;R(x,y,1,5,'#d8f2ef')}
    if(/snow/.test(air))for(const i of many(34)){const y=fr(k/(7000+i*60)+i*.377)*H,x=fr(i*.618)*W+Math.sin(k/900+i)*6;R(x,y,i%3?1:2,i%3?1:2,'#fff')}
    if(/petals|leaves/.test(air))for(const i of many(13)){const y=fr(k/(8200+i*150)+i*.377)*(H+10),x=fr(i*.618+k/26000)*W+Math.sin(k/700+i)*7;R(x,y,3,2,/petals/.test(air)?'#ffc9c0':i%2?'#e07a35':'#f2c14e');R(x+1,y+1,1,1,/petals/.test(air)?'#ef9a92':'#a13c1c')}
    if(/fireflies|night/.test(air))for(const i of many(12)){if(fr(k/2300+i*.31)>.6)continue;R(fr(i*.618)*W+Math.sin(k/1300+i*2)*10,fr(i*.377)*H+Math.cos(k/1100+i)*8,2,2,'#ffe68a')}
    if(/gulls/.test(air))for(const i of many(3)){const x=fr(k/19000+i*.37)*(W+30)-15,y=14+i*17+Math.sin(k/900+i)*4,up=Math.floor(k/240+i)%2;R(x,y,2,2,'#fff');R(x-4,y-(up?2:0),4,1,'#fff');R(x+2,y-(up?2:0),4,1,'#fff');R(x-1,y+2,4,1,'#26302b30')}
  }

  // ---- walking
  const spot=([x,y])=>({x:x*T+2,y:y*T-4});
  function route(p,from,to){ // stop indexes, -1 and n are the map edges
    let out=[];const step=(a,b)=>{ // neighbours only
      if(a===-1)return p.enter;if(b===-1)return p.enter.slice().reverse();
      if(a===p.n)return p.leave.slice().reverse();if(b===p.n)return p.leave;
      return a<b?p.legs[a]:p.legs[b].slice().reverse()};
    for(let i=from;i!==to;){const j=i+Math.sign(to-i),leg=step(i,j);out=out.concat(out.length?leg.slice(1):leg);i=j}
    return out;
  }
  // The companion walks where the traveller was a moment ago.
  function follow(v){
    const h=v.at,tr=v.steps??=[],last=tr.at(-1);
    if(!last||last.x!==h.x||last.y!==h.y){tr.push({x:h.x,y:h.y});if(tr.length>60)tr.shift()}
    let far=0;
    for(let i=tr.length-1;i>0;i--){far+=Math.abs(tr[i].x-tr[i-1].x)+Math.abs(tr[i].y-tr[i-1].y);if(far>=15){const p=tr[i-1],q=v.pal;if(q.x!==p.x)q.left=q.x>p.x;q.x=p.x;q.y=p.y;return}}
  }
  function advance(v,t){
    const w=v.walk;if(!w)return;
    const f=Math.max(0,Math.min(w.tiles.length-1,(t-w.t0)/w.pace)) /* a frame can be stamped before the walk began */,i=Math.floor(f),a=w.tiles[i],b=w.tiles[Math.min(i+1,w.tiles.length-1)],q=f-i,A=spot(a),B=spot(b);
    v.at.x=Math.round(A.x+(B.x-A.x)*q);v.at.y=Math.round(A.y+(B.y-A.y)*q);
    if(b[0]!==a[0])v.at.dir=b[0]>a[0]?'right':'left';else if(b[1]!==a[1])v.at.dir=b[1]>a[1]?'down':'up';
    v.at.moving=f<w.tiles.length-1;follow(v);if(!v.at.moving){v.at.dir='down';v.walk=null}
  }
  function loop(){
    if(frame||!view)return;let last=0;
    const tick=t=>{
      const v=view;if(!v||!v.cv.isConnected){frame=0;view=null;return}
      if(document.hidden||still()&&!v.walk){frame=0;return}
      const b=v.walk?24:70; // smooth steps, slower ambient life
      if(t-last>=b){last=t;const r=v.cv.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){advance(v,t);draw(v,t)}}
      frame=requestAnimationFrame(tick)};
    frame=requestAnimationFrame(tick);
  }

  function mount(){
    const track=document.querySelector?.('#journey-map .map-track');if(!track?.getBoundingClientRect||typeof requestAnimationFrame!=='function')return;
    const world=Journey.worldOf?.(Number(track.dataset.world)),box=track.getBoundingClientRect();if(!world||box.width<80||box.height<60)return;
    const cv=document.createElement('canvas'),ctx=cv.getContext?.('2d');if(!ctx)return;
    const p=plan(world,box.width,box.height);cv.width=p.cols*T;cv.height=p.rows*T;cv.className='px-land';cv.setAttribute('aria-hidden','true');
    cv.style.width=p.cols*T*p.s+'px';cv.style.height=p.rows*T*p.s+'px';ctx.imageSmoothingEnabled=false;
    track.querySelector('.px-land')?.remove();track.prepend(cv);track.classList.add('px-map');track.style.setProperty('--px',p.s+'px');
    const tags=[...track.querySelectorAll('.map-stop')];let pick=tags.findIndex(b=>b.getAttribute('aria-pressed')==='true');if(pick<0)pick=0;
    tags.forEach((b,i)=>{const q=p.stops[i];b.style.left=(q.x-1)*T*p.s+'px';b.style.top=(q.row-3)*T*p.s+'px'});
    const v=view={cv,ctx,p,m:land(world,p,Journey.marked),next:Journey.next(),world,at:{dir:'down',moving:false,...spot([p.stops[pick].x,p.stops[pick].row])}};
    // Walk from wherever the traveller last stood, or in from the map edge.
    const from=!hero?pick:hero.world===world.index?hero.stop:hero.world<world.index?-1:p.n;
    if(from!==pick&&!still()){const tiles=route(p,from,pick);if(tiles.length>1){v.walk={tiles,t0:performance.now(),pace:Math.min(150,1700/tiles.length)};Object.assign(v.at,spot(tiles[0]))}}
    v.pal={x:v.at.x-(v.at.x>20?14:-14),y:v.at.y,left:v.at.x<=20};v.love=0;
    track.addEventListener('pointerdown',e=>{
      const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/p.s,y=(e.clientY-r.top)/p.s;
      if(e.target.closest?.('button')||view!==v||Math.abs(x-v.pal.x-7)>13||Math.abs(y-v.pal.y-9)>14)return;
      PalTalk.pet();
    });
    hero={world:world.index,stop:pick};
    if(frame){cancelAnimationFrame(frame);frame=0}
    draw(v,performance.now());loop();
  }

  // ---- All worlds: one island, with every world as a patch of its own land.
  const place=i=>{const row=Math.floor(i/6),k=i%6,n=row===3?4:6,c=row%2?n-1-k:k;return [15+c*(row===3?48:29)+(row%2?3:0),18+row*27+(k%2?5:0)]};
  function region(){
    const box=document.querySelector?.('.px-region');const cv=document.createElement?.('canvas');if(!box||!cv?.getContext)return;
    const W=180,H=122,ctx=cv.getContext('2d');if(!ctx)return;const old=g;g=ctx;cv.width=W;cv.height=H;cv.setAttribute('aria-hidden','true');
    const worlds=Array.from({length:22},(_,i)=>place(i)),rand=rng(7);
    for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){
      let best=0,d=1e9;worlds.forEach(([a,b],i)=>{const q=(a-x-2)**2+(b-y-2)**2;if(q<d){d=q;best=i}});
      const shore=16+rand()*4+Math.sin(x/9)*2;d=Math.sqrt(d);
      if(d>shore){R(x,y,4,4,(x+y)%8?WATER:'#57bdb9');if(rand()<.05)R(x,y+1,4,1,FOAM);continue}
      const c=GROUND[LANDS[best][0]];R(x,y,4,4,d>shore-4?'#f5e2b0':rand()<.4?c[1]:c[0]);
      if(d>9&&d<shore-5&&rand()<.2){const L=LEAF[LANDS[best][1]]||LEAF.pine;R(x,y-2,5,6,K);R(x+1,y-1,3,4,L[0]);R(x+1,y-1,1,2,L[2])}
    }
    for(let i=1;i<22;i++){const [a,b]=worlds[i-1],[c,d]=worlds[i],n=Math.ceil(Math.hypot(c-a,d-b)/5);for(let k=0;k<=n;k++)R(a+(c-a)*k/n-1,b+(d-b)*k/n-1,3,3,'#fff1cd')}
    worlds.forEach(([x,y],i)=>{const c=ROOF[LANDS[i][4]];R(x-7,y-7,14,14,K);R(x-6,y,12,6,WALL);for(let j=0;j<6;j++)R(x-3-j*.7,y-6+j,6+j*1.4,1,j<2?c[2]:c[0]);R(x-2,y+2,4,4,c[1])});
    if(dark()){g.globalCompositeOperation='multiply';R(0,0,W,H,'#8fa4c8');g.globalCompositeOperation='source-over'}
    g=old;box.querySelector('canvas')?.remove();box.prepend(cv);
    box.querySelectorAll('button').forEach((b,i)=>{const [x,y]=place(i);b.style.left=x/W*100+'%';b.style.top=y/H*100+'%'});
  }

  let size='';
  if(typeof ResizeObserver==='function'&&typeof document!=='undefined'&&$('view'))new ResizeObserver(()=>{
    const b=document.querySelector('#journey-map .map-track')?.getBoundingClientRect(),k=b?Math.round(b.width)+'x'+Math.round(b.height):'';
    if(b&&k!==size){size=k;mount()}}).observe($('view'));
  document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)loop()});
  if(typeof MutationObserver==='function'&&document.documentElement)new MutationObserver(()=>{if(view?.cv.isConnected)draw(view,performance.now());region()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  const love=()=>{if(view&&!still())view.love=performance.now()+1500};
  return {love,mount,region};
})();
if(currentView==='home')PixelMap.mount();
