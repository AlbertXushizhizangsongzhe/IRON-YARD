(() => {
  'use strict';
  const TAU=Math.PI*2,W=1280,H=360,FLOOR=250;
  const outfits=[
    ['#d6955f','#a64428','#59382e','#f5d08e','#374e4b'],
    ['#6fc8ce','#376f7b','#324653','#efd5a5','#46505d'],
    ['#bed082','#698249','#394c3f','#d4a275','#484c39'],
    ['#cea4cc','#805777','#4e414d','#efb995','#48474e']
  ];
  const skyColors=[
    ['#344959','#778688','#c1ae8a','#e5bd86','#b3aaa0','#778584','#53686d','#3c5256','#afa184'],
    ['#263f55','#617b89','#abc1bc','#d4d8bc','#93adb0','#758e96','#4e6875','#344e5a','#8baba9'],
    ['#3d3b4c','#736574','#a88a83','#e7ac84','#b39896','#867782','#665d68','#4e4a57','#ab9188'],
    ['#384749','#586865','#7e8579','#b6aa88','#798a81','#647772','#536861','#405353','#b7aa89']
  ];
  function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function shape(c,points,fill,edge,wt=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=wt;c.stroke()}
  }
  function stroke(c,points,color,width=1){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function curve(c,x,y,cx,cy,u,v,color,width=1){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function oval(c,x,y,rx,ry,fill,rot=0){
    if(rx<=0||ry<=0)return;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fillStyle=fill;c.fill()
  }
  function gradient(c,y,end,stops){let g=c.createLinearGradient(0,y,0,end);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
  function glow(c,x,y,r,inner,outer){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);return g}
  function caption(c,text,x,y,size,color){c.fillStyle=color;c.font='700 '+size+'px "Arial Narrow",sans-serif';c.fillText(text,x,y)}
  function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
  function crane(c,x,y,s,dir,color,highlight){
    c.save();c.translate(x,y);c.scale(s*dir,s);
    shape(c,[[-12,134],[-2,2],[6,2],[15,134],[8,134],[2,23],[-5,134]],color);
    for(let j=8;j<124;j+=19){stroke(c,[[-j*.064,j],[j*.081,j+14],[-(j+17)*.063,j+17]],color,1.3)}
    shape(c,[[-42,-1],[127,-37],[129,-31],[-41,7]],color);
    stroke(c,[[-42,-2],[127,-38]],highlight,1.2);stroke(c,[[-36,5],[127,-30]],highlight,.65);
    for(let j=-36;j<121;j+=12){let h=-3-(j+37)*.21;stroke(c,[[j,h+5],[j+5,h-1],[j+12,h+2]],highlight,.75)}
    stroke(c,[[-33,1],[0,-38],[119,-34]],color,1.4);stroke(c,[[0,-38],[1,0]],color,2);
    box(c,-39,-4,20,12,color);box(c,0,-4,18,14,color);box(c,5,-2,9,6,highlight);
    for(let j=0;j<2;j++)stroke(c,[[108+j*4,-32],[108+j*4,23]],color,.75);
    curve(c,109,23,109,31,115,26,color,1.7);c.restore()
  }
  function container(c,x,y,w,h,color,trim){
    box(c,x,y,w,h,color);box(c,x,y,w,2,trim);
    for(let u=6;u<w-4;u+=8){stroke(c,[[x+u,y+4],[x+u,y+h-4]],trim,1.3)}
    box(c,x+2,y+h-3,w-4,1,'#172b342e');box(c,x+w*.65,y+5,w*.21,2,'#e0dcc25c')
  }
  function panorama(map){
    const cv=document.createElement('canvas');cv.width=W*2;cv.height=H*2;const c=cv.getContext('2d');c.scale(2,2);
    const s=skyColors[map===4?2:map],rnd=seeded(9701+map*913),sunX=[880,357,1040,650,421][map],sunY=[74,46,69,56,78][map];
    box(c,0,0,W,230,gradient(c,0,226,s.slice(0,4)));box(c,0,0,W,213,glow(c,sunX,sunY,180,'#ffe6ac60','#ffe6ac00'));
    oval(c,sunX,sunY,map===1?15:23,map===1?15:23,'#ffe7bba6');
    // Long translucent brush shapes share a common wind direction across depth layers.
    for(let n=0;n<45;n++){
      const x=rnd()*W,y=rnd()*116,span=20+rnd()*144;
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+span*.22,y-4,x+span*.56,y-8,x+span,y-4);
      c.quadraticCurveTo(x+span*.46,y+5,x,y);c.fillStyle=n%3?'#e8dad31a':'#46586d14';c.fill()
    }
    for(let n=0;n<3;n++){
      c.beginPath();c.moveTo(-60,206);
      for(let x=-60;x<W+50;x+=32)c.lineTo(x,123+n*12+Math.sin(x*.009+n)*12+Math.sin(x*.033+n*13)*4);
      c.lineTo(W+60,215);c.closePath();c.fillStyle=s[4+n];c.fill();
    }
    for(let x=-10;x<W;){
      const w=12+rnd()*45,top=137+rnd()*24;
      box(c,x,top,w,190-top,s[5]);if(rnd()>.55)box(c,x+w*.22,top-8,3,9,s[5]);
      for(let u=4;u<w-3;u+=8)if(rnd()>.36)box(c,x+u,top+5,3,2,'#e5d3aa55');x+=w+2;
    }
    if(map===0){
      [[78,96,.81,1],[365,80,1,1],[780,103,.65,-1],[1112,78,1.1,-1]].forEach(v=>crane(c,...v,s[6],s[8]));
      for(let x=-12;x<W;x+=91){let h=20+rnd()*13;
        container(c,x,197-h,85,h,['#647975','#897268','#79807b'][Math.floor(rnd()*3)],'#a3a294');
        if(rnd()>.36)container(c,x+5,173-h,76,23,'#69807c','#96a39a')}
    }else if(map===1){
      box(c,0,161,W,53,gradient(c,161,214,['#a4b4ab','#64858c','#4e737f']));
      for(let i=0;i<290;i++){let x=rnd()*W,y=165+rnd()*42;curve(c,x,y,x+9,y-.9,x+14+rnd()*13,y,'#c7d2b84a',.65)}
      [[156,90,.78,1],[605,78,.93,-1],[1150,94,.8,-1]].forEach(v=>crane(c,...v,s[6],s[8]));
      for(const [x,scale] of [[312,1],[851,.75]]){
        c.save();c.translate(x,168);c.scale(scale,scale);
        shape(c,[[-98,-2],[103,-2],[87,11],[-68,11],[-89,6]],'#455c67');stroke(c,[[-92,2],[-71,8],[88,8]],'#b59377',1.5);
        box(c,-71,-23,35,21,'#a5b2ac');box(c,-66,-29,22,7,'#b9c4b6');
        for(let i=0;i<4;i++)box(c,-67+i*7,-20,4,3,'#627e86');
        for(let i=0;i<4;i++)container(c,-27+i*28,-14,27,11,i%2?'#8f8276':'#748c8a','#a6a89a');c.restore();
      }
    }else if(map===2){
      for(let x=-25;x<W;x+=153){
        box(c,x,128,151,72,s[6]);shape(c,[[x-4,128],[x+117,109],[x+149,128]],s[7]);stroke(c,[[x-4,128],[x+117,109]],s[8],1.5);
        for(let j=0;j<9;j++){box(c,x+9+j*15,139,10,17,'#494e58');box(c,x+10+j*15,140,8,6,j%4?'#949190':'#c0a78b');box(c,x+10+j*15,148,8,6,'#838384')}
      }
      for(const x of [82,153,676,708,1011]){
        shape(c,[[x-7,139],[x-3,65],[x+3,65],[x+8,139]],s[6]);box(c,x-4,63,8,4,s[7]);
        for(let j=0;j<10;j++)oval(c,x+5+j*6,59-j*2.8,5+j*2.5,4+j*.82,'#b9a49d23',-.18)
      }
    }
    if(map===4){
      for(let x=0;x<W;x+=160){
       box(c,x,38,10,212,'#304750');box(c,x,38,160,12,'#2a424b');
       stroke(c,[[x,90],[x+45,50],[x+112,50],[x+160,90]],'#45606a',5);
       box(c,x+60,49,38,12,'#c68b45');box(c,x+66,60,26,4,'#ffe794');
       container(c,x+20,199,110,48,'#516d71','#759394')
      }
    }
    if(map===3){
      // Tall clerestory windows and suspended steelwork define the workshop interior.
      box(c,0,0,W,206,gradient(c,0,206,['#283d43','#3f5555','#586960']));
      for(let x=-52;x<W;x+=161){
        box(c,x,29,147,82,'#263f43');
        box(c,x+3,32,141,76,gradient(c,32,108,['#7e9a94','#b6b6a1','#8f9d90']));
        for(let k=1;k<6;k++)box(c,x+k*24,32,2.4,76,'#4d6767');
        for(let j=1;j<3;j++)box(c,x+3,33+j*25,141,2,'#536c69');
        shape(c,[[x+4,110],[x+75,110],[x+4,205],[x-85,205]],'#f7d9980c');
        box(c,x+145,22,9,183,'#364a4a');stroke(c,[[x+147,22],[x+147,192]],'#718079',1);
      }
      for(const y of [12,117]){box(c,0,y,W,10,'#2c4245');box(c,0,y,W,1.7,'#71827b');
        for(let x=-18;x<W;x+=33)stroke(c,[[x,y+9],[x+16,y+2],[x+32,y+9]],'#536a64',1.6)}
      for(let x=70;x<W;x+=280){
        box(c,x,120,25,8,'#a89771');stroke(c,[[x+9,127],[x+9,146]],'#b8ae93',1);
        curve(c,x+9,146,x+9,154,x+15,148,'#bfb79c',2);
        // Angled drill heads, work lights and vices behind the front rail.
        box(c,x-10,188,122,5,'#879587');box(c,x-7,193,115,9,'#3e5552');
        shape(c,[[x+3,187],[x+6,182],[x+12,181],[x+12,154],[x+22,154],[x+22,160],[x+17,160],[x+17,182],[x+26,184],[x+26,187]],'#788a7d');
        oval(c,x+16,153,6,4,'#8c9c8a');box(c,x+32,185,19,3,'#ae9273');
        shape(c,[[x+57,186],[x+61,180],[x+65,180],[x+67,182],[x+74,180],[x+75,187]],'#798c81');
        stroke(c,[[x+84,187],[x+88,173],[x+81,167]],'#98a495',2);oval(c,x+79,167,4.4,2.8,'#b6b299');
        for(let k=0;k<3;k++){oval(c,x+103,185-4*k,6,2.8,'#899789');oval(c,x+103,185-4*k,2,1.1,'#52685f')}
      }
      for(const x of [211,516,834,1100]){
        oval(c,x,156,18,18,'#354c4e');oval(c,x,156,15,15,'#586d65');
        for(let k=0;k<5;k++){const a=k*TAU/5;oval(c,x+7*Math.cos(a),156+7*Math.sin(a),8,3.3,'#829186',a+.55)}
        oval(c,x,156,3.4,3.4,'#405756');
      }
    }
    // Midground loading aprons, safety rail and pools of light under the fixtures.
    box(c,0,209,W,37,gradient(c,209,248,[s[6],s[7]]));
    for(let x=-2;x<W;x+=57){stroke(c,[[x,200],[x,230]],'#465656',2);stroke(c,[[x-.8,201],[x-.8,224]],'#a1aba0',.65)}
    stroke(c,[[0,201],[W,201]],'#889891',2.5);stroke(c,[[0,214],[W,214]],'#788780',1.6);
    for(let x=45;x<W;x+=285){
      stroke(c,[[x,218],[x,159],[x+5,154],[x+16,154]],s[7],2.4);
      shape(c,[[x+9,154],[x+16,152],[x+22,155],[x+22,157],[x+9,157]],s[6]);box(c,x+10,156,11,1,'#ffe2a8');
      box(c,x-14,155,59,48,glow(c,x+15,158,33,'#ffdd9922','#ffdd9900'));
    }
    box(c,0,230,W,20,gradient(c,229,251,['#687571','#738077','#849086']));
    for(let x=-60;x<W;x+=52)stroke(c,[[x,250],[x+26,230]],'#455b5a',.9);
    stroke(c,[[0,249],[W,249]],'#e2cba1',2.1);
    box(c,0,250,W,110,gradient(c,250,360,['#596361','#354448','#25343a','#17262d']));
    box(c,0,251,W,6,'#b19e76');for(let x=-7;x<W;x+=17)shape(c,[[x,257],[x+7,251],[x+13,251],[x+6,257]],'#53605b');
    box(c,0,258,W,3,'#24393d');
    for(let x=0;x<W;x+=106){
      box(c,x+1,265,101,45,gradient(c,265,313,['#414f50','#324346']));
      stroke(c,[[x+2,308],[x+90,268],[x+96,268],[x+8,308]],'#596660',2.2);
      for(const xx of [6,97])for(const yy of [269,307]){oval(c,x+xx,yy,1.3,1.3,'#8b9687')}
    }
    const labels=[['FREIGHT','YARD  /  01'],['DRY DOCK','BERTH  /  02'],['SORTING','MILL  /  03'],['WORKSHOP','BAY  /  04'],['MAG RAIL','LIFT  /  05']][map];
    for(let x=22;x<W;x+=424){box(c,x,271,79,25,'#394848');caption(c,labels[0],x+4,283,11,'#b5b7a3');caption(c,labels[1],x+4,292,6,'#99a696')}
    for(const y of [323,341]){
      box(c,0,y,W,8,gradient(c,y,y+8,['#23343a','#65706b','#394a4b','#192a30']));for(let x=36;x<W;x+=97)box(c,x,y-1,6,10,'#69736b')
    }
    return cv;
  }
  const scenes=[];
  window.paintArena=(c,walls,t,map=0)=>{
    map=Number(map);if(![0,1,2,3,4].includes(map))map=0;
    c.save();c.imageSmoothingEnabled=true;
    c.drawImage(scenes[map]||(scenes[map]=panorama(map)),0,0,W,H);c.restore();
  };
  function crate(c,o){
    const {x,y,w,h}=o,ratio=Math.max(0,Math.min(1,(o.hp??60)/(o.maxHp||60)));
    c.save();box(c,x+2,y+2,w,h,'#26353755');
    box(c,x,y,w,h,gradient(c,y,y+h,['#c49b6d','#af8058','#896043']));
    for(let i=5;i<w-4;i+=9){
      stroke(c,[[x+i,y+2],[x+i,y+h-2]],'#775b42',1.2);
      curve(c,x+i+4,y+3,x+i+2,y+h*.49,x+i+3,y+h-4,'#dfb789',.65);
    }
    const edge='#705741';stroke(c,[[x+2,y+2],[x+w-2,y+2],[x+w-2,y+h-2],[x+2,y+h-2],[x+2,y+2]],edge,3);
    stroke(c,[[x+4,y+h-4],[x+w-5,y+4]],edge,5);stroke(c,[[x+4,y+h-5],[x+w-5,y+3]],'#cba277',2.1);
    for(const px of [x+1,x+w-7])for(const py of [y+1,y+h-6]){box(c,px,py,6,5,'#667068');oval(c,px+3,py+2.5,.9,.9,'#bbc0a8')}
    if(ratio<.85){
      const cracks=Math.ceil((1-ratio)*5);
      for(let i=0;i<cracks;i++){
        const xx=x+w*(.21+.14*i),yy=y+h*(i%2?.61:.27);
        stroke(c,[[xx-3,yy+4],[xx+1,yy],[xx,yy-2],[xx+5,yy-4]],'#4a382b',1.2);
      }
    }c.restore()
  }
  function barrier(c,o){
    const {x,y,w,h}=o,ratio=Math.max(0,Math.min(1,(o.hp??150)/150)),rem=o.ttl??8;
    c.save();c.globalAlpha=rem<1?.65+.3*Math.sin(rem*27):1;
    const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#baf5e599');g.addColorStop(.5,'#71cfc137');g.addColorStop(1,'#acf7e4a3');
    box(c,x,y,w,h,g);stroke(c,[[x+.6,y],[x+.6,y+h]],'#b9efe0',1);stroke(c,[[x+w-.6,y],[x+w-.6,y+h]],'#adf3df',1);
    for(let yy=y+8;yy<y+h-2;yy+=13)stroke(c,[[x+.7,yy+3],[x+w*.55,yy],[x+w-1,yy+2]],'#d1f7dd46',.7);
    if(ratio<.8)for(let i=0;i<Math.ceil((1-ratio)*5);i++){let yy=y+h*(i+1)/6;stroke(c,[[x,yy-5],[x+w*.55,yy],[x+w*.3,yy+3],[x+w,yy+9]],'#f4ffe7',.9)}
    box(c,x-4,y+h-4,w+8,4,'#3a5453');box(c,x-1,y+h-5,w+2,2,'#b8eed4');c.restore()
  }
  window.paintProps=(c,walls=[])=>{for(const o of walls)(o.type==='shield'?barrier:crate)(c,o)};
  window.paintMechanisms=(c,map,timeMs,features=[])=>{
    c.save();c.lineCap='round';const t=(timeMs||0)/1000;
    for(const f of features){
      const {x,y,w}=f,dir=Math.sign(f.dx)||1;
      if(f.type==='pad'){
        box(c,x,y-2,w,12,gradient(c,y-2,y+10,['#bddcca','#587b76','#324d50']));box(c,x+2,y+2,w-4,5,'#324f51');
        for(let j=5;j<w-2;j+=9){let xx=x+j;
          stroke(c,[[xx-dir*2,y+6],[xx+dir,y+3],[xx+dir,y+6]],Math.sin(t*6-j*.25)>0?'#c8f3cb':'#77b49b',1.4)}
        if(Number.isFinite(f.tx)){stroke(c,[[f.tx-8,y-2],[f.tx-3,y-2]],'#afd5ba',1.5);stroke(c,[[f.tx+3,y-2],[f.tx+8,y-2]],'#afd5ba',1.5)}
      }else if(f.type==='belt'){
        box(c,x,y-1,w,12,gradient(c,y-1,y+11,['#b0b49e','#354a4a','#4b5d58','#98a68b']));
        for(let j=6;j<w-3;j+=15){let xx=x+j;oval(c,xx,y+5,3.7,3.7,'#2c4042');const a=t*5*dir;stroke(c,[[xx-2*Math.cos(a),y+5-2*Math.sin(a)],[xx+2*Math.cos(a),y+5+2*Math.sin(a)]],'#9fa891',.9)}
        c.save();c.beginPath();c.rect(x+1,y-1,w-2,3);c.clip();
        for(let j=-15;j<w+15;j+=13){let xx=x+j+(t*24%13)*dir;stroke(c,[[xx,y-1],[xx+dir*3,y+2]],'#e3c88c',1.5)}c.restore()
      }
    }c.restore()
  };
  const heads=[
    {helmet:'#64736b',band:'#bd8051',visor:'#f4d49c'},
    {helmet:'#586e7d',band:'#88bcc2',visor:'#c2e5df'},
    {helmet:'#65784e',band:'#b4c482',visor:'#f0dc9d'},
    {helmet:'#7d637c',band:'#cb98ba',visor:'#e2d0d9'}
  ];
  function head(c,i,x,y,z=1){
    const h=heads[i],colors=outfits[i];c.save();c.translate(x,y);c.scale(z,z);
    oval(c,.3,.2,5.1,5.8,'#514b44');oval(c,1,-.1,4.3,4.8,colors[3]);
    shape(c,[[2,-1],[5,-.7],[5.8,.8],[4.6,1.3],[4.2,3.1],[2.5,4.3],[1,3.4]],'#ad805f');
    oval(c,-.4,-2,5.6,4.8,h.helmet,-.13);
    shape(c,[[-5.9,-2],[-2,-3.6],[4,-3.4],[6.5,-2.4],[5.4,-1.2],[1.8,-1.4],[-4.8,.7]],h.band);
    stroke(c,[[-4.2,-4.1],[-1.8,-5.4],[1,-5.6]],'#d7d7bc',.65);
    if(i===0){box(c,-2.5,-4.8,2.5,1.7,'#dcc296');stroke(c,[[1.4,-.5],[4,-.9]],'#504c42',1)}
    if(i===1){oval(c,2.7,-1,3.7,1.5,'#304d58',-.1);stroke(c,[[1,-1.2],[4.1,-1.5]],h.visor,1);oval(c,-3.5,0,1.6,2.3,'#455962')}
    if(i===2){shape(c,[[-4,-1],[-7,2],[-4,1],[-6,4],[-1,1]],h.band);stroke(c,[[2,-.5],[4,-.8]],'#524d38',1)}
    if(i===3){shape(c,[[-4,1],[1,1.7],[4.9,1],[3.5,4.2],[.1,5],[-3,3]],'#545261');stroke(c,[[2,-.6],[4,-1]],'#514451',1)}
    c.restore()
  }
  function gun(c,w){
    if(w===8){stroke(c,[[0,0],[4,-2],[6,2],[8,-2],[10,0]],"#ffca69",2);oval(c,13,0,5,4,"#df6839")}
    else if(w===9){stroke(c,[[0,0],[11,0],[14,-4],[16,0],[12,4]],"#80f2db",2)}
    else if(w===0){shape(c,[[2,-1.2],[17,-2.6],[14,.3],[2,1.3]],'#dbe7de','#637b7a',.65);stroke(c,[[1,-2.6],[2,2.7]],'#c69d69',1.8);stroke(c,[[-3,.2],[1,0]],'#79614e',2)}
    else if(w===1){stroke(c,[[-7,0],[20,0]],'#a88a65',1.75);shape(c,[[17,-1.5],[25,0],[17,1.5]],'#d4e3d8','#748b88',.5)}
    else if(w===2){stroke(c,[[-4,0],[13,0]],'#a78660',2.2);shape(c,[[8,-3],[12,-3],[15,-6],[17,-4],[16,2],[13,5],[9,5],[10,2]],'#bbccc6','#60716d',.85)}
    else if(w===7){
      stroke(c,[[-4,2],[13,-3]],'#594c43',3.2);stroke(c,[[-4,1.6],[13,-3.2]],'#af906b',1.8);
      shape(c,[[8,-6],[10,-9],[16,-9],[19,-1],[17,1],[12,3]],'#718c8c','#394d50',1);
      shape(c,[[10,-8],[15,-8],[16,-5],[11,-5]],'#a3b8b1');
      stroke(c,[[11,-6],[13.5,-.4]],'#f1c77c',1.5);stroke(c,[[14,-7.3],[16.7,-1.2]],'#dba561',1.2);
    }else{
      const len=[0,0,0,8.5,17,14,26][w]||10;
      shape(c,[[-5,-.8],[-1,-2],[5,-1.7],[5,1],[-1,1.2],[-4,3]],w===4?'#926d4d':'#4b5655','#303d3d',.7);
      box(c,1,-2,len*.68,2.7,'#53605e');box(c,len*.54,-1.6,len*.46,1.8,'#89948a');box(c,len-1,-1.9,2,2.3,'#465556');
      if(w!==6)stroke(c,[[3,.3],[2,3]],'#594f42',1.8);
      if(w===4)box(c,7,-.5,6,1.9,'#a78661');
      if(w===5)shape(c,[[5,.3],[7,.3],[6.5,4],[4.8,3.4]],'#45514c');
      if(w===6){box(c,2,-4.2,7,1.6,'#435749');box(c,1.5,-4.5,1.4,2.1,'#9cac97');box(c,3,-3,1,1.4,'#344742');stroke(c,[[10,.5],[13,2.5]],'#9a8062',1.8)}
    }
  }
  const gearSprites=[],bodySprites=[];
  function sprite(cache,key,x,y,w,h,paint){
    if(!cache[key]){
      const cv=document.createElement('canvas');cv.width=w*3;cv.height=h*3;
      const ctx=cv.getContext('2d');ctx.scale(3,3);ctx.translate(-x,-y);
      ctx.lineJoin='round';ctx.lineCap='round';paint(ctx);cache[key]=cv
    }
    return cache[key]
  }
  window.paintFighter=(c,p,t=0)=>{
    if(p.hp<=0)return;
    const i=(p.i||0)%4,col=outfits[i],dir=p.dx<0?-1:1,sl=p.slide>0;
    const foot=sl?6:16,height=Math.max(0,FLOOR-(p.y+foot)),run=Math.min(1,Math.abs(p.speed||0)/80),cycle=p.stride||0;
    const kick=Math.min(1,(p.recoil||0)/.09),shine=Math.min(1,(p.flash||0)/.14);
    const altitude=Math.min(1,height/35),shadow=Math.max(4,10-height*.06);
    oval(c,p.x,FLOOR+1,shadow,1.9,'rgba(26,40,39,'+(.4-altitude*.18)+')');
    c.save();c.translate(p.x,p.y);c.scale(dir,1);c.lineJoin='round';c.lineCap='round';
    const bob=sl?0:Math.sin(cycle*2)*run*.7,hipY=sl?1:4+bob;
    function limb(points,thick,color){stroke(c,points,'#34403e',thick+1.2);stroke(c,points,color,thick)}
    for(let j=0;j<2;j++){
      let ph=cycle+j*Math.PI,step=Math.cos(ph)*run,shoe=sl?(j?10:-10):j?3.5:-4;
      let bootY=foot-Math.max(0,Math.sin(ph))*run*3.5-altitude*(j?4:6);
      let toe=shoe+(sl?0:step*5),knee=sl?(j?4:-7):shoe+1+Math.sin(ph)*run*2;
      limb([[sl?-1:0,hipY],[knee,sl?3:9+bob-altitude*3],[toe,bootY-2]],j?3.7:3.1,j?col[4]:'#4a5550');
      limb([[toe-1,bootY-1.3],[toe+2.5,bootY-1.1]],2,'#354442');
    }
    c.save();c.translate(sl?-2:0,bob);
    const torso=sprite(bodySprites,i*2+Number(sl),-14,-21,26,32,ctx=>{
      const ny=sl?-3:-8,baseHip=sl?1:4;
    shape(ctx,[[-4,ny+2],[-7,ny+4],[-7,baseHip-1],[-3,baseHip+1],[2,baseHip+1],[4,ny+5],[3,ny+2]],col[1],'#3e4944',1);
    shape(ctx,[[-5,ny+3],[0,ny+2],[3,ny+4],[2,baseHip-1],[-3,baseHip]],col[4]);
    stroke(ctx,[[-4,ny+3],[-1,ny+7],[2,ny+8]],col[0],1.5);
    shape(ctx,[[-6,ny+3],[-8,ny+2],[-9,ny+6],[-7,ny+9],[-5,ny+7]],'#5c6153');
    head(ctx,i,sl?-3:0,sl?-2:ny-2);
    });
    c.drawImage(torso,-14,-21,26,32);
    c.restore();
    c.translate(-kick*1.6,0);limb([[-2,sl?-.8:-4],[1.5,1.2],[5,.1]],2.6,col[1]);
    c.translate(5,0);const w=p.w||0;
    const gear=sprite(gearSprites,w,-9,-12,40,24,ctx=>gun(ctx,w));c.drawImage(gear,-9,-12,40,24);oval(c,-.5,.3,1.45,1.15,col[3]);
    if(w===0&&p.guard>0){
      const life=Math.max(0,Math.min(1,(p.guardHP??50)/(p.guardMaxHP||50)));
      const glow=life>.54?'#d4eee8':life>.27?'#f4d08c':'#f69a7c';
      c.beginPath();c.moveTo(5,-10);c.quadraticCurveTo(16,-4,10,6);c.quadraticCurveTo(8,10,5,12);c.quadraticCurveTo(1,5,2,-6);c.closePath();
      c.fillStyle='#77c8c53b';c.fill();c.strokeStyle=glow;c.lineWidth=1.3;c.stroke();
      if(life<.75)stroke(c,[[9,-6],[6,-2],[8,1],[5,4]],glow,.8);
      if(life<.4)stroke(c,[[10,5],[7,3],[6,6],[4,7]],glow,.8);
      stroke(c,[[2,-12],[11,-12]],'#455755',1.5);stroke(c,[[2,-12],[2+9*life,-12]],glow,1.5);
    }
    if(shine>.1){c.globalAlpha=shine*.7;oval(c,-6,-4,4,5,'#fff2bc')}
    c.restore()
  };
  window.portrait=(c,i=0)=>{
    i=i%4;c.save();c.imageSmoothingEnabled=true;const col=outfits[i];
    box(c,0,0,64,64,gradient(c,0,64,['#465858','#25383b']));oval(c,37,27,24,24,'#a3aa8e20');
    shape(c,[[-4,64],[7,48],[25,41],[43,41],[60,51],[69,64]],col[1]);shape(c,[[8,64],[17,49],[32,43],[50,48],[56,64]],col[4]);
    stroke(c,[[17,48],[27,58],[43,63]],col[0],3);head(c,i,32,29,3.55);c.restore()
  };
  const waveSprites=[];
  window.paintWave=(c,s)=>{
    const pic=sprite(waveSprites,0,-30,-17,48,34,ctx=>{
      shape(ctx,[[-28,5],[-9,1],[-20,-2],[-5,-3],[-10,-10],[0,-6],[-1,-14],[8,-9],[14,-1],[10,5],[1,11],[-6,13],[-4,7],[-13,9],[-9,5]],'#53a99c65');
      ctx.beginPath();ctx.moveTo(-8,-14);ctx.bezierCurveTo(10,-11,14,-3,14,0);ctx.bezierCurveTo(12,5,6,12,-9,15);ctx.bezierCurveTo(2,8,5,4,6,0);ctx.quadraticCurveTo(4,-7,-8,-14);ctx.fillStyle='#91e1c8';ctx.fill();
      curve(ctx,0,-10,11,-5,12,0,'#fff1b4',1.6);curve(ctx,12,0,10,5,0,11,'#fcebb0',1.4);
      stroke(ctx,[[-24,2],[-15,1]],'#9fe2bb',1);stroke(ctx,[[-17,-6],[-10,-5]],'#e6da94',.85)
    });
    c.save();c.translate(s.x,s.y-12);c.scale(s.dx<0?-1:1,1);c.drawImage(pic,-30,-17,48,34);c.restore()
  };
  window.paintEffect=(c,e,localId)=>{
    const u=Math.max(0,Math.min(1,1-e.t/(e.life||1))),a=e.a||0,r=e.r||12,dir=Math.cos(a)<0?-1:1;
    const light=e.owner===localId?'#fff0ba':'#bcebf0';c.save();c.translate(e.x,e.y);c.globalAlpha=Math.min(1,(1-u)*3);c.lineCap='round';
    function ray(theta,from,to,color,width){stroke(c,[[Math.cos(theta)*from,Math.sin(theta)*from],[Math.cos(theta)*to,Math.sin(theta)*to]],color,width)}
    function arc(rad,lo,hi,color,wt){c.beginPath();c.arc(0,0,rad,lo,hi);c.strokeStyle=color;c.lineWidth=wt;c.stroke()}
    if(e.type==='swing'){
      if(e.w===1){ray(a,12+u*18,r,light,1.6);ray(a+.04,14,r*.85,'#bdd5bf',.65)}
      else{let span=e.r>40?TAU:2.3,theta=a-span/2+span*Math.min(1,u*1.4);
        arc(r*.81,theta-.94,theta,'#a4b9a494',3.4);arc(r*.84,theta-.64,theta,light,1.3)}
    }else if(e.type==='muzzle'){
      const reach=e.w===6?32:e.w===4?22:e.w===5?20:14;c.rotate(a);c.translate(reach,0);
      const z=1-u;box(c,-13,-13,26,26,glow(c,0,0,12,'#ffca7973','#ffca7900'));
      shape(c,[[0,-1],[-1,-4*z],[5*z,-2*z],[9*z,-4*z],[7*z,-1*z],[16*z,0],[7*z,1*z],[10*z,4*z],[3*z,2*z],[-1,3*z]],'#ffd483');oval(c,2,0,4*z,1.5*z,'#fff7c7')
    }else if(e.type==='block'||e.type==='stock'){
      let facing=e.type==='block'?a+Math.PI:a;arc(10+u*10,facing-.8,facing+.8,e.type==='block'?'#c8faf1':light,2-u);
      for(let j=-1;j<=1;j++)ray(facing+j*.4,11+u*6,14+u*8,light,.9);
    }else if(e.type==='dust'){
      for(let j=0;j<6;j++){let ph=j*2.4;oval(c,Math.cos(ph)*(5+u*14),3-u*(3+j%3),2+u*2,1.2+u,'#9b9c877d')}
    }else{
      let wall=e.type==='wall';for(let j=-3;j<=3;j++){
        let theta=a+(wall?Math.PI:0)+j*.58;ray(theta,2+u*(7+Math.abs(j)),5+u*(10+Math.abs(j)*2),j%2?light:'#d69471',j%2?.85:1.5)
      }
    }
    c.restore()
  };
})();
