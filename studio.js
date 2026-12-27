const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
const palette=['#d5c3aa','#c69c84','#20a84a','#900010','#030ea8','#8abcc5','#a55120','#675439','#16241d','#b797bc','#e2e216','#c30056'];
const demo=Array.from({length:35},(_,i)=>({color:palette[i%palette.length]})), photos=[];
let selected = -1, time = 0, playing = false, busy = false;
let audio, track, custom, source, start, raf, recorder, stream, result, previousMusic = 'beat';
const items = () => photos.length ? photos : demo;
const duration = () => 856/30;
// Frame boundaries measured at 30 fps, including the end sentinel.
const frames=[321,337,352,367,382,397,413,428,443,458,474,489,504,520,535,550,565,581,596,611,626,642,656,672,687,703,718,733,748,764,779,794,809,825,840,856];
function cut(index){
  const n=items().length;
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
function draw(){
  const list=items(), total=duration();
  if(!list.length)return;
  if(time<cut(0)){
    intro();
  }else{
    let i=0;
    while(i+1<list.length && time>=cut(i+1))i++;
    const {img,color}=list[i];
    if(img){
      cover(img,0,0,1280,720,1);
      if(img.width<img.height){
        g.fillStyle='#0009';g.fillRect(0,0,1280,720);
        const w=720*img.width/img.height;
        g.drawImage(img,(840-w)/2,0,w,720);
      }
    }else{g.fillStyle=color;g.fillRect(0,0,1280,720)}
    credits();
  }
  g.font='bold 20px Arial';g.textAlign='left';g.fillStyle='#ffffff88';g.fillText('MemeSlot',24,690);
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
  $('count').textContent=photos.length?`已選 ${photos.length} / 80 張`:'建議 35 張，與範例同步 · 最多 80 張';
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
      time=(cut(i)+cut(i+1))/2;draw();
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
      time=cut(0)+(duration()-cut(0))*clamp((366+16*Math.max(0,index))/(530+16*lines.length));
    }
    draw();
  };
}
$('pick').onclick=()=>$('photos').click();
$('reset').onclick=()=>{photos.splice(0).forEach(p=>URL.revokeObjectURL(p.url));refresh()};
$('photos').onchange=async e=>{
  const files=[...e.target.files];e.target.value='';
  stop();lock(true);
  let count=0;
  for(const file of files){
    if(photos.length>=80)break;
    $('notice').textContent=`正在處理第 ${count+1} 張照片…`;
    const url=URL.createObjectURL(file);
    try{
      const image=new Image();image.src=url;await image.decode();
      const c=document.createElement('canvas'), scale=Math.min(1,1280/Math.max(image.width,image.height));
      c.width=Math.max(1,Math.round(image.width*scale));c.height=Math.max(1,Math.round(image.height*scale));
      c.getContext('2d').drawImage(image,0,0,c.width,c.height);
      const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.92));
      photos.push({img:c,url:URL.createObjectURL(blob)});count++;
    }catch{}finally{URL.revokeObjectURL(url)}
  }
  refresh();lock(false);
  if(count<files.length)$('notice').textContent=`有 ${files.length-count} 張未加入，請確認照片格式及 80 張上限。`;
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
      if(!custom || source.buffer===track)source.playbackRate.value=30*35*.5/535;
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
        const link=$('again');link.href=result;link.download='MemeSlot-2026-Recap.'+ext;link.hidden=false;link.click();
        $('notice').textContent=`影片已完成 · ${ext.toUpperCase()}，1280 × 720`;
      };
      recorder.start();
    }else lock(false);
    start=audio.currentTime-time;
    if(source)source.start(0,(time*source.playbackRate.value)%source.buffer.duration);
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
refresh();
