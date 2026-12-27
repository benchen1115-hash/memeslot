import {reels,createReels} from './portraits.js';
import {album,drawAlbum} from './album.js';
import {months,drawMonths,monthAt,moment} from './months.js';
const requested=new URLSearchParams(location.search).get('style');
const $ = id => document.getElementById(id);
const canvas = document.querySelector('#screen canvas'), g = canvas.getContext('2d');
const palette=['#d5c3aa','#c69c84','#20a84a','#900010','#030ea8','#8abcc5','#a55120','#675439','#16241d','#b797bc','#e2e216','#c30056'];
const monthly=requested===months.id;
const templates=monthly?[months]:requested==='mixtape'?[album]:[
  {id:'recap',name:'年度回顧',title:'2026 Recap',count:35,lead:10.7,length:856/30,
   desc:'用照片換掉色塊，讓今年的回憶和電影製作名單一起播放。'},
  {id:'postcard',name:'旅行明信片',title:'Bon Voyage',count:12,lead:3,length:21,
   desc:'風景照一張張疊上桌面，最後定格在你寫的明信片上。建議使用橫式照片。',song:'Sunset Lover — Petit Biscuit'},
  ...reels
];
let template=templates[0], demo=[];
const photos=[];
const slots=Array(6).fill(null);
let targetSlot=-1;
const startMonth=()=>Number($('firstMonth').value);
for(let m=1;m<=12;m++)$('firstMonth').add(new Option(`${m} 月`,m));
$('firstMonth').value='7';
let selected = -1, time = 0, playing = false, busy = false;
let audio, custom, source, start, raf, recorder, stream, result, previousMusic = 'none';
const items = () => monthly?demo.map((d,i)=>slots[i]||d):photos.length ? photos : demo;
const duration = () => template.length;
// Frame boundaries measured at 30 fps, including the end sentinel.
const frames=[321,337,352,367,382,397,413,428,443,458,474,489,504,520,535,550,565,581,596,611,626,642,656,672,687,703,718,733,748,764,779,794,809,825,840,856];
function cut(index){
  const n=items().length;
  if(template===album)return duration()*Math.floor(index/3)/Math.ceil(n/3);
  if(template.id==='triptych'){
    if(index===n)return duration();
    const page=Math.floor(index/3), span=duration()/Math.ceil(n/3);
    return span*(page+[0,.19,.38][index%3]);
  }
  if(template.id!=='recap')return template.lead+(duration()-template.lead)*index/n;
  return n<=35?frames[Math.round(index*35/n)]/30:(321+Math.round(index*535/n))/30;
}
const clamp = n => Math.max(0,Math.min(1,n));
const stamp = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const shade=g.createLinearGradient(620,0,1020,0);
shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000e');
function creditLines(){
  const lines=[];
  for(const line of $('credits').value.split('\n')){
    const title=line.startsWith('#');
    g.font=title?'bold 18px Arial':'15px Arial';
    const content=line.slice(title?1:0).replaceAll('{name}',()=>$('author').value).replaceAll('{thanks}',()=>$('ending').value);
    let row='';
    for(const char of content){
      if(g.measureText(row+char).width>375){lines.push({row,title});row=''}
      row+=char;
    }
    lines.push({row,title});
  }
  return lines;
}
let lines=creditLines();
function credits(){
  g.fillStyle=shade;g.fillRect(0,0,1280,720);
  const progress=clamp((time-cut(0))/(duration()-cut(0)));
  const y=726-progress*(530+lines.length*16);
  g.textAlign='center';
  lines.forEach(({row,title},i)=>{
    const base=y+i*16;
    if(base<0||base>740)return;
    g.font=title?'bold 18px Arial':'15px Arial';
    g.fillStyle=title?'#ffda65':'#fff';
    g.fillText(row,1074,base,380);
  });
}
function intro(){
  g.textAlign='left';
  if(time>=260/30){
    const step=[275,291,306].filter(f=>time>=f/30).length;
    g.fillStyle=step%2?'#f3efdb':'#000600';g.fillRect(0,0,1280,720);
    g.fillStyle=step%2?'#000':'#fff';
    g.font='900 350px Impact,Arial';
    for(let j=0;j<=step;j++)g.fillText('2026'[j],330+j*151,452,145);
    return;
  }
  g.fillStyle='#c30056';g.fillRect(0,0,1280,720);
  g.fillStyle='#fff3df';
  const day=Math.min(365,Math.floor(time<2?time*171:342+18*(time-2)));
  const year=String(Math.min(2026,Math.floor(time<2?2023*(time/2)**2.85:2023+(time-2)*4)));
  const roll=clamp((time-3.85)/.67);
  g.font='62px Arial';
  g.globalAlpha=1-roll;
  g.fillText(`${day}/365`,360,231);
  if(time>2.7)g.fillText('GOODBYE',644,231,260);
  g.globalAlpha=1;g.font='bold 316px Impact,Arial';
  for(let j=0;j<year.length;j++){
    const y=j===3?505-roll*315:505;
    g.save();g.beginPath();g.rect(330,237,660,288);g.clip();
    g.fillText(year[j],350+j*151,y,127);
    if(j===3&&roll>0)g.fillText('7',803,y+315,127);
    g.restore();
  }
  g.globalAlpha=clamp((time-4.9)*1.6);
  g.font='bold 60px Impact,Arial';g.fillText('W E L C O M E',360,226,428);
  g.font='bold 26px Arial';g.fillText('A NEW BEGINNING',360,550);
  g.globalAlpha=1;
}
function cover(img,x,y,w,h,z){
  const scale=Math.max(w/img.width,h/img.height)*z;
  g.save();
  g.beginPath();g.rect(x,y,w,h);g.clip();
  g.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
  g.restore();
}
function rect(color,x=0,y=0,w=1280,h=720){
  g.fillStyle=color;g.fillRect(x,y,w,h);
}
function type(text,x,y,font,color,width=1200){
  g.textAlign='center';g.fillStyle=color;g.font=font;g.fillText(text,x,y,width);
}
function shot(index,x,y,w,h,zoom=1){
  const list=items(),item=list[(index%list.length+list.length)%list.length];
  if(item.img)cover(item.img,x,y,w,h,zoom);
  else rect(item.color,x,y,w,h);
}
const ease=x=>1-(1-clamp(x))**3;
const portrait=createReels({g,rect,shot,items});
function sizeCanvas(){
  canvas.width=template.vertical?720:1280;
  canvas.height=template.vertical?1280:720;
}
function opening(){
  const p=time/template.lead;
  rect('#154b46');
  g.save();g.translate(640,360);g.rotate(-.055+.05*p);
  rect('#ffefd0',-518,-255,1036,510);
  g.strokeStyle='#b84429';g.lineWidth=4;g.setLineDash([19,11]);g.strokeRect(-492,-230,984,460);
  type('P O S T C A R D   /   0 1',0,-116,'bold 26px monospace','#b84429');
  type($('caption').value,0,43,'italic 151px Georgia','#154b46',890);
  type('寄 給 遠 方 的 你',0,154,'32px Arial','#154b46');
  g.restore();
}
function montage(i,p){
  const move=ease(p*3.5);
  rect('#154b46');
  for(let k=Math.max(0,i-2);k<=i;k++){
    const slide=k===i && i>0?1-move:0;
    g.save();g.translate(640+slide*1160,358-slide*140);g.rotate((k%2?1:-1)*(.046+slide*.3));
    g.shadowColor='#0006';g.shadowBlur=25;g.shadowOffsetY=11;
    rect('#fff2d6',-448,-290,896,580);
    g.shadowColor='transparent';
    shot(k,-424,-266,848,466,1+.035*(k===i?p:1));
    type('Nº '+String(k+1).padStart(2,'0'),-357,256,'22px monospace','#a44129');
    type($('caption').value,0,258,'italic 36px Georgia','#154b46',590);
    g.restore();
  }
}
function draw(){
  const list=items(), total=duration();
  if(!list.length)return;
  if(time<cut(0)){
    if(template.id==='recap')intro();
    else opening();
  }else{
    let i=0;
    while(i+1<list.length && time>=cut(i+1))i++;
    const {img,color}=list[i];
    if(monthly){
      drawMonths(g,list,time,startMonth(),$('monthLanguage').value);
    }else if(template===album){
      drawAlbum(g,items(),time/duration(),$('album').value.trim(),$('subtitle').value.trim());
    }else if(template.vertical){
      portrait(template,i,clamp((time-cut(i))/(cut(i+1)-cut(i))),time);
    }else if(template.id!=='recap'){
      montage(i,clamp((time-cut(i))/(cut(i+1)-cut(i))));
    }else if(img){
      cover(img,0,0,1280,720,1);
      if(img.width<img.height){
        g.fillStyle='#0009';g.fillRect(0,0,1280,720);
        const w=720*img.width/img.height;
        g.drawImage(img,(840-w)/2,0,w,720);
      }
    }else{g.fillStyle=color;g.fillRect(0,0,1280,720)}
    if(template.id==='recap')credits();
  }
  g.font='bold 20px Arial';g.textAlign='left';g.fillStyle='#ffffff88';g.fillText('MemeSlot',24,monthly?36:canvas.height-30);
  $('seek').value=time;
  $('clock').textContent=`${stamp(time)} / ${stamp(total)}`;
}
function invalidate(){
  if(result)URL.revokeObjectURL(result);
  result=null;$('again').hidden=true;$('notice').textContent='';
}
function monthPick(i){
  targetSlot=i;
  $('photos').multiple=i<0;
  $('photos').click();
}
function refreshMonths(){
  const count=slots.filter(Boolean).length;
  $('framing').hidden=true;
  $('badge').hidden=count===6;
  $('count').textContent=`已放入 ${count} / 6 張`;
  $('reset').hidden=!count;
  $('pick').textContent=count===6?'重新選取六張照片':'＋　選取照片';
  $('hint').textContent='依月份順序放入照片。點選色塊可指定月份，選取兩張照片可交換。';
  $('strip').classList.add('months');
  $('strip').replaceChildren();
  items().forEach(({url,color},i)=>{
    const b=document.createElement('button'),m=monthAt(startMonth(),i);
    b.style.backgroundImage=url?`url("${url}")`:'none';
    if(color)b.style.backgroundColor=color;
    b.innerHTML=`<b>${m}月</b>`;
    b.onclick=()=>{
      stop();
      if(!slots[i]){monthPick(i);return}
      if(selected>=0 && selected!==i){
        [slots[i],slots[selected]]=[slots[selected],slots[i]];
        refresh();return;
      }
      if(selected===i){refresh();return}
      selected=i;time=moment(i);b.classList.add('selected');
      $('hint').innerHTML=`${m} 月　<button>更換照片</button>　或點其他照片交換`;
      $('hint').querySelector('button').onclick=()=>monthPick(i);
      $('framing').hidden=false;
      for(const axis of ['fx','fy']){
        const input=$(axis);
        input.value=100*(slots[i][axis]??.5);
        input.oninput=()=>{stop();invalidate();slots[i][axis]=Number(input.value)/100;draw()};
      }
      draw();
    };
    $('strip').append(b);
  });
  draw();
}
$('overview').onclick=()=>{stop();time=0;draw()};
$('firstMonth').onchange=()=>refresh();
$('monthLanguage').onchange=()=>{invalidate();draw()};
function refresh(){
  stop();invalidate();time=0;selected=-1;
  $('seek').max=duration();
  if(monthly)return refreshMonths();
  $('badge').hidden=!!photos.length;
  $('count').textContent=photos.length?`已選 ${photos.length} / 80 張`:`建議 ${template.count} 張 · 最多 80 張`;
  $('strip').scrollLeft=0;
  $('reset').hidden=!photos.length;
  $('pick').textContent=photos.length?'＋　加入更多照片':'＋　一次選取照片';
  $('hint').textContent=photos.length?'點選兩張照片交換順序。':'按 ▶ 預覽示範，或點選照片跳到對應片段。';
  $('strip').replaceChildren();
  items().forEach(({url,color},i)=>{
    const b=document.createElement('button');
    if(color)b.style.backgroundColor=color;
    else b.style.backgroundImage=`url("${url}")`;
    b.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b>`;
    b.onclick=()=>{
      stop();
      if(selected>=0 && selected!==i && photos.length){
        [photos[i],photos[selected]]=[photos[selected],photos[i]];refresh();return;
      }
      $('strip').children[selected]?.classList.remove('selected');
      selected=i;b.classList.add('selected');
      time=template===album?cut(i):cut(i)+(cut(i+1)-cut(i))*(template.id==='still'?.77:.5);draw();
      if(photos.length){
        $('hint').innerHTML=`第 ${i+1} 張　<button>移除照片</button>　或選另一張交換位置`;
        $('hint').querySelector('button').onclick=()=>{
          URL.revokeObjectURL(photos.splice(i,1)[0].url);refresh();
        };
      }
    };
    $('strip').append(b);
  });
  draw();
}
function lock(value){
  busy=value;
  document.querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=value);
}
for(const id of ['author','ending','credits']){
  $(id).oninput=()=>{
    invalidate();lines=creditLines();
    if(!playing){
      const index=id==='credits'?$('credits').value.slice(0,$('credits').selectionStart).split('\n').length-1:
        lines.findIndex(l=>l.row.includes($(id).value.slice(0,10)));
      const position=(366+16*Math.max(0,index))/(530+16*lines.length);
      time=cut(0)+(duration()-cut(0))*clamp(position);
    }
    draw();
  };
}
$('pick').onclick=()=>monthly?monthPick(-1):$('photos').click();
$('reset').onclick=()=>{
  slots.forEach(p=>{if(p)URL.revokeObjectURL(p.url)});slots.fill(null);
  photos.splice(0).forEach(p=>URL.revokeObjectURL(p.url));refresh();
};
$('photos').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';
  if(!files.length)return;
  const positions=slots.map((_,i)=>i).filter(i=>!slots[i]);
  if(monthly && targetSlot>=0)positions.splice(0,positions.length,targetSlot);
  if(monthly && !positions.length){
    if(files.length!==6){$('notice').textContent='整組更換請選 6 張，或點選月份單獨更換。';return}
    positions.push(0,1,2,3,4,5);
  }
  stop();lock(true);
  let count=0;
  for(const file of files){
    if(monthly?!positions.length:photos.length>=80)break;
    const position=positions.shift();
    $('notice').textContent=`正在處理第 ${count+1} 張照片…`;
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const c=document.createElement('canvas'), scale=Math.min(1,1280/Math.max(image.width,image.height));
      c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
      c.getContext('2d').drawImage(image,0,0,c.width,c.height);
      const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.92));
      const entry={img:c,url:URL.createObjectURL(blob)};
      if(monthly){
        if(slots[position])URL.revokeObjectURL(slots[position].url);
        slots[position]=entry;
      }else photos.push(entry);
      count++;
    }catch{}finally{URL.revokeObjectURL(url)}
  }
  refresh();lock(false);
  if(count<files.length)$('notice').textContent=`有 ${files.length-count} 張未加入，請確認照片格式及${monthly?'剩餘格數':' 80 張上限'}。`;
};

async function ready(){
  audio??=new AudioContext();await audio.resume();
}
$('music').onchange=()=>{
  stop();invalidate();
  if($('music').value==='own'){
    $('music').value=previousMusic;$('song').click();
  }else {previousMusic=$('music').value;$('recommend').hidden=false}
};
$('song').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  lock(true);
  try{
    await ready();custom=await audio.decodeAudioData(await file.arrayBuffer());
    $('music').options[1].textContent=file.name;
    previousMusic=$('music').value='own';
    $('recommend').hidden=true;
  }catch{$('notice').textContent='讀不到這首歌，請改選 MP3 或 WAV。'}
  finally{e.target.value='';lock(false)}
};
function stop(){
  playing=false;cancelAnimationFrame(raf);
  if(source){source.stop();source.disconnect();source=null}
  $('play').textContent='▶';$('play').ariaLabel='播放';
}
function tick(){
  time=Math.min(duration(),audio.currentTime-start);draw();
  if(recorder)$('save').textContent=`生成中 ${Math.floor(100*time/duration())}% · 請保持畫面開啟`;
  if(time>=duration()){
    stop();
    if(recorder?.state==='recording')recorder.stop();
    else {time=0;draw()}
  }else raf=requestAnimationFrame(tick);
}
async function run(save){
  if(busy)return;
  if(playing && !save){stop();return}
  if(save && monthly && slots.includes(null)){
    $('notice').textContent=`還缺 ${slots.filter(p=>!p).length} 張照片，請補齊六個月份。`;
    monthPick(-1);return;
  }
  if(save && !monthly && !photos.length){$('photos').click();return}
  stop();lock(true);
  try{
    await ready();
    if(save || time>=duration())time=0;
    draw();
    let dest;
    if($('music').value==='own' && custom){
      source=audio.createBufferSource();
      source.buffer=custom;
      source.loop=true;
      const gain=audio.createGain();source.connect(gain);gain.connect(audio.destination);
      gain.gain.setValueAtTime(.8,audio.currentTime+Math.max(0,duration()-time-1.4));
      gain.gain.linearRampToValueAtTime(0,audio.currentTime+duration()-time);
      if(save){dest=audio.createMediaStreamDestination();gain.connect(dest)}
    }
    if(save){
      invalidate();
      const mime=[`video/mp4;codecs=avc1.42E01F${dest?',mp4a.40.2':''}`,'video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
      if(!mime)throw Error();
      stream=canvas.captureStream(30);
      if(dest)stream.addTrack(dest.stream.getAudioTracks()[0]);
      recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});
      const chunks=[];
      let failed=false;
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      recorder.onerror=()=>{failed=true};
      recorder.onstop=()=>{
        finish();
        if(failed||!chunks.length||time<duration()){
          $('notice').textContent='錄製中斷，請保持分頁開啟後再試。';return;
        }
        time=0;draw();
        const ext=mime.includes('mp4')?'mp4':'webm';
        result=URL.createObjectURL(new Blob(chunks,{type:`video/${ext}`}));
        const link=$('again');link.href=result;link.download=`MemeSlot-${template.id}.${ext}`;link.hidden=false;link.click();
        $('notice').textContent=`影片已完成 · ${ext.toUpperCase()}，${canvas.width} × ${canvas.height}`;
      };
      recorder.start();
    }else lock(false);
    start=audio.currentTime-time;
    if(source)source.start(0,time%source.buffer.duration);
    playing=true;$('play').textContent='Ⅱ';$('play').ariaLabel='暫停';tick();
  }catch{
    if(recorder?.state==='recording')recorder.stop();
    finish();$('notice').textContent='無法啟動影音功能，請用最新版 Chrome 或 Safari 開啟。';
  }
}
function finish(){
  stop();stream?.getTracks().forEach(t=>t.stop());stream=recorder=null;
  lock(false);$('save').textContent='↓　生成並下載影片';
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden)return;
  if(recorder?.state==='recording')recorder.stop();
  stop();
});
$('play').onclick=$('screen').onclick=()=>run(false);
$('save').onclick=()=>run(true);
$('seek').oninput=e=>{stop();time=Number(e.target.value);draw()};
$('caption').oninput=()=>{invalidate();draw()};
for(const id of ['album','subtitle'])$(id).oninput=()=>{invalidate();draw()};
function sample(t){
  const colors=t.colors??palette;
  return Array.from({length:t.count},(_,i)=>({color:colors[i%colors.length]}));
}
function choose(next){
  if(busy)return;
  template=next;
  sizeCanvas();
  $('screen').classList.toggle('vertical',!!next.vertical);
  $('recommend').querySelector('b').textContent=next.song??'End of Beginning — Djo';
  demo=sample(next);
  $('creditPanel').hidden=next.id!=='recap';
  $('captionPanel').hidden=next.id!=='postcard';
  $('albumPanel').hidden=next!==album;
  $('monthsPanel').hidden=!monthly;
  lines=creditLines();
  const n=templates.indexOf(next);
  [...$('templates').children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
  $('templates').hidden=templates.length===1;
  $('chapter').textContent=templates.length===1?next.name:`${String(n+1).padStart(2,'0')} / ${templates.length}　　${next.name}`;
  $('spec').textContent=`${next.vertical?'9:16':'16:9'}　 /　 ${+duration().toFixed(1)} 秒　 /　 720P`;
  const [first,last]=next.title.split(' ');
  $('title').innerHTML=`${first} <em>${last}</em>`;
  $('description').textContent=next.desc;
  document.title=next.title+' · MemeSlot';
  refresh();
}
templates.forEach((t,i)=>{
  const b=document.createElement('button');
  b.innerHTML=`<canvas width="180" height="180" aria-hidden="true"></canvas><span>${t.name}<small>${t.vertical?'直':'橫'} · ${t.count}張 · ${+t.length.toFixed(1)}秒</small></span>`;
  b.onclick=()=>{
    if(t===template)return;
    choose(t);
    const url=new URL(location.href);url.searchParams.set('style',t.id);
    history.replaceState(null,'',url);
  };
  $('templates').append(b);
  template=t;sizeCanvas();time=t.id==='recap'?3:0;
  if(monthly){
    drawMonths(g,sample(t),0,startMonth(),'en');
  }else if(t===album){
    drawAlbum(g,sample(t),0,'August','Memories');
  }else if(t.vertical){
    demo=sample(t);
    if(t.id==='triptych')portrait(t,2,.6,2.7);
    else portrait(t,0,.78,1.7);
  }
  else if(t.id==='recap')intro();else opening();
  const thumb=b.firstChild.getContext('2d');
  thumb.fillStyle=t.id==='postcard'?'#154b46':'#c30056';
  thumb.fillRect(0,0,180,180);
  if(t.vertical)thumb.drawImage(canvas,0,280,720,720,0,0,180,180);
  else thumb.drawImage(canvas,0,39,180,102);
});
choose(templates.find(t=>t.id===requested)??templates[0]);
const active=$('templates').querySelector('[aria-pressed=true]');
$('templates').scrollLeft=active.offsetLeft-18;
