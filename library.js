import {paint} from './posters.js';
const $=id=>document.getElementById(id);
const heart='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21S2 15 2 8.7C2 2.8 9 1.5 12 6.4 15 1.5 22 2.8 22 8.7 22 15 12 21 12 21Z"/></svg>';
const key='memeslot:saved';
export function library(templates,{choose,stop,locked}){
  const main=document.querySelector('main'),homeTitle=document.title;
  let saved=new Set(),filter='all',current,timer,scroll=0;
  try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
  const cards=new Map();
  function toast(text){
    clearTimeout(timer);
    $('toast').textContent=text;$('toast').hidden=false;
    timer=setTimeout(()=>$('toast').hidden=true,2200);
  }
  function update(){
    let count=0;
    for(const t of templates){
      const card=cards.get(t.id),marked=saved.has(t.id);
      card.hidden=!(filter==='all'||(filter==='saved'?marked:filter===(t.vertical?'portrait':'landscape')));
      if(!card.hidden)count++;
      const fav=card.querySelector('.fav');
      fav.setAttribute('aria-pressed',String(marked));
      fav.setAttribute('aria-label',(marked?'取消收藏':'收藏')+t.name);
    }
    $('total').textContent=`${count} 款模板`;
    $('empty').hidden=count!==0;
    if(current){
      const marked=saved.has(current.id);
      $('star').textContent=marked?'♥ 已收藏':'♡ 收藏';
      $('star').setAttribute('aria-pressed',String(marked));
    }
  }
  function toggle(id){
    if(saved.has(id))saved.delete(id);else saved.add(id);
    update();
    try{localStorage.setItem(key,JSON.stringify([...saved]))}
    catch{toast('此瀏覽器只會在本次保留收藏')}
  }
  const link=t=>new URL(t?`?style=${t.id}`:location.pathname,location.href);
  function route(){
    if(locked()){
      history.pushState(null,'',link(current));toast('請等目前的處理完成');return;
    }
    stop();
    const id=new URL(location.href).searchParams.get('style');
    current=templates.find(t=>t.id===id);
    main.hidden=$('bar').hidden=!current;
    $('library').hidden=!!current;
    if(current)choose(current);else document.title=homeTitle;
    update();
    window.scrollTo(0,current?0:scroll);
  }
  history.scrollRestoration='manual';
  window.addEventListener('popstate',route);
  $('back').onclick=$('home').onclick=()=>{
    if(!current){window.scrollTo(0,0);return}
    if(history.state?.fromLibrary)history.back();
    else {history.pushState(null,'',link());route()}
  };
  $('star').onclick=()=>toggle(current.id);
  $('copy').onclick=async()=>{
    const url=link(current).href;
    try{await navigator.clipboard.writeText(url);toast('已複製模板連結')}
    catch{window.prompt('複製模板連結',url)}
  };
  $('help').onclick=()=>{stop();$('guide').showModal()};
  $('closeGuide').onclick=()=>$('guide').close();
  for(const button of $('filters').children){
    button.onclick=()=>{
      filter=button.dataset.filter;
      for(const b of $('filters').children)b.setAttribute('aria-pressed',String(button===b));
      update();
    };
  }
  for(const t of templates){
    const card=document.createElement('article');
    card.className='card';card.dataset.id=t.id;
    card.innerHTML=`<button class="open" aria-label="開啟${t.name}">
      <span class="cover"><canvas width="800" height="600" aria-hidden="true"></canvas></span>
      <span class="info"><b>${t.name}</b><i>${t.title}</i></span>
      <span class="meta">${t.vertical?'9:16':'16:9'} · ${t.id==='months'?'需':'建議'} ${t.count} 張 · ${+t.length.toFixed(1)} 秒</span>
      </button><button class="fav">${heart}</button>`;
    card.querySelector('.open').onclick=()=>{
      scroll=window.scrollY;history.pushState({fromLibrary:true},'',link(t));route();
    };
    card.querySelector('.fav').onclick=()=>toggle(t.id);
    paint(card.querySelector('canvas'),t.id);
    cards.set(t.id,card);
    $('templates').append(card);
  }
  route();
}
