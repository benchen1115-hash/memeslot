export const reels=[
  {id:'booth',name:'心動拍貼機',title:'Photo Booth',count:12,lead:2,length:20,
   desc:'相紙從頂端緩緩滑出，兩格拍貼依序顯影。適合閨蜜合照、約會自拍。',thanks:'謝謝你陪我拍下這麼多怪表情',story:'Two seats, one curtain.\\nAll the laughs between flashes.',end:'ONE MORE SHOT?',song:'Glue Song — beabadoobee'},
  {id:'cover',name:'時尚雜誌',title:'Mode Issue',count:10,lead:2,length:17,
   desc:'每張照片都是一期封面。大字刊頭、期號和翻頁陰影，適合穿搭與街拍。',thanks:'獻給每個自在的自己',story:'Every look tells a story.\\nStyled and lived by us.',end:'NEXT ISSUE SOON',song:'Vogue — Madonna'},
  {id:'neon',name:'霓虹電流',title:'Night Shift',count:30,lead:2,length:14,
   desc:'螢光綠倒數後，照片切成橫條交錯滑入。適合夜遊、演唱會和舞台照。',thanks:'致一起跳到天亮的你們',story:'The city lights stayed on.\\nSo did we.',end:'SIGNAL OFF',song:'Midnight City — M83'},
  {id:'paper',name:'手帳拼貼',title:'Dear Diary',count:15,lead:3,length:21,
   desc:'撕邊紙、彩色膠帶和手寫日期感頁碼，照片一張張貼上方格紙。適合生活碎片。',thanks:'小小的日常也值得收藏',story:'Notes from ordinary days.\\nPressed between these pages.',end:'TURN THE PAGE',song:'Every Summertime — NIKI'},
  {id:'iris',name:'月光放映室',title:'Moon Cinema',count:8,lead:3,length:23,
   desc:'圓形光圈從畫面中央打開，鏡頭慢慢推近，再收成一輪月亮。適合夜景和人像。',thanks:'把這些月光留給你',story:'Under the same moon.\\nA little closer every night.',end:'GOOD NIGHT',song:'Space Song — Beach House'},
  {id:'tiles',name:'九宮格派對',title:'Pop Grid',count:27,lead:2,length:20,
   desc:'九格照片依序彈入，拼滿一頁後逐格換新。每 9 張一組，適合聚會或畢業紀念。',thanks:'每一格都有你們',story:'Nine frames at a time.\\nAll of us in one place.',end:'CLASS DISMISSED',song:'Good Time — Owl City & Carly Rae Jepsen'}
].map(t=>({...t,vertical:true}));

export function createReels({g,rect,type,shot,ease}){
  const fill=c=>rect(c,0,0,720,1280);
  function circle(x,y,r){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);
  }
  function label(text,y,size,color,font='Arial'){
    type(text,360,y,`bold ${size}px ${font}`,color,660);
  }
  function paper(){
    fill('#faedce');
    for(let i=0;i<1280;i+=42){
      rect('#9baea958',i,0,2,1280);rect('#9baea958',0,i,720,2);
    }
  }
  function sky(t){
    fill('#11152e');
    for(let j=0;j<85;j++){
      const r=1.8+Math.sin(j+t*3);
      rect('#ffebbd',j*259%720,j*j*131%1280,r,r);
    }
  }
  function heading(t,time){
    const p=time/t.lead;
    switch(t.id){
      case 'booth':
        fill('#fdafc9');rect('#971d44',86,170,548,932);rect('#fff6e9',99,183,522,906);
        type('♥',360,514,`${230+30*Math.sin(p*4*Math.PI)}px Georgia`,'#d62656');
        label('PHOTO',682,121,'#971d44');label('BOOTH',804,121,'#971d44');
        label('SMILE  •  '+(3-Math.floor(3*p)),968,36,'#971d44','monospace');break;
      case 'cover':
        fill('#be2a1c');label('MODE',282,248,'#fff4dc','Georgia');
        rect('#fff4dc',38,326,644,3);
        type('Nº 01',360,705,`italic ${170+32*p}px Georgia`,'#fff4dc');
        label('T H E   S T Y L E   I S S U E',1080,32,'#fff4dc');break;
      case 'neon':
        fill('#121513');
        for(let j=0;j<8;j++){
          g.save();g.translate(Math.sin(time*6+j)*36,0);
          label(j%2?'SHIFT':'NIGHT',171+j*143,145,j===Math.floor(8*p)?'#ff48bd':'#baff26');g.restore();
        }break;
      case 'paper':
        paper();g.save();g.translate(360,608);g.rotate(-.1+.05*p);
        rect('#ffc653',-305,-307,610,614);rect('#f48779cc',-114,-341,228,68);
        type('Dear',0,-26,'italic 162px Georgia','#123e76');
        type('Diary',0,139,'italic 162px Georgia','#123e76');g.restore();break;
      case 'iris':
        sky(time);circle(360,486,190+p*42);g.fillStyle='#ffe6af';g.fill();
        label('MOON',876,121,'#ffe6af','Georgia');label('C I N E M A',963,42,'#ffe6af');break;
      case 'tiles':
        fill('#1430bc');
        for(let j=0;j<9;j++){
          const x=38+j%3*218,y=306+Math.floor(j/3)*222;
          rect(['#fe643c','#f9de4e','#ffa4d2'][(j+Math.floor(p*4))%3],x,y,206,210);
          type('POP✦✦GRID'[j],x+103,y+159,'900 154px Arial','#141414');
        }break;
    }
  }
  function montage(t,i,p,time){
    const move=ease(p*3),n=String(i+1).padStart(2,'0');
    switch(t.id){
      case 'booth':{
        fill('#fdafc9');
        rect('#57112f',30,106,660,40);
        g.save();g.beginPath();g.rect(0,126,720,1154);g.clip();
        g.translate(0,(1-move)*444);
        rect('#fff8ee',65,-326,590,1583);
        for(let k=0;k<2;k++){
          const index=i-k;
          if(index<0)rect('#932348',94,602,532,421);
          else shot(index,94,158+k*444,532,421);
        }
        label(`♥   PHOTO BOOTH   /   ${n}`,1090,34,'#8d1f45','monospace');
        g.restore();rect(`rgba(255,255,255,${.55*(1-move)})`,0,126,720,940);break;
      }
      case 'cover':{
        fill('#be2a1c');
        if(i)shot(i-1,0,0,720,1280);
        const edge=720*(1-move);
        g.save();g.beginPath();g.rect(edge,0,720,1280);g.clip();
        shot(i,0,0,720,1280,1+.06*p);
        g.shadowColor='#0008';g.shadowBlur=8;
        label('MODE',213,224,'#fff7eb','Georgia');label(`THE STYLE ISSUE     /     Nº ${n}`,280,31,'white');
        g.restore();
        if(edge>0){
          const curl=g.createLinearGradient(edge-96,0,edge,0);
          curl.addColorStop(0,'#0000');curl.addColorStop(.78,'#0008');curl.addColorStop(1,'#fff9');
          rect(curl,edge-96,0,96,1280);
        }break;
      }
      case 'neon':
        fill('#101312');
        for(let j=0;j<10;j++){
          const x=(1-ease(p*2.7-(j%3)*.13))*720*(j%2?1:-1);
          g.save();g.beginPath();g.rect(0,j*128,720,128);g.clip();
          shot(i,x,0,720,1280,1.09-.09*p);g.restore();
        }
        rect('#baff26',0,60,720,61);label(`▶ REC  ${n}   //   NIGHT SHIFT`,104,34,'#111','monospace');
        rect('#baff26',0,128+p*760,720,3);break;
      case 'paper':
        paper();
        for(let j=Math.max(0,i-2);j<=i;j++){
          const a=j===i?move:1;
          g.save();g.translate(360,530-(1-a)*940);g.rotate((j%2?1:-1)*(.078+(1-a)*.4));
          rect('#59493233',-295,-371,618,795);rect('#fffdf1',-308,-386,618,795);
          for(let k=0;k<31;k++)rect('#fffdf1',-308+k*20,405,18,5+(k*13)%11);
          shot(j,-280,-350,560,644);
          rect(j%2?'#ff9976cc':'#f6ce48cc',-107,-412,214,67);
          type(`page ${j+1}  ✦`,0,374,'italic 47px Georgia','#163979');g.restore();
        }break;
      case 'iris':
        sky(time);g.save();circle(360,505,36+855*ease(Math.min(p,1-p)*2.6));g.clip();
        shot(i,0,0,720,1280,1+.14*p);g.restore();
        label(`✦   S C E N E   ${n}   ✦`,126,28,'#fff3cc');break;
      case 'tiles':
        fill('#1430bc');label('POP GRID',166,104,'#ffdf55');
        for(let j=0;j<9;j++){
          const x=12+j%3*234,y=214+Math.floor(j/3)*245;
          const index=i-i%9+j-(j>i%9?9:0);
          rect(['#ffacdb','#ffe550','#f9744b'][j%3],x,y,226,237);
          if(index<0)continue;
          const s=index===i?move:1;
          shot(index,x+113*(1-s),y+118*(1-s),226*s,237*s);
        }break;
    }
  }
  return {heading,montage};
}
