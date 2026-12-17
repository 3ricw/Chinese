// Keep the window stable. Re-measure when browser controls, the keyboard,
// the safe area or the number of visible navigation bars changes.
(()=>{
  if(typeof ResizeObserver!=='function'||typeof MutationObserver!=='function')return;
  const view=document.getElementById('view'),nav=document.getElementById('mobile-nav'),body=document.body;
  if(!view||!nav)return;
  // A first visit to Settings starts with all sections available.
  if(typeof flowSettingsOpen!=='undefined')flowSettingsOpen.delete('appearance');
  let previous=null,route='',restore=null,lines;
  function size(){
    const bottom=nav.offsetHeight;
    body.style.setProperty('--dock-gap',bottom?bottom+15+'px':'8px');
    const h=view.clientHeight;
    const density=h<445?'mini':h<565?'tight':h<720?'compact':'full';
    if(view.dataset.density!==density)view.dataset.density=density;
    view.style.setProperty('--room',Math.floor(h)+'px');
    if(lines?.isConnected&&document.getElementById('song-follow')?.getAttribute('aria-pressed')==='true'){
      const row=lines.querySelector('[aria-current=true]');
      if(row&&lines.clientHeight)lines.scrollTop=Math.max(0,row.offsetTop-(lines.clientHeight-row.offsetHeight)*.38);
    }
  }
  const resize=new ResizeObserver(size);
  resize.observe(nav);resize.observe(view);
  const pages=[
    ['#song-player','player'],['.song-finder','finder'],['.mix-library','mix'],
    ['#song-bank','words'],['.peak-screen','five'],['.ink-reader','story'],
    ['#ink-results','books'],['.ink-library','library'],['.fm-studio','radio'],['.ln-round,.ln-finish','lane'],
    ['.jy-session','trail']
  ];
  function sync(){
    const standalone=body.classList.contains('practice-focus')||body.classList.contains('feed-focus')||body.classList.contains('cw-practice-page');
    const key=pages.find(([sel])=>view.querySelector(sel))?.[1]||body.dataset.view||'page';
    if(standalone)delete body.dataset.pane;
    else if(body.dataset.pane!==key)body.dataset.pane=key;
    const next=document.getElementById('song-lines');
    if(lines!==next){
      if(lines)resize.unobserve(lines);
      if(next)resize.observe(next);
      lines=next;
    }
    if(route!==key||previous!==view.firstElementChild){
      const reset=route!==key||['player','finder','mix','lane','trail','story','five','chapter'].includes(key);
      previous=view.firstElementChild;route=key;
      if(reset)view.scrollTop=0;
      size();
    }
    if(restore!=null){view.scrollTop=restore;restore=null}
  }
  const observer=new MutationObserver(sync);
  observer.observe(view,{childList:true});
  observer.observe(body,{attributes:true,attributeFilter:['class','data-view']});
  sync();
  window.addEventListener('resize',size,{passive:true});
  // Back returns to the same place in a long list.
  const snapshot=pageSnapshot,back=restorePage;
  pageSnapshot=function(...args){return {...snapshot(...args),paneTop:view.scrollTop}};
  restorePage=function(p,...args){
    const value=back(p,...args);
    restore=p?.paneTop||0;
    queueMicrotask(sync);
    return value;
  };
  view.addEventListener('toggle',e=>{
    const el=e.target;
    if(el.tagName!=='DETAILS'||!el.open)return;
    const container=el.closest('.song-deck,.song-finder,.home-options,.course-roadmap,.flow-settings-panels');
    if(!container)return;
    requestAnimationFrame(()=>{
      if(!el.open||!el.isConnected)return;
      const box=el.getBoundingClientRect(),pane=view.getBoundingClientRect();
      const edge=container.matches('.song-deck,.course-roadmap')?Math.min(pane.bottom,container.getBoundingClientRect().bottom):pane.bottom;
      if(box.top<pane.top||box.bottom>edge)el.scrollIntoView({block:box.height>edge-pane.top?'start':'nearest'});
    });
  },true);
})();
