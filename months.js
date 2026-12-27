// Layout reference: PicCollage, Instagram CtTEHxbpz2t. Original animated layout.
export const months={
  id:'months',name:'半年拾光',title:'Six Months',vertical:true,lead:0,count:6,length:16,
  colors:['#40596a','#ba7056','#a59b7b','#74505c','#52604b','#c19d83'],
  desc:'每月一張，六張照片拼成半年。每一幕從原本的格子展開，最後回到同一張拼圖。',
  song:'Bloom — The Paper Kites'
};
const english='January February March April May June July August September October November December'.split(' ');
export const monthAt=(first,i)=>(first-1+i)%12+1;
export const moment=i=>3+2*i;
function smooth(x){
  const t=Math.max(0,Math.min(1,x));
  return t*t*t*(10+t*(-15+6*t));
}
// A single set of shared edges keeps the gutters constant as adjacent cells change size.
function layout(time){
  const weights=Array.from({length:6},(_,i)=>{
    const t=time-moment(i);
    return smooth((t+1.5)/1.1)-smooth((t-.5)/1.1);
  });
  const total=weights.reduce((a,b)=>a+b);
  const cells=[];
  let y=0;
  for(let j=0;j<6;j+=2){
    const active=weights[j]+weights[j+1];
    const height=(1280-12)/3+385*(active-total/3);
    const split=357+239*(weights[j]-weights[j+1]);
    for(let k=0;k<2;k++){
      cells.push({x:k?split+6:0,y,w:k?714-split:split,h:height,focus:weights[j+k],dim:total-weights[j+k]});
    }
    y+=height+6;
  }
  return cells;
}
export function drawMonths(g,list,time,first,language){
  g.fillStyle='#f4eee2';g.fillRect(0,0,720,1280);
  layout(time).forEach(({x,y,w,h,focus,dim},i)=>{
    const {img,color}=list[i];
    g.save();g.translate(x,y);
    if(img){
      const scale=Math.max(w/img.width,h/img.height);
      const sw=w/scale,sh=h/scale;
      g.drawImage(img,(img.width-sw)*(img.fx??.5),(img.height-sh)*(img.fy??.5),sw,sh,0,0,w,h);
    }else{
      g.fillStyle=color;g.fillRect(0,0,w,h);
    }
    const fade=g.createLinearGradient(0,h*.6,0,h);
    fade.addColorStop(0,'#16100800');fade.addColorStop(1,'#16100883');
    g.fillStyle=fade;g.fillRect(0,0,w,h);
    g.fillStyle=`rgba(16,13,9,${.38*dim})`;g.fillRect(0,0,w,h);
    const m=monthAt(first,i);
    g.fillStyle='#fffaf1';g.textAlign='center';
    g.globalAlpha=1-smooth(dim*2);
    const label=language==='zh'?'一 二 三 四 五 六 七 八 九 十 十一 十二'.split(' ')[m-1]+'月':english[m-1];
    let size=40+focus*32;
    g.font=`italic ${size}px Georgia,serif`;
    const room=w-24,measured=g.measureText(label).width;
    if(measured>room){
      size=Math.max(20,size*room/measured);
      g.font=`italic ${size}px Georgia,serif`;
    }
    g.fillText(label,w/2,h-44-32*focus);
    g.globalAlpha=smooth(dim*2-1)*.82;
    g.font='18px monospace';
    g.fillText(String(m).padStart(2,'0'),w/2,h-42);
    g.restore();
  });
}
