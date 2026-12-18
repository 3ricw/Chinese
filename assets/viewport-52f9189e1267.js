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
      if(row&&lines.clientHeight)lines.scrollTop=Math.max(0,row.offsetTop-Math.max(0,(lines.clientHeight-row.offsetHeight)*.38));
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
  function groupProgress(root){
    if(!root||root.querySelector('.progress-switch'))return;
    const tabs=document.createElement('div');
    tabs.className='progress-switch';
    tabs.setAttribute('role','group');
    tabs.setAttribute('aria-label','Progress details');
    const panels=[
      ['Overview','.bx-stats-top,.bx-stat-row'],
      ['Activity','.bx-stats-grid,.bx-quests'],
      ['Chapters','.bx-mastery'],
      ['Awards','.bx-ach-grid']
    ].map(([label,selector])=>{
      const content=[...root.children].filter(el=>el.matches(selector)||el.querySelector(selector));
      const button=document.createElement('button');
      button.textContent=label;
      button.type='button';
      const panel=document.createElement('section');
      panel.setAttribute('aria-label',label);
      panel.className='progress-section';
      panel.id='progress-'+label.toLowerCase();
      panel.append(...content);
      button.setAttribute('aria-controls',panel.id);
      tabs.append(button);
      root.append(panel);
      return {button,panel};
    });
    root.querySelector('.heading').after(tabs);
    function select(selected){
      for(const item of panels){
        item.button.setAttribute('aria-pressed',String(item===selected));
        item.panel.hidden=item!==selected;
      }
    }
    for(const item of panels)item.button.addEventListener('click',()=>select(item));
    select(panels[0]);
  }
  function foldOptional(el,label){
    if(!el||el.parentElement.classList.contains('pane-more'))return;
    const details=document.createElement('details'),summary=document.createElement('summary');
    details.className='pane-more';
    summary.textContent=label;
    el.before(details);
    details.append(summary,el);
  }
  // Keep Find outside the course switch's group. Both are rebuilt on a course change.
  const course=document.getElementById('course-selector'),side=document.getElementById('nav');
  function shortcuts(){
    if(course?.querySelector('.ax-course-seg')&&!course.querySelector('.desk-find')){
      const b=document.createElement('button');
      b.className='desk-find';
      b.type='button';
      b.innerHTML=icon('search')+'<span>Find</span>';
      b.setAttribute('aria-label','Quick find');
      b.title='Find characters, readings or activities';
      b.addEventListener('click',()=>openQuickLookup());
      course.append(b);
    }
    const music=side?.querySelector('.desk-music'),read=side?.querySelector('.ink-nav');
    if(music&&read){
      const active=['player','finder','mix','words'].includes(body.dataset.pane);
      const reading=['read','reader'].includes(body.dataset.view)&&!active;
      for(const [item,selected] of [[music,active],[read,reading]]){
        item.classList.toggle('active',selected);
        if(selected)item.setAttribute('aria-current','page');
        else item.removeAttribute('aria-current');
      }
    }
  }
  const navigation=new MutationObserver(shortcuts);
  if(course)navigation.observe(course,{childList:true});
  if(side)navigation.observe(side,{childList:true});
  shortcuts();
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
      shortcuts();
      // Chapters are available for classroom study alongside the level map.
      if(key==='learn'){
        const heading=view.querySelector('.flow-course .heading h1');
        if(heading&&heading.textContent==='Your course')heading.textContent='Textbook chapters';
      }
      if(key==='stats')groupProgress(view.querySelector('.bx-stats'));
      if(key==='lab'&&view.querySelector('.lab-paths')){
        view.querySelector('.lab-page')?.classList.add('pane-paths');
        foldOptional(view.querySelector('.lab-recommend'),'Suggested practice');
      }
      if(key==='arcade')foldOptional(view.querySelector('.bx-arcade-layout>.bx-quests'),'Daily quests');
      if(key==='read')foldOptional(view.querySelector('.rx-reading-discover'),'Recommended readings');
      size();
    }
    if(restore!=null){
      if(restore.progressTab){
        const panel=document.getElementById(restore.progressTab);
        if(panel)view.querySelector('.progress-switch [aria-controls="'+panel.id+'"]')?.click();
      }
      view.scrollTop=restore.paneTop||0;
      const list=view.querySelector(listSelector);
      if(list)list.scrollTop=restore.listTop||0;
      restore=null;
    }
  }
  const observer=new MutationObserver(sync);
  observer.observe(view,{childList:true});
  observer.observe(body,{attributes:true,attributeFilter:['class','data-view']});
  window.addEventListener('resize',size,{passive:true});
  // Back returns to the same place in a long list.
  const snapshot=pageSnapshot,back=restorePage;
  const listSelector='.course-roadmap,#ink-results,#dictionary-results,#ink-body,.progress-section:not([hidden])';
  pageSnapshot=function(...args){return {...snapshot(...args),paneTop:view.scrollTop,listTop:view.querySelector(listSelector)?.scrollTop,progressTab:view.querySelector('.progress-switch [aria-pressed=true]')?.getAttribute('aria-controls')}};
  restorePage=function(p,...args){
    const value=back(p,...args);
    restore=p||{};
    queueMicrotask(sync);
    return value;
  };
  sync();
  view.addEventListener('toggle',e=>{
    const el=e.target;
    if(el.tagName!=='DETAILS'||el.closest('[data-restoring]'))return;
    // On short displays the translation may extend below its disclosure.
    const preview=el.closest('#story-preview .preview-copy');
    if(preview){
      requestAnimationFrame(()=>{
        if(preview.isConnected)preview.scrollTop=el.open?preview.scrollHeight:0;
      });
      return;
    }
    if(!el.open)return;
    const container=el.closest('.song-deck,.song-finder,.home-options,.path-more,.course-roadmap,.flow-settings-panels,.pane-more');
    if(!container)return;
    requestAnimationFrame(()=>{
      if(!el.open||!el.isConnected)return;
      const box=el.getBoundingClientRect(),pane=view.getBoundingClientRect();
      const edge=container.matches('.song-deck,.course-roadmap')?Math.min(pane.bottom,container.getBoundingClientRect().bottom):pane.bottom;
      if(box.top<pane.top||box.bottom>edge)el.scrollIntoView({block:box.height>edge-pane.top?'start':'nearest'});
    });
  },true);
})();
