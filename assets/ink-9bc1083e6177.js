// Lyric Room. The only playback clocks are the public YouTube player,
// an audio element and a standalone stopwatch. No audio leaves the device.
const SongRoom=(()=>{
  const track='assets/music-window-47b59cbff592.mp3';
  const file='assets/music-characters-d432bb55abc5.json';
  const notes='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="18" cy="16" rx="3" ry="2.5"/></svg>';
  const sample=[
    ['晚风吹过车窗','The evening breeze brushes past the window.'],
    ['一盏灯在远方','A light shines in the distance.'],
    ['耳机里那首歌','That song in my headphones'],
    ['陪我慢慢过桥','keeps me company as I cross the bridge.'],
    ['窗外的灯光像星光','Outside, the lights look like stars.'],
    ['你的声音还在唱','Your voice is still singing.'],
    ['下一站就是故乡','The next stop is my hometown.'],
    ['天亮了，我回家了','It’s dawn. I’m home.']
  ];
  const limit=16000, maxLines=400;
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
  const clamp=x=>Math.max(-600,Math.min(600,Math.round(x*100)/100));
  const short=(v,n)=>typeof v==='string'?v.slice(0,n).trim():'';
  function youtube(input){
    const raw=short(input,2048);
    if(/^[\w-]{11}$/.test(raw))return raw;
    try{
      const u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);
      if(!['https:','http:'].includes(u.protocol))return '';
      const host=u.hostname.replace(/^(www\.|m\.|music\.)/,'');
      const id=host==='youtu.be'?u.pathname.slice(1):['youtube.com','youtube-nocookie.com'].includes(host)?(u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})\/?$/)?.[1]):'';
      return id&&/^[\w-]{11}$/.test(id)?id:'';
    }catch{return ''}
  }
  function parse(raw){
    let timed=[],plain=[],offset=0;
    if(typeof raw!=='string'||raw.length>limit)throw Error('Use up to 16,000 characters per song.');
    for(let l of raw.replace(/^\uFEFF/,'').split(/\r\n?|\n/)){
      l=l.trim();if(!l)continue;
      const meta=l.match(/^\[offset:\s*([+-]?\d+)\]$/i);
      if(meta){offset=clamp(Number(meta[1])/1000);continue}
      if(/^\[(?:ti|ar|al|au|by|length|re|ve|id|language):.*\]$/i.test(l))continue;
      const times=[];let m;
      while((m=l.match(/^\[(\d{1,3}):([0-5]?\d)(?:[.:](\d{1,3}))?\]\s*/))){
        times.push(+m[1]*60+Number(m[2])+Number('0.'+(m[3]||0)));
        l=l.slice(m[0].length);
      }
      l=l.replace(/<\d{1,3}:\d{2}(?:\.\d{1,3})?>/g,'').trim();
      if(!l)continue;
      if(l.length>260)throw Error('Split long passages into individual lyric lines (260 characters each).');
      if(times.length)for(const t of times)timed.push({t,text:l});
      else plain.push({t:null,text:l});
      if(timed.length+plain.length>maxLines)throw Error('Choose a section with 400 lines or fewer.');
    }
    if(!timed.length&&!plain.length)throw Error('Add lyrics first. You can paste plain text or timed LRC.');
    if(timed.length&&plain.length)throw Error('Some lines have no timestamps. Use all timed lines or paste plain text.');
    const lines=[];
    for(const row of timed.sort((a,b)=>a.t-b.t)){
      const prev=lines.at(-1);
      if(prev&&prev.t===row.t){if(!prev.text.includes(row.text))prev.text+=' / '+row.text}
      else lines.push(row);
    }
    for(const row of lines)row.t=Math.max(0,row.t-offset);
    return lines.length?lines:plain;
  }
  function currentLine(lines,time){
    let lo=0,hi=lines.length;
    while(lo<hi){const mid=(lo+hi)>>1;if(lines[mid].t!==null&&lines[mid].t<=time)lo=mid+1;else hi=mid}
    return lo-1;
  }
  const maxTracks=60,maxLists=30;
  const fixedIds=new Map([['aDqmZ2u8DxE','Ew4VvF0DPMc'],['vf5aWy6BaYM','m4nu_F_9dWU'],['CdkKTiHdIMk','Dnj5Tcpev0Q']]);
  const listURL=p=>p.kind==='yt'?'https://www.youtube.com/playlist?list='+p.id:'https://open.spotify.com/playlist/'+p.id;
  function playlistURL(raw){
    const s=short(raw,2048),uri=s.match(/^spotify:playlist:([a-zA-Z0-9]{22})$/);
    if(uri)return {kind:'spotify',id:uri[1]};
    try{
      const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);
      if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return;
      if(['www.youtube.com','music.youtube.com','m.youtube.com','youtube.com','youtu.be'].includes(u.hostname)){
        const id=u.searchParams.get('list');
        if(id&&/^[\w-]{8,120}$/.test(id))return {kind:'yt',id};
      }
      if(u.hostname==='open.spotify.com'){
        const m=u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?playlist\/([a-zA-Z0-9]{22})\/?$/i);
        if(m)return {kind:'spotify',id:m[1]};
      }
    }catch{}
  }
  const trackId=(d,preferred='')=>{
    const used=id=>d.tracks.some(t=>t.id===id);
    if(typeof preferred==='string'&&/^t\d{1,8}$/.test(preferred)&&!used(preferred))return preferred;
    let n=1;while(used('t'+n))n++;return 't'+n;
  };
  function restoreLists(raw,d){
    for(const x of (Array.isArray(raw?.lists)?raw.lists:[]).slice(0,maxLists)){
      const name=short(x?.name,60);if(!name)continue;
      if(x.kind==='mine'){
        const ids=Array.isArray(x.ids)?x.ids.slice(0,maxTracks):[];
        d.lists.push({name,kind:'mine',ids:[...new Set(ids.filter(id=>d.tracks.some(t=>t.id===id)))]});
      }else if(['yt','spotify'].includes(x.kind)&&typeof x.id==='string'&&playlistURL(listURL(x))?.id===x.id&&!d.lists.some(p=>p.kind===x.kind&&p.id===x.id)){
        d.lists.push({name,kind:x.kind,id:x.id});
      }
    }
  }
  let page='search',listIndex=-1,station=null,pinned='',editId='';
  function leaveList(){
    const a=station;station=null;
    if(a){clearInterval(a.timer);a.player?.destroy?.()}
  }
  function change(edit){
    const d=data(),before=JSON.stringify(d);
    edit(d);save();
    if(storageOK)return true;
    Object.assign(d,JSON.parse(before));
    const msg='Couldn’t save. Check your browser storage or export a backup in Settings.';
    toast(msg);message(msg);return false;
  }
  const savedIndex=s=>data().tracks.findIndex(t=>s.id?t.id===s.id:
    t.kind===s.kind&&(s.kind==='yt'?t.video===s.video:t.title===s.title));
  function saveTrack(s){
    if(!s||s.kind==='demo')return false;
    if(s.lines.some(l=>l.t===null)&&s.lines.some(l=>l.t!==null)){message('Finish marking the remaining lines first.');return false}
    const body=lyrics(s);
    try{parse(body)}catch(e){message(e.message);toast(e.message);return false}
    const d=data(),old=savedIndex(s);
    if(old<0&&d.tracks.length>=maxTracks){toast('Saved songs is full. Remove a song to make room.');return false}
    const id=d.tracks[old]?.id||trackId(d);
    const ok=change(d=>{
      const entry={kind:s.kind,id,title:s.title,video:s.video||'',body,shift:s.shift,from:s.from===true};
      if(old<0)d.tracks.unshift(entry);else d.tracks[old]=entry;
    });
    if(ok)s.id=id;return ok;
  }
  function refreshSave(){
    const b=$('song-store'),s=sess;if(!s||s.kind==='demo'||!b)return;
    const prev=data().tracks[savedIndex(s)],same=prev&&prev.body===lyrics(s)&&prev.shift===s.shift&&prev.title===s.title;
    b.textContent=prev?(same?'✓ Saved':'Update song'):'Save song';
    b.dataset.saved=same?'yes':'no';
    b.setAttribute('aria-label',same?'Saved. Manage playlists':b.textContent);
    if($('mix-actions'))$('mix-actions').hidden=true;
    if($('mix-add'))$('mix-add').hidden=!same;
  }
  function storeSong(){
    const s=sess;if(!s||s.kind==='demo')return;
    if($('song-store')?.dataset.saved==='yes'){
      const box=$('mix-actions');box.hidden=!box.hidden;
      if(!box.hidden)membership();
      return
    }
    if(saveTrack(s)){refreshSave();toast('Saved to My songs')}
  }
  function membership(){
    const s=sess,box=$('mix-actions');if(!s||!s.id||!box)return;
    box.hidden=false;
    box.innerHTML=`<div class="mix-heading"><strong>Add to playlist</strong><button class="ink-link" onclick="$('mix-actions').hidden=true">Done</button></div>
      ${data().lists.map((p,i)=>p.kind==='mine'?`<label class="mix-check"><input type="checkbox" ${p.ids.includes(s.id)?'checked':''} onchange="SongRoom.include(${savedIndex(s)},this,${i})">${esc(p.name)}</label>`:'').join('')}
      <form class="mix-create" onsubmit="event.preventDefault();SongRoom.createAndAdd()"><input id="mix-new-name" maxlength="60" placeholder="New playlist name" aria-label="New playlist name" required><button class="ink-btn">Create</button></form>`;
  }
  function createAndAdd(){
    const name=short($('mix-new-name').value,60);
    if(!name||!sess?.id)return;
    if(data().lists.length>=maxLists)return toast('Remove a playlist to make room.');
    if(change(d=>d.lists.push({name,kind:'mine',ids:[sess.id]}))){membership();toast('Song added')}
  }
  function remove(i){
    const t=data().tracks[i];if(!t||!confirm('Remove “'+t.title+'” from saved songs and playlists? Your words will stay.'))return;
    if(change(d=>{d.tracks.splice(i,1);for(const p of d.lists)if(p.kind==='mine')p.ids=p.ids.filter(id=>id!==t.id)}))panel('saved');
  }
  function saveMatch(i,button){
    if(manualSource||!results[i])return;
    const t=asTrack(results[i]);
    if(savedIndex(t)>=0){panel('saved');return}
    if(saveTrack(t)){button.textContent='✓ Saved';button.setAttribute('aria-label','View saved songs');toast('Saved to My songs')}
  }
  function musicTabs(){
    return `<nav class="mix-tabs" aria-label="Music library">${[['search','Search'],['saved','My songs'],['lists','Playlists']].map(([k,t])=>`<button type="button" id="mix-${k}" aria-pressed="${page===k}" onclick="SongRoom.panel('${k}')">${t}</button>`).join('')}</nav>`;
  }
  function panel(next){
    if(next==='search'){home(true);return}
    stop();page=next;listIndex=-1;pinned='';
    const d=data(),saved=next==='saved';
    $('view').innerHTML=`<section class="ink song-room song-finder mix-library">${nav()}${musicTabs()}
      <div class="mix-heading"><h1>${saved?'My songs':'Playlists'}</h1><button class="ink-btn" onclick="${saved?'SongRoom.home()':'SongRoom.newList()'}">${saved?'+ Find songs':'+ New'}</button></div>
      ${saved?'<p>Saved in this browser. Your progress backup includes these songs.</p>':'<p>Make a list from saved songs or keep a link to a playlist.</p>'}
      <div id="mix-editor"></div><div id="mix-rows"></div>
      </section>`;
    if(saved){
      $('mix-rows').innerHTML=d.tracks.length?d.tracks.map((t,i)=>songRow(t,i)).join(''):
        '<div class="mix-empty">Tap <b>Save song</b> beside a search result or above the player.<button class="ink-action" onclick="SongRoom.home()">Find a song</button></div>';
    }else{
      $('mix-rows').innerHTML=d.lists.map((p,i)=>{
        const text=esc(p.name),subtitle=p.kind==='mine'?p.ids.length+' saved song'+(p.ids.length===1?'':'s'):p.kind==='yt'?'Play on this page':'Open in Spotify ↗';
        const label=`<span class="mix-cover" data-kind="${p.kind}">${notes}</span><span><strong>${text}</strong><small>${p.kind==='yt'?'YouTube · ':''}${subtitle}</small></span>`;
        return `<div class="mix-row">${p.kind==='spotify'?`<a class="mix-main" href="${listURL(p)}" target="_blank" rel="noreferrer">${label}</a>`:`<button class="mix-main" onclick="SongRoom.showList(${i})">${label}</button>`}<button class="ink-btn" aria-label="Remove playlist ${text}" onclick="SongRoom.deleteList(${i})">${icon('close')}</button></div>`;
      }).join('');
      if(!d.lists.length)newList();
    }
    window.scrollTo({top:0});
  }
  function songRow(t,i,inList=false){
    return `<div class="mix-row"><button type="button" class="mix-main" onclick="SongRoom.load(${i})"><span class="mix-cover">${notes}</span>
    <span><strong>${esc(t.title)}</strong><small>${t.kind==='yt'?'YouTube':t.kind==='file'?'Choose audio file':'Lyrics & timer'}</small></span></button>
    ${inList?icon('chevron'):`<button class="ink-btn" aria-label="Remove song ${esc(t.title)}" onclick="SongRoom.remove(${i})">${icon('close')}</button>`}</div>`;
  }
  function newList(link=''){
    const el=$('mix-editor');
    el.innerHTML=`<form class="mix-editor" onsubmit="event.preventDefault();SongRoom.addList()">
      <label for="mix-link">YouTube or Spotify playlist link</label>
      <input type="text" id="mix-link" maxlength="2048" autocomplete="off" placeholder="Paste a playlist link" oninput="SongRoom.listHint()">
      <small id="mix-note">Leave this blank to make your own playlist.</small>
      <label for="mix-name">Playlist name</label><input id="mix-name" maxlength="60" placeholder="My favorites">
      <span role="status" id="mix-error"></span>
      <button class="ink-action" id="mix-submit">Create playlist</button></form>`;
    $('mix-link').value=link;listHint();
  }
  function listHint(){
    const link=$('mix-link').value.trim(),p=playlistURL(link);
    $('mix-note').textContent=!link?'Leave this blank to make your own playlist.':p?.kind==='yt'?'Play public playlists here. Some videos may be unavailable.':p?.kind==='spotify'?'Saved as a shortcut. Opens in Spotify.':'Use a full youtube.com or open.spotify.com playlist link.';
    $('mix-submit').textContent=link?'Save playlist':'Create playlist';
    $('mix-name').placeholder=p?(p.kind==='yt'?'YouTube':'Spotify')+' playlist (optional)':'My favorites';
    $('mix-error').textContent='';
  }
  function addList(){
    const input=$('mix-link').value.trim(),p=playlistURL(input),name=short($('mix-name').value,60),d=data();
    const fail=msg=>$('mix-error').textContent=msg;
    if(input&&!p)return fail('Copy the playlist link from YouTube or Spotify. A single song link won’t work here.');
    if(!input&&!name)return fail('Give your playlist a name.');
    if(p&&d.lists.some(x=>x.kind===p.kind&&x.id===p.id))return fail('That playlist is already saved below.');
    if(d.lists.length>=maxLists)return fail('Remove a playlist to make room.');
    const list=p?{...p,name:name||((p.kind==='yt'?'YouTube':'Spotify')+' playlist '+(d.lists.length+1))}:{kind:'mine',ids:[],name};
    if(!change(d=>d.lists.unshift(list)))return;
    if(p){panel('lists');toast('Playlist saved')}else showList(0,true);
  }
  function deleteList(i){
    const p=data().lists[i];
    if(!p||!confirm('Remove “'+p.name+'” from this app? Saved songs and external playlists will stay.'))return;
    if(change(d=>d.lists.splice(i,1)))panel('lists');
  }
  function showList(i,editing=false){
    const p=data().lists[i];if(!p||p.kind==='spotify')return;
    stop();page='lists';listIndex=i;pinned='';
    $('view').innerHTML=`<section class="ink song-room song-finder mix-library">
      <button class="ink-link" onclick="SongRoom.panel('lists')">${icon('back')} Playlists</button>
      <div class="mix-heading"><h1>${esc(p.name)}</h1>${p.kind==='mine'?`<button class="ink-btn" onclick="SongRoom.showList(${i},${!editing})">${editing?'Done':'Edit songs'}</button>`:''}</div>
      <div id="mix-rows"></div></section>`;
    window.scrollTo({top:0});
    const rows=$('mix-rows'),tracks=data().tracks;
    if(p.kind==='yt'){playList(p,rows);return}
    if(editing&&tracks.length){
      rows.innerHTML='<p>Check the songs you want. Changes save automatically.</p>'+tracks.map((t,k)=>`<label class="mix-check"><input type="checkbox" ${p.ids.includes(t.id)?'checked':''} onchange="SongRoom.include(${k},this)">${esc(t.title)}</label>`).join('');
    }else if(!p.ids.length)rows.innerHTML=`<div class="mix-empty">${tracks.length?'Choose songs from My songs.':'Save a song first, then add it here.'}<button class="ink-action" onclick="${tracks.length?'SongRoom.showList('+i+',true)':'SongRoom.home()'}">${tracks.length?'Choose songs':'Find a song'}</button></div>`;
    else rows.innerHTML=p.ids.map(id=>{const k=tracks.findIndex(t=>t.id===id);return k<0?'':songRow(tracks[k],k,true)}).join('');
  }
  function include(k,b,index=listIndex){
    const id=data().tracks[k]?.id,p=data().lists[index];if(!id||p?.kind!=='mine')return;
    if(!change(()=>{p.ids=p.ids.filter(x=>x!==id);if(b.checked)p.ids.push(id)}))b.checked=!b.checked;
    if(sess&&$('mix-sequence'))$('mix-sequence').innerHTML=sequence(sess);
  }
  function mixBack(){
    if(listIndex>=0)return showList(listIndex);
    if(page==='saved')return panel('saved');
    home(true);
  }
  function nextSong(direction){
    const p=data().lists[listIndex];if(!p||p.kind!=='mine'||!sess)return;
    const id=p.ids[p.ids.indexOf(sess.id)+direction],k=data().tracks.findIndex(t=>t.id===id);
    if(k>=0)load(k);
  }
  function sequence(s){
    const p=data().lists[listIndex];if(!p||p.kind!=='mine')return '';
    const i=p.ids.indexOf(s.id);if(i<0||p.ids.length<2)return '';
    return `<div class="mix-sequence"><button class="ink-link" onclick="SongRoom.nextSong(-1)" ${i?'':'disabled'}>← Previous</button>${i+1} / ${p.ids.length}<button class="ink-link" onclick="SongRoom.nextSong(1)" ${i+1<p.ids.length?'':'disabled'}>Next →</button></div>`;
  }
  async function playList(p,el){
    const a=station={};
    el.innerHTML=`<div class="mix-video"><div class="song-frame"><div id="mix-player"></div></div>
      <div class="song-external"><a target="_blank" rel="noreferrer" href="${listURL(p)}">Open YouTube ↗</a>
      <button class="ink-action" id="mix-learn" disabled onclick="SongRoom.learnCurrent()">Learn this song</button></div>
      <p id="mix-now" role="status">Loading playlist…</p></div>`;
    const unavailable=()=>{if(station===a){$('mix-now').textContent='Can’t load this playlist here. Open it on YouTube to check access.';$('mix-learn').disabled=true;a.video=''}};
    const update=()=>{
      if(station!==a||!a.ready)return;
      const player=a.player,idx=player.getPlaylistIndex?.(),ids=player.getPlaylist?.()||[];
      const id=youtube(ids[idx]||player.getVideoUrl?.());
      if(!id||id===a.video)return;
      a.video=id;const c=catalogue.find(x=>x.ids.includes(id)),t=data().tracks.find(t=>t.video===id);
      $('mix-now').textContent=(idx>=0?'Track '+(idx+1)+' · ':'')+(t?.title||(c?c.cn+' · '+c.names[2]:'Choose Learn this song to find lyrics.'));
      $('mix-learn').disabled=false;
    };
    try{
      const yt=await api();if(station!==a)return;
      a.player=new yt.Player('mix-player',{width:'100%',height:'100%',playerVars:{listType:'playlist',list:p.id,playsinline:1,controls:1,origin:location.origin},
        events:{onReady:e=>{if(station!==a)return;a.ready=true;e.target.getIframe?.()?.setAttribute('title','YouTube playlist');$('mix-now').textContent='Press play in the video to start.';update()},
        onStateChange:e=>{if(station===a&&e.data!==-1)update()},onError:unavailable}});
      a.timer=setInterval(()=>{if(station!==a)return;if(!$('mix-now')||currentView!=='read')return leaveList();update()},750);
    }catch{unavailable()}
  }
  function learnCurrent(){
    const id=station?.video,prior=listIndex;if(!id)return;
    const k=data().tracks.findIndex(t=>t.kind==='yt'&&t.video===id);
    if(k>=0)return load(k);
    const index=catalogue.findIndex(c=>c.ids.includes(id));
    home();pinned=id;listIndex=prior;
    $('mix-pinned').hidden=false;
    if(index>=0)pick(index);else $('song-title').focus();
  }
  function load(i){
    const t=data().tracks[i];if(!t)return;
    if(t.kind==='file'){
      home();kind('file');editId=t.id;$('song-import').open=true;$('song-body').value=t.body;$('song-name').value=t.title;draftShift=t.shift;from=t.from;
      $('song-file').focus();message('Choose the same audio file, then open the player.');return;
    }
    const c=catalogue.find(c=>c.ids[0]===t.video);
    start({...t,alternate:c?.ids[1],lines:parse(t.body)});
  }
  function validate(raw){
    const out={tracks:[],lists:[],words:[],ruby:raw?.ruby!==false};
    for(const s of (Array.isArray(raw?.tracks)?raw.tracks:[]).slice(0,maxTracks)){
      if(!s||!['yt','clock','file'].includes(s.kind)||!short(s.title,100))continue;
      if(s.kind==='yt'&&(!s.video||youtube(s.video)!==s.video))continue;
      try{parse(s.body)}catch{continue}
      const video=s.kind==='yt'?(s.from&&fixedIds.get(s.video)||s.video):'';
      out.tracks.push({id:trackId(out,s.id),kind:s.kind,title:short(s.title,100),body:s.body,video,shift:Number.isFinite(s.shift)?clamp(s.shift):0,from:s.from===true});
    }
    restoreLists(raw,out);
    const seen=new Set();
    for(const r of (Array.isArray(raw?.words)?raw.words:[]).slice(0,300)){
      if(!Array.isArray(r)||typeof r[0]!=='string'||!/^\p{Script=Han}{1,8}$/u.test(r[0])||seen.has(r[0]))continue;
      seen.add(r[0]);out.words.push([r[0],short(r[1],80),short(r[2],240),short(r[3],260),short(r[4],100)]);
    }
    return out;
  }
  const data=()=>(rxDesk().ink ??= ChineseStories.validate()).music;
  const dictionary=new Map(),han=/\p{Script=Han}/u;
  let extra=null,loading=null;
  function seed(){
    if(dictionary.size)return;
    const add=(k,tw,pinyin,meaning)=>{
      if(!/^[一-鿿]{1,7}$/.test(k))return;
      dictionary.set(k,[pinyin,meaning]);if(tw)dictionary.set(tw,[pinyin,meaning]);
    };
    for(const c of CARDS)add(c.character,c.traditional,c.pinyin,c.meaning);
    for(const [k,[tw,p,en]] of INK_LEXICON)add(k,tw,p,en);
    for(const [k,tw,p,en] of [["窗外", "窗外", "chuāngwài", "outside the window"], ["晚风", "晚風", "wǎnfēng", "evening breeze"], ["吹", "吹", "chuī", "blow"], ["车窗", "車窗", "chēchuāng", "train or car window"], ["远方", "遠方", "yuǎnfāng", "a distant place"], ["一盏", "一盞", "yìzhǎn", "one lamp"], ["灯光", "燈光", "dēngguāng", "light from a lamp"], ["像", "像", "xiàng", "be like"], ["星光", "星光", "xīngguāng", "starlight"], ["耳机", "耳機", "ěrjī", "headphones"], ["那首", "那首", "nàshǒu", "that song or poem"], ["歌", "歌", "gē", "song"], ["陪", "陪", "péi", "keep company"], ["过桥", "過橋", "guòqiáo", "cross the bridge"], ["慢慢", "慢慢", "mànmàn", "slowly"], ["天亮", "天亮", "tiānliàng", "daybreak"], ["下一站", "下一站", "xiàyízhàn", "next stop"], ["故乡", "故鄉", "gùxiāng", "hometown"], ["回家", "回家", "huíjiā", "go home"], ["还在", "還在", "háizài", "still here or still doing"], ["唱", "唱", "chàng", "sing"], ["照亮", "照亮", "zhàoliàng", "light up"], ["记忆", "記憶", "jìyì", "memory"], ["想念", "想念", "xiǎngniàn", "miss someone"], ["想起", "想起", "xiǎngqǐ", "recall"], ["一起", "一起", "yìqǐ", "together"], ["等待", "等待", "děngdài", "wait for"], ["等你", "等你", "děngnǐ", "wait for you"], ["心跳", "心跳", "xīntiào", "heartbeat"], ["心里", "心裡", "xīnli", "in one’s heart"], ["世界", "世界", "shìjiè", "world"], ["微笑", "微笑", "wēixiào", "smile"], ["幸福", "幸福", "xìngfú", "happiness"], ["眼泪", "眼淚", "yǎnlèi", "tears"], ["温柔", "溫柔", "wēnróu", "gentle"], ["拥抱", "擁抱", "yōngbào", "hug"], ["喜欢", "喜歡", "xǐhuan", "like"], ["爱情", "愛情", "àiqíng", "love"], ["爱", "愛", "ài", "love"], ["我", "我", "wǒ", "I or me"], ["你", "你", "nǐ", "you"], ["时间", "時間", "shíjiān", "time"], ["永远", "永遠", "yǒngyuǎn", "forever"], ["美丽", "美麗", "měilì", "beautiful"], ["孤单", "孤單", "gūdān", "lonely"], ["孤独", "孤獨", "gūdú", "solitude"], ["寂寞", "寂寞", "jìmò", "lonely"], ["自由", "自由", "zìyóu", "freedom"], ["青春", "青春", "qīngchūn", "youth"], ["未来", "未來", "wèilái", "future"], ["以前", "以前", "yǐqián", "before"], ["如果", "如果", "rúguǒ", "if"], ["只有", "只有", "zhǐyǒu", "only"], ["所有", "所有", "suǒyǒu", "all"], ["再见", "再見", "zàijiàn", "goodbye"], ["离开", "離開", "líkāi", "leave"], ["相信", "相信", "xiāngxìn", "believe"], ["知道", "知道", "zhīdao", "know"], ["原来", "原來", "yuánlái", "originally or as it turns out"], ["忘记", "忘記", "wàngjì", "forget"], ["看见", "看見", "kànjiàn", "see"], ["听见", "聽見", "tīngjiàn", "hear"], ["好像", "好像", "hǎoxiàng", "it seems"], ["天空", "天空", "tiānkōng", "sky"], ["星星", "星星", "xīngxing", "star"], ["月亮", "月亮", "yuèliang", "moon"], ["阳光", "陽光", "yángguāng", "sunlight"], ["夏天", "夏天", "xiàtiān", "summer"], ["下雨", "下雨", "xiàyǔ", "rain"], ["回忆", "回憶", "huíyì", "memories"], ["梦想", "夢想", "mèngxiǎng", "dream"], ["希望", "希望", "xīwàng", "hope"], ["那天", "那天", "nàtiān", "that day"], ["曾经", "曾經", "céngjīng", "once"], ["终于", "終於", "zhōngyú", "finally"], ["那年", "那年", "nànián", "that year"], ["身边", "身邊", "shēnbiān", "by one’s side"], ["明白", "明白", "míngbai", "understand"], ["还是", "還是", "háishi", "still, or (in a question)"], ["过去", "過去", "guòqù", "the past or go over"], ["感动", "感動", "gǎndòng", "moved emotionally"], ["突然", "突然", "tūrán", "suddenly"], ["难过", "難過", "nánguò", "sad"], ["安静", "安靜", "ānjìng", "quiet"], ["故事", "故事", "gùshi", "story"], ["心情", "心情", "xīnqíng", "mood"], ["声音", "聲音", "shēngyīn", "sound or voice"], ["风景", "風景", "fēngjǐng", "scenery"], ["谢谢", "謝謝", "xièxie", "thank you"], ["呼吸", "呼吸", "hūxī", "breathe"], ["习惯", "習慣", "xíguàn", "habit"], ["朋友", "朋友", "péngyou", "friend"], ["吹过", "吹過", "chuīguò", "blow past"], ["从前", "從前", "cóngqián", "in the past"], ["牵手", "牽手", "qiānshǒu", "hold hands"], ["渐渐", "漸漸", "jiànjiàn", "gradually"], ["偏偏", "偏偏", "piānpiān", "contrary to what one expected"], ["等到", "等到", "děngdào", "wait until"], ["放晴", "放晴", "fàngqíng", "clear up (weather)"], ["还能", "還能", "háinéng", "still be able to"], ["多久", "多久", "duōjiǔ", "how long"], ["再见", "再見", "zàijiàn", "goodbye"], ["还要", "還要", "háiyào", "still need or also want"], ["想念", "想念", "xiǎngniàn", "miss someone"], ["回头", "回頭", "huítóu", "turn around or look back"], ["再也", "再也", "zàiyě", "ever again (with a negative)"], ["才会", "才會", "cáihuì", "only then will"], ["旁边", "旁邊", "pángbiān", "beside"], ["窗边", "窗邊", "chuāngbiān", "beside the window"], ["微笑", "微笑", "wēixiào", "smile"], ["模样", "模樣", "múyàng", "appearance"], ["眼泪", "眼淚", "yǎnlèi", "tears"], ["多年", "多年", "duōnián", "many years"], ["身旁", "身旁", "shēnpáng", "by one’s side"], ["雨天", "雨天", "yǔtiān", "rainy day"], ["晴天", "晴天", "qíngtiān", "sunny day"], ["彩虹", "彩虹", "cǎihóng", "rainbow"], ["黑夜", "黑夜", "hēiyè", "night or darkness"], ["心里", "心裡", "xīnli", "in one’s heart"], ["放手", "放手", "fàngshǒu", "let go"], ["留下", "留下", "liúxià", "stay or leave behind"], ["在乎", "在乎", "zàihu", "care about"], ["陪伴", "陪伴", "péibàn", "keep someone company"], ["遗憾", "遺憾", "yíhàn", "regret"], ["勇气", "勇氣", "yǒngqì", "courage"], ["珍惜", "珍惜", "zhēnxī", "cherish"]])add(k,tw,p,en);
  }
  function tokenize(text){
    seed();
    const a=Array.from(text),tokens=[];
    for(let i=0;i<a.length;){
      if(!han.test(a[i])){let end=i+1;while(end<a.length&&!han.test(a[end]))end++;
        tokens.push({w:a.slice(i,end).join('')});i=end;continue}
      let w=a[i],length=1;
      for(let n=Math.min(7,a.length-i);n>1;n--){
        const k=a.slice(i,i+n).join('');if(dictionary.has(k)){w=k;length=n;break}
      }
      const v=extra?.[w],alt=v?.[2];
      const [p,en]=dictionary.get(w)||dictionary.get(alt)||v||['',''];
      tokens.push({w,p:p||'',en:en||extra?.[alt]?.[1]||''});i+=length;
    }
    return tokens;
  }
  let sess=null,request=null,results=[],waiting=0,apiPromise=null,quiz=null,tts=false;
  function wordsReady(){
    if(extra||typeof fetch!=='function')return;
    loading??=fetch(file).then(r=>{if(!r.ok)throw Error();return r.json()}).then(v=>{
      extra=v.entries;
      if(sess){
        const s=sess,selection=s.selected,previous=selection&&s.lines[selection[0]].tokens[selection[1]].w;
        prepare(s);showLines();
        if(selection&&s.lines[selection[0]].tokens[selection[1]]?.w===previous)details(...selection);
      }
    }).catch(()=>{loading=null;if(sess)message('Extended dictionary unavailable. Course words still work.')});
  }
  const active=s=>s===sess&&!!s&&currentView==='read'&&!!$('song-player');
  function endVoice(){
    if(!tts)return;
    tts=false;studioSpeechToken++;window.speechSynthesis?.cancel();studioSpeechPhase='idle';studioSpeaking='';
  }
  function say(w){
    if(!w)return;
    endVoice();const id=tts={};const done=()=>{if(tts===id)tts=false};
    if(speak(w,undefined,{kind:'reading',onEnd:done,onError:done})===false)done();
  }
  function stop(){
    leaveList();
    request?.abort();request=null;results=[];endVoice();
    const old=sess;sess=null;quiz=null;
    if(!old)return;
    clearInterval(old.interval);
    old.audio?.pause();old.player?.destroy?.();
    if(old.url)URL.revokeObjectURL(old.url);
  }
  function message(text){if($('song-status'))$('song-status').textContent=text}
  function banner(){
    return `<section class="ink song-promo"><button onclick="ChineseStories.library('Music')"><span class="song-label">${notes} Music · 听歌</span><strong>Lyric Room</strong><span>Search songs ${icon('arrow')}</span></button></section>`;
  }
  function nav(back=false){
    return `<div class="rail-reader-nav"><button class="ink-link" onclick="${back?'SongRoom.mixBack()':"ChineseStories.library('Stories')"}">${icon('back')} ${back?(listIndex>=0?'Playlist':page==='saved'?'My songs':'Lyric Room'):'Reading room'}</button>
    <button class="ink-link" onclick="SongRoom.vocab()">${notes} Lyric words · ${data().words.length}</button></div>`;
  }
  // Video references only. Search matches recordings by artist AND title.
  const norm=v=>short(v,200).normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const catalogue=[[["周杰倫","周杰伦","Jay Chou","周董","zhōujiélún"],[["晴天","晴天","Sunny Day","SJKoWAd5ySo","DYptgVvkVLQ","qíngtiān"],["稻香","稻香","Rice Field","l6a5D6yxqEU","sHD_z90ZKV0","dàoxiāng"],["告白氣球","告白气球","Love Confession","cSqlwNjq77c","bu7nU9Mhpyo","gàobáiqìqiú"],["七里香","七里香","Orange Jasmine","U8E3j6y__BA","Bbp9ZaJD_eA","qīlǐxiāng"],["青花瓷","青花瓷","Blue and White Porcelain","DxpndDEAqGk","Z8Mqw0b9ADs","qīnghuācí"],["夜曲","夜曲","Nocturne","Ii46Q7i4uuk","6Q0Pd53mojY","yèqū"],["簡單愛","简单爱","Simple Love","kvEeCLf16zM","Y4xCVlyCvX4","jiǎndānài"],["擱淺","搁浅","Step Aside","XFGbwiHWovI","YJfHuATJYsQ","gēqiǎn"],["聽媽媽的話","听妈妈的话","Listen to Mom","Pi5xzNsmmZU","_B8RaLCNUZw","tīngmāmādehuà"],["安靜","安静","Silence","hTCtmY7MAbw","1hI-7vj2FhE","ānjìng"],["說好不哭","说好不哭","Won't Cry","qJ_dWz2E5SM","HK7SPnGSxLM","shuōhǎobùkū"],["不能說的秘密","不能说的秘密","Secret","fPmjoH6uQiU","uIWypArI73w","bùnéngshuōdemìmì"],["一路向北","一路向北","All the Way North","Qq2ix2BewvA","L229QDxDakU","yīlùxiàngběi"],["楓","枫","Maple Leaf","afXwxtQLvZM","qzwsQTY-99o","fēng"],["等你下課","等你下课","Waiting for You","GYK5tQXzlDM","děngnǐxiàkè"],["蒲公英的約定","蒲公英的约定","Dandelion's Promise","O3UxZrf0AAk","púgōngyīngdeyuēdìng"],["花海","花海","Floral Sea","ECE0rE7FksU","huāhǎi"],["黑色幽默","黑色幽默","Black Humor","KBI5DDxEinI","hēisèyōumò"],["最長的電影","最长的电影","The Longest Movie","HwTlELG2fqA","zuìchángdediànyǐng"],["說好的幸福呢","说好的幸福呢","The Promised Love","vpBYwcf1p9I","shuōhǎodexìngfúne"],["珊瑚海","珊瑚海","Coral Sea","4wePAQ16tkI","shānhúhǎi"],["反方向的鐘","反方向的钟","Counterclockwise Clock","hjQFrD1Vg7g","fǎnfāngxiàngdezhōng"],["以父之名","以父之名","In the Name of the Father","bf_aidageTs","yǐfùzhīmíng"],["愛在西元前","爱在西元前","Love Before BC","CxrnaJWsGjQ","àizàixīyuánqián"],["可愛女人","可爱女人","Adorable Woman","hlb8YbCjN1Y","kěàinǚrén"],["回到過去","回到过去","Back to the Past","ROGuzF_K-_k","huídàoguòqù"]]],[["林俊傑","林俊杰","JJ Lin","JJ林俊傑","JJ林俊杰","línjùnjié"],[["江南","江南","Jiang Nan","QUNcX9Z3Mqo","jiāngnán"],["一千年以後","一千年以后","A Thousand Years Later","LazQellcyTo","m0z1XfphYzU","yīqiānniányǐhòu"],["可惜沒如果","可惜没如果","If Only","-5OO4hov_l4","vsBf_0gDxSM","kěxīméirúguǒ"],["修煉愛情","修炼爱情","Practice Love","BRir0qs538Q","LWV-f6dMN3Q","xiūliànàiqíng"],["她說","她说","She Says","2YKd5uG-v_o","tāshuō"],["不為誰而作的歌","不为谁而作的歌","Twilight","SOBg6SA_fJ0","bùwèishéiérzuòdegē"],["背對背擁抱","背对背拥抱","Back to Back","013Cr6Z4Zbo","bèiduìbèiyōngbào"],["那些你很冒險的夢","那些你很冒险的梦","","fqRjZ14Z4R0","nàxiēnǐhěnmàoxiǎndemèng"],["小酒窩","小酒窝","Little Dimples","6axxQqjRzkE","xiǎojiǔwō"],["美人魚","美人鱼","Mermaid","W5Nwa66BpfE","měirényú"]]],[["鄧紫棋","邓紫棋","G.E.M.","Gem Tang","G.E.M. 鄧紫棋","G.E.M. 邓紫棋","dèngzǐqí"],[["泡沫","泡沫","Bubble","tqvCQuWku8Y","mGeiABBB5f8","pàomò"],["光年之外","光年之外","Light Years Away","f8IqVtY_4jo","T4SimnaiktU","guāngniánzhīwài"],["句號","句号","Full Stop","7XlqcS6B7WA","jùhào"]]],[["田馥甄","田馥甄","Hebe Tien","tiánfùzhēn"],[["小幸運","小幸运","A Little Happiness","YD9r_tTtlaA","_sQSXwdtxlY","xiǎoxìngyùn"]]],[["陳奕迅","陈奕迅","Eason Chan","chényìxùn"],[["孤勇者","孤勇者","Lonely Warrior","E-MBcgOPHJg","Hlp8XD0R5qo","gūyǒngzhě"],["十年","十年","Ten Years","mAAyHKNLKRE","shínián"],["好久不見","好久不见","Long Time No See","wTIcC-OF3mk","hǎojiǔbùjiàn"],["愛情轉移","爱情转移","Love Transfer","RIq7Tz9nYD8","àiqíngzhuǎnyí"]]],[["光良","光良","Michael Wong","Guang Liang","guāngliáng"],[["童話","童话","Fairy Tale","OSCuOsaOE48","bBcp_ljCBGU","tónghuà"]]],[["鄧麗君","邓丽君","Teresa Teng","dènglìjūn"],[["月亮代表我的心","月亮代表我的心","The Moon Represents My Heart","eOtATMfvfg8","yuèliàngdàibiǎowǒdexīn"],["甜蜜蜜","甜蜜蜜","","eBHgTcbWMcM","tiánmìmì"]]],[["五月天","五月天","Mayday","wǔyuètiān"],[["突然好想你","突然好想你","","XolFX1Nd5xU","tūránhǎoxiǎngnǐ"],["溫柔","温柔","Tenderness","DaJSR5Ro6us","wēnróu"],["倔強","倔强","","wUbvxhrDj_M","juéjiàng"],["知足","知足","","xKWoLDsJJKo","zhīzú"]]],[["告五人","告五人","Accusefive","gàowǔrén"],[["披星戴月的想你","披星戴月的想你","","czUF4VR2m-4","VpwAq7hiij0","pīxīngdàiyuèdexiǎngnǐ"],["愛人錯過","爱人错过","Somewhere in Time","E52qnW59iEE","6D79CYTxvOM","àiréncuòguò"],["唯一","唯一","The Only One","L1L7auIXVRM","wéiyī"]]],[["陶喆","陶喆","David Tao","táozhé"],[["普通朋友","普通朋友","","B4aoB99mDeU","pǔtōngpéngyǒu"],["愛很簡單","爱很简单","I Love You","rYsGC_pNeTQ","àihěnjiǎndān"],["就是愛你","就是爱你","","O6y4ThAMnEc","jiùshìàinǐ"],["黑色柳丁","黑色柳丁","Black Tangerine","617jvkiAErU","hēisèliǔdīng"]]],[["周興哲","周兴哲","Eric Chou","zhōuxìngzhé"],[["以後別做朋友","以后别做朋友","The Distance of Love","Ew4VvF0DPMc","yǐhòubiézuòpéngyǒu"],["你，好不好","你，好不好","How Have You Been","wSBXfzgqHtE","nǐhǎobùhǎo"],["怎麼了","怎么了","What's Wrong","Y2ge3KrdeWs","zěnmele"]]],[["薛之謙","薛之谦","Joker Xue","xuēzhīqiān"],[["演員","演员","Actor","W6n4BDItSZg","XaN3kUz4KSw","yǎnyuán"],["你還要我怎樣","你还要我怎样","","tQNUoEhHxr8","nǐháiyàowǒzěnyàng"]]],[["韋禮安","韦礼安","WeiBird","Wei Li An","wéilǐān"],[["如果可以","如果可以","Red Scarf","8MG--WuNW1Y","rúguǒkěyǐ"]]],[["王心凌","王心凌","Cyndi Wang","wángxīnlíng"],[["愛你","爱你","Love You","qOO-cIH8vbQ","NAODcPQcy9U","àinǐ"]]],[["蔡依林","蔡依林","Jolin Tsai","càiyīlín"],[["日不落","日不落","Sun Will Never Set","qiIBo1teoq0","1GA8z-Wliew","rìbùluò"]]],[["李榮浩","李荣浩","Ronghao Li","lǐrónghào"],[["年少有為","年少有为","If I Were Young","Dnj5Tcpev0Q","niánshǎoyǒuwèi"]]],[["孫燕姿","孙燕姿","Stefanie Sun","Sun Yan Zi","sūnyànzī"],[["遇見","遇见","Encounter","m4nu_F_9dWU","yùjiàn"]]],[["蔡健雅","蔡健雅","Tanya Chua","càijiànyǎ"],[["Letting Go","Letting Go","","SMXWjumui5s",""]]],[["任然","任然","Ren Ran","rènrán"],[["飛鳥和蟬","飞鸟和蝉","","JF4ltX1xntY","fēiniǎohéchán"]]],[["曲婉婷","曲婉婷","Wanting Qu","Wanting","qūwǎntíng"],[["我的歌聲裡","我的歌声里","You Exist in My Song","KK1262aCXbI","wǒdegēshēnglǐ"]]],[["周深","周深","Zhou Shen","Charlie Zhou","zhōushēn"],[["起風了","起风了","","BunWcLGUGuQ","qǐfēngle"]]],[["林宥嘉","林宥嘉","Yoga Lin","línyòujiā"],[["說謊","说谎","Lying","GkchX5GLLyM","shuōhuǎng"]]],[["王菲","王菲","Faye Wong","wángfēi"],[["如願","如愿","","6fV2dRqJHvw","rúyuàn"]]],[["王力宏","王力宏","Leehom Wang","Wang Leehom","wánglìhóng"],[["你不知道的事","你不知道的事","","OQjOfjBal3Y","nǐbùzhīdàodeshì"]]],[["汪蘇瀧","汪苏泷","Silence Wang","wāngsūlóng"],[["有點甜","有点甜","","kBnePbLl9lw","yǒudiǎntián"]]],[["趙雷","赵雷","Zhao Lei","zhàoléi"],[["成都","成都","","UFgHbWEQXPg","chéngdōu"]]]].flatMap(([names,items])=>items.map(([tw,cn,en,...rest])=>{
    const py=rest.pop(),titles=[tw,cn,en,py].map(norm).filter(Boolean),artists=names.map(norm).filter(Boolean);
    return {tw,cn,en,names,artists,titles,ids:rest};
  }));
  const mainName=s=>short(s,140).replace(/\s*(?:[（(【\[]| [-–—] ).*$/,'').trim();
  function version(r){
    const meta=[r.trackName,r.albumName,r.artistName].map(v=>short(v,160)).join(' ');
    if(/\bcover(?:ed)?\b|[（(【\[]cover|tribute|originally (?:by|performed)|翻唱|翻弹|翻彈|原唱|改編|改编|翻奏|致敬|翻自|翻自於|翻自于|翻\s*自|女声版|男声版|女聲版|男聲版|翻录|翻錄/i.test(meta))return 'Cover';
    if(/\blive\b|concert|現場|现场|演唱會|演唱会|巡演/i.test(meta))return 'Live';
    if(/karaoke|instrumental|伴奏|純音樂|纯音乐|钢琴版|鋼琴版|无人声|無人聲|piano (?:ver|rendition)/i.test(meta))return 'Instrumental';
    if(/\bremix\b|mix版|\bdj\b|slowed|sped[ -]?up|nightcore|reverb|降調|降调|慢速|加速|混音|抖音版|acoustic|不插电|不插電/i.test(meta))return 'Other version';
    return '';
  }
  const hasArtist=(c,value)=>{
    const first=short(value,140).split(/\s*(?:[,，、&＆/;]|\bfeat\.?\s|\bft\.?\s|\s[x×]\s)\s*/i)[0],a=norm(first);
    return !!a&&c.artists.some(x=>a===x||c.artists.some(y=>x!==y&&a===x+y));
  };
  function recording(r){
    if(version(r))return;
    const name=norm(mainName(r.trackName));
    return catalogue.find(c=>c.titles.includes(name)&&hasArtist(c,r.artistName));
  }
  function local(q){
    const key=norm(q);if(!key)return [];
    return catalogue.map((c,i)=>{
      const mix=c.titles.some(t=>c.artists.some(a=>a+t===key||t+a===key));
      const score=mix?5:c.titles.includes(key)?4:c.artists.includes(key)?3:c.titles.some(t=>t.startsWith(key))?2:c.artists.some(a=>a.startsWith(key))?1:0;
      return {i,score};
    }).filter(x=>x.score).sort((a,b)=>b.score-a.score);
  }
  let lastQuery='',cache=null,manualSource=false;
  function suggestions(ids){
    return ids.map(i=>{
      const c=catalogue[i],t=state.settings.script==='traditional'?c.tw:c.cn;
      return '<button type="button" onclick="SongRoom.pick('+i+')"><span lang="zh">'+esc(t)+'</span> '+esc(c.names[2])+'</button>';
    }).join('');
  }
  function type(){
    request?.abort();request=null;results=[];cache=null;manualSource=false;
    const q=$('song-title').value.trim(),box=$('song-results'),artist=short($('mix-artist')?.value,80);
    box.textContent='';$('song-go').textContent='Search';$('song-go').disabled=false;
    const choices=local(q||artist).filter(({i})=>!artist||hasArtist(catalogue[i],artist)).map(x=>x.i);
    $('song-hints').innerHTML=q||artist?suggestions(choices.slice(0,5))+(choices.length>5?'<details class="mix-extra"><summary>Show '+(choices.length-5)+' more</summary>'+suggestions(choices.slice(5))+'</details>':''):suggestions([0,36,39,26,45]);
    if(playlistURL(q))$('song-go').textContent='Add';
    $('song-hint-label').textContent=q||artist?($('song-hints').innerHTML?'Quick matches':''):'Try a song';
  }
  function home(restore=false){
    stop();page='search';listIndex=-1;editId='';pinned='';
    if(!restore){lastQuery='';lastArtist=''}
    $('view').innerHTML=`<section class="ink song-room song-finder">${nav()}${musicTabs()}
      <header class="song-head"><span class="song-label">${notes} 听歌学中文</span><h1>Lyric Room</h1>
      <p>Find a song or paste a playlist link.</p>
      <form class="song-search" role="search" onsubmit="event.preventDefault();SongRoom.search()">
        <input type="search" id="song-title" aria-label="Song title or artist" enterkeyhint="search" maxlength="2048" placeholder="Song title or artist" oninput="SongRoom.type()" autocomplete="off">
        <button class="ink-btn" id="song-go" type="submit">Search</button>
      </form>
      <div class="mix-artist-row"><button id="mix-artist-toggle" onclick="SongRoom.showArtist()">+ Artist</button>
      <input id="mix-artist" type="search" maxlength="80" placeholder="Artist name" aria-label="Artist name" hidden oninput="SongRoom.type()" onkeydown="if(event.key==='Enter'&&!event.isComposing)SongRoom.search()"></div></header>
      <div id="mix-pinned" hidden>Using your YouTube video. Search for its song title. <button class="ink-link" onclick="SongRoom.home()">Cancel</button></div>
      <div id="song-results" aria-live="polite"></div>
      <div class="song-hints"><small id="song-hint-label"></small><div id="song-hints"></div></div>
      <div class="song-lower"><button class="song-play" onclick="SongRoom.demo()">▷ &nbsp; Try 窗外 · 0:50</button>
      <small>Original instrumental with English translations</small></div>
      <details class="song-import" id="song-import" ontoggle="SongRoom.customize(this.open)">
        <summary>Use a specific video, file or your own lyrics ${icon('chevron')}</summary>
        <div class="song-builder">
          <div class="song-tabs">${[['yt','YouTube'],['file','Audio file'],['clock','Other app']].map(([k,t])=>`<button id="song-${k}" onclick="SongRoom.kind('${k}')" aria-pressed="false">${t}</button>`).join('')}</div>
          <div id="song-source"></div>
          <label for="song-name">Song name</label><input id="song-name" maxlength="100" placeholder="Optional">
          <button class="ink-btn" onclick="SongRoom.findForSource()">Find lyrics for this song</button>
          <label for="song-body">Or paste lyrics or import a file</label>
          <textarea id="song-body" maxlength="${limit}" rows="4" placeholder="[00:05.00]晚风吹过车窗" oninput="SongRoom.edited()"></textarea>
          <input type="file" id="song-lrc" aria-label="Open lyrics file" accept=".lrc,.txt,text/plain" onchange="SongRoom.importText(this)">
          <p id="song-status" role="status"></p>
          <button class="ink-action song-open" onclick="SongRoom.open()">Open player ${icon('arrow')}</button>
        </div>
      </details>
      <small>Search uses <a href="https://lrclib.net/" rel="noopener noreferrer" target="_blank">LRCLIB</a>. Matched recordings play on YouTube. Other songs open with lyrics and a timer.</small>
      </section>`;
    kind('clock');draftShift=0;from=false;manualSource=false;
    const prev=restore?cache:null;
    $('song-title').value=restore?lastQuery:'';
    if(restore&&lastArtist){$('mix-artist').hidden=false;$('mix-artist').value=lastArtist;$('mix-artist-toggle').textContent='Clear artist'}
    type();
    if(prev){cache=prev;results=prev;renderMatches()}
    window.scrollTo({top:0});wordsReady();
  }
  function customize(open){
    if(!open&&manualSource){manualSource=false;type()}
  }
  function findForSource(){
    const title=$('song-name').value.trim();
    if(!title)return message('Enter a song name first.');
    if(source==='yt'&&!youtube($('song-video').value))return message('Enter a valid YouTube link.');
    if(source==='file'&&!$('song-file').files?.[0])return message('Choose your audio file first.');
    $('song-title').value=title;search(null,true);window.scrollTo({top:0});
  }
  function pick(i){
    const c=catalogue[i];if(!c)return;
    $('song-title').value=state.settings.script==='traditional'?c.tw:c.cn;search(c);
  }
  function parseResult(r){
    if(!r||!short(r.trackName,100))return;
    for(let text of [r.syncedLyrics,r.plainLyrics]){
      if(typeof text!=='string'||!text.trim()||text.length>limit)continue;
      let lines;
      try{lines=parse(text)}catch{
        // Some providers include credits above the first timestamp.
        try{lines=parse(text.split(/\r?\n/).filter(l=>/^\s*\[(?:\d+:\d|offset:)/i.test(l)).join('\n'))}catch{continue}
      }
      const song={trackName:short(r.trackName,100),artistName:short(r.artistName,90),albumName:short(r.albumName,90),duration:r.duration,lines};
      song.timed=lines[0].t!==null;song.recording=recording(song);
      return song;
    }
  }
  function queryPlan(q,chosen,artist=''){
    const key=norm(q),best=local(q)[0];
    let target=chosen||(best?.score>=4?catalogue[best.i]:null);
    const filter=norm(artist);
    if(filter&&target&&!hasArtist(target,artist))target=null;
    const exactArtist=catalogue.find(c=>c.artists.includes(filter||key));
    let creator=chosen||exactArtist||(best?.score===5?target:null);
    let title=target?.cn||q;
    if(!creator&&!filter&&!target){
      const whole=short(q,100);
      for(const c of catalogue){
        for(const alias of c.names){
          const n=alias.length;
          if(norm(whole.slice(0,n))===norm(alias)&&(/[\u3400-\u9fff]/.test(alias)||/[\s\-·:]/.test(whole[n]||''))){
            title=whole.slice(n).replace(/^[\s:·-]+/,'');creator=c;break;
          }
        }
        if(creator)break;
      }
    }
    const artistOnly=!target&&((!!exactArtist&&!filter)||(!!filter&&filter===key));
    return {target,creator,filter,artistOnly,title,artist};
  }
  function rank(items,q,target,plan={}){
    const unique=new Set(),key=norm(q);
    const rows=items.map(parseResult).filter(Boolean);
    const strict=plan.creator,artist=plan.filter||(!strict&&rows.some(r=>norm(r.artistName)===key)?key:'');
    const both=rows.filter(r=>[norm(mainName(r.trackName))+norm(r.artistName),norm(r.artistName)+norm(mainName(r.trackName))].includes(key));
    return rows.filter(r=>{
      if(strict&&!hasArtist(strict,r.artistName))return false;
      if(!strict&&artist&&norm(r.artistName)!==artist)return false;
      if(target&&strict&&!target.titles.includes(norm(mainName(r.trackName))))return false;
      if(!target&&plan.title&&!plan.artistOnly&&(artist||strict)&&norm(plan.title)!==artist&&!norm(r.trackName).includes(norm(plan.title)))return false;
      if(both.length&&!target&&!both.includes(r))return false;
      return true;
    }).map(r=>{
      const exact=norm(mainName(r.trackName))===key;
      r.label=version(r);
      if(!r.label&&target&&!r.recording&&target.titles.includes(norm(mainName(r.trackName))))r.label='Other artist';
      const score=(r.label?-250:0)+(target&&r.recording===target?100:0)+(exact?20:0)+(r.recording?12:0)+(r.timed?8:0)+(r.lines.some(l=>han.test(l.text))?2:0);
      return {r,score};
    }).sort((a,b)=>b.score-a.score).map(v=>v.r).filter(r=>{
      const id=[norm(r.trackName),norm(r.artistName),r.label,Math.round((Number(r.duration)||0)/3)].join(':');
      if(unique.has(id))return false;unique.add(id);return true;
    });
  }
  function asTrack(r){
    const c=r.recording,title=[r.trackName,r.artistName].filter(Boolean).join(' · ').slice(0,100);
    const video=pinned||c?.ids[0]||'';
    return {kind:video?'yt':'clock',video,alternate:pinned?'':c?.ids[1],title,from:true,shift:0,lines:r.lines.map(({text,t})=>({text,t}))};
  }
  function renderMatches(){
    const el=$('song-results'),matches=local(lastQuery).filter(item=>item.score===3);
    $('song-hints').innerHTML=matches.length&&!lastArtist?suggestions(matches.map(x=>x.i)):'';
    $('song-hint-label').textContent=matches.length&&!lastArtist?'More songs by '+catalogue[matches[0].i].names[2]:'';
    let regular='',other='',count=0;
    results.forEach((r,i)=>{
      const saved=savedIndex(asTrack(r))>=0;
      const row=`<div class="mix-match"><button type="button" class="mix-open" onclick="SongRoom.select(${i})">
        <span class="song-match-art">${notes}</span><span class="song-match-name"><strong>${esc(r.trackName)}</strong>
        <small>${esc(r.artistName||'Artist unknown')}${Number.isFinite(r.duration)?' · '+clock(r.duration):''}</small>
        <small class="mix-tags">${r.label?r.label+' · ':''}${manualSource||pinned?'Your recording':r.recording?'YouTube':'Lyrics only'} · ${r.timed?'Timed':'Text'}</small></span>${icon('chevron')}</button>
        ${manualSource?'':`<button class="mix-save" type="button" aria-label="${saved?'View saved songs':'Save song '+esc(r.trackName)}" onclick="SongRoom.saveMatch(${i},this)">${saved?'✓ Saved':'Save song'}</button>`}</div>`;
      if(r.label){other+=row;count++}else regular+=row;
    });
    el.innerHTML=(regular?'<div class="song-match-label">Choose a song</div>'+regular:'<p>No exact match. Check the artist or try another spelling.</p>')+
      (other?`<details class="mix-versions"><summary>Other versions (${count})</summary>${other}</details>`:'');
  }
  let lastArtist='';
  function showArtist(){
    const a=$('mix-artist');
    a.hidden=!a.hidden;
    if(a.hidden){a.value='';type()}else a.focus();
    $('mix-artist-toggle').textContent=a.hidden?'+ Artist':'Clear artist';
  }
  function searchTerms(q,plan){
    const {target,creator,title,artistOnly,artist}=plan;
    const params=(key,v)=>key+'='+encodeURIComponent(v);
    const terms=[];
    if(!plan.filter&&!creator)terms.push(params('q',q));
    if(creator||plan.filter){
      const names=creator?[creator.names[0],creator.names[1],creator.names[2]]:[artist];
      names.forEach((name,i)=>{
        const titleTerm=target?([target.tw,target.cn,target.en||target.cn][i]):title;
        if(artistOnly||!titleTerm)terms.push(params('q',name));
        else terms.push(params('artist_name',name)+'&'+params('track_name',titleTerm));
      });
    }
    if(target)for(const t of [target.tw,target.cn,target.en])if(t)terms.push(params('q',t));
    if(!target&&!artistOnly&&(creator||plan.filter))terms.push(params('q',title));
    return [...new Set(terms)].slice(0,5);
  }
  async function search(chosen=null,custom=false){
    const q=short($('song-title').value,2048),box=$('song-results'),btn=$('song-go');
    if(!q&&$('mix-artist').value.trim()){$('song-title').value=$('mix-artist').value.trim();return search()}
    if(!q){box.textContent='Type the title or artist first.';$('song-title').focus();return}
    if(playlistURL(q)){panel('lists');newList(q);return}
    if(/^(https?:\/\/|spotify:|(?:open\.spotify\.com|(?:www\.|music\.)?youtube\.com|youtu\.be)\/)/i.test(q)){
      const id=youtube(q);
      if(id){
        const index=catalogue.findIndex(c=>c.ids.includes(id));
        pinned=id;$('mix-pinned').hidden=false;$('song-title').value='';type();
        if(index>=0)pick(index);else $('song-title').focus();
      }else box.textContent='Use a song title, a YouTube video or a full playlist link.';
      return;
    }
    if(q.length>100){box.textContent='Try a shorter song title.';return}
    if(Date.now()<waiting){box.textContent='Try again in '+Math.ceil((waiting-Date.now())/1000)+' seconds.';return}
    request?.abort();const ctrl=request=new AbortController();
    $('song-title').blur();$('mix-artist').blur();btn.disabled=true;btn.textContent='…';
    manualSource=custom;lastQuery=q;lastArtist=chosen||custom?'':short($('mix-artist').value,80);
    cache=null;box.textContent='Finding lyrics…';results=[];
    const plan=queryPlan(q,chosen,lastArtist),target=plan.target,terms=searchTerms(q,plan);
    const timeout=setTimeout(()=>ctrl.abort(),16000);
    try{
      let found=[];
      for(const term of terms){
        const r=await fetch('https://lrclib.net/api/search?'+term,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',headers:{'Lrclib-Client':'EricsChinese/1.2 (https://3ricw.github.io/Chinese/)'}});
        if(request!==ctrl)return;
        if(r.status===429||r.status===503)waiting=Date.now()+(Number(r.headers?.get('Retry-After'))||30)*(1000+Math.random()*180);
        if(!r.ok){if(results.length)break;if(r.status===404)continue;throw Error()}
        const rows=await r.json();if(request!==ctrl)return;
        if(Array.isArray(rows))found.push(...rows.slice(0,30));
        results=rank(found,q,target,plan).slice(0,25);
        if(target?results.some(x=>x.recording===target&&x.timed):results.some(x=>!x.label))break;
      }
      cache=custom?null:results;
      if(chosen&&results[0]?.recording===chosen)return select(0);
      renderMatches();
    }catch{
      if(request===ctrl){
        if(results.length)renderMatches();
        else box.innerHTML='Couldn’t reach the lyrics service. <button class="ink-link" onclick="SongRoom.search(null,SongRoom.isCustom())">Try again</button>';
      }
    }
    finally{clearTimeout(timeout);if(request===ctrl){request=null;btn.disabled=false;btn.textContent='Search'}}
  }
  function select(i){
    const r=results[i];if(!r)return;
    const t=asTrack(r);
    if(manualSource){
      $('song-name').value=t.title;$('song-body').value=lyrics(r);draftShift=0;from=true;open();return;
    }
    const saved=data().tracks[savedIndex(t)];
    if(saved&&saved.body===lyrics(t))t.shift=saved.shift;
    start(t);
  }
  function serviceLinks(title){
    const q=encodeURIComponent(title.replace(' · ',' ').replace(/[\uD800-\uDFFF]/gu,''));
    return `<div class="song-services">${[['YouTube','https://www.youtube.com/results?search_query='],['Spotify','https://open.spotify.com/search/'],['Apple Music','https://music.apple.com/us/search?term=']].map(([name,base])=>`<a href="${base+q}" target="_blank" rel="noreferrer">${name} ↗</a>`).join('')}</div>`;
  }
  let source='yt',draftShift=0,from=false;
  function kind(k){
    if(k!==source)editId='';source=k;
    $('song-source').innerHTML=k==='yt'?`<label for="song-video">YouTube or YouTube Music link</label><input id="song-video" type="url" autocomplete="off" placeholder="https://youtu.be/…"><small>Uses YouTube’s embedded player. Some videos restrict playback.</small>`:k==='file'?
      '<label for="song-file">Choose a local audio file</label><input id="song-file" type="file" accept="audio/*" onchange="SongRoom.fileName(this)"><small>Audio stays on your device. Reselect the file when reopening a saved song.</small>':
      '<p>Play a track in Spotify, Apple Music or another app. Start the lyric timer at the same time, or tap a line as you hear it. The timer works independently.</p>';
    for(const name of ['yt','file','clock'])$('song-'+name)?.setAttribute('aria-pressed',String(k===name));
    message('');
  }
  function edited(){draftShift=0;from=false}
  function fileName(el){if(!$('song-name').value)$('song-name').value=(el.files?.[0]?.name||'').replace(/\.[^.]+$/,'').slice(0,100)}
  async function importText(el){
    const f=el.files?.[0],target=$('song-body');if(!f)return;
    if(f.size>limit*4)return message('This file is too large. Choose a shorter excerpt.');
    try{const text=await f.text();if(target!==$('song-body'))return;parse(text);target.value=text;edited();message('Lyrics loaded.')}
    catch(e){message(e.message||'Could not read this file. Paste the text instead.')}
  }
  function open(){
    let lines;
    try{lines=parse($('song-body').value)}catch(e){message(e.message);return}
    const video=source==='yt'?youtube($('song-video').value):'';
    if(source==='yt'&&!video)return message('Paste a YouTube video link or switch to Other app.');
    const audio=source==='file'?$('song-file').files?.[0]:null;
    if(source==='file'&&!audio)return message('Choose an audio file first.');
    start({kind:source,id:editId||undefined,title:short($('song-name').value,100)||video||'My song',lines,video,shift:draftShift,from,file:audio,url:audio?URL.createObjectURL(audio):''});
  }
  function demo(){start({kind:'demo',title:'窗外 · Outside the Window',shift:0,lines:sample.map(([text,en],i)=>({t:5+5*i,text,en}))})}
  function api(){
    if(window.YT?.Player)return Promise.resolve(window.YT);
    if(!apiPromise)apiPromise=new Promise((ok,no)=>{
      const script=document.createElement('script'),fail=()=>{clearTimeout(deadline);apiPromise=null;no(Error('YouTube unavailable'))};
      const deadline=setTimeout(fail,16000);
      window.onYouTubeIframeAPIReady=()=>{clearTimeout(deadline);ok(window.YT)};
      script.src='https://www.youtube.com/iframe_api';script.onerror=fail;document.head.appendChild(script);
    });
    return apiPromise;
  }
  async function embed(s){
    const failed=()=>{
      if(!active(s))return;
      s.ready=false;
      if(s.alternate){
        const {alternate,video,title,lines,shift,from}=s;
        start({kind:'yt',video:alternate,title,lines,shift,from});return;
      }
      message('This recording can’t play here. Open YouTube or switch to the timer.');
    };
    try{
      const yt=await api();if(!active(s))return;
      s.player=new yt.Player('song-youtube',{videoId:s.video,width:'100%',height:'100%',
        playerVars:{playsinline:1,controls:1,origin:window.location.origin},
        events:{onReady:e=>{if(!active(s))return;s.ready=true;e.target.getIframe?.()?.setAttribute('title','YouTube music player');message('Press play on the video.')},
          onError:failed,onStateChange:e=>{if(active(s)&&e.data===1){endVoice();message('')}}}});
    }catch{failed()}
  }
  const prepare=s=>s.lines.forEach(line=>line.tokens=tokenize(line.text));
  function start(s){
    stop();sess=s;
    Object.assign(s,{at:-1,loop:-1,base:0,running:false,ready:false,follow:true,manual:s.lines[0].t===null,english:false});
    prepare(s);
    const companion=s.kind==='clock',video=s.kind==='yt';
    $('view').innerHTML=`<div class="ink song-room" id="song-player">${nav(true)}
      <div class="song-stage">
        <div class="song-deck">
          <div id="mix-sequence">${sequence(s)}</div>
          ${s.kind==='demo'?'':`<div class="mix-now"><strong class="song-video-name">${esc(s.title)}</strong><button id="song-store" class="mix-save" onclick="SongRoom.storeSong()">Save song</button></div>`}
          <button class="ink-link" id="mix-add" hidden onclick="SongRoom.membership()">+ Add to playlist</button>
          <div id="mix-actions" hidden></div>
          ${video?'<div class="song-frame"><div id="song-youtube"></div></div>':`<div class="song-cover"><div class="song-label">${notes} ${companion?'Play in another app':s.kind==='file'?'On this device':'Original instrumental'}</div>${s.kind==='demo'?`<strong>${esc(s.title)}</strong>`:''}</div>`}
          ${video?`<div class="song-external"><a href="https://www.youtube.com/watch?v=${s.video}" target="_blank" rel="noreferrer">Open YouTube ↗</a><button class="ink-link" onclick="SongRoom.external()">Other apps</button></div>`:companion?`${s.original?'<button class="ink-link" onclick="SongRoom.returnVideo()">Back to video</button>':''}${serviceLinks(s.title)}<div class="song-timer"><button class="ink-action" id="song-run" onclick="SongRoom.resume()">Start timer</button><button class="ink-btn" onclick="SongRoom.reset()">Reset</button><output id="song-time">00:00</output></div>`:
          '<audio id="song-audio" controls preload="metadata"></audio>'}
          <div id="song-status" role="status">${video?'Loading YouTube…':companion?'Play the song in your music app and start the timer here.':'Press play, then tap a Chinese word.'}</div>
          <div id="song-word" aria-live="polite"></div>
          <details class="mix-tools"><summary>${s.manual?'Add timing':'Timing & loop'} ${icon('chevron')}</summary>
          <div id="song-tools"></div>
          ${s.kind==='demo'?'':'<button class="ink-link" onclick="SongRoom.edit()">Edit lyrics</button>'}
          </details>
          ${s.from?'<small>Lyrics via <a href="https://lrclib.net/" target="_blank" rel="noreferrer">LRCLIB</a></small>':''}
        </div>
        <div class="song-page">
          <div class="song-actions"><button class="ink-btn" id="song-py" aria-pressed="${data().ruby}" onclick="SongRoom.toggle()">Pinyin</button>
            ${s.kind==='demo'?'<button class="ink-btn" aria-pressed="false" id="song-en" onclick="SongRoom.toggle(true)">English</button>':''}
            <button class="ink-btn" id="song-follow" aria-pressed="true" onclick="SongRoom.follow()">Follow</button>
            <button class="ink-btn" onclick="SongRoom.practice(false)">Quiz</button></div>
          <div id="song-lines" role="region" tabindex="0" aria-label="Song lyrics"></div>
          <small>${companion?'Tap a time to align the timer.':'Tap a time to replay.'} Tap a word to look it up. Dictionary readings depend on context.</small>
        </div>
      </div></div>`;
    if(video)embed(s);
    else if(!companion){
      s.audio=$('song-audio');s.audio.onplay=()=>{if(active(s)){endVoice();message('')}};
      s.audio.onerror=()=>{if(active(s))message('Audio could not play. Try an MP3 file or use Other app.')};
      s.audio.src=s.url||track;
    }
    const panel=$('song-lines');
    for(const type of ['wheel','touchmove'])panel.addEventListener(type,()=>{if(active(s)&&s.follow)follow(false)},{passive:true});
    toolsBar();showLines();refreshSave();wordsReady();
    s.interval=setInterval(()=>tick(s),150);
    window.scrollTo({top:0});
  }
  function external(){
    const s=sess;if(!s)return;
    const at=time(s);
    start({kind:'clock',lines:s.lines,title:s.title,shift:s.shift,from:s.from,original:s.video});
    sess.base=at;tick(sess);
  }
  function returnVideo(){
    const s=sess;if(!s?.original)return;
    start({kind:'yt',video:s.original,lines:s.lines,title:s.title,shift:s.shift,from:s.from});
  }
  function time(s){
    if(s.kind==='yt')return s.ready?Number(s.player?.getCurrentTime?.())||0:0;
    if(s.audio)return s.audio.currentTime||0;
    return s.base+(s.running?(performance.now()-s.start)/1000:0);
  }
  function playing(s){
    return s.kind==='yt'?s.ready&&s.player?.getPlayerState?.()===1:s.audio?!s.audio.paused:s.running;
  }
  function pause(s){
    if(s.kind==='yt'){if(s.ready)s.player.pauseVideo()}
    else if(s.audio)s.audio.pause();
    else {s.base=time(s);s.running=false;$('song-run').textContent='Start timer'}
  }
  function resume(){
    const s=sess;if(!s)return;
    endVoice();
    if(s.kind==='yt'){if(s.ready)s.player.playVideo();else message('Press play in the YouTube player.')}
    else if(s.audio)s.audio.play().catch(()=>{if(active(s))message('Press play in the audio player.')});
    else if(s.running)pause(s);
    else{s.running=true;s.start=performance.now();$('song-run').textContent='Pause timer'}
  }
  function reset(){if(sess?.kind==='clock'){pause(sess);sess.base=0;tick(sess)}}
  function jump(i,play=true){
    const s=sess,r=s?.lines[i];if(!r||r.t===null)return;
    if(s.kind==='yt'&&!s.ready)return message('Wait for the video to load first.');
    if(s.audio&&s.audio.duration<r.t+s.shift)return message('This line is past the end of the audio. Check the recording and timing.');
    endVoice();const t=Math.max(0,r.t+s.shift);
    if(s.loop>=0){s.loop=s.lines[i+1]?.t!=null?i:-1;toolsBar();if(s.loop<0)message('Loop off at the last line.')}
    if(s.kind==='yt')s.player.seekTo(t,true);
    else if(s.audio)s.audio.currentTime=t;
    else{s.base=t;s.start=performance.now()}
    if(play&&!playing(s))resume();
    s.lastJump=performance.now();follow(true);setLine(s,i);
  }
  function tick(s){
    if(s!==sess)return;
    if(!active(s)){stop();return}
    const t=time(s),i=currentLine(s.lines,t-s.shift);
    if(s.kind==='clock')$('song-time').textContent=clock(t);
    if(s.loop>=0&&playing(s)&&performance.now()-(s.lastJump||0)>750){
      const end=s.lines[s.loop+1]?.t;
      if(end!=null&&(t-s.shift>=end||i<s.loop)){jump(s.loop);return}
    }
    if(i!==s.at)setLine(s,i);
  }
  function setLine(s,i){
    $('song-line-'+s.at)?.removeAttribute('aria-current');s.at=i;
    if(i>=0)$('song-line-'+i)?.setAttribute('aria-current','true');
    if(s.follow)center(s);
  }
  function center(s){
    const row=$('song-line-'+Math.max(0,s.at)),box=$('song-lines');
    if(row&&box)box.scrollTop=Math.max(0,row.offsetTop-(box.clientHeight-row.offsetHeight)*.38);
  }
  function follow(value){
    const s=sess;if(!s)return;
    s.follow=value??!s.follow;$('song-follow').setAttribute('aria-pressed',String(s.follow));
    if(s.follow)center(s);
  }
  function toolsBar(){
    const s=sess;if(!s)return;
    const n=s.lines.findIndex(l=>l.t===null);
    const summary=document.querySelector('.mix-tools summary');
    if(summary)summary.innerHTML=(n>=0?'Add timing':s.kind==='clock'?'Adjust timing':s.loop>=0?'Loop on · Change timing':'Timing & loop')+' '+icon('chevron');
    $('song-tools').innerHTML=`<div class="song-sync">
      ${n>=0?`<button class="ink-action" onclick="SongRoom.stamp()">Mark line ${n+1} now</button>`:
      `<button class="ink-btn" aria-label="Lyrics half a second earlier" onclick="SongRoom.shift(-0.5)">−0.5</button>
        <span>Lyrics ${s.shift>0?'+':''}${s.shift}s</span>
        <button class="ink-btn" aria-label="Lyrics half a second later" onclick="SongRoom.shift(0.5)">+0.5</button>
        ${s.kind==='clock'?'':`<button id="song-loop" class="ink-btn" aria-pressed="${s.loop>=0}" onclick="SongRoom.loop()">Loop line</button>`}`}
      ${s.manual?`<button class="ink-link" onclick="SongRoom.undo()" ${n===0?'disabled':''}>Undo mark</button>`:''}
    </div>${n>=0?`<div class="song-target" lang="zh">${esc(s.lines[n].text)}</div>`:''}`;
  }
  function stamp(){
    const s=sess,n=s.lines.findIndex(l=>l.t===null);if(n<0)return;
    const t=Math.round((time(s)-s.shift)*100)/100;
    if(s.kind==='yt'&&!s.ready)return message('Load the video or switch to the timer first.');
    if(n>0&&s.lines[n-1].t>=t)return message('Start playback or move past the previous mark.');
    s.lines[n].t=Math.max(0,t);s.at=n;refreshSave();toolsBar();showLines();center(s);
    message(n+1===s.lines.length?'Timing complete. Save the song to keep it.':'Mark the next line as it begins.');
  }
  function undo(){
    const s=sess;if(!s?.manual)return;
    const i=s.lines.filter(l=>l.t!==null).length-1;if(i<0)return;
    s.loop=-1;s.lines[i].t=null;refreshSave();toolsBar();showLines();tick(s);message('Last mark removed.');
  }
  function shift(by){
    sess.shift=clamp(sess.shift+by);refreshSave();toolsBar();showLines();tick(sess);
  }
  function loop(){
    const s=sess;
    if(s.kind==='yt'&&!s.ready)return message('Wait for the video to load first.');
    if(s.loop>=0){s.loop=-1;toolsBar();message('Loop off.');return}
    const i=Math.max(0,s.at);
    if(s.lines[i+1]?.t==null)return message('Loop needs a following timestamp. Try an earlier line.');
    s.loop=i;toolsBar();jump(i);message('Repeating this line.');
  }
  function showLines(){
    const s=sess,el=$('song-lines');if(!s||!el)return;
    const old=el.scrollTop,saved=new Set(data().words.map(r=>r[0]));
    el.innerHTML=s.lines.map((l,i)=>`<div class="song-row" id="song-line-${i}" ${s.at===i?'aria-current="true"':''}>
      <button class="song-at" aria-label="${l.t===null?'Line':s.kind==='clock'?'Align timer to line':'Replay line'} ${i+1}" onclick="SongRoom.jump(${i})" ${l.t===null?'disabled':''}>${l.t===null?i+1:clock(Math.max(0,l.t+s.shift))}</button>
      <div lang="zh">${l.tokens.map(({w,p},j)=>p===undefined?esc(w):`<button class="song-token" onclick="SongRoom.details(${i},${j})" data-saved="${saved.has(w)}">${data().ruby&&p?`<ruby>${esc(w)}<rt>${esc(p)}</rt></ruby>`:esc(w)}</button>`).join('')}${s.english&&l.en?`<small lang="en">${esc(l.en)}</small>`:''}</div>
      </div>`).join('');
    if(s.follow)center(s);else el.scrollTop=old;
  }
  function toggle(en=false){
    if(en){sess.english=!sess.english;$('song-en').setAttribute('aria-pressed',String(sess.english))}
    else{data().ruby=!data().ruby;save();$('song-py').setAttribute('aria-pressed',String(data().ruby))}
    showLines();
  }
  function lyrics(s){
    if(s.lines.some(l=>l.t===null))return s.lines.map(l=>l.text).join('\n');
    return s.lines.map(l=>l.t===null?l.text:`[${clock(l.t)}.${String(Math.round(l.t*1000)%1000).padStart(3,'0')}]${l.text}`).join('\n');
  }
  function edit(){
    const s=sess;if(!s||s.kind==='demo')return;
    if(s.manual&&s.lines.some(l=>l.t===null)&&s.lines.some(l=>l.t!==null)&&!confirm('Editing now will discard your unfinished timing marks. Continue?'))return;
    const body=lyrics(s);
    home();$('song-import').open=true;kind(s.kind);editId=s.id||'';
    $('song-name').value=s.title;$('song-body').value=body;draftShift=s.shift;from=s.from;
    if(s.kind==='yt')$('song-video').value=s.video;
    if(s.kind==='file'&&s.file){
      try{const dt=new DataTransfer();dt.items.add(s.file);$('song-file').files=dt.files}
      catch{message('Reselect your audio file before playing.')}
    }
    $('song-body').focus();$('song-body').scrollIntoView?.({block:'center'});
  }
  function details(i,j){
    const s=sess,l=s?.lines[i],token=l?.tokens[j];if(!token||token.p===undefined)return;
    if(s.kind!=='clock')pause(s);s.selected=[i,j];
    const {w,p,en}=token,known=data().words.some(r=>r[0]===w);
    personalMarkAssistance(w);
    const panel=$('song-word');
    panel.innerHTML=`<div class="song-definition">
      <button class="song-close" aria-label="Close word" onclick="SongRoom.closeWord()">${icon('close')}</button>
      <strong lang="zh">${esc(w)}</strong> <b>${esc(p)}</b><p>${esc(en||'No entry yet. Listen to the pronunciation.')}</p>
      <div><button class="ink-btn" onclick="SongRoom.pronounce()">${icon('sound')} Hear</button>
      ${en?`<button class="ink-btn" id="song-save" onclick="SongRoom.saveWord()">${known?'Remove':'Save word'}</button>`:''}
      ${s.kind==='clock'?'':'<button class="ink-action" onclick="SongRoom.continueSong()">Resume</button>'}</div></div>`;
    const box=panel.getBoundingClientRect?.();
    if(box&&(box.bottom>window.innerHeight-100||box.top<90))panel.scrollIntoView?.({block:'center'});
  }
  function closeWord(){endVoice();if(sess)sess.selected=null;$('song-word').innerHTML=''}
  function continueSong(){
    closeWord();resume();
    if(sess.follow){center(sess);$('song-lines').scrollIntoView?.({block:'nearest'})}
  }
  function pronounce(){
    const s=sess,[i,j]=s.selected;
    if(s.kind!=='clock')pause(s);
    say(s.lines[i].tokens[j].w);
  }
  function saveWord(){
    const s=sess,[i,j]=s.selected,l=s.lines[i],{w,p,en}=l.tokens[j],list=data().words,k=list.findIndex(r=>r[0]===w);
    if(k>=0)list.splice(k,1);
    else if(list.length>=300)return message('Review and remove a word to save more.');
    else list.unshift([w,p,en,l.text.slice(0,260),s.title]);
    save();$('song-save').textContent=k>=0?'Save word':'Remove';
    const back=$('song-player').querySelector('.rail-reader-nav button:last-child');
    if(back)back.innerHTML=notes+' Lyric words · '+list.length;
    showLines();
  }
  function wordPanel(){
    return data().words.length?`<button class="fm-echo" onclick="SongRoom.fromBank()">${notes}<span><strong>Lyric words</strong><small>${data().words.length} words from music · Review</small></span>${icon('arrow')}</button>`:'';
  }
  function fromBank(){ChineseStories.library('Music');vocab()}
  function vocab(){
    stop();quiz=null;
    $('view').innerHTML=`<div class="ink song-room"><button class="ink-link" onclick="SongRoom.home()">${icon('back')} Lyric Room</button>
      <div class="ink-head"><h1>Lyric words</h1>${data().words.length?'<button class="ink-action" onclick="SongRoom.practice(true)">Practice</button>':''}</div>
      <div id="song-bank">${data().words.map(([w,p,en,line,name],i)=>`<div class="ink-wordrow">
        <button class="ink-btn" aria-label="Hear ${esc(w)}" onclick="SongRoom.saySaved(${i})">${icon('sound')}</button>
        <div class="song-saved-word"><strong lang="zh">${esc(w)}</strong> ${esc(p)} · ${esc(en)}<div lang="zh">${esc(line)}</div><small>${esc(name)}</small></div>
        <button class="ink-btn" aria-label="Remove ${esc(w)}" onclick="SongRoom.removeWord(${i})">${icon('close')}</button></div>`).join('')||'<p>Tap a lyric, then choose Save word. Your words and their original lines will appear here.</p>'}</div></div>`;
    window.scrollTo({top:0});
  }
  function saySaved(i){say(data().words[i]?.[0])}
  function removeWord(i){data().words.splice(i,1);save();vocab()}
  function practice(saved){
    if(quiz)return;
    const s=sess;endVoice();
    if(!saved){if(s.kind!=='clock')pause(s);s.loop=-1;toolsBar();closeWord()}
    const entries=saved?data().words:s.lines.flatMap((l,i)=>l.tokens.filter(t=>t.en).map(t=>[t.w,t.p,t.en,l.text,s.title,i]));
    const choices=[...new Map(entries.map(r=>[r[0],r])).values()];
    seed();
    const tasks=shuffle(choices.slice()).sort((a,b)=>Number(a[0].length===1)-Number(b[0].length===1)).slice(0,5).map(r=>{
      const [w,,en,line]=r;
      const other=shuffle([...choices.map(c=>c[0]),...'想等信远光海你的梦心风车天'].filter(k=>!line.includes(k)&&dictionary.get(k)?.[1]!==en));
      const opts=[...new Set([...other.filter(k=>k.length===w.length),...other])].slice(0,2);
      return {r,options:shuffle([w,...opts])};
    }).filter(t=>t.options.length===3);
    if(!tasks.length)return message('Choose a song with more Chinese vocabulary.');
    quiz={saved,tasks,index:0,score:0,answer:null};paint();
  }
  function paint(){
    const {saved,tasks,index,score,answer}=quiz,t=tasks[index],el=saved?$('song-bank'):document.querySelector('.song-page');
    if(!el)return;
    if(!saved&&!quiz.hidden){
      quiz.hidden=[...el.children];quiz.hidden.forEach(e=>e.hidden=true);
      el.insertAdjacentHTML('beforeend','<div id="song-test"></div>');
    }
    const box=saved?el:$('song-test');
    const exit=`<button class="ink-link" onclick="SongRoom.exitQuiz()">${icon('back')} ${saved?'Back to words':'Back to lyrics'}</button>`;
    if(!t)box.innerHTML=`${exit}<div class="ink-finish"><b>好</b><h2>${score} / ${tasks.length} correct</h2><button class="ink-btn" onclick="SongRoom.again()">Practice again</button></div>`;
    else{
      const [w,p,en,line,name,i]=t.r;
      box.innerHTML=`${exit}<small>Fill the lyric · ${index+1} / ${tasks.length}</small>
        <div class="song-gap" lang="zh">${line.split(w).map(esc).join('<mark>'+(answer===null?'•••':esc(w))+'</mark>')}</div>
        <p>${esc(en)}</p>
        ${!saved&&sess.kind!=='clock'&&sess.lines[i].t!==null?'<button class="ink-link" onclick="SongRoom.replayQuiz()">Replay line</button>':''}
        ${t.options.map((v,k)=>`<button class="ink-option" lang="zh" data-mark="${answer===null?'':v===w?'right':v===answer?'wrong':''}" onclick="SongRoom.answer(${k})" ${answer!==null?'disabled':''}>${esc(v)}</button>`).join('')}
        ${answer===null?'':`<p role="status">${answer===w?'Correct':'Answer'} · ${esc(w)} ${esc(p)}</p><button class="ink-action" onclick="SongRoom.next()">${index===tasks.length-1?'Results':'Continue'}</button>`}`;
    }
    box.scrollIntoView?.({block:'nearest'});
  }
  function replayQuiz(){if(quiz&&!quiz.saved&&quiz.tasks[quiz.index])jump(quiz.tasks[quiz.index].r[5])}
  function answer(k){
    const t=quiz?.tasks[quiz.index];if(!t||quiz.answer!==null||!t.options[k])return;
    quiz.answer=t.options[k];if(quiz.answer===t.r[0])quiz.score++;paint();
  }
  function next(){if(!quiz||quiz.answer===null)return;quiz.index++;quiz.answer=null;paint()}
  function exitQuiz(){
    if(!quiz)return;
    if(quiz.saved){vocab();return}
    $('song-test')?.remove();quiz.hidden.forEach(e=>e.hidden=false);quiz=null;
    if(sess.follow)center(sess);
  }
  function again(){const saved=quiz.saved;exitQuiz();practice(saved)}
  return {searchTerms,isCustom:()=>manualSource,membership,createAndAdd,panel,playlistURL,newList,listHint,addList,showList,include,deleteList,learnCurrent,saveMatch,mixBack,showArtist,nextSong,queryPlan,version,
    validate,banner,home,stop,wordPanel,type,customize,findForSource,pick,rank,local,recording,fromBank,kind,load,remove,fileName,edited,importText,open,demo,search,select,
    resume,reset,external,returnVideo,edit,shift,loop,stamp,undo,jump,follow,toggle,storeSong,details,pronounce,closeWord,saveWord,continueSong,
    vocab,practice,answer,next,again,exitQuiz,replayQuiz,saySaved,removeWord,parse,youtube,tokenize,currentLine};
})();

// Ink stories share the app's state, views, history and audio. They don't award
// character mastery or modify the chapter curriculum.
const ChineseStories = (() => {
  const stories = INK_STORIES, lex = INK_LEXICON;
  const byID = new Map(stories.map(s=>[s.id,s]));
  const words = line => line.match(/[一-鿿¹]+|[^一-鿿¹\s]/gu) || [];
  const plain = token => token.replace(/¹/g,'');
  const traditional = () => state.settings.script==='traditional';
  const zh = token => traditional() ? lex.get(token)?.[0] || token : plain(token);
  const title = story => traditional()?story.tw:story.zh;
  const lineText = line => words(line).map(zh).join('');
  const levels = ['','Starter','Everyday','Growing','Challenge'];
  const themes = ['Night market','Campus','Rain','Food','Travel','Bookshop','Tea','Winter','Shanghai','Sleeper car','Noodles','Station','Canal','Photography','Mail','Kites','Cinema','Coast'];
  const seals=['市','校','雨','食','行','書','茶','雪','江','夜','麵','站','橋','影','信','風','映','海'];
  function passport(){
    return `<details class="ink-passport"><summary>Story passport <span>${desk().done.length} / ${stories.length} stamps</span></summary>
      <p>Get both answers right to stamp a story. Choose a scene to open its next unread story.</p>
      <div>${themes.map((name,i)=>{
        const group=stories.filter(s=>s.art===i),next=group.find(s=>!desk().done.includes(s.id))||group[0];
        const total=group.filter(s=>desk().done.includes(s.id)).length;
        return `<button onclick="ChineseStories.open('${next.id}')" data-full="${total===group.length}"><b lang="zh">${seals[i]}</b>
          <strong>${name}</strong><span>${total} / ${group.length}</span><i style="--pct:${100*total/group.length}%"></i></button>`;
      }).join('')}</div></details>`;
  }
  // Use stable source IDs in My words. The text of a broadcast is never
  // treated as an extra course reading or an earned story stamp.
  const sources=new Map([...byID,...FM_CALLS.map(c=>[c.id,c])]);
  const mic='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>';
  const antenna='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2"/><path d="M8 7a6 6 0 0 0 0 10m8 0a6 6 0 0 0 0-10M5 4a10 10 0 0 0 0 16m14 0a10 10 0 0 0 0-16"/></svg>';
  const branch=x=>Array.isArray(x)&&x.length<=2&&x.every(v=>v===0||v===1);
  function validateRadio(r){
    const state={paths:FM_CALLS.map((c,n)=>branch(r?.paths?.[n])?[...r.paths[n]]:[]),
      tapes:FM_CALLS.map((c,n)=>Number.isInteger(r?.tapes?.[n])?r.tapes[n]&15:0),
      channel:Number.isInteger(r?.channel)&&FM_CALLS[r.channel]?r.channel:0,
      listening:r?.listening===true,train:r?.train===true};
    state.paths.forEach((path,n)=>{
      if(path.length===2&&!(state.tapes[n]&(1<<(path[0]*2+path[1]))))state.paths[n]=[];
    });
    return state;
  }
  const radio=()=>desk().fm;
  const tapes=n=>radio().tapes[n].toString(2).split('1').length-1;
  const totalTapes=()=>FM_CALLS.reduce((sum,_,n)=>sum+tapes(n),0);
  const channelsHeard=()=>radio().tapes.filter(Boolean).length;
  const channel=()=>radio().channel;
  const path=()=>radio().paths[channel()];
  const caller=()=>FM_CALLS[channel()];
  const historyLines=(p=path())=>p.length===0?[0]:p.length===1?[0,1+p[0],3+p[0]]:[0,1+p[0],3+p[0],5+p[0]*2+p[1],9+p[0]*2+p[1]];
  const lastLine=()=>historyLines().at(-1);
  function nextCall(n){
    for(let delta=1;delta<=FM_CALLS.length;delta++){
      const k=(n+delta)%FM_CALLS.length;
      if(tapes(k)===0)return k;
    }
    return (n+1)%FM_CALLS.length;
  }
  const callArt=n=>`<span class="fm-art" style="--sx:${n%3*50}%;--sy:${Math.floor(n/3)*100}%" aria-hidden="true"></span>`;
  const wave=()=>'<span class="fm-waves" aria-hidden="true">'+[8,13,20,9,24,18,10,16,28,19,13,21,10,7,15,24,14,9,22,14,8].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*.09}s"></i>`).join('')+'</span>';
  function front(){
    const current=path().length===2?nextCall(channel()):channel(),c=FM_CALLS[current];
    const s=journey(),started=s.id in desk().pos;
    return `<section class="ink duplex" aria-label="Interactive series">
      <div class="duplex-radio">
        <span>${antenna} ${c.freq} FM · ${totalTapes()}/24 endings</span>
        <h2>Midnight Radio</h2>
        <div><button onclick="ChineseStories.tune(${current})">${radio().paths[current].length===1?'Resume call':radio().paths[current].length===2?'Revisit call':'Take a call'} ${icon('arrow')}</button>
        <button onclick="ChineseStories.library('Radio')">All calls</button></div>
      </div>
      <div class="duplex-train">
        <span>${railIcon} Mystery · ${series.filter(stamped).length}/9 parts</span>
        <h2>The Night Train</h2>
        <div><button onclick="ChineseStories.open('${s.id}')">${series.every(stamped)?'Read again':started?'Continue':s.episode===1?'Board the train':'Read part '+s.episode} ${icon('arrow')}</button>
        <button onclick="ChineseStories.library('Route')">View route</button></div>
      </div></section>`;
  }
  function station(){
    const heard=channelsHeard();
    return `<div class="ink ink-library fm-station">
      <button class="ink-link" onclick="ChineseStories.library('Stories')">${icon('back')} Reading room</button>
      <header class="fm-header"><div class="rail-eyebrow">${antenna} ${heard} of 6 callers · ${totalTapes()} / 24 endings</div>
        <h1>Midnight Radio</h1><p>Listen, then choose your reply in Chinese. Each caller has four endings. Tap a word in the transcript to save it.</p>
        <div class="fm-dial">${FM_CALLS.map((c,i)=>`<button aria-label="Tune to ${c.freq} FM" aria-pressed="${channel()===i}" onclick="ChineseStories.tune(${i})">${c.freq}</button>`).join('')}</div>
      </header>
      ${heard===6?bonus():''}
      <div class="fm-grid">${FM_CALLS.map((c,i)=>`<button class="fm-tile" onclick="ChineseStories.tune(${i})">${callArt(i)}
        <span class="fm-frequency">${c.freq} FM</span><span class="fm-copy"><small>${c.caller} &nbsp;·&nbsp; Level ${[1,1,2,2,3,4][i]}</small><strong>${c.title}</strong>
        <span class="fm-dots">${c.ends.map((_,k)=>`<i class="${radio().tapes[i]&(1<<k)?'lit':''}"></i>`).join('')}${radio().paths[i].length===1?'Resume call':tapes(i)+' / 4 endings'}</span></span></button>`).join('')}</div>
    </div>`;
  }
  function tune(n){
    if(!Number.isInteger(n)||!FM_CALLS[n])return;
    radio().channel=n;save();library('Call');if(radio().listening)playLine(lastLine());
  }
  function transcriptLine(c,i){
    return `<div class="fm-transcript"><div class="ink-zh" lang="zh">${typeset(c.lines[i][0],i,desk().pinyin,c.id)}</div>${desk().english?`<p>${esc(c.lines[i][1])}</p>`:''}</div>`;
  }
  const soundKey=i=>`<button class="fm-hear" aria-label="Play line ${i+1}" onclick="ChineseStories.playLine(${i})">${icon('sound')}</button>`;
  function replyLine(i){
    const [line,en]=caller().lines[i];
    const value=words(line).map(w=>desk().pinyin&&lex.has(w)?`<ruby>${zh(w)}<rt>${lex.get(w)[1]}</rt></ruby>`:zh(w)).join('');
    const heard=path().length===1&&(radio().tapes[channel()]&(1<<(i-5)));
    return `<div class="fm-reply"><button class="fm-send" onclick="ChineseStories.respond(${channel()},${path().length},${i})">
      <span><span lang="zh">${value}</span>${desk().english?`<small>${esc(en)}</small>`:''}${heard?'<small>Previously chosen</small>':''}</span>${icon('arrow')}</button>${soundKey(i)}</div>`;
  }
  function tapeShelf(n,k){
    const c=caller();
    return `<div class="fm-collection">
      <div class="fm-tape"><i></i><span>${c.freq} FM &nbsp; • &nbsp; TAKE ${code(k+1)}</span><i></i></div>
      <h2>${esc(c.ends[k])}</h2>
      <p>${tapes(n)} of 4 endings collected · ${channelsHeard()} of 6 callers</p>
      <div class="fm-takes">${c.ends.map((e,j)=>`<button ${radio().tapes[n]&(1<<j)?'':'disabled'} aria-pressed="${k===j}" onclick="ChineseStories.rewind(${j})">${radio().tapes[n]&(1<<j)?esc(e):'Take '+code(j+1)}</button>`).join('')}</div>
      <div class="ink-controls"><button class="ink-btn" onclick="ChineseStories.rewind(-1)">Start over</button>
        <button class="ink-action" onclick="ChineseStories.tune(${nextCall(n)})">Next caller ${icon('arrow')}</button></div>
        ${channelsHeard()===6?'<button class="ink-link" onclick="ChineseStories.library(\'Radio\')">Bonus broadcast unlocked</button>':''}
    </div>`;
  }
  function callScreen(){
    const n=channel(),c=caller(),i=lastLine(),p=path(),d=desk();
    const first=p.length===1?5+2*p[0]:1;
    return `<article class="ink fm-studio" id="fm-studio">
      <div class="rail-reader-nav"><button class="ink-link" onclick="ChineseStories.library('Radio')">${icon('back')} All calls</button>
        <button class="ink-link" onclick="ChineseStories.library('My words')">My words · ${d.saved.length}</button></div>
      <div class="fm-console">
        <div class="fm-portrait">${callArt(n)}<span class="fm-frequency">${c.freq} FM</span><div><span>${c.caller} calling</span><h1>${c.title}</h1></div></div>
        <div class="fm-panel">
          <div class="fm-monitor"><button id="fm-play" onclick="ChineseStories.playLine(${i})">${phones} <span id="fm-label">Listen</span> ${wave()}</button>
            <button class="fm-auto" aria-pressed="${radio().listening}" onclick="ChineseStories.pref('listening')">Listen first</button></div>
          <div id="fm-text" ${radio().listening?'hidden':''}>${transcriptLine(c,i)}</div>
          <button class="ink-link" id="fm-reveal" ${radio().listening?'':'hidden'} onclick="ChineseStories.revealText()">Show transcript</button>
          <div class="ink-controls">${['pinyin','english'].map(k=>`<button class="ink-btn" aria-pressed="${d[k]}" onclick="ChineseStories.pref('${k}')">${k==='pinyin'?'Pinyin':'English'}</button>`).join('')}
          ${p.length?`<button class="ink-link" onclick="ChineseStories.rewind(-2)">${icon('back')} Undo reply</button>`:''}</div>
          ${p.length<2?`<div class="fm-prompt">${mic} Your reply · ${p.length+1} / 2</div>${replyLine(first)}${replyLine(first+1)}`:tapeShelf(n,i-9)}
        </div>
      </div>
      ${p.length?`<details class="fm-history" ${p.length===2?'open':''}><summary>Call transcript</summary>${historyLines().map((j,k)=>`<div class="fm-exchange"><div><small>${k%2?'You':c.caller}</small>${transcriptLine(c,j)}</div>${soundKey(j)}</div>`).join('')}</details>`:''}
    </article>`;
  }
  function revealText(){
    if($('fm-text'))$('fm-text').hidden=false;
    if($('fm-reveal'))$('fm-reveal').hidden=true;
  }
  function refreshCall(auto=true){
    stop();$('view').innerHTML=callScreen();
    if(auto){
      $('fm-studio').scrollIntoView?.({block:'start'});
      $('fm-play')?.focus?.({preventScroll:true});
      if(radio().listening)playLine(lastLine());
    }
  }
  function pref(k){
    if(k==='listening'){
      radio().listening=!radio().listening;save();refreshCall(false);
      if(radio().listening)playLine(lastLine());
    }else if(['english','pinyin'].includes(k)){
      desk()[k]=!desk()[k];save();refreshCall(false);revealText();
    }
  }
  function respond(n,step,i){
    if(tab!=='Call'||n!==channel()||step!==path().length||step>1)return;
    const b=i-(step===0?1:5+2*path()[0]);
    if(![0,1].includes(b))return;
    path().push(b);
    if(path().length===2)radio().tapes[n]|=1<<(lastLine()-9);
    save();refreshCall();
  }
  function rewind(k){
    if(k===-2)path().pop();
    else if(k===-1)radio().paths[channel()]=[];
    else if(Number.isInteger(k)&&k>=0&&k<4&&radio().tapes[channel()]&(1<<k))radio().paths[channel()]=[k>>1,k%2];
    else return;
    save();refreshCall();
  }
  function playLine(i){
    const line=caller().lines[i];if(!line)return;
    const active=listening?.fm===i;stop();if(active)return;
    const token=listening={fm:i};
    const done=failed=>{
      if(listening!==token)return;
      listening=null;resetMonitor();if(failed)revealText();
    };
    if(i===lastLine()){
      $('fm-play')?.classList.add('playing');$('fm-label').textContent='Stop';
    }
    if(speak(lineText(line[0]),undefined,{kind:'reading',onEnd:()=>done(false),onError:()=>done(true)})===false)done(true);
  }
  function resetMonitor(){
    if($('fm-outro')){
      $('fm-outro').innerHTML=icon('sound')+' Play sign-off';
      document.querySelectorAll('#fm-script .speaking').forEach(el=>el.classList.remove('speaking'));
    }
    $('fm-play')?.classList.remove('playing');
    if($('fm-label'))$('fm-label').textContent='Listen';
  }
  // A short coda opens after at least one ending from each station.
  const dawn=[
    ['天亮了，最后一个电话是从电台门口打来的。','天亮了，最後一個電話是從電台門口打來的。','Day broke. The last call came from right outside the studio.'],
    ['“先别关门。我们给你带了早饭。”','「先別關門。我們給你帶了早飯。」','“Don’t lock up yet. We brought you breakfast.”'],
    ['门一开，小猫第一个跑了进来。脖子上的铃铛响了两声。','門一開，小貓第一個跑了進來。脖子上的鈴鐺響了兩聲。','The kitten ran in first, its bell ringing twice.'],
    ['安琪把蛋糕放在桌上。老陈指着窗外，公交车的灯还亮着。','安琪把蛋糕放在桌上。老陳指著窗外，公交車的燈還亮著。','An Qi put the cake on the table. Lao Chen pointed outside. The lights on his bus were still on.'],
    ['小李带来一朵向日葵，梅带来一张电影票。','小李帶來一朵向日葵，梅帶來一張電影票。','Xiao Li brought a sunflower, and Mei brought a movie ticket.'],
    ['只有小满没来。她把一只纸船留在了车上。','只有小滿沒來。她把一隻紙船留在了車上。','Only Xiaoman was missing. She’d left a paper boat on the bus.'],
    ['我打开纸船，里面写着：“今晚换我来听。你有什么想说的？”','我打開紙船，裡面寫著：「今晚換我來聽。你有什麼想說的？」','I unfolded it. “Tonight it’s my turn to listen. What’s on your mind?”'],
    ['我按下录音键，想了很久，才说了一句：“明天，你们还来吗？”','我按下錄音鍵，想了很久，才說了一句：「明天，你們還來嗎？」','I pressed record. After a long pause I said just one thing. “Will you come back tomorrow?”']
  ];
  function bonus(){
    return `<section class="fm-bonus"><div>${mic} <strong>Bonus broadcast · Daybreak</strong></div>
      <button id="fm-outro" class="ink-link" onclick="ChineseStories.signOff()">${icon('sound')} Play sign-off</button>
      <details id="fm-script"><summary>Read the final broadcast</summary>${dawn.map(([cn,tw,en],i)=>`<div id="fm-dawn-${i}"><p lang="zh">${traditional()?tw:cn}</p><span>${en}</span></div>`).join('')}</details>
    </section>`;
  }
  function signOff(){
    if(channelsHeard()<6||tab!=='Radio')return;
    const playing=listening?.dawn;stop();if(playing)return;
    const token=listening={dawn:true};
    $('fm-script').open=true;
    $('fm-outro').textContent='Stop';
    const next=i=>{
      if(token!==listening)return;
      if(i>0)$('fm-dawn-'+(i-1))?.classList.remove('speaking');
      if(!dawn[i])return stop();
      $('fm-dawn-'+i)?.classList.add('speaking');
      const fail=()=>{if(listening===token)stop()};
      if(speak(dawn[i][traditional()?1:0],undefined,{kind:'reading',onEnd:()=>next(i+1),onError:fail})===false)fail();
    };
    next(0);
  }
  // A concordance of exact segmented words. Never reveal an unseen radio ending
  // as a "new example". Saved radio words may point back to their original line.
  const concordance=new Map();
  for(const s of stories)s.lines.forEach(([l],i)=>{
    for(const w of new Set(words(l).filter(w=>lex.has(w)))){
      if(!concordance.has(w))concordance.set(w,[]);
      concordance.get(w).push([w,s.id,i]);
    }
  });
  const alternate=(w,id)=>(concordance.get(w)||[]).filter(row=>row[1]!==id);
  function example(w,id){
    const other=alternate(w,id);
    if(!other.length)return '';
    const [,next,j]=other[0],s=byID.get(next);
    return `<details class="fm-also"><summary>Also in ${other.length} other ${other.length===1?'sentence':'sentences'}</summary>
      <div lang="zh">${highlight(s.lines[j][0],w)}</div><p>${esc(s.lines[j][1])}</p>
      <button class="ink-link" onclick="closeModal();ChineseStories.open('${next}',${j})">${esc(s.title)} ${icon('arrow')}</button></details>`;
  }
  function highlight(line,w,blank=false){
    return words(line).map(t=>t!==w?zh(t):blank?'<span class="fm-blank" aria-label="missing word">•••</span>':`<mark>${zh(w)}</mark>`).join('');
  }
  function fmWord(w,id,i){
    const c=sources.get(id);
    if(!c?.caller||!lex.has(w)||!c.lines[i]||!words(c.lines[i][0]).includes(w))return;
    stop();personalMarkAssistance(plain(w));
    const [,py,en]=lex.get(w);
    studyModal(`<section class="ink ink-definition"><h2 lang="zh">${zh(w)}</h2><strong>${esc(py)}</strong><p>${esc(en)}</p>
      <div class="ink-controls"><button class="ink-btn" onclick="speak('${zh(w)}')">${icon('sound')} Listen</button>
      <button class="ink-action" onclick="ChineseStories.saveWord('${w}',${i},this,'${id}')">${has(w)?'Remove word':'Save word'}</button></div>
      <div class="ink-example" lang="zh">${highlight(c.lines[i][0],w)}</div><p>${esc(c.lines[i][1])}</p>${example(w,id)}</section>`);
  }
  function source(w,id,i){
    if(byID.has(id))openStory(id,i);else fmWord(w,id,i);
  }
  const echoDue=([w])=>(desk().schedule[w]?.[0]||0)<=Date.now();
  function echoCard(){
    const n=desk().saved.filter(echoDue).length;
    return `<button class="fm-echo" onclick="ChineseStories.contextRound()">
      <span>${phones}</span><span><strong>In context</strong><small>${n?n+' due · ':''}Find the missing word in a sentence</small></span>${icon('arrow')}</button>`;
  }
  function contextRound(passage=false){
    stop();const s=current();
    if(passage&&!s)return;
    const rows=passage?s.lines.flatMap(([line],i)=>words(line).filter(w=>lex.has(w)).map(w=>[w,s.id,i])):desk().saved;
    if(!rows.length)return;
    const unique=[...new Map(rows.map(r=>[plain(r[0]),r])).values()];
    const rank=r=>(!passage&&!echoDue(r)?8:0)+(alternate(r[0],r[1]).length?0:2)+(plain(r[0]).length===1?1:0);
    const chosen=shuffle(unique).sort((a,b)=>rank(a)-rank(b)).slice(0,5);
    const questions=chosen.map(row=>{
      const [w,id]=row,other=alternate(w,id),[,sourceId,i]=other.length?shuffle(other)[0]:row;
      const s=sources.get(sourceId),correct=zh(w),[,py,meaning]=lex.get(w);
      const forbidden=new Set(words(s.lines[i][0]).map(zh));
      const candidates=shuffle([...lex.keys()].filter(k=>!forbidden.has(zh(k))&&lex.get(k)[1]!==py&&lex.get(k)[2]!==meaning).map(zh));
      const opts=[...new Set([...candidates.filter(v=>v.length===correct.length),...candidates])].slice(0,2);
      return {context:true,w,s,i,correct,meaning,options:shuffle([correct,...opts])};
    });
    begin(questions,null,passage?'story-context':'context');
  }
  function contextPrompt(t,chosen){
    return `<div class="fm-question"><small>${esc(t.s.title)}</small>
      <div lang="zh">${highlight(t.s.lines[t.i][0],t.w,!chosen)}</div>
      <button class="ink-link" onclick="ChineseStories.playContext()">${icon('sound')} Hear sentence</button>
      <p>Find the word for <b>${esc(t.meaning)}</b>.</p></div>`;
  }
  function playContext(){
    const t=run?.list[run.at];if(!t?.context)return;
    stop();const token=listening={};
    const done=()=>{if(listening===token)listening=null};
    speak(lineText(t.s.lines[t.i][0]),undefined,{kind:'reading',onEnd:done,onError:done});
  }
  // Saved words use a separate, lightweight interval schedule. A retry is
  // feedback only. Repeating an early review cannot extend the interval.
  function schedule(t,correct){
    if(!t.context||run.mode!=='context'||run.retry||!has(t.w))return;
    const now=Date.now(),[due,level]=desk().schedule[t.w]||[0,0];
    if(correct&&due>now)return;
    const next=correct?Math.min(5,level+1):0;
    desk().schedule[t.w]=[now+[10/1440,1,3,7,14,30][next]*86400000,next];
    save();
  }
  // Daily Five uses a calendar date, not 24 elapsed hours, so it survives
  // daylight saving changes. Results stay separate from course recall.
  const pairs=[
[["未", "未", "wèi", "not yet", "我的#来在这里。", "我的#來在這裡。", "My future is here."], ["末", "末", "mò", "end", "周#我去看你。", "週#我去看你。", "I’ll visit you this weekend."], "未 has a short top bar. In 末 the top bar is longer."],
[["土", "土", "tǔ", "soil", "小狗在挖#。", "小狗在挖#。", "The puppy is digging in the dirt."], ["士", "士", "shì", "specialist", "姐姐是护#。", "姐姐是護#。", "My sister is a nurse."], "土 has a wide base. 士 balances a wider bar on top."],
[["日", "日", "rì", "day", "明天是我的生#。", "明天是我的生#。", "Tomorrow is my birthday."], ["目", "目", "mù", "eye", "我喜欢这个节#。", "我喜歡這個節#。", "I like this show."], "日 has one bar inside. Count two in 目."],
[["木", "木", "mù", "wood", "桌子是#头做的。", "桌子是#頭做的。", "The table is made of wood."], ["本", "本", "běn", "book measure", "我买了两#书。", "我買了兩#書。", "I bought two books."], "A small bar marks the root of 木 to make 本."],
[["大", "大", "dà", "big", "这件衣服有点#。", "這件衣服有點#。", "This piece of clothing is a little big."], ["太", "太", "tài", "too", "这碗汤#热了。", "這碗湯#熱了。", "This bowl of soup is too hot."], "Look between the legs of 大 for the dot that makes 太."],
[["人", "人", "rén", "person", "门口有三个#。", "門口有三個#。", "There are three people at the door."], ["入", "入", "rù", "enter", "请从这里进#。", "請從這裡進#。", "Please enter here."], "In 人 the left stroke starts higher. In 入 the right stroke starts higher."],
[["天", "天", "tiān", "sky or day", "今#下雨了。", "今#下雨了。", "It rained today."], ["夫", "夫", "fū", "husband", "她丈#会做饭。", "她丈#會做飯。", "Her husband can cook."], "In 夫 the central stroke pokes above the top bar. 天 has a flat top."],
[["王", "王", "wáng", "king", "他是这里的国#。", "他是這裡的國#。", "He’s the king here."], ["玉", "玉", "yù", "jade", "奶奶送我一块#。", "奶奶送我一塊#。", "Grandma gave me a piece of jade."], "玉 has a small dot at the lower right. 王 has no dot."],
[["午", "午", "wǔ", "noon", "中#一起吃饭吧。", "中#一起吃飯吧。", "Let’s have lunch together at noon."], ["牛", "牛", "niú", "cow", "我每天喝#奶。", "我每天喝#奶。", "I drink milk every day."], "The long vertical in 牛 extends above both bars. The one in 午 starts at the top bar."],
[["池", "池", "chí", "pond", "公园里有一个水#。", "公園裡有一個水#。", "There is a pond in the park."], ["地", "地", "dì", "ground", "书掉在#上了。", "書掉在#上了。", "The book fell on the ground."], "Look for water 氵 in 池 and earth 土 in 地."],
[["白", "白", "bái", "white", "他穿着#衬衫。", "他穿著#襯衫。", "He’s wearing a white shirt."], ["自", "自", "zì", "self", "我想#己去。", "我想#己去。", "I want to go by myself."], "Look inside the box. 白 has one line and 自 has two."],
[["巴", "巴", "bā", "ba (in bus)", "我们坐大#去。", "我們坐大#去。", "We’re taking a coach."], ["色", "色", "sè", "color", "你喜欢什么颜#？", "你喜歡什麼顏#？", "What color do you like?"], "色 wears a little cap above 巴."],
[["己", "己", "jǐ", "self", "这是我自#做的。", "這是我自#做的。", "I made this myself."], ["已", "已", "yǐ", "already", "电影#经开始了。", "電影#經開始了。", "The film has already started."], "In 己 the left stroke stops at the middle bar. In 已 it rises a little above it."],
[["刀", "刀", "dāo", "knife", "给我一把小#。", "給我一把小#。", "Give me a small knife."], ["力", "力", "lì", "strength", "我一点儿#气也没有。", "我一點兒#氣也沒有。", "I have no strength at all."], "力 has a stroke crossing the top. Both strokes of 刀 stay at or below it."],
[["妹", "妹", "mèi", "younger sister", "她是我的堂#。", "她是我的堂#。", "She is my younger female cousin on my father’s side."], ["味", "味", "wèi", "taste", "这碗汤的#道很好。", "這碗湯的#道很好。", "This soup tastes great."], "妹 has 女 on the left. Taste uses the mouth 口 in 味."],
[["他", "他", "tā", "he", "#是我弟弟。", "#是我弟弟。", "He’s my younger brother."], ["她", "她", "tā", "she", "#是我妹妹。", "#是我妹妹。", "She’s my younger sister."], "They sound identical. Look for 亻 on the left of 他 and 女 on the left of 她."],
[["晴", "晴", "qíng", "sunny", "明天是#天。", "明天是#天。", "Tomorrow will be sunny."], ["睛", "睛", "jīng", "eye", "她的眼#很大。", "她的眼#很大。", "She has big eyes."], "晴 has the sun 日. 睛 has an eye 目 with two lines inside."],
[["清", "清", "qīng", "clear", "这条河的水很#。", "這條河的水很#。", "The water in this river is clear."], ["情", "情", "qíng", "feeling", "今天心#很好。", "今天心#很好。", "I’m in a good mood today."], "Clear water uses 氵. Feelings use the heart component 忄."],
[["住", "住", "zhù", "live", "你#在哪儿？", "你#在哪兒？", "Where do you live?"], ["往", "往", "wǎng", "toward", "请#左走。", "請#左走。", "Please walk to the left."], "住 has a person 亻 on the left. 往 has the extra top stroke of 彳."],
[["手", "手", "shǒu", "hand", "吃饭前要洗#。", "吃飯前要洗#。", "Wash your hands before eating."], ["毛", "毛", "máo", "hair or fur", "这只猫的#很软。", "這隻貓的#很軟。", "This cat’s fur is soft."], "The hook of 手 turns left. The long tail of 毛 turns right."],
[["由", "由", "yóu", "from", "这件事#我负责。", "這件事#我負責。", "I’ll take responsibility for this."], ["甲", "甲", "jiǎ", "first", "#队赢了比赛。", "#隊贏了比賽。", "Team A won the match."], "The center stroke sticks out above 由 and below 甲."],
[["田", "田", "tián", "field", "爷爷在#里干活。", "爺爺在#裡幹活。", "Grandpa’s working in the field."], ["申", "申", "shēn", "apply", "我想#请奖学金。", "我想#請獎學金。", "I want to apply for a scholarship."], "The vertical stays inside 田. It sticks out at both ends in 申."],
[["右", "右", "yòu", "right", "请向#转。", "請向#轉。", "Please turn right."], ["石", "石", "shí", "stone", "路上有一块#头。", "路上有一塊#頭。", "There’s a stone on the road."], "The diagonal crosses above the top bar in 右. The top of 石 stays flat."],
[["古", "古", "gǔ", "ancient", "这是一个#老的故事。", "這是一個#老的故事。", "This is an ancient story."], ["吉", "吉", "jí", "lucky", "祝你新年大#！", "祝你新年大#！", "Good luck in the new year!"], "古 has a cross above the square. 吉 has two bars above it."],
[["低", "低", "dī", "low", "请把声音放#一点。", "請把聲音放#一點。", "Please lower your voice."], ["底", "底", "dǐ", "bottom", "船#有一个洞。", "船#有一個洞。", "There’s a hole in the bottom of the boat."], "Look for a person beside 低 and a roof over 底."],
[["持", "持", "chí", "hold", "我们要坚#下去。", "我們要堅#下去。", "We have to keep going."], ["待", "待", "dài", "wait", "我很期#明天的旅行。", "我很期#明天的旅行。", "I’m really looking forward to tomorrow’s trip."], "持 has the hand component 扌. 待 starts with 彳."],
[["月", "月", "yuè", "month", "我们下个#见。", "我們下個#見。", "See you next month."], ["用", "用", "yòng", "use", "我会#筷子。", "我會#筷子。", "I can use chopsticks."], "月 has an open center. 用 has an extra vertical line through the middle."],
[["找", "找", "zhǎo", "look for", "我在#我的手机。", "我在#我的手機。", "I’m looking for my phone."], ["我", "我", "wǒ", "I or me", "请帮#开门。", "請幫#開門。", "Please open the door for me."], "找 has a separate hand on the left. In 我 the long horizontal line runs across the character."],
[["眼", "眼", "yǎn", "eye", "爷爷戴着#镜。", "爺爺戴著#鏡。", "Grandpa is wearing glasses."], ["很", "很", "hěn", "very", "这个问题#难。", "這個問題#難。", "This question is very difficult."], "眼 has an eye on the left. 很 starts with the three strokes of 彳."],
[["村", "村", "cūn", "village", "这个#子很小。", "這個#子很小。", "This village is small."], ["材", "材", "cái", "material", "做蛋糕要准备什么#料？", "做蛋糕要準備什麼#料？", "What ingredients do we need to make a cake?"], "Look right. 村 ends with the dot in 寸. 材 ends with the slant in 才."]
  ];
  const fiveIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19 10 6l4 7 2-4 6 10H3ZM7 12l3 2 2-3"/><circle cx="18" cy="5" r="2"/></svg>';
  let round=null;
  function validateDays(input){
    const days={};
    if(input&&typeof input==='object'){
      for(const key of Object.keys(input).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().slice(-30)){
        const answers=input[key];
        if(Array.isArray(answers)&&answers.length<=5&&answers.every(a=>a===0||a===1))days[key]=answers.slice();
      }
    }
    return days;
  }
  function todaySet(day){
    const serial=Math.floor(Date.parse(day+'T12:00:00Z')/86400000);
    return Array.from({length:5},(_,i)=>{
      const ix=serial*5+i;
      return [ix*7%pairs.length,(Math.floor(ix/pairs.length)+ix)%2];
    });
  }
  const daily=()=>desk().days[dayKey()]||[];
  function todayCard(){
    const answers=daily(),done=answers.length===5;
    return `<section class="ink peak" aria-label="Daily Five">
      <div class="peak-date">${fiveIcon} ${new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div>
      <h2>Daily Five</h2>
      <p>${done?answers.filter(Boolean).length+' / 5 on your first try.':'Can you tell similar characters apart?'}</p>
      <div class="peak-steps" aria-label="${answers.length} of 5 answered">${Array.from({length:5},(_,i)=>`<i class="${answers[i]===1?'hit':answers[i]===0?'miss':''}"></i>`).join('')}</div>
      <button class="peak-go" onclick="ChineseStories.startFive()">${done?'See results':answers.length?'Continue':'Start challenge'} ${icon('arrow')}</button>
    </section>`;
  }
  function quick(){
    const d=desk(),due=d.saved.filter(echoDue).length,last=byID.get(d.last);
    const s=last&&!stamped(last)?last:stories.find(x=>!x.episode&&!stamped(x)&&x.level===(selectedCourseId==="chinese-2"?2:1))||stories[0];
    return `<div class="ink quick-deck">
      <button class="quick-read" onclick="ChineseStories.open('${s.id}')">${art(s)}<span><small>${s===last?'Resume · Line '+(pos(s)+1):'Read next · Level '+s.level}</small><strong>${esc(s.title)}</strong></span>${icon('chevron')}</button>
      <button class="quick-words" onclick="ChineseStories.library('My words')">${bookmark}<span>My words</span><b>${due?due+' due':(d.saved.length+d.music.words.length)+' saved'}</b>${icon('chevron')}</button>
    </div>`;
  }
  function startFive(mode='daily'){
    stop();
    const day=dayKey(),set=todaySet(day),record=daily();
    let tasks=set;
    if(mode==='missed')tasks=round.tasks.filter((t,i)=>round.answers[i]===0);
    if(mode==='extra')tasks=shuffle(pairs.map((_,i)=>[i,Math.random()<.5?0:1]).filter(([i])=>!set.some(([k])=>i===k))).slice(0,5);
    if(!tasks.length)return;
    round={day,mode,tasks,answers:mode==='daily'?record.slice():[],picked:null,order:shuffle([0,1])};
    library('Five');
    focusFive();
  }
  const glyph=x=>traditional()?x[1]:x[0];
  const phrase=x=>x[traditional()?5:4].replace('#',glyph(x));
  function fiveSummary(){
    const {tasks,answers,mode}=round;
    const hits=answers.filter(Boolean).length;
    return `<div class="peak-result"><div class="peak-seal" lang="zh">${hits===tasks.length?'好':traditional()?'練':'练'}</div>
      <h1>${hits} / ${tasks.length} correct</h1>
      <p>${mode==='daily'?'Today’s first answers are saved.':'Practice complete. Your daily result stays the same.'}</p>
      <div class="peak-finish">${hits<tasks.length?`<button class="ink-action" onclick="ChineseStories.startFive('missed')">Retry misses ${icon('arrow')}</button>`:''}
      <button class="${hits===tasks.length?'ink-action':'ink-btn'}" onclick="ChineseStories.startFive('extra')">Five more</button></div>
      <div class="peak-record">${tasks.map(([i,j],k)=>{
        const x=pairs[i][j];
        return `<button onclick="ChineseStories.sayFive(${k})"><span>${answers[k]?'✓':'↺'}</span><strong lang="zh">${glyph(x)}</strong><span>${x[2]} · ${esc(x[3])}<small lang="zh">${phrase(x)}</small></span>${icon('sound')}</button>`;
      }).join('')}</div></div>`;
  }
  function fiveMarkup(){
    const {tasks,picked,answers,order,mode}=round,graded=picked!==null,idx=answers.length-Number(graded),task=tasks[idx];
    const header=`<div class="rail-reader-nav"><button class="ink-link" onclick="navigate('home')">${icon('back')} Home</button><span>${mode==='daily'?'Daily Five':mode==='missed'?'Retry':'Extra practice'}</span></div>`;
    let content;
    if(!task)content=fiveSummary();
    else{
      const [number,correct]=task,pair=pairs[number],x=pair[correct];
      content=`<div class="peak-quiz">
        <div class="peak-scenes"><span>${code(idx+1)} / ${code(tasks.length)}</span><div class="peak-steps">${tasks.map((_,i)=>`<i class="${answers[i]===1?'hit':answers[i]===0?'miss':i===idx?'now':''}"></i>`).join('')}</div></div>
        <div class="peak-center">
          <h1>Which character fits?</h1>
          <div class="peak-hanzi" lang="zh">${x[traditional()?5:4].replace('#','<mark>'+(graded?glyph(x):'﹍')+'</mark>')}</div>
          <p>${esc(x[6])}</p>
          <button class="ink-link" onclick="ChineseStories.sayFive(${idx})">${icon('sound')} Hear sentence</button>
        </div>
        <div class="peak-choices">${order.map((j,k)=>`<button ${graded?'disabled':''} data-result="${!graded?'':j===correct?'right':'wrong'}" onclick="ChineseStories.chooseFive(${j},${idx})">
          <kbd>${k+1}</kbd><strong lang="zh">${glyph(pair[j])}</strong>${graded?`<span>${pair[j][2]} · ${esc(pair[j][3])}</span>`:''}</button>`).join('')}</div>
        ${graded?`<div class="peak-note" role="status"><b>${picked===correct?'Correct':'Answer · '+glyph(x)}</b> ${esc(pair[2])}</div>
          <button class="ink-action peak-next" onclick="ChineseStories.advanceFive()">${idx+1===tasks.length?'Results':'Continue'} ${icon('arrow')}</button>`:'<div class="peak-tip">Choose a tile <span>or press 1 or 2</span></div>'}
      </div>`;
    }
    return `<article class="ink peak-screen">${header}<div id="peak-work" tabindex="-1" onkeydown="ChineseStories.fiveKey(event)">${content}</div></article>`;
  }
  function focusFive(){
    const el=document.querySelector('.peak-next')||$('peak-work');
    el?.focus?.({preventScroll:true});
    if(el?.getBoundingClientRect?.().bottom>window.innerHeight-90&&round?.picked!==null)el.scrollIntoView?.({block:'center'});
  }
  function sayFive(idx){
    if(tab!=='Five'||!round?.tasks[idx])return;
    const [i,j]=round.tasks[idx];stop();
    const token=listening={};
    const end=()=>{if(listening===token)listening=null};
    speak(phrase(pairs[i][j]),undefined,{kind:'reading',onEnd:end,onError:end});
  }
  function chooseFive(j,idx){
    if(currentView!=='read'||tab!=='Five'||!round||round.picked!==null||![0,1].includes(j)||idx!==round.answers.length||!round.tasks[idx])return;
    stop();
    if(round.mode==='daily'&&round.day!==dayKey()){startFive();return}
    round.picked=j;
    round.answers.push(Number(j===round.tasks[idx][1]));
    if(round.mode==='daily'){
      desk().days[round.day]=round.answers.slice();desk().days=validateDays(desk().days);save();
    }
    render();focusFive();
  }
  function advanceFive(){
    if(!round||round.picked===null||tab!=='Five')return;
    stop();round.picked=null;round.order=shuffle([0,1]);render();window.scrollTo({top:0});focusFive();
  }
  function fiveKey(e){
    if(e.defaultPrevented||e.repeat||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!round||round.picked!==null||!['1','2'].includes(e.key))return;
    e.preventDefault();chooseFive(round.order[Number(e.key)-1],round.answers.length);
  }
  const desk = () => rxDesk().ink ??= validate();
  let tab='Stories', filter='All', query='', run=null, listening=null;
  function validate(raw={}) {
    const data = {pins:[],done:[],saved:[],pos:{},schedule:{},music:SongRoom.validate(raw?.music),days:validateDays(raw?.days),fm:validateRadio(raw?.fm),last:'',pinyin:false,english:false,focus:false};
    if(!raw||typeof raw!=='object')return data;
    for(const key of ['pins','done'])data[key]=stories.filter(s=>Array.isArray(raw[key])&&raw[key].includes(s.id)).map(s=>s.id);
    const seen=new Set();
    for(const row of Array.isArray(raw.saved)?raw.saved:[]){
      if(!Array.isArray(row))continue;
      const [word,id,i]=row,line=sources.get(id)?.lines[Number.isInteger(i)?i:-1];
      if(line&&lex.has(word)&&!seen.has(word)&&words(line[0]).includes(word)){
        data.saved.push([word,id,i]);seen.add(word);
        const timing=raw.schedule?.[word];
        if(Array.isArray(timing)&&Number.isSafeInteger(timing[0])&&timing[0]>=0&&timing[0]<=Date.now()+31*86400000&&Number.isInteger(timing[1])&&timing[1]>=0&&timing[1]<=5)data.schedule[word]=timing.slice(0,2);
      }
    }
    for(const s of stories){
      const pos=raw.pos?.[s.id];
      if(Number.isInteger(pos)&&pos>=0)data.pos[s.id]=Math.min(s.lines.length-1,pos);
    }
    if(byID.has(raw.last))data.last=raw.last;
    for(const k of ['pinyin','english','focus'])data[k]=raw[k]===true;
    return data;
  }
  const has = key => desk().saved.some(([w])=>w===key);
  const book = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6c-3-2-6-2.5-10-1v14c4-1.5 7-1 10 1 3-2 6-2.5 10-1V5c-4-1.5-7-1-10 1v14"/></svg>';
  const bookmark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/></svg>';
  const art = s => '<span aria-hidden="true" class="ink-art '+(s.art>=9?'rail-art':'')+'" style="--x:'+(s.art%3*50)+'%;--y:'+(Math.floor(s.art%9/3)*50)+'%"></span>';
  const count = s => s.lines.reduce((n,[line])=>n+line.match(/[一-鿿]/g).length,0);
  function pin(s) {
    return `<button class="ink-pin" data-pin="${s.id}" aria-label="Bookmark ${esc(s.title)}" aria-pressed="${desk().pins.includes(s.id)}" onclick="ChineseStories.pin('${s.id}',this)">${bookmark}</button>`;
  }
  function togglePin(id,el){
    const d=desk(),on=!d.pins.includes(id);
    d.pins=on?[...d.pins,id]:d.pins.filter(x=>x!==id);save();
    el.setAttribute('aria-pressed',String(on));
    if(currentView==='read'&&filter==='Saved')results();
    toast(on?'Story bookmarked':'Bookmark removed');
  }
  function card(s){
    const d=desk(),done=d.done.includes(s.id),started=s.id in d.pos;
    return `<article class="ink-card"><button class="ink-cover" onclick="ChineseStories.open('${s.id}')">
      ${art(s)}<span class="ink-card-label">${done?'✓ Read':started?'Resume · '+(d.pos[s.id]+1)+'/'+s.lines.length:s.episode?'Episode '+code(s.episode):'Level '+s.level}</span>
      <span class="ink-caption"><strong lang="zh">${title(s)}</strong><b>${esc(s.title)}</b><small>${themes[s.art]} <em>·</em> ${count(s)} characters</small></span>
      </button>${pin(s)}</article>`;
  }
  // The ticket, itinerary and home banner derive from the same saved story IDs.
  const series=stories.filter(s=>s.episode).sort((a,b)=>a.episode-b.episode);
  const railIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M12 3v8M8 15h1m6 0h1M8 18l-3 3m11-3 3 3M7 21h10"/></svg>';
  const phones='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/></svg>';
  const code = n=>String(n).padStart(2,'0');
  const stamped=s=>desk().done.includes(s.id);
  const unlock = s => [...(traditional()?'別忘了你和海的約定':'别忘了你和海的约定')][s.episode-1];
  const journey=()=>series.find(s=>!stamped(s))||series[0];
  const trainName=()=>traditional()?'夜行列車':'夜行列车';
  function feature(onRoute=false){
    const routeAction=onRoute?"document.querySelector('.rail-map ol').scrollIntoView({block:'start'})":"ChineseStories.library('Route')";
    const s=journey(),complete=series.every(stamped),inProgress=s.id in desk().pos;
    return `<section class="ink rail-feature" aria-label="The Night Train">
      <div class="rail-sky" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="rail-eyebrow">${railIcon} A mystery in nine parts</div>
      <h2>The Night Train</h2><div class="rail-hanzi" lang="zh">${trainName()}</div>
      <p>${complete?'All nine clues collected. Open the route to read your message.':s.episode===1?'A red envelope. Your name. A train bound for the sea.':'Episode '+code(s.episode)+' · '+esc(s.title)}</p>
      <div class="rail-buttons"><button class="rail-start" onclick="ChineseStories.open('${s.id}')">${complete?'Read again':inProgress?'Continue reading':s.episode===1?'Board the train':'Read part '+s.episode} ${icon('arrow')}</button>
      <button class="rail-route" onclick="${routeAction}">${onRoute?'Episodes':'View route'}</button></div>
      <button class="rail-count" aria-label="Open episode route, ${series.filter(stamped).length} of 9 complete" onclick="${routeAction}"><span aria-hidden="true">${series.map(e=>`<i class="${stamped(e)?'punched':s===e?'current':''}"></i>`).join('')}</span>${series.filter(stamped).length} / 9</button>
    </section>`;
  }
  function ticket(){
    const complete=series.every(stamped);
    return `<section class="rail-ticket">
      <div class="rail-strip">${railIcon}<strong>Night Train</strong><span>Ticket &nbsp; № 009</span></div>
      <div class="rail-paper"><div class="rail-clues" lang="zh">${series.map(s=>`<b class="${stamped(s)?'found':''}">${stamped(s)?unlock(s):'·'}</b>`).join('')}</div>
      <p>${complete?'Don’t forget your promise to the sea.':'Answer both questions in each episode to reveal a character.'}</p></div>
    </section>`;
  }
  function itinerary(){
    const next=journey();
    return `<section class="rail-map"><button class="ink-link" onclick="ChineseStories.library('Stories')">${icon('back')} All stories</button>
      ${feature(true)}${ticket()}
      <ol>${series.map(s=>`<li data-state="${stamped(s)?'done':next===s?'next':'later'}"><span class="rail-point">${stamped(s)?'✓':code(s.episode)}</span>
      <button class="rail-stop" onclick="ChineseStories.open('${s.id}')">${art(s)}<span><small>${themes[s.art]} · Level ${s.level}</small>
      <strong lang="zh">${title(s)}</strong><span>${esc(s.title)}</span></span>${icon('chevron')}</button></li>`).join('')}</ol></section>`;
  }
  function selectRoute(){
    return `<button class="rail-mini" onclick="ChineseStories.library('Route')">
      <span>${railIcon} Serial mystery</span><strong>The Night Train</strong><small>${series.filter(stamped).length} of 9 episodes complete ${icon('arrow')}</small></button>`;
  }
  let shelfPage=0;
  function picks(){
    const last=byID.get(desk().last),favorites=[];
    const offset=selectedCourseId==='chinese-2'?1:0;
    for(let i=0;i<9;i++){
      const art=9+((i*4+8)%9);
      const group=stories.filter(s=>s.art===art&&!s.episode);
      const order=group.slice(offset).concat(group.slice(0,offset));
      favorites.push(order.find(s=>!stamped(s))||order[0]);
    }
    if(last&&!stamped(last)){
      const at=favorites.findIndex(s=>s.art===last.art);
      if(at!==-1)favorites.splice(at,1);
      favorites.unshift(last);
    }
    return favorites.slice(3*shelfPage,3*shelfPage+3);
  }
  function turnShelf(step){
    shelfPage=(shelfPage+step+3)%3;
    const rail=$('rail-picks');if(!rail)return;
    rail.innerHTML=picks().map(card).join('');rail.scrollLeft=0;
  }
  function shelf(){
    shelfPage=0;
    return `<section class="ink ink-shelf" aria-label="Stories">
      <div class="ink-head"><h2>Short stories</h2><div class="rail-links">
        <button class="rail-step" aria-label="Previous stories" onclick="ChineseStories.turnShelf(-1)">${icon('back')}</button>
        <button class="rail-step" aria-label="More stories" onclick="ChineseStories.turnShelf(1)">${icon('arrow')}</button>
        <button class="ink-link" onclick="ChineseStories.library('Stories',true)">All ${stories.length} ${icon('arrow')}</button></div></div>
      <div class="ink-grid" id="rail-picks" aria-live="polite">${picks().map(card).join('')}</div></section>`;
  }
  function library(next='Stories',reset=false){
    tab=next;run=null;stop();
    if(reset){filter='All';query=''}
    if(currentView!=='read')navigate('read');
    else {render();window.scrollTo({top:0})}
  }
  const tabs = () => `<div class="ink-tabs" role="group" aria-label="Reading collections">${['Stories','My words','Course texts'].map(t=>`<button aria-pressed="${t===tab}" onclick="ChineseStories.library('${t}')">${t}${t==='My words'&&(desk().saved.length+desk().music.words.length)?' · '+(desk().saved.length+desk().music.words.length):''}</button>`).join('')}</div>`;
  const courseLibrary=renderRead;
  function render(){
    stop();
    if(tab==='Music'){SongRoom.home();return}
    SongRoom.stop();
    if(tab==='Five'&&round){$('view').innerHTML=fiveMarkup();return}
    if(tab==='Radio'||tab==='Call'){
      $('view').innerHTML=tab==='Radio'?station():callScreen();return;
    }
    if(tab==='Route'){
      $('view').innerHTML='<div class="ink ink-library">'+itinerary()+'</div>';return;
    }
    if(tab==='Course texts'){
      courseLibrary();
      $('view').insertAdjacentHTML('afterbegin','<div class="ink ink-before">'+tabs()+'</div>');return;
    }
    const d=desk();
    $('view').innerHTML=`<section class="ink ink-library"><div class="ink-head"><h1>Reading room</h1><span>${d.done.length} / ${stories.length} read</span></div>
      ${tabs()}
      ${tab==='My words'?SongRoom.wordPanel()+bank():`${SongRoom.banner()}<div class="fm-series"><button class="rail-mini fm-mini" onclick="ChineseStories.library('Radio')"><span>${antenna} Audio drama</span><strong>Midnight Radio</strong><small>${totalTapes()} of 24 endings ${icon('arrow')}</small></button>${selectRoute()}</div><div class="ink-find">${icon('search')}<input type="search" value="${esc(query)}" aria-label="Search stories" placeholder="Search English, 汉字 or pinyin" oninput="ChineseStories.search(this.value)"><button aria-label="Random unread story" onclick="ChineseStories.random()">Surprise me</button></div>
      <div class="ink-filters" role="group" aria-label="Story filters">${['All','New','Saved','Unread',1,2,3,4].map(t=>`<button aria-pressed="${filter===t}" onclick="ChineseStories.filter('${t}',this)">${typeof t==='number'?'Level '+t:t}</button>`).join('')}</div>
      ${passport()}<div id="ink-results">${matches()}</div>`}</section>`;
  }
  const fold = s => s.toLowerCase().normalize('NFD').replace(/u\u0308/g,'v').replace(/[\u0300-\u036f\s’']/g,'');
  function pool(){
    const q=fold(query),d=desk();
    const list=stories.filter(s=>{
      if(filter==='New'&&s.art<9)return false;
      if(filter==='Saved'&&!d.pins.includes(s.id)||filter==='Unread'&&d.done.includes(s.id)||typeof filter==='number'&&s.level!==filter)return false;
      return !q||fold([s.title,s.zh,s.tw,themes[s.art],s.episode?'The Night Train 夜行列车 夜行列車':'',...s.lines.flatMap(([l,en])=>[en,plain(l),words(l).map(t=>lex.get(t)?.[0]||t).join(''),words(l).map(t=>lex.get(t)?.[1]||'').join('')])].join('|')).includes(q);
    });
    if(q)return list;
    // Interleave new scenes with the originals so adjacent covers vary.
    return list.sort((a,b)=>Number(b.id===d.last)-Number(a.id===d.last)||Number(stamped(a))-Number(stamped(b))||a.level-b.level||a.art%9-b.art%9||b.art-a.art);
  }
  function matches(){
    const list=pool();
    return `<p class="ink-info" role="status">${list.length} ${list.length===1?'story':'stories'}${typeof filter==='number'?' · '+levels[filter]:''}</p>`+
      (list.length?'<div class="ink-grid">'+list.map(card).join('')+'</div>':
      `<div class="ink-empty">${filter==='Saved'&&!query?'Bookmark a cover to keep it here.':'No matches for these filters.'}<button class="ink-action" onclick="ChineseStories.library('Stories',true)">Browse all stories</button></div>`);
  }
  function results(){$('ink-results').innerHTML=matches()}
  function setFilter(t,el){
    filter=Number(t)||t;
    el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));results();
  }
  function random(){
    const list=pool(),newOnes=list.filter(s=>!desk().done.includes(s.id));
    if(!list.length)return toast('Clear your search or try another level.');
    const source=newOnes.length?newOnes:list;openStory(source[Math.floor(Math.random()*source.length)].id);
  }
  function openStory(id,line){
    const s=byID.get(id);if(!s)return;
    stop();stopReadingAudio();labStop();inkStop();run=null;
    if(currentView!=='reader'||!byID.has(activeReading))rememberPage('reader',true);
    if(currentView==='home'){tab=s.episode?'Route':'Stories';query='';filter='All'}
    const d=desk();d.last=id;d.pos[id]=line??(d.done.includes(id)?0:d.pos[id]??0);
    activeReading=id;currentView='reader';save();chrome();reader(id);
    window.scrollTo({top:0,behavior:'instant'});
    if(d.pos[id]&&!d.focus)reveal(d.pos[id]);
  }
  const current = () => currentView==='reader'&&byID.get(activeReading);
  const pos = s => desk().pos[s.id]??0;
  function reveal(i){$('ink-line-'+i)?.scrollIntoView?.({block:'center'})}
  function typeset(line,i,pinyin,sourceId){
    // Bind opening and closing punctuation to a word so a line never starts with a comma.
    const tokens=words(line),parts=[];
    let prefix='';
    for(let j=0;j<tokens.length;j++){
      const w=tokens[j];
      if(!lex.has(w)){prefix+=w;continue}
      let end='';
      while(j+1<tokens.length&&!lex.has(tokens[j+1])&&tokens[j+1]!=='“')end+=tokens[++j];
      const token=`<button class="ink-token" data-word="${w}" data-saved="${has(w)}" onclick="ChineseStories.${sourceId?"fmWord('"+w+"','"+sourceId+"',"+i+")":"lookup('"+w+"',"+i+",this)"}">${pinyin?`<ruby>${zh(w)}<rt>${lex.get(w)[1]}</rt></ruby>`:zh(w)}</button>`;
      parts.push(prefix||end?`<span class="ink-phrase">${prefix}${token}${end}</span>`:token);
      prefix='';
    }
    return parts.join('')+prefix;
  }
  function sentence(s,i){
    const [line,en]=s.lines[i],d=desk();
    return `<div class="ink-line" id="ink-line-${i}" data-current="${pos(s)===i}">
      <button class="ink-audio" aria-label="Listen to sentence ${i+1}" onclick="ChineseStories.play(${i})">${icon('sound')}</button>
      <div><div class="ink-zh" lang="zh">${typeset(line,i,d.pinyin)}</div>
      ${d.english?`<p>${esc(en)}</p>`:''}</div></div>`;
  }
  function body(s){
    const d=desk(),i=pos(s),last=i===s.lines.length-1;
    return `<div class="rail-lines" aria-label="Go to a line">${s.lines.map((_,n)=>`<button aria-label="Line ${n+1}" aria-current="${n===i?'step':'false'}" onclick="ChineseStories.jump(${n})"></button>`).join('')}</div><div class="ink-lines" style="--ink-size:${state.settings.size}px">${d.focus?sentence(s,i):s.lines.map((_,j)=>sentence(s,j)).join('')}</div>
      <div class="ink-foot">${d.focus?`<button class="ink-btn" ${i?'':'disabled'} onclick="ChineseStories.move(-1)">Previous</button><span>${i+1} / ${s.lines.length}</span>`:''}
      ${!d.focus||last?`<button class="ink-action" onclick="ChineseStories.check()">Check understanding ${icon('arrow')}</button>`:`<button class="ink-action" onclick="ChineseStories.move(1)">Next ${icon('arrow')}</button>`}</div>`;
  }
  function reader(id){
    const s=byID.get(id),d=desk();
    $('view').innerHTML=`<article class="ink ink-reader" onkeydown="ChineseStories.readerKey(event)"><div class="rail-reader-nav"><button class="ink-link" onclick="ChineseStories.library('${s.episode?'Route':'Stories'}')">${icon('back')} ${s.episode?'Episode route':'Stories'}</button>
      <button class="ink-link" onclick="ChineseStories.earTraining()">${phones} Listen &amp; match</button></div>
      <div class="ink-banner">${art(s)}${pin(s)}<div><small>${s.episode?'Part '+code(s.episode)+' / 09 · ':''}Level ${s.level} &nbsp; · &nbsp; ${count(s)} characters</small><h1 lang="zh">${title(s)}</h1><span>${esc(s.title)}</span></div></div>
      <div class="reading-spread"><div id="ink-page"><div class="ink-controls">
      <button class="ink-btn" id="ink-play" onclick="ChineseStories.play()">${icon('sound')} Listen</button>
      ${[['pinyin','Pinyin'],['english','English'],['focus','Focus']].map(([k,l])=>`<button class="ink-btn" aria-pressed="${d[k]}" title="${k==='focus'?'Read one line at a time':l}" onclick="ChineseStories.toggle('${k}',this)">${l}</button>`).join('')}
      <button class="ink-btn" aria-label="Change text size" onclick="ChineseStories.size()">Aa</button></div>
      <p class="ink-info">Tap any word to hear it, see its meaning or save it.</p>
      <div id="ink-body">${body(s)}</div></div><aside class="line-guide" id="line-guide" aria-label="Story dictionary" aria-live="polite">${lineGuide(s)}</aside></div></article>`;
  }
  function redraw(){const s=current();if(s&&$('ink-body')){$('ink-body').innerHTML=body(s);restoreGuide()}}
  function toggle(k,btn){
    stop();const d=desk();d[k]=!d[k];btn.setAttribute('aria-pressed',String(d[k]));save();redraw();
  }
  function size(){const sizes=[23,27,32];setSetting('size',sizes[(sizes.indexOf(state.settings.size)+1)%3]);redraw()}
  function jump(i){
    const s=current();if(!s||!s.lines[i])return;
    move(i-pos(s));reveal(i);focusLine(i);
  }
  function move(n){
    stop();const s=current(),i=pos(s)+n;if(!s.lines[i])return;desk().pos[s.id]=i;save();redraw();if(desk().focus)focusLine(i);
  }
  function stop(){
    if(!listening)return;
    listening=null;resetMonitor();studioSpeechToken++;window.speechSynthesis?.cancel();studioSpeechPhase='idle';studioSpeaking='';
    if($('ink-play'))$('ink-play').innerHTML=icon('sound')+' Listen';
  }
  function play(single){
    const was=listening;stop();if(was&&single==null)return;
    const s=current();if(!s)return;
    const ticket=listening={};
    const next=i=>{
      if(ticket!==listening||current()!==s)return;
      if(!s.lines[i])return stop();
      desk().pos[s.id]=i;save();redraw();
      $('ink-play').textContent='Stop';
      if(single==null&&!desk().focus)reveal(i);
      speak(lineText(s.lines[i][0]),undefined,{kind:'reading',onEnd:()=>{if(ticket===listening)single==null?next(i+1):stop()},onError:()=>{if(ticket===listening)stop()}});
    };
    next(single??(pos(s)===s.lines.length-1?0:pos(s)));
  }
  // The dictionary follows the current line. On narrow screens it reuses
  // the app's modal so VoiceOver, Escape and focus return work consistently.
  function lineGuide(s){
    const i=pos(s),keys=[...new Set(words(s.lines[i][0]).filter(w=>lex.has(w)))];
    return `<div class="line-label"><strong>Line ${i+1} of ${s.lines.length}</strong>
      <button aria-label="Previous sentence" onclick="ChineseStories.jump(${i-1})" ${i===0?'disabled':''}>${icon('back')}</button>
      <button aria-label="Next sentence" onclick="ChineseStories.jump(${i+1})" ${i===s.lines.length-1?'disabled':''}>${icon('arrow')}</button></div>
      <p>Choose a word to look it up.</p>
      <div class="line-words">${keys.map(w=>`<button lang="zh" onclick="ChineseStories.lookup('${w}',${i},this)" data-saved="${has(w)}">${zh(w)}</button>`).join('')}</div>
      <small><kbd>←</kbd> <kbd>→</kbd> Move between sentences</small>`;
  }
  function restoreGuide(focus=false){
    const s=current(),panel=$('line-guide');if(!s||!panel)return;
    panel.innerHTML=lineGuide(s);panel.scrollTop=0;
    document.querySelectorAll('.ink-token[data-selected]').forEach(el=>el.removeAttribute('data-selected'));
    if(focus)document.querySelector('#ink-line-'+pos(s)+' .ink-token')?.focus();
  }
  function readerKey(e){
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.isComposing||$('overlay').innerHTML||run||!current())return;
    if(e.key==='Escape'&&document.querySelector('#line-guide .ink-definition')){
      e.preventDefault();restoreGuide(true);return;
    }
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target?.closest?.('input,select,textarea,[contenteditable=true]'))return;
    const n=pos(current())+(e.key==='ArrowLeft'?-1:1);
    if(!current().lines[n])return;
    e.preventDefault();jump(n);focusLine(n);
  }
  function focusLine(i){
    document.querySelector('#ink-line-'+i+' .ink-audio')?.focus({preventScroll:true});
  }
  function lookup(w,i,el){
    stop();const s=current();if(!s||!s.lines[i]||!lex.has(w))return;
    desk().pos[s.id]=i;save();
    document.querySelectorAll('.rail-lines button').forEach((el,n)=>el.setAttribute('aria-current',n===i?'step':'false'));
    document.querySelectorAll('.ink-line').forEach(el=>el.dataset.current=String(el.id==='ink-line-'+i));
    const [,py,en]=lex.get(w);
    personalMarkAssistance(plain(w));
    const content=`<section class="ink ink-definition"><h2 lang="zh">${zh(w)}</h2><strong>${esc(py)}</strong><p>${esc(en)}</p>
      <div class="ink-controls"><button class="ink-btn" onclick="speak('${zh(w)}')">${icon('sound')} Listen</button>
      <button class="ink-action" onclick="ChineseStories.saveWord('${w}',${i},this)">${has(w)?'Remove word':'Save word'}</button></div>
      <div class="ink-example" lang="zh">${highlight(s.lines[i][0],w)}</div><p>${esc(s.lines[i][1])}</p>
      ${example(w,s.id)}${[...new Set(plain(w))].filter(c=>cardByChar[c]).map(c=>`<button class="ink-btn" onclick="openStudyCharacter('${c}')">Study ${text(c)} ${icon('arrow')}</button>`).join('')}</section>`;
    const panel=$('line-guide');
    if(!panel||!window.matchMedia?.('(min-width: 1100px)').matches){studyModal(content);return}
    const keyboard=panel.contains(el)||(window.CSS?.supports?.('selector(:focus-visible)')&&el?.matches?.(':focus-visible'));
    document.querySelectorAll('.ink-token[data-selected]').forEach(t=>t.removeAttribute('data-selected'));
    document.querySelectorAll('#ink-line-'+i+' .ink-token').forEach(t=>{if(t.dataset.word===w)t.dataset.selected='true'});
    panel.innerHTML=`<div class="line-label"><strong>Word details</strong><button aria-label="Close details" onclick="ChineseStories.restoreGuide(true)">${icon('close')}</button></div>`+content;
    panel.scrollTop=0;
    if(keyboard)panel.querySelector('button')?.focus({preventScroll:true});
  }
  function saveWord(w,i,el,id){
    const d=desk(),remove=has(w);
    if(remove){d.saved=d.saved.filter(([key])=>key!==w);delete d.schedule[w]}
    else d.saved.unshift([w,id||current().id,i]);
    save();
    if(el){el.textContent=remove?'Save word':'Remove word';
      document.querySelectorAll('.ink-token').forEach(b=>{if(b.dataset.word===w)b.dataset.saved=String(!remove)})}
    else render();
    toast(remove?'Removed from My words':'Saved to My words');
  }
  function bank(){
    const list=desk().saved;
    if(!list.length&&desk().music.words.length)return "";
    if(!list.length)return '<div class="ink-empty">'+book+'Tap a word in a story and choose Save word to practice it here.<button class="ink-action" onclick="ChineseStories.library(\'Stories\',true)">Find a story</button></div>';
    return `<div id="ink-page">${echoCard()}<div class="ink-head"><h2>My words</h2><button class="ink-link" onclick="ChineseStories.earTraining(true)">${phones} Listen &amp; match</button><button class="ink-action" onclick="ChineseStories.drill()">Practice ${Math.min(list.length,10)} ${icon('arrow')}</button></div>
      ${list.map(([w,id,i])=>`<div class="ink-wordrow"><button class="ink-btn" aria-label="Listen to ${zh(w)}" onclick="speak('${zh(w)}')">${icon('sound')}</button>
        <button class="ink-context" onclick="ChineseStories.source('${w}','${id}',${i})"><strong lang="zh">${zh(w)}</strong> ${lex.get(w)[1]} · ${esc(lex.get(w)[2])}<small>${esc(sources.get(id).title)} ↗</small></button>
        <button class="ink-btn" aria-label="Remove ${zh(w)}" onclick="ChineseStories.saveWord('${w}')">${icon('close')}</button></div>`).join('')}</div>`;
  }
  // A short sound-to-print round. Use words in the current passage or saved words,
  // with distractors of similar length. Recognition here never grants course XP.
  function earTraining(saved=false){
    stop();
    const s=current(),list=saved?desk().saved:s?.lines.flatMap(([line],i)=>words(line).filter(k=>lex.has(k)).map(w=>[w,s.id,i]));
    if(!list?.length)return;
    const items=new Map();
    for(const row of list)if(!items.has(plain(row[0])))items.set(plain(row[0]),row);
    const choices=[...lex.keys()].filter(w=>!w.includes('¹'));
    const pool=shuffle([...items.values()]).sort((a,b)=>Number(plain(a[0]).length===1)-Number(plain(b[0]).length===1));
    const questions=pool.slice(0,saved?10:5).map(([w,id,i])=>{
      const [,py,meaning]=lex.get(w),correct=zh(w);
      const otherSounds=shuffle(choices.filter(k=>lex.get(k)[1].toLowerCase()!==py.toLowerCase()).map(zh).filter(v=>v!==correct));
      const similar=otherSounds.filter(v=>v.length===correct.length);
      const options=[...new Set([...similar,...otherSounds])].slice(0,2);
      return {w,i,s:sources.get(id),sound:true,correct,meaning,options:shuffle([correct,...options])};
    });
    begin(questions,null,saved?'saved':'passage');hear();
  }
  function hear(){
    const quiz=run,t=quiz?.list[quiz.at];
    if(!t?.sound||!$('rail-play'))return;
    stop();
    const token=listening={};
    const finish=()=>{
      if(token!==listening)return;
      listening=null;
      $('rail-play')?.classList.remove('playing');
    };
    const fallback=()=>{
      if(token!==listening)return;
      finish();
      if(run===quiz&&$('rail-gloss'))$('rail-gloss').open=true;
    };
    $('rail-play').classList.add('playing');
    const ok=speak(zh(t.w),undefined,{kind:'reading',onEnd:finish,onError:fallback});
    if(ok===false)fallback();
  }
  function soundPrompt(t){
    return `<h2>Which word did you hear?</h2>
      <button class="rail-play" id="rail-play" onclick="ChineseStories.hear()">${phones}
        <span aria-hidden="true">${[8,16,24,13,28,21,10,18,30,16,8,13,22,17,7].map((h,i)=>`<i style="height:${h}px;animation-delay:-${i*70}ms"></i>`).join('')}</span> Replay</button>
      <details id="rail-gloss"><summary>Meaning hint</summary>${esc(t.meaning)}</details>`;
  }
  function drill(){
    const deck=shuffle([...desk().saved]).slice(0,10),choices=[...lex.keys()];
    if(!deck.length)return;
    begin(deck.map(([w,id,i])=>{
      const answer=lex.get(w)[2],others=shuffle(choices.filter(k=>lex.get(k)[2]!==answer));
      return {s:sources.get(id),i,q:zh(w),correct:answer,options:shuffle([answer,...[...new Set(others.map(k=>lex.get(k)[2]))].slice(0,2)]),w};
    }),null);
  }
  function check(){
    const s=current();if(!s)return;
    stop();begin(s.check.map(([i,q,a,b,c])=>({s,i,q,correct:a,options:shuffle([a,b,c])})),s);
  }
  function begin(list,story,mode=null){
    run={list,story,mode,at:0,right:0,chosen:null};paint();
    $('ink-page').scrollIntoView?.({block:'start'});
  }
  function paint(){
    const {list,story,at,right,chosen}=run,t=list[at],hit=chosen===t?.correct;
    const context=run.mode==='context'||run.mode==='story-context';
    const listeningRound=Boolean(run.mode)&&!context,fromPassage=run.mode==='passage'||run.mode==='story-context';
    const leave=fromPassage?'ChineseStories.returnToText()':story?'ChineseStories.reread()':"ChineseStories.library('My words')";
    const back=`<button class="ink-link" onclick="${leave}">${icon('back')} ${fromPassage?'Back to story':story?'Read again':'My words'}</button>`;
    let html='';
    if(!t){
      const perfect=right===list.length;
      if(story&&perfect&&!desk().done.includes(story.id)){desk().done.push(story.id);save()}
      const next=story&&(story.episode?series[story.episode]:stories.find(s=>!s.episode&&!stamped(s)&&s.id!==story.id&&s.level===story.level));
      html=`<div class="ink-finish"><b lang="zh">${perfect?(story?(story.episode?unlock(story):seals[story.art]):'好'):text('练')}</b><h2>${right} / ${list.length} correct</h2><p>${perfect?(story?themes[story.art]+' · Level '+story.level+' stamp earned':'Practice complete'):'Try the missed answers again.'}</p>
        ${story?.episode&&perfect?ticket():''}
        ${story&&perfect?`<button class="ink-link" onclick="ChineseStories.contextRound(true)">${phones} Practice in context</button>`:''}
        <button class="ink-action" onclick="${!perfect?(story?'ChineseStories.check()':'ChineseStories.retry()'):next?"ChineseStories.open('"+next.id+"')":story?(story.episode?"ChineseStories.library('Route')":"ChineseStories.library('Stories')"):listeningRound?'ChineseStories.earTraining('+(!fromPassage)+')':context?'ChineseStories.contextRound('+fromPassage+')':'ChineseStories.drill()'}">${perfect?(story?(story.episode?(next?'Next episode':'View route'):(next?'Next story':'All stories')):'Practice again'):'Try again'} ${icon('arrow')}</button></div>`;
    }else{
      html=`<p class="ink-info">${story?'Story check':context?'In context':listeningRound?'Listen &amp; match':'Word practice'} · ${at+1} of ${list.length}</p>
        ${context?contextPrompt(t,chosen):listeningRound?soundPrompt(t):`<h2 ${t.w?'lang="zh"':''}>${esc(t.q)}</h2>`}
        ${t.options.map((opt,i)=>`<button class="ink-option" ${listeningRound||context?'lang="zh"':''} ${chosen!==null?'disabled':''} data-mark="${chosen===null?'':opt===t.correct?'right':opt===chosen?'wrong':''}" onclick="ChineseStories.answer(${i})">${chosen===null?'':opt===t.correct?'✓ ':opt===chosen?'✕ ':''}${esc(opt)}</button>`).join('')}
        ${chosen===null?'':`<div class="ink-proof" role="status"><b>${hit?'Correct':'Answer · '+esc(t.correct)}${t.w?' · '+lex.get(t.w)[1]:''}${listeningRound?' · '+esc(t.meaning):''}</b>
          <div lang="zh">${lineText(t.s.lines[t.i][0])}</div>${esc(t.s.lines[t.i][1])}</div>
          <button class="ink-action" onclick="ChineseStories.next()">${at===list.length-1?'Results':'Continue'} ${icon('arrow')}</button>`}`;
    }
    const guide=document.querySelector('.reading-spread .line-guide');if(guide)guide.hidden=true;
    $('ink-page').innerHTML='<div class="ink-quiz" tabindex="-1">'+back+html+'</div>';
    $('ink-page').querySelector('.ink-quiz')?.focus?.({preventScroll:true});
  }
  function answer(i){
    const t=run?.list[run.at];if(!t||run.chosen!==null||!t.options[i])return;
    stop();run.chosen=t.options[i];schedule(t,run.chosen===t.correct);if(run.chosen===t.correct)run.right++;else t.missed=true;paint();
  }
  function next(){if(!run?.chosen)return;stop();run.at++;run.chosen=null;paint();if(run.mode)hear();$('ink-page').scrollIntoView?.({block:'start'})}
  function retry(){begin(run.list.filter(t=>t.missed).map(t=>({...t,missed:false,options:shuffle(t.options)})),null,run.mode);run.retry=true;if(run.mode)hear()}
  return {validate,front,todayCard,quick,startFive,chooseFive,advanceFive,fiveKey,sayFive,restoreGuide,readerKey,tune,pref,revealText,playLine,respond,rewind,fmWord,source,signOff,contextRound,playContext,feature,jump,turnShelf,earTraining,hear,returnToText:()=>{stop();run=null;reader(activeReading);window.scrollTo({top:0})},book,shelf,library,render,reader,lookup,saveWord,play,stop,toggle,size,move,check,drill,answer,next,retry,random,
    pin:togglePin,open:openStory,filter:setFilter,search:q=>{query=q;results()},hasStory:id=>byID.has(id),
    reread:()=>{run=null;desk().pos[activeReading]=0;save();reader(activeReading);window.scrollTo({top:0})}};
})();

// Register the backup extension once its implementation exists. This also
// keeps the early migration independent of native browser globals.
const validateCourseDesk=rxValidate;
rxValidate=function(raw){
  const clean=validateCourseDesk(raw);
  clean.ink=ChineseStories.validate(raw?.ink);
  return clean;
};
rxDesk().ink=ChineseStories.validate(window.__inkDesk);
delete window.__inkDesk;
renderRead=ChineseStories.render;
const inkCourseReader=renderReader;
renderReader=function(id){return ChineseStories.hasStory(id)?ChineseStories.reader(id):inkCourseReader(id)};
const inkChrome=chrome;
chrome=function(...args){if(currentView!=='read')SongRoom.stop();ChineseStories.stop();return inkChrome(...args)};
const inkNav=mainNavigationMarkup;
mainNavigationMarkup=function(mobile=false){
  const markup=inkNav(mobile),reading=['read','reader'].includes(currentView);
  const entry=`<button type="button" class="${reading?'active ':''}ink-nav" ${reading?'aria-current="page"':''} onclick="ChineseStories.library('Stories')">${ChineseStories.book}<span>Read</span></button>`;
  const base=reading?markup.replace(/\bactive\b/g,'').replace(/ aria-current="page"/g,''):markup;
  if(mobile){
    const nav=base.replace(/<button[^>]*bx-nav-arcade[^>]*>[\s\S]*?<\/button>/,entry);
    return ['arcade','game'].includes(currentView)?nav.replace('class=" bx-nav-tools ', 'aria-current="page" class="active bx-nav-tools '):nav;
  }
  const action="ChineseStories.library('Stories')";
  if(typeof AX_PRIMARY!=='undefined'&&!AX_PRIMARY.includes(action))AX_PRIMARY.splice(2,0,action);
  return base.replace(/<button[^>]*scroll-nav-tab/,match=>entry+match);
};
