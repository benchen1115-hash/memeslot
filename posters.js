// Original print-style covers. The editor shows the actual, replaceable colour slots.
export function paint(canvas,id){
  const g=canvas.getContext('2d',{willReadFrequently:true});
  const cream='#fff2d6',ink='#1a2221',teal='#125147';
  const box=(c,x=0,y=0,w=800,h=600)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function circle(c,x,y,r){
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  function text(s,x,y,font,c=cream,max=770){
    g.fillStyle=c;g.font=font;g.textAlign='center';g.fillText(s,x,y,max);
  }
  function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
  function hills(){
    box('#f2b88c');
    circle('#fce5ac',519,202,103);
    path('#b96046','M0 312 Q100 230 210 264 T443 267 Q650 191 800 237 V600H0Z');
    path('#634947','M0 380 Q198 319 321 354 Q419 338 568 288 T800 250 V600H0Z');
    path('#1d3e44','M0 308 Q110 319 328 415 Q520 490 800 432 V600H0Z');
    path('#102c33','M0 564 Q191 508 396 478 Q605 445 800 335 V600H0Z');
  }
  if(id==='recap'){
    box('#c60652');
    text('3 6 5   /   3 6 5',401,108,'bold 27px monospace');
    g.save();g.translate(400,0);g.scale(.77,1);
    text('2026',0,401,'900 288px Impact,Arial',cream,800);g.restore();
    text('Y E A R   I N   R E V I E W',400,472,'bold 24px Arial');
  }else if(id==='mixtape'){
    box('#d7b7a2');
    g.save();g.translate(404,297);g.rotate(-.085);
    g.shadowColor='#16120fa0';g.shadowBlur=30;g.shadowOffsetY=16;
    circle('#111',112,0,211);g.shadowColor='transparent';
    const shine=g.createConicGradient(.32,112,0);
    ['#101111','#494845','#101111','#191818','#101111','#4d4a44','#101111'].forEach((c,i)=>shine.addColorStop(i/6,c));
    circle(shine,112,0,208);
    for(let r=71;r<208;r+=4){
      g.strokeStyle='#08090899';g.beginPath();g.arc(112,0,r,0,Math.PI*2);g.stroke();
    }
    circle('#b93e2e',112,0,67);circle(ink,112,0,8);
    g.shadowColor='#1117';g.shadowBlur=20;g.shadowOffsetX=5;g.shadowOffsetY=9;
    box(cream,-317,-221,442,442);g.shadowColor='transparent';
    g.save();g.beginPath();g.rect(-310,-214,428,428);g.clip();g.translate(-438,-224);g.scale(.76,.76);hills();g.restore();
    text('Memory',-96,92,'italic 93px Georgia',cream,386);
    text('M  I  X',-96,153,'bold 32px Arial');g.restore();
  }else if(id==='months'){
    box(cream);
    const colors=['#455968','#bf6749','#a39678','#642d3f','#424f3e','#b48a6a'];
    ['July','August','September','October','November','December'].forEach((m,i)=>{
      const x=i%2*403,y=Math.floor(i/2)*202;
      box(colors[i],x,y,397,196);
      text(m,x+198,y+119,'italic 65px Georgia',cream,340);
    });
  }else if(id==='postcard'){
    box(teal);g.save();g.translate(400,300);g.rotate(-.085);
    g.shadowColor='#001b13aa';g.shadowBlur=22;g.shadowOffsetY=10;
    box(cream,-317,-188,634,376);g.shadowColor='transparent';
    g.lineWidth=5;g.strokeStyle='#af412c';g.setLineDash([19,12]);g.strokeRect(-299,-170,598,340);
    text('P O S T C A R D    /    0 1',0,-85,'bold 21px monospace','#af412c');
    text('Bon Voyage',0,35,'italic 103px Georgia',teal,532);
    text('寄 給 遠 方 的 你',0,112,'23px Arial',teal);
    g.restore();
  }else if(id==='triptych'){
    hills();box(cream,0,196,800,7);box(cream,0,398,800,7);
    text('Three Scenes',400,337,'italic 90px Georgia');
  }else{
    box('#e9e2d1');
    const sun=g.createLinearGradient(0,0,700,410);
    ['#0000','#70583740','#503c3022','#0000','#0000','#453a2b4a','#58483355','#0000'].forEach((c,i)=>sun.addColorStop(i/7,c));
    box(sun);g.shadowColor='#35251860';g.shadowOffsetY=14;g.shadowBlur=25;
    box('#fff8ed',196,55,408,490);g.shadowColor='transparent';
    g.save();g.beginPath();g.rect(219,78,362,387);g.clip();
    box('#b05a3b',219,78,362,387);circle('#f5cf99',395,196,65);
    path('#d48b61','M219 465V350 A130 130 0 0 1 479 350 V465Z');
    path('#6d3022','M372 465V363 A63 63 0 0 1 498 363 V465Z');
    path('#743624','M485 465V192 Q490 122 581 116V465Z');
    path('#f3bd84','M219 465L372 363H485L404 465Z');
    g.restore();text('Still Light',400,520,'italic 42px Georgia',ink);
  }
  const image=g.getImageData(0,0,800,600);
  let seed=42;
  for(let i=0;i<image.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const delta=(seed>>>24)/12-10;
    for(let j=i;j<i+3;j++)image.data[j]+=delta;
  }
  g.putImageData(image,0,0);
}
