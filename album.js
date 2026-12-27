// Composition reference: @whimsyyworkss, IG DN7sah3E2a2 (cover only).
// Motion is original. A full cycle returns to precisely the opening arrangement.
export const album={
  id:'mixtape',name:'時光唱片',title:'Memory Mix',vertical:true,lead:0,count:12,length:15,
  colors:['#bb6743','#f2cc94','#94837c','#304644','#7e928a','#344258','#e6b47a','#5d4334','#ac3736','#3d4c60','#dd8f68','#ccb6a0'],
  desc:'三欄照片朝不同方向捲動，繞一圈回到開頭。建議用 12 張直式照片，風景和人物交錯排列。',
  song:'august — Taylor Swift'
};
const tau=Math.PI*2;
function photo(g,item,x,y,w,h,r){
  g.save();
  g.beginPath();g.roundRect(x,y,w,h,r);g.clip();
  if(item.img){
    const image=item.img,scale=Math.max(w/image.width,h/image.height);
    const sw=w/scale,sh=h/scale;
    g.drawImage(image,(image.width-sw)*(image.fx??.5),(image.height-sh)*(image.fy??.5),sw,sh,x,y,w,h);
  }else{
    g.fillStyle=item.color;g.fillRect(x,y,w,h);
  }
  g.restore();
}
function disc(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
}
function arrow(g,x,y,size,dir=1){
  g.fillStyle='#fff9eb';g.beginPath();g.moveTo(x-size*.45*dir,y-size*.65);
  g.lineTo(x+size*.65*dir,y);g.lineTo(x-size*.45*dir,y+size*.65);g.fill();
}
function sleeve(g,cover,t,title,subtitle){
  const ink='#fff9eb';
  g.save();
  g.shadowColor='#0007';g.shadowBlur=36;g.shadowOffsetY=10;
  g.fillStyle='rgba(9,9,10,.77)';
  g.beginPath();g.roundRect(90,528,540,224,20);g.fill();
  g.shadowColor='transparent';
  // Vinyl grooves, rotating reflection, and a stationary square sleeve.
  g.save();g.translate(240,640);g.rotate(t*tau*5);
  disc(g,0,0,78,'#09090b');
  const gleam=g.createConicGradient(0,0,0);
  for(const [offset,c] of [[0,'#151517'],[.13,'#565350'],[.24,'#171719'],[.52,'#111113'],[.62,'#514f4e'],[.76,'#121214'],[1,'#151517']])gleam.addColorStop(offset,c);
  disc(g,0,0,76,gleam);
  for(let r=32;r<76;r+=4){
    g.strokeStyle='#0008';g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
  }
  disc(g,0,0,26,'#ac513f');disc(g,0,0,5,'black');g.restore();
  photo(g,cover,118,558,164,164,4);
  g.strokeStyle='#ffffff40';g.strokeRect(119,559,162,162);
  g.textAlign='center';g.fillStyle=ink;
  // Shrink rather than horizontally compress long titles. Widths stay inside
  // the sleeve: centre 468, panel edge 630, cover ends at 282.
  const fit=(text,font,width,floor)=>{
    g.font=font;
    const w=g.measureText(text).width;
    if(w<=width)return font;
    const size=parseFloat(font.match(/[\d.]+px/)[0]);
    return font.replace(/[\d.]+px/,`${Math.max(floor,size*width/w)}px`);
  };
  g.font=fit(title,'bold 50px Georgia,serif',300,16);g.fillText(title,468,subtitle?597:620);
  g.font=fit(subtitle,'italic 34px Georgia,serif',290,14);g.fillText(subtitle,468,title?640:620);
  g.fillStyle='#ffffff45';g.fillRect(353,661,230,2);
  g.fillStyle=ink;g.fillRect(353,661,t*230,2);disc(g,353+t*230,662,3,ink);
  arrow(g,400,696,12,-1);arrow(g,536,696,12);
  g.fillRect(391,688,2,16);g.fillRect(543,688,2,16);
  disc(g,468,696,18,ink);g.fillStyle='#1a1916';g.fillRect(462,689,4,14);g.fillRect(470,689,4,14);
  g.restore();
}
export function drawAlbum(g,list,t,title,subtitle){
  g.fillStyle='#0d0c0b';g.fillRect(0,0,720,1280);
  const count=Math.ceil(list.length/3), cycle=t*count;
  // Each column passes one frame per chapter. Offset easing keeps the images
  // nearly still at each stop, without making the three strips move as a unit.
  const columns=[
    {x:0,y:-84,w:176,key:1,dir:-1,lag:.11},
    {x:190,y:0,w:340,key:0,dir:1,lag:0},
    {x:544,y:840,w:176,key:2,dir:-1,lag:-.11}
  ];
  for(const {x,y,w,key,dir,lag} of columns){
    const phase=cycle+lag;
    const position=phase-Math.sin(phase*tau)*.91/tau;
    const base=Math.floor(position);
    for(let j=base-3;j<=base+4;j++){
      const top=y+(j-position)*dir*462;
      if(top>=1280||top+448<=0)continue;
      const row=(j%count+count)%count;
      const index=(row*3+key)%list.length;
      photo(g,list[index],x,top,w,448,15);
    }
  }
  const dusk=g.createLinearGradient(0,0,0,1280);
  dusk.addColorStop(0,'#110d0808');dusk.addColorStop(.5,'#0a080424');dusk.addColorStop(1,'#120d0720');
  g.fillStyle=dusk;g.fillRect(0,0,720,1280);
  if(title||subtitle)sleeve(g,list[0],t,title,subtitle);
}
