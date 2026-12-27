export const reels=[
  {id:'triptych',name:'三幕風景',title:'Three Scenes',vertical:true,lead:0,count:12,length:16,
   desc:'每三張橫照組成一幕。試著依序放進遠景、人物和細節，最後一張會慢慢展開至全螢幕。',
   colors:['#324b58','#d4a683','#985744','#303835','#a3aeaa','#ecdabc'],song:'A Walk — Tycho'},
  {id:'still',name:'光影留白',title:'Still Light',vertical:true,lead:0,count:8,length:18,
   desc:'直式人像從相紙慢慢推到滿版，再退回留白。下一張從框內淡入，結尾接回第一張。',
   colors:['#964b35','#c0a885','#595345','#d6bdb2','#747b77','#473c36'],song:'Bloom — The Paper Kites'}
];

function smooth(x){
  x=Math.max(0,Math.min(1,x));
  return x*x*(3-2*x);
}

export function createReels({g,rect,shot,items}){
  function triptych(t,i,time){
    const n=items().length,first=i-i%3;
    const rows=Math.min(3,n-first);
    const pageTime=t.length/Math.ceil(n/3);
    const phase=time/pageTime-first/3;
    const gap=6,h=(1280-(rows-1)*gap)/rows;
    const final=first+rows===n;
    rect('#171916',0,0,720,1280);
    for(let row=0;row<rows;row++){
      const y=row*(h+gap),index=first+row;
      const amount=index===0?1:smooth((phase-row*.19)/.15);
      if(amount<1 && first>0)shot(index-3,0,y,720,h,1.04);
      if(!amount)continue;
      const open=final && row===rows-1?smooth((phase-.65)/.29):0;
      const top=y*(1-open);
      const opening=index===0?1-smooth(phase/.32):0;
      const height=h+y*open+(1280-h)*opening;
      g.save();
      g.beginPath();
      g.rect(row===1?720*(1-amount):0,top,720*amount,height);
      g.clip();
      shot(index,0,top,720,height,1+.04*phase);
      g.restore();
    }
  }
  function still(i,p){
    const expand=smooth(p/.32),retract=smooth((p-.49)/.30);
    const inset=1-expand+retract;
    const x=94*inset,y=293*inset,w=720-2*x,h=1280-2*y;
    rect('#f3efe6',0,0,720,1280);
    const pose=1+.045*smooth(p/.79);
    shot(i,x,y,w,h,pose);
    if(inset>0){
      g.save();
      g.globalAlpha=.3*inset;
      const lift=g.createLinearGradient(x,y+h,x,y+h+16);
      lift.addColorStop(0,'#47382966');lift.addColorStop(1,'#47382900');
      rect(lift,x,y+h,w,16);
      g.restore();
    }
    if(p>.79){
      g.save();g.globalAlpha=smooth((p-.79)/.21);
      shot(i+1,x,y,w,h);
      g.restore();
    }
  }
  return (t,i,p,time)=>{
    if(t.id==='triptych')triptych(t,i,time);
    else still(i,p);
  };
}
