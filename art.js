(() => {
  const palettes = [
    ['#54773f','#96b767','#d9eaa2','#965d35','#f4bb79','#75482e'],
    ['#a94c37','#dc7252','#fec389','#874a3b','#eaa881','#663c30'],
    ['#3c7290','#72aec3','#c5e7df','#835238','#d29a6c','#5f3c2a'],
    ['#795f92','#ac88bc','#e4c4de','#8e5036','#e9ac77','#693827']
  ];
  function rect(c,x,y,w,h,col) {
    c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(0,Math.round(w)),Math.max(0,Math.round(h)));
  }
  function line(c,x,y,ex,ey,col,size=1) {
    let len=Math.max(Math.abs(ex-x),Math.abs(ey-y),1);
    for(let n=0;n<=len;n++)rect(c,x+(ex-x)*n/len,y+(ey-y)*n/len,size,size,col);
  }
  const glyphs={
    '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],
    '3':['111','001','011','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
    '6':['111','100','111','101','111'],'7':['111','001','010','010','010'],'8':['111','101','111','101','111'],
    '9':['111','101','111','001','111'],'A':['010','101','111','101','101'],'B':['110','101','110','101','110'],
    'C':['111','100','100','100','111'],'D':['110','101','101','101','110'],'E':['111','100','110','100','111'],
    'F':['111','100','110','100','100'],'G':['111','100','101','101','111'],'H':['101','101','111','101','101'],
    'I':['111','010','010','010','111'],'J':['001','001','001','101','111'],'K':['101','101','110','101','101'],
    'L':['100','100','100','100','111'],'M':['101','111','111','101','101'],'N':['101','111','111','111','101'],
    'O':['111','101','101','101','111'],'P':['110','101','110','100','100'],'Q':['111','101','101','111','001'],
    'R':['110','101','110','101','101'],'S':['111','100','111','001','111'],'T':['111','010','010','010','010'],
    'U':['101','101','101','101','111'],'V':['101','101','101','101','010'],'W':['101','101','111','111','101'],
    'X':['101','101','010','101','101'],'Y':['101','101','010','010','010'],'Z':['111','001','010','100','111'],
    '-':['000','000','111','000','000']};
  function stamp(c,s,x,y,z,col){
    for(const char of s){const bitmap=glyphs[char]||[];bitmap.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')rect(c,x+i*z,y+j*z,z,z,col)}));x+=4*z;}
  }
  const backdrops=[];
  function buildBackdrop(map){
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;
    const c=canvas.getContext('2d'),R=(x,y,w,h,col)=>rect(c,x,y,w,h,col),L=(x,y,u,v,col,w)=>line(c,x,y,u,v,col,w);
    let seed=7721+map;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    const skies=[['#455159','#6a6861','#93816c','#b19775','#637071','#455457'],['#304758','#455e6b','#66808a','#95a9a2','#546d73','#364f58'],['#413e4b','#5c5055','#7e655d','#9c7768','#64595e','#47454d']][map];
    for(let k=0;k<4;k++)R(0,k*39,640,110,skies[k]);
    // Low angular clouds give each skyline a shallow, printed silhouette.
    for(let n=0;n<19;n++){
      const x=random(640),y=random(96)+8,w=random(58)+15;
      R(x,y,w,2,skies[Math.min(3,Math.floor(y/40)+1)]);R(x+6,y-2,w/2,2,skies[Math.min(3,Math.floor(y/40)+1)]);
    }
    if(map===0){
      for(let row=-13;row<=13;row++){
        let half=Math.floor(Math.sqrt(13*13-row*row));R(484-half,61+row,half*2,1,'#d9b88c');
      }
    }
    for(let x=-5;x<640;){const w=10+random(24),h=8+random(40);
      R(x,153-h,w,h+49,skies[4]);R(x+2,151-h,w*.6,2,skies[4]);
      if(random(4)===0)R(x+3,135-h,3,20,skies[4]);
      for(let xx=x+3;xx<x+w-2;xx+=7)for(let yy=158-h;yy<155;yy+=8)if(random(3)===0)R(xx,yy,2,2,skies[3]);x+=w+2;
    }
    function crane(x,y,reach,flip=false){
      c.save();c.translate(x,y);if(flip)c.scale(-1,1);
      const f=skies[5],light=skies[4];
      L(0,0,9,130,f,5);L(0,0,-12,130,f,4);L(-31,3,reach,-22,f,4);L(-32,-4,reach,-27,f,2);
      for(let i=-26;i<reach-3;i+=10){let yy=-5-Math.round((i+26)*21/(reach+26));L(i,yy,i+5,yy+7,f,1);L(i+5,yy+7,i+10,yy-1,f,1)}
      L(-24,0,0,-27,f,1);L(0,-27,reach,-23,f,1);R(-28,-6,17,9,f);R(-4,-7,14,8,f);R(-1,-6,4,3,light);
      L(reach-13,-22,reach-13,29,f);L(reach-7,-22,reach-7,29,f);R(reach-15,29,9,3,f);
      for(let k=19;k<108;k+=15){L(-k/12,k,k/15,k+13,light);L(k/15,k,-k/12,k+13,light)}c.restore();
    }
    if(map===0||map===1){crane(map?420:87,74,map?107:92,map===1);crane(map?114:539,105,68,map===0);}
    function container(x,y,w,h,col,trim){
      R(x,y,w,h,col);R(x,y,w,2,trim);R(x,y+h-2,w,2,skies[5]);
      for(let u=5;u<w-3;u+=8){R(x+u,y+4,2,h-8,trim);R(x+u+2,y+4,1,h-8,skies[5])}
      for(const u of [2,w-5])R(x+u,y+2,3,2,'#8b9282');
    }
    if(map===0){
      for(const [x,y,w,h,col,trim] of [[-12,166,102,33,'#586761','#728077'],[4,135,77,29,'#7d6252','#947761'],[90,176,75,24,'#685b50','#8b7560'],[486,164,103,37,'#6e6658','#867864'],[551,137,78,26,'#546663','#6e7a6d'],[593,172,72,30,'#875d48','#9d7254']])container(x,y,w,h,col,trim);
    }else if(map===1){
      R(0,162,640,48,'#526b71');for(let n=0;n<125;n++)R(random(640),162+random(43),random(12)+2,1,n%2?'#6a8588':'#405f69');
      R(138,146,141,8,'#4d5c60');for(let j=0;j<10;j++)R(139+j,154+j,140-2*j,1,'#394c54');
      R(153,127,32,19,'#788785');R(155,123,26,5,'#89958d');for(let k=0;k<4;k++)R(157+k*6,132,4,4,'#435760');
      for(let k=0;k<4;k++)container(188+k*21,138,21,8,'#77695c','#978875');
      for(let j=0;j<5;j++){R(60+j*126,185,6,28,'#394b50');R(58+j*126,184,10,3,'#71817b')}
    }else{
      R(0,122,640,76,'#5e5959');
      for(let x=-20;x<640;x+=89){
        for(let j=0;j<64;j++)R(x+j,122-Math.floor(j/4),1,Math.ceil(j/4)+3,'#48494d');
        R(x+12,132,52,25,'#41484c');for(let i=0;i<5;i++)for(let j=0;j<2;j++)R(x+15+i*10,134+j*11,7,8,(i+j)%4?'#727879':'#a8977e');
      }
      for(const x of [70,127,465]){R(x,62,12,62,'#585658');R(x,58,12,5,'#776863');R(x,77,12,6,'#776863');R(x+2,64,2,57,'#767071')}
      for(let x=15;x<640;x+=154){R(x,165,102,23,'#44474a');for(let k=4;k<99;k+=7)R(x+k,168,3,15,'#70706b')}
    }
    // Rear guard rail is recessed behind the playable catwalk.
    R(0,203,640,3,'#656f6b');R(0,206,640,2,'#374648');R(0,218,640,2,'#64706a');
    for(let x=12;x<640;x+=43){R(x,203,3,31,'#4b5856');R(x,204,1,26,'#829088')}
    R(0,233,640,17,'#58625d');
    for(let x=-14;x<640;x+=27)L(x,249,x+13,234,'#495451');
    R(0,248,640,2,'#afb09a');R(0,250,640,4,'#c4a671');R(0,254,640,6,'#6a6654');
    for(let x=-3;x<640;x+=12)L(x,259,x+7,253,'#383e39',3);
    R(0,260,640,100,'#243034');R(0,261,640,4,'#51605c');
    for(let x=-3;x<640;x+=85){
      R(x,270,79,44,'#374443');R(x+2,271,75,1,'#51605a');
      L(x+4,310,x+69,275,'#293638',3);L(x+9,310,x+74,275,'#465450',2);
      for(const u of [4,71])for(const v of [274,308])R(x+u,v,2,2,'#829085');
    }
    for(const y of [323,338]){R(0,y,640,7,'#172527');R(0,y+1,640,3,'#475450');for(let x=22;x<640;x+=61){R(x,y-1,6,8,'#59625a');R(x+1,y-1,2,8,'#7d8173')}}
    stamp(c,['YARD 01','DOCK 02','SORT 03'][map],18,280,2,'#a2a491');
    return canvas;
  }
  function crate(c,x,y,w,h){
    rect(c,x+3,y+4,w,h,'#232c2d');rect(c,x,y,w,h,'#272b26');rect(c,x+2,y+2,w-4,h-5,'#916f4e');
    for(let k=3;k<w-2;k+=9){rect(c,x+k,y+3,7,h-7,'#a27c52');rect(c,x+k+1,y+4,1,h-9,'#b78c5c');rect(c,x+k+3,y+7,1,Math.max(2,h/4),'#94714e')}
    rect(c,x+2,y+2,w-4,3,'#c09a68');rect(c,x+2,y+h-6,w-4,4,'#69513d');
    line(c,x+4,y+h-8,x+w-9,y+5,'#765a40',4);line(c,x+4,y+h-9,x+w-8,y+4,'#b18b5b',2);
    for(const xx of [x+1,x+w-6])for(const yy of [y+1,y+h-7]){rect(c,xx,yy,5,5,'#434b47');rect(c,xx,yy,4,1,'#899087');rect(c,xx+2,yy+2,1,1,'#1f2a2b')}
  }
  window.paintArena=(c,obstacles=[],t=0,map=0)=>{
    map=Number(map);if(![0,1,2].includes(map))map=0;
    c.imageSmoothingEnabled=false;
    c.drawImage(backdrops[map]||(backdrops[map]=buildBackdrop(map)),0,0);
    for(const o of obstacles)crate(c,o.x,o.y,o.w,o.h);
  };
  const body=[
    '       oooooo       ',
    '     oo222222oo     ',
    '    o2211111222o    ',
    '    o1188888111o    ',
    '   o111111111111o   ',
    '   ooo22222222ooo   ',
    '    o88eeeeee88o    ',
    '    o8aaddddaa8o    ',
    '    o88dddddd88o    ',
    '     o8aaddaa8o     ',
    '    oo22222222oo    ',
    '   o221188881122o   ',
    '  o21113888831112o  ',
    '  o11888866888811o  ',
    '  o8da82122128ad8o  ',
    '   oao82288228oao   ',
    '    oo88866888oo    ',
    '     o118oo811o     ',
    '     o118oo811o     ',
    '    ooo88oo88ooo    ',
    '    o8888oo8888o    ',
    '    ooooo  ooooo    '];
  function pixels(c,bitmap,x,y,scale,colors){bitmap.forEach((row,j)=>[...row].forEach((v,i)=>{if(colors[v])rect(c,x+i*scale,y+j*scale,scale,scale,colors[v])}))}
  function colors(i){const p=palettes[(i||0)%4];return {o:'#142123','1':p[0],'2':p[1],'3':p[2],'8':'#34413c','6':'#ad9a6c','a':p[3],'d':p[4],e:'#d0d9b7'}}
  function headgear(c,i,x,y,z){
    const trim=palettes[(i||0)%4][2];
    const patch=(a,b,w,h,col)=>rect(c,x+a*z,y+b*z,w*z,h*z,col);
    switch((i||0)%4){
      case 0:
        patch(8,2,2,2,'#e8e4aa');patch(7,3,4,1,'#e8e4aa');patch(4,6,2,3,'#566741');break;
      case 1:
        patch(5,1,8,2,'#55372f');patch(7,0,5,1,'#855640');patch(4,4,12,2,'#cb6547');
        patch(2,5,3,2,'#a94c37');patch(1,7,3,2,'#a94c37');patch(9,6,5,1,trim);break;
      case 2:
        patch(4,4,12,3,'#243b42');patch(5,4,4,2,'#92cacf');patch(10,4,4,2,'#b6dee0');
        patch(5,6,3,1,'#588f9f');patch(11,6,3,1,'#588f9f');patch(4,7,2,3,'#345263');break;
      case 3:
        patch(6,1,8,2,'#5b4a6b');patch(3,3,3,6,'#655173');patch(14,3,3,6,'#655173');
        patch(6,8,8,2,'#43484b');patch(8,8,4,1,'#86908a');patch(5,10,9,2,'#987fa4');break;
    }
  }
  function weapon(c,w){
    if(w===0){rect(c,2,-3,2,7,'#ba8a4d');rect(c,4,-2,8,3,'#b7cdcc');rect(c,6,-3,7,1,'#ecedcf');rect(c,12,-2,2,1,'#f0f3d6')}
    else if(w===1){rect(c,-3,-1,20,2,'#a67e53');rect(c,15,-2,6,3,'#d4ddd2');rect(c,20,-1,4,1,'#f1e9c7')}
    else if(w===2){rect(c,-2,-1,15,2,'#b38c5f');rect(c,9,-5,4,9,'#9caeac');rect(c,12,-6,3,11,'#d8e0cd')}
    else{let l=w===3?8:w===4?15:12;rect(c,-2,-2,l+4,5,'#202d2d');rect(c,1,-2,l,2,'#b1b8a3');rect(c,l,-2,2,2,'#737d76');rect(c,1,1,3,5,'#79664b');if(w!==3){rect(c,-3,-1,6,3,'#967751');rect(c,5,2,3,3,'#53625d')}}
  }
  function chevron(c,x,y,a,n,color){
    const dx=Math.cos(a),dy=Math.sin(a);
    for(const sign of [-1,1])line(c,x-dx*n+sign*dy*n,y-dy*n-sign*dx*n,x,y,color,2);
  }
  window.paintMechanisms=(c,map,t,features=[])=>{
    const tick=Math.floor(t/65);
    for(const f of features){
      const {x,y,w}=f,dir=Math.sign(f.dx)||1;
      if(f.type==='pad'){
        rect(c,x,y-2,w,4,'#a6d3b7');rect(c,x,y+2,w,11,'#3d605a');rect(c,x+2,y+3,w-4,6,'#253b3b');
        for(let k=5;k<w-4;k+=9){const tint=(tick+Math.floor(k/9))%5<3?'#acdfbe':'#619985';chevron(c,x+k,y+5,dir>0?-.65:-2.49,2,tint)}
        for(const u of [-1,1]){line(c,f.tx+u*8,y-2,f.tx+u*4,y-2,'#a4cead',2);rect(c,f.tx+u*8,y-4,2,3,'#a4cead')}
      }else if(f.type==='belt'){
        rect(c,x,y-1,w,3,'#b3a977');rect(c,x,y+2,w,11,'#243636');rect(c,x+1,y+12,w-2,2,'#738077');
        c.save();c.beginPath();c.rect(x+1,y+2,w-2,10);c.clip();
        for(let k=-13;k<w+13;k+=13){const xx=x+k+(tick%13)*dir;rect(c,xx,y+2,2,3,'#978b69');chevron(c,xx+4,y+7,dir>0?0:Math.PI,2,'#ba9e66')}
        c.restore();
      }
    }
  };
  window.paintFighter=(c,p,t=0)=>{
    if(p.hp<=0)return;
    const sl=p.slide>0,flash=(p.flash||0)/.14,kick=Math.min(1,(p.recoil||0)/.09),dx=p.dx<0?-1:1;
    const skin=colors(p.i),height=Math.max(0,250-p.y-(sl?6:16)),shadow=Math.max(5,13-height*.08);
    rect(c,p.x-shadow,250,shadow*2,2,'#534f42');
    if(flash>.35){skin['1']='#dda990';skin['2']='#ffe0a8';skin['8']='#a68572';skin.d='#ffe7bb'}
    c.save();c.translate(p.x,p.y);c.scale(dx,1);
    if(sl){
      rect(c,-12,2,11,3,'#182726');rect(c,-13,4,8,2,'#263531');rect(c,2,2,10,4,'#25312d');
      rect(c,4,2,5,2,skin['1']);rect(c,9,5,7,1,'#101d1e');
      c.save();c.translate(-3,-2);c.scale(1,.67);pixels(c,body,-10,-14,1,skin);headgear(c,p.i,-10,-14,1);c.restore();
    }else{
      rect(c,-7,6,6,9,'#2d3934');rect(c,2,6,5,9,skin['1']);
      rect(c,-8,13,8,3,'#1a2728');rect(c,2,13,8,3,'#172527');
      pixels(c,body,-10,-15,1,skin);headgear(c,p.i,-10,-15,1);
    }
    // Offset the eyes and scarf tails toward the character's facing.
    rect(c,4,sl?-7:-8,3,2,skin.e);rect(c,-11,sl?-5:-7,4,2,skin['1']);
    c.translate(5-Math.round(2*kick),0);
    weapon(c,Number(p.w)||0);rect(c,0,0,3,3,skin.d);c.restore();
  };
  window.paintEffect=(c,e,localId)=>{
    const u=Math.max(0,Math.min(1,1-e.t/(e.life||1))),a=e.a||0,r=e.r||12;
    const tint=e.owner===localId?'#ecf5c1':'#ffd59b';
    function ray(theta,inner,outer,col,size=1){
      line(c,e.x+Math.cos(theta)*inner,e.y+Math.sin(theta)*inner,e.x+Math.cos(theta)*outer,e.y+Math.sin(theta)*outer,col,size);
    }
    function sweep(radius,start,end,col,size){
      const steps=Math.max(2,Math.ceil(Math.abs(end-start)*radius/3));let lastX,lastY;
      for(let j=0;j<=steps;j++){
        const theta=start+(end-start)*j/steps,x=e.x+Math.cos(theta)*radius,y=e.y+Math.sin(theta)*radius;
        if(j)line(c,lastX,lastY,x,y,col,size);lastX=x;lastY=y;
      }
    }
    c.save();c.globalAlpha=Math.min(1,(1-u)*3);
    switch(e.type){
      case 'swing':{
        if(e.w===1){
          ray(a,12+u*21,r*(.7+.3*u),tint,2);ray(a+.055,17+u*13,r*.8,'#94aaa2');
        }else{
          const spin=e.w===2&&r>40,span=spin?Math.PI*2:e.w===2?2.6:2.2,head=a-span/2+span*Math.min(1,u*1.4);
          sweep(r*.83,head-.9,head,'#7d998e',2);sweep(r*.86,head-.48,head,tint,2);ray(head,r*.68,r*.92,'#f8edc5',2);
        }break;
      }
      case 'muzzle':{
        const start=e.w===4?18:e.w===5?16:12,len=(e.w===4?15:11)*(1-u);
        for(const off of [-.37,0,.37])ray(a+off*.28,start,start+len*(off?0.7:1),'#ec9948',3);
        ray(a,start,start+len*.72,'#fff0b3',2);break;
      }
      case 'block':
        sweep(11+u*4,a+Math.PI-.85,a+Math.PI+.85,'#b2eae2',2);
        for(let j=-1;j<=1;j++)ray(a+Math.PI+j*.55,11+u*7,15+u*10,'#f5f8d7');break;
      case 'hit':
        for(let j=0;j<7;j++){const theta=a+(j-3)*.8;ray(theta,3+u*9,6+u*(j%2?14:10),j%2?'#d58264':tint,j%3===0?2:1)}break;
      case 'wall':
        for(let j=-2;j<=2;j++)ray(a+Math.PI+j*.57,2+u*5,4+u*8,j%2?'#b3aca0':'#ebbd77');break;
      case 'stock':
        sweep(14+u*9,a-.6,a+.6,'#dbbe85',2);ray(a,7+u*6,14+u*6,tint,2);break;
      case 'dust':
        for(let j=0;j<7;j++){
          const theta=j*Math.PI*2/7,d=5+u*13;
          rect(c,e.x+d*Math.cos(theta),e.y+5+d*.45*Math.sin(theta)-u*3,3-u,2,j%2?'#9a9982':'#707b71');
        }break;
    }
    c.restore();
  };
  window.portrait=(c,i=0)=>{
    const p=palettes[i%4];c.imageSmoothingEnabled=false;
    rect(c,0,0,64,64,'#273133');for(let y=1;y<64;y+=4)rect(c,0,y,64,1,'#2c3938');
    pixels(c,body,1,5,3,colors(i));headgear(c,i,1,5,3);rect(c,0,61,64,3,p[0]);
  };
})();
