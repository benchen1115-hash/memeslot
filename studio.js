const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const demo = [], photos = [];
const modes = [
  {title:'2026', sub:'A YEAR IN FRAMES', step:1, ending:'謝謝一起走過這一年的你'},
  {title:'Away', sub:'POSTCARDS FROM THE ROAD', step:1.5, ending:'下一站，繼續一起走'},
  {title:'Fin.', sub:'A FILM BY YOU', step:2, ending:'獻給每個出現在故事裡的人'}
];
let mode = 0, selected = -1, time = 0, playing = false, busy = false;
let audio, track, custom, source, start, raf, recorder, stream, result, previousMusic = 'beat';
const items = () => photos.length ? photos : demo;
const duration = () => 2 + items().length * modes[mode].step + 4;
const clamp = n => Math.max(0,Math.min(1,n));
const stamp = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function text(s,y,size,font='Arial',color='#fff'){
  g.fillStyle=color;
  g.textAlign='center';
  g.font=`${size}px ${font}`;
  g.fillText(s,360,y,650);
}
function cover(img,x,y,w,h,z){
  const scale=Math.max(w/img.width,h/img.height)*z;
  g.save();
  g.beginPath();g.rect(x,y,w,h);g.clip();
  g.drawImage(img,x+(w-img.width*scale)/2,y+(h-img.height*scale)/2,img.width*scale,img.height*scale);
  g.restore();
}
function draw(){
  const list=items(), m=modes[mode], total=duration();
  if(!list.length)return;
  const p=Math.max(0,(time-2)/m.step), i=Math.min(list.length-1,Math.floor(p));
  const end=time-total+4, intro=time<2, progress=intro?time/2:clamp(p-i);
  const pic=list[i].img;
  g.fillStyle='#0d0c0b';g.fillRect(0,0,720,1280);
  if(mode===1 && !intro && end<0){
    g.fillStyle='#efe8d8';g.fillRect(0,0,720,1280);
    g.save();g.translate(360,620);g.rotate(i%2?.045:-.045);g.translate(-360,-620);
    g.fillStyle='white';g.fillRect(36,145,648,960);
    cover(pic,60,170,600,786,1+progress*.09);
    text(`Postcard   No. ${String(i+1).padStart(2,'0')}`,1045,43,'Georgia','#241c17');
    g.restore();
  }else{
    const bar=mode===2?210:0;
    cover(pic,0,bar,720,1280-bar*2,1+(i%2?1-progress:progress)*.1);
    g.fillStyle=`rgba(12,9,4,${intro?.33:end>=0?.4+.55*clamp(end/3):.08})`;
    g.fillRect(0,0,720,1280);
  }
  if(intro){
    text(m.sub,482,27,'monospace');
    text(m.title,715,220,'Georgia');
    text(['年  度  回  顧','旅  行  日  記','我  的  電  影'][mode],815,38);
  }else if(end>=0){
    const y=790-end*90;
    text('The End',y,106,'Georgia');
    text($('ending').value,y+100,38);
    text('THANK YOU FOR WATCHING',y+196,24,'monospace','#ffe899');
    g.fillStyle=`rgba(0,0,0,${clamp((end-3.5)*2)})`;g.fillRect(0,0,720,1280);
  }else{
    if(mode!==1)text(mode===0 && list.length===12?`${i+1} 月`:`${i+1}  /  ${list.length}`,1110,34);
    g.fillStyle=mode===2?`rgba(0,0,0,${.85*clamp(1-progress*7)})`:`rgba(255,240,200,${.36*clamp(1-progress*9)})`;
    g.fillRect(0,0,720,1280);
  }
  g.font='bold 20px Arial';g.textAlign='right';g.fillStyle='#ffffff88';g.fillText('MemeSlot',689,1238);
  $('seek').value=time;
  $('clock').textContent=`${stamp(time)} / ${stamp(total)}`;
}
function invalidate(){
  if(result)URL.revokeObjectURL(result);
  result=null;$('again').hidden=true;$('notice').textContent='';
}
function refresh(){
  stop();invalidate();time=0;selected=-1;
  $('seek').max=duration();
  $('badge').hidden=!!photos.length;
  $('count').textContent=photos.length?`已選 ${photos.length} / 24 張`:'示範照片 · 12 張';
  $('reset').hidden=!photos.length;
  $('pick').textContent=photos.length?'＋　加入更多照片':'＋　一次選取照片';
  $('info').textContent=`9:16　·　${duration()} 秒　·　${modes[mode].step} 秒換一張　·　4 秒片尾`;
  $('hint').textContent=photos.length?'點選兩張照片交換順序。':'可選 1–24 張照片，自動配樂、轉場並加上片尾。';
  $('strip').replaceChildren();
  items().forEach(({url},i)=>{
    const b=document.createElement('button');
    b.style.backgroundImage=`url("${url}")`;
    b.innerHTML=`<b>${String(i+1).padStart(2,'0')}</b>`;
    b.onclick=()=>{
      stop();
      if(selected>=0 && selected!==i && photos.length){
        [photos[i],photos[selected]]=[photos[selected],photos[i]];refresh();return;
      }
      $('strip').children[selected]?.classList.remove('selected');
      selected=i;b.classList.add('selected');
      time=2+(i+.4)*modes[mode].step;draw();
      if(photos.length){
        $('hint').innerHTML=`第 ${i+1} 張　<button>移除照片</button>　或選另一張交換位置`;
        $('hint').querySelector('button').onclick=()=>{
          URL.revokeObjectURL(photos.splice(i,1)[0].url);refresh();
        };
      }
    };
    $('strip').append(b);
  });
  [...$('modes').children].forEach((b,i)=>b.classList.toggle('active',mode===i));
  draw();
}
function lock(value){
  busy=value;
  document.querySelectorAll('button,input,select').forEach(el=>el.disabled=value);
}
[...$('modes').children].forEach((b,i)=>b.onclick=()=>{
  if($('ending').value===modes[mode].ending)$('ending').value=modes[i].ending;
  mode=i;refresh();
});
$('ending').oninput=()=>{invalidate();if(!playing)time=duration()-2;draw()};
$('pick').onclick=()=>$('photos').click();
$('reset').onclick=()=>{photos.splice(0).forEach(p=>URL.revokeObjectURL(p.url));refresh()};
$('photos').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';
  stop();lock(true);
  let count=0;
  for(const file of files){
    if(photos.length>=24)break;
    $('notice').textContent=`正在處理第 ${count+1} 張照片…`;
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const c=document.createElement('canvas'), scale=Math.min(1,1600/Math.max(image.width,image.height));
      c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
      c.getContext('2d').drawImage(image,0,0,c.width,c.height);
      const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.92));
      photos.push({img:c,url:URL.createObjectURL(blob)});count++;
    }catch{}finally{URL.revokeObjectURL(url)}
  }
  refresh();lock(false);
  if(count<files.length)$('notice').textContent=`有 ${files.length-count} 張未加入，請確認照片格式及 24 張上限。`;
};

// 120 BPM, two-second bars. Render once for identical preview and export timing.
function score(){
  const rate=44100, buffer=audio.createBuffer(1,rate*16,rate), samples=buffer.getChannelData(0);
  function note(t,key,length,gain,drum=false){
    const hz=440*2**((key-69)/12);
    for(let n=0;n<length*rate;n++){
      const x=n/rate, phase=2*Math.PI*(hz*x+(drum?2*(1-Math.exp(-42*x)):0));
      samples[Math.round(t*rate)+n]+=gain*Math.min(1,x*140)*Math.exp(-5*x/length)*(Math.sin(phase)+.21*Math.sin(2*phase));
    }
  }
  [[50,57,61,66],[47,54,62,69],[43,55,59,66],[45,52,59,64],
   [42,54,61,69],[43,50,59,62],[52,55,62,66],[45,57,61,64]].forEach((ch,b)=>{
    const t=2*b;
    note(t,ch[0]-12,1.95,.19);
    [1,3,2,1,2].forEach((k,i)=>note(t+[0,.375,.75,1.25,1.625][i],ch[k]+(i===3?12:0),.85,.16));
    for(let j=0;j<4;j++)note(t+j*.5,33,.24,j%2?.08:.24,true);
  });
  return buffer;
}
async function ready(){
  audio??=new AudioContext();await audio.resume();
}
$('music').onchange=()=>{
  stop();invalidate();
  if($('music').value==='own'){
    $('music').value=previousMusic;$('song').click();
  }else previousMusic=$('music').value;
};
$('song').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  lock(true);
  try{
    await ready();custom=await audio.decodeAudioData(await file.arrayBuffer());
    $('music').options[1].textContent=file.name;
    previousMusic=$('music').value='own';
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
  if(save && !photos.length){$('photos').click();return}
  stop();lock(true);
  try{
    await ready();
    if(save || time>=duration())time=0;
    draw();
    let dest;
    if($('music').value!=='none'){
      source=audio.createBufferSource();
      source.buffer=$('music').value==='own'?custom:(track??=score());
      source.loop=true;
      const gain=audio.createGain();source.connect(gain);gain.connect(audio.destination);
      gain.gain.setValueAtTime(.8,audio.currentTime+Math.max(0,duration()-time-1.4));
      gain.gain.linearRampToValueAtTime(0,audio.currentTime+duration()-time);
      if(save){dest=audio.createMediaStreamDestination();gain.connect(dest)}
    }
    if(save){
      invalidate();
      const mime=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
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
        const link=$('again');link.href=result;link.download=`MemeSlot-${modes[mode].title}.${ext}`;link.hidden=false;link.click();
        $('notice').textContent=`影片已完成 · ${ext.toUpperCase()}，720 × 1280`;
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
lock(true);
Promise.all(Array.from({length:12},async(_,i)=>{
  const img=new Image();img.src=`assets/${i}.jpg`;await img.decode();return {img,url:img.src};
})).then(images=>demo.push(...images)).finally(()=>{refresh();lock(false)});
