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
  let floor;
  function buildFloor(){
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const c=canvas.getContext('2d');
    let seed=99241;
    function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
    rect(c,0,0,640,360,'#20292b');
    const surfaces=['#344143','#364244','#374446','#3a4748','#394546','#354345'];
    for(let row=0;row<16;row++)for(let col=-1;col<15;col++){
      const x=col*48+(row%2)*24,y=row*24;
      rect(c,x+1,y+1,47,23,surfaces[random(surfaces.length)]);
      rect(c,x+2,y+1,44,1,'#424e4e');
      rect(c,x+1,y+22,46,1,'#303c3e');
      for(let k=0;k<5;k++){
        let ax=x+random(44)+2,ay=y+random(18)+2;
        rect(c,ax,ay,1+random(5),1,random(2)?'#3e494a':'#303e40');
      }
      if(random(5)===1){let ax=x+random(33)+2,ay=y+random(12)+3;line(c,ax,ay,ax+4,ay+3,'#293639');line(c,ax+4,ay+3,ax+8,ay+3,'#293639');}
    }
    // Painted lanes run along the field perimeter and fade at the joints.
    for(const y of [32,326]){
      rect(c,16,y,608,2,'#827b52');rect(c,16,y+4,608,1,'#676a50');
      for(let x=19;x<619;x+=19)rect(c,x+random(5),y,2+random(4),5,'#394547');
    }
    for(const x of [33,605])for(let y=47;y<317;y+=15)rect(c,x,y,2,8,'#686e58');
    function grate(x,y,w,h){
      rect(c,x,y,w,h,'#242d30');rect(c,x+1,y+1,w-2,1,'#586568');rect(c,x+1,y+h-1,w-1,1,'#465250');
      for(let u=x+3;u<x+w-3;u+=4){rect(c,u,y+3,2,h-5,'#121e23');rect(c,u+2,y+3,1,h-5,'#495557')}
    }
    for(const y of [13,339])for(const x of [53,182,404,534])grate(x,y,51,8);
    for(const x of [7,624])for(const y of [66,150,235])grate(x,y,9,42);
    for(const y of [0,352]){
      rect(c,0,y,640,8,'#202a2d');
      for(let x=0;x<640;x+=32){rect(c,x+1,y+1,30,5,'#515d5d');rect(c,x+2,y+1,28,1,'#74807a');rect(c,x+5,y+3,2,2,'#263638');rect(c,x+25,y+3,2,2,'#263638')}
    }
    for(const x of [0,633]){rect(c,x,7,7,345,'#233033');rect(c,x+1,7,2,345,'#596466');}
    // Central service hatch with worn corner chevrons.
    for(const [x,y,sx,sy] of [[278,150,1,1],[362,150,-1,1],[278,209,1,-1],[362,209,-1,-1]]){
      line(c,x,y,x+sx*15,y,'#9d8155',2);line(c,x,y,x,y+sy*10,'#9d8155',2);
    }
    stamp(c,'01',304,166,4,'#64706a');
    stamp(c,'YARD',306,190,1,'#718078');
    for(const [x,y,dir] of [[48,174,1],[583,174,-1]])for(let a=0;a<2;a++){
      line(c,x+a*dir*7,y,x+dir*(a*7+5),y+5,'#93815a',2);
      line(c,x+dir*(a*7+5),y+5,x+a*dir*7,y+10,'#93815a',2);
    }
    stamp(c,'A-01',24,22,1,'#899184');stamp(c,'B-02',596,333,1,'#899184');
    for(let i=0;i<450;i++)rect(c,random(628)+6,random(339)+11,random(3)+1,1,random(3)?'#384548':'#4a5553');
    return canvas;
  }
  function crate(c,x,y,w,h){
    rect(c,x+3,y+4,w,h,'#232c2d');rect(c,x,y,w,h,'#272b26');rect(c,x+2,y+2,w-4,h-5,'#916f4e');
    for(let k=3;k<w-2;k+=9){rect(c,x+k,y+3,7,h-7,'#a27c52');rect(c,x+k+1,y+4,1,h-9,'#b78c5c');rect(c,x+k+3,y+7,1,Math.max(2,h/4),'#94714e')}
    rect(c,x+2,y+2,w-4,3,'#c09a68');rect(c,x+2,y+h-6,w-4,4,'#69513d');
    line(c,x+4,y+h-8,x+w-9,y+5,'#765a40',4);line(c,x+4,y+h-9,x+w-8,y+4,'#b18b5b',2);
    for(const xx of [x+1,x+w-6])for(const yy of [y+1,y+h-7]){rect(c,xx,yy,5,5,'#434b47');rect(c,xx,yy,4,1,'#899087');rect(c,xx+2,yy+2,1,1,'#1f2a2b')}
  }
  function wall(c,x,y,w,h){
    rect(c,x+3,y+5,w,h,'#232d30');rect(c,x,y,w,h,'#253032');
    rect(c,x+1,y+1,w-2,h-6,'#73807a');rect(c,x+2,y+2,w-4,2,'#a0a599');
    rect(c,x+3,y+5,w-6,h-14,'#828c81');rect(c,x+1,y+h-7,w-2,6,'#505b57');
    for(let k=10;k<w-5;k+=22){rect(c,x+k,y+3,1,h-10,'#626f69');rect(c,x+k+1,y+3,1,h-12,'#949d90')}
    for(let k=8;k<w-3;k+=13)rect(c,x+k,y+h-5,3,2,'#364440');
    for(const xx of [x+2,x+w-6]){rect(c,xx,y+2,4,3,'#bc9e62');rect(c,xx,y+h-10,4,3,'#bc9e62')}
    if(h>26){for(let k=13;k<h-10;k+=17)rect(c,x+2,y+k,w-4,1,'#66736c')}
  }
  function rail(c,x,y,w,h){
    rect(c,x+2,y+3,w,h,'#233033');rect(c,x,y,w,h,'#252b29');
    c.save();c.beginPath();c.rect(x+1,y+1,w-2,h-3);c.clip();rect(c,x,y,w,h,'#b19a5d');
    for(let k=-h;k<w+h;k+=10)line(c,x+k,y+h,x+k+h,y,'#4d5147',5);c.restore();
    rect(c,x,y,w,1,'#b5b89a');rect(c,x,y+h-2,w,2,'#505d54');
  }
  window.paintArena=(c,obstacles=[],t=0)=>{
    c.imageSmoothingEnabled=false;c.drawImage(floor||(floor=buildFloor()),0,0);
    for(const o of obstacles)(o.type==='crate'?crate:o.type==='rail'?rail:wall)(c,Math.round(o.x),Math.round(o.y),Math.round(o.w),Math.round(o.h));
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
  function pit(c,x,y,w,h){
    rect(c,x,y,w,h,'#666e64');rect(c,x+2,y+2,w-4,h-4,'#101b20');
    for(let i=0;i<3;i++)rect(c,x+3+i,y+3+i*3,w-6-2*i,2,['#404d4d','#313d3f','#243033'][i]);
    for(let k=8;k<w-5;k+=14){
      rect(c,x+k,y+3,3,8,'#293437');rect(c,x+k,y+3,2,3,'#57615a');
      rect(c,x+k,y+h-3,6,2,'#bf9562');
    }
    line(c,x+4,y+h-8,x+w-6,y+13,'#1a282d',2);
    for(let k=8;k<h-8;k+=7){rect(c,x+5,y+k,5,1,'#59655f');rect(c,x+5,y+k,1,3,'#3c4948')}
    rect(c,x+2,y+h-4,w-4,1,'#333f40');
  }
  window.paintMechanisms=(c,map,t,features=[])=>{
    const tick=Math.floor((t||0)/70);
    for(const f of features){
      const {x,y,w,h}=f,a=Math.atan2(f.dy||0,f.dx||1);
      if(f.type==='pit'){pit(c,x,y,w,h);continue}
      if(f.type==='pad'){
        rect(c,x+2,y+3,w,h,'#263235');rect(c,x,y,w,h,'#19272b');
        rect(c,x+1,y+1,w-2,h-3,'#637570');rect(c,x+3,y+3,w-6,h-7,'#293d40');
        for(const px of [x+4,x+w-6])for(const py of [y+4,y+h-7])rect(c,px,py,2,2,'#a8b3a3');
        for(let k=0;k<2;k++)chevron(c,x+w/2+Math.cos(a)*(k*6-2),y+h/2+Math.sin(a)*(k*6-2),a,4,(tick+k)%6<3?'#c2edc4':'#6cae98');
        for(const [u,v] of [[-1,-1],[-1,1],[1,-1],[1,1]]){
          line(c,f.tx+u*8,f.ty+v*5,f.tx+u*4,f.ty+v*5,'#80aa98');
          line(c,f.tx+u*8,f.ty+v*5,f.tx+u*8,f.ty+v*2,'#80aa98');
        }
      }else if(f.type==='belt'){
        rect(c,x+1,y+2,w,h,'#273033');rect(c,x,y,w,h,'#172326');
        rect(c,x+1,y+1,w-2,h-3,'#67716b');rect(c,x+3,y+4,w-6,h-8,'#394543');
        c.save();c.beginPath();c.rect(x+4,y+4,w-8,h-8);c.clip();
        for(let k=-12;k<w+12;k+=12){let xx=x+k+(tick%12)*(f.dx||1);rect(c,xx,y+4,2,h-8,'#222f30');rect(c,xx+2,y+5,1,h-10,'#59645d')}
        for(let k=18;k<w;k+=36)chevron(c,x+k+(tick%12)*(f.dx||1),y+h/2,a,3,'#afa066');
        c.restore();for(let k=6;k<w-4;k+=18){rect(c,x+k,y+1,3,2,'#a28d5c');rect(c,x+k,y+h-4,3,2,'#a28d5c')}
      }
    }
  };
  window.paintFighter=(c,p,t=0)=>{
    if(p.hp<=0)return;
    const lift=p.flight?Math.max(0,p.air||0):p.jump>0?7:0;
    const sl=p.slide>0,flash=(p.flash||0)/.14,kick=Math.min(1,(p.recoil||0)/.09);
    const dx=p.dx||0,dy=p.dy||0,dir=Math.atan2(dy,dx||(!dy?1:0));
    const spread=Math.round(Math.min(3,lift/8)),skin=colors(p.i);
    rect(c,p.x-8+spread,p.y+5,16-spread*2,4,'#253033');rect(c,p.x-6+spread,p.y+9,12-spread*2,1,'#283434');
    if(flash>.35){skin['1']='#dda990';skin['2']='#ffe0a8';skin['8']='#a68572';skin.d='#ffe7bb'}
    c.save();c.translate(p.x-2*dx*kick+(p.hx||0)*flash*2,p.y-lift+(sl?3:0)-2*dy*kick+(p.hy||0)*flash*2);
    if(sl)c.scale(1,.72);
    pixels(c,body,-10,-14,1,skin);headgear(c,p.i,-10,-14,1);
    c.translate(Math.round(Math.cos(dir)*5),0);c.rotate(Math.round(dir/(Math.PI/4))*Math.PI/4);
    c.translate(-Math.round(kick*2),0);weapon(c,Number(p.w)||0);rect(c,0,0,3,3,'#c59666');c.restore();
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
