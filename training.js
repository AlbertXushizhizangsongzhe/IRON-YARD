let lesson=null;
function startTraining(){
 startAudio();
 const saved=lesson?.saved||{...cfg};
 Object.assign(cfg,{mode:0,online:false,mirror:false,doubleJump:false});
 map=0;resetMap();walls=[];held={};phase="training";localId=0;
 players=[fighter(0,0),fighter(1,0)];
 players[0].x=center;players[1].x=center+70;
 lesson={saved,index:0,distance:0,dir:0,warning:0};
 setup();document.activeElement.blur();
}
function leaveTraining(play=false){
 Object.assign(cfg,lesson.saved);lesson=null;held={};resetLobby();
 if(play){cfg.online=false;launch()}
}
function train(dt){
 const [p,dummy]=players,l=lesson;
 if(l.index===6)return;
 const x=p.x,k=controls(held);
 l.beam=Math.max(0,(l.beam||0)-dt);
 if(l.index<3)k.e=false;
 if(l.index!==2&&l.index!==5)k.fire=false;
 tick(p,k,dt);
 p.x=Math.max(center-100,Math.min(center+100,p.x));
 effects=effects.filter(e=>(e.t-=dt)>0);
 dummy.flash=Math.max(0,(dummy.flash||0)-dt);
 if(l.index===0&&k.mx){
  l.distance+=Math.abs(p.x-x);if(!l.dir)l.dir=k.mx;
  if(l.distance>=12&&k.mx!==l.dir)l.index++;
 }else if(l.index===1&&p.jump&&p.vy<0&&k.jump){
  l.index++;p.x=center;dummy.x=p.x+p.dx*24
 }else if(l.index===2&&dummy.hp<100){l.index++;dummy.hp=100}
 else if(l.index===3&&p.guard){
  l.index++;l.warning=1.5;p.guard=0;p.feet=floorY;p.jump=0;p.vy=0;p.x=center;dummy.x=center+90;p.dx=1
 }else if(l.index===4){
  l.warning-=dt;
  if(l.warning<=0){
   l.beam=.15;
  if(p.slide&&p.feet-10>234){l.index++;p.x=center;dummy.x=p.x-p.sx*21;l.turn=-p.sx;p.dx=p.sx;p.cd=0;p.slide=0}
   else {l.warning=1.5;l.retry=true;fx("block",p)}
  }
 }else if(l.index===5&&dummy.hp<100){
  if(p.dx===l.turn)l.index++;else dummy.hp=100
 }
}
function trainingTip(){
 const touch=navigator.maxTouchPoints>0,l=lesson;
 return [touch?"按住左右键移动，再反向转身":"按 A 或 D 移动，再按反方向转身",touch?"点跳跃":"按空格跳跃",touch?"靠近并面向假人，点攻击":"靠近并面向假人，按 J 攻击",touch?"点技能格挡":"按 E 格挡",
 (l.retry?"再试一次 · ":"")+"预警线收拢时"+(touch?"点滑铲":"按 Shift 滑铲"),(l.turn===1?"向右":"向左")+"转身，靠近并击中假人","训练完成"][l.index]
}
function drawTraining(){
 if(lesson.index===4||lesson.beam){
  ctx.save();ctx.strokeStyle="#ff633a";ctx.lineWidth=2;
  for(const sign of [-1,1]){const y=234+sign*(lesson.beam?0:lesson.warning*25);ctx.beginPath();ctx.moveTo(center-120,y);ctx.lineTo(center+120,y);ctx.stroke()}
  ctx.restore()
 }
}
