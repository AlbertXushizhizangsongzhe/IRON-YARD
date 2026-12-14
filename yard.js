const anchors=()=>[center-110,center+110];
function yardSetup(){
 platforms=[-1,1].flatMap(side=>[
  {x:center+side*154-26,w:52,y:216},
  {x:center+side*103-32,w:64,y:182}
 ]);
}
function moveLift(dt){
 const box=walls.find(b=>b.type==="lift");
 if(!box)return;
 const old=box.y;
 box.elapsed=(box.elapsed+dt)%14;
 const part=box.elapsed%7,up=box.elapsed>=7;
 const progress=Math.max(0,part-6);
 box.y=226-44*(up?1-progress:progress);
 box.warning=part>=4&&part<6;
 for(const p of players){
  if(!p.hp||p.x<=box.x-6||p.x>=box.x+box.w+6)continue;
  if(!p.jump&&Math.abs(p.feet-old)<.01)p.feet=box.y;
  else if(p.feet>box.y&&p.feet-30<box.y+box.h){
   if(p.feet>old&&box.y+box.h<=220){p.feet=box.y+box.h+30;p.vy=Math.max(0,p.vy)}
   else {p.feet=box.y;p.vy=0;p.jump=0}
  }
  position(p)
 }
}
function hook(p){
 const target=anchors().filter(x=>(x-p.x)*p.dx>6&&Math.abs(x-p.x)<202).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x))[0];
 if(target===undefined)return;
 p.hook={target,time:0,from:p.x,start:p.feet};p.skill=4;p.slide=0;p.launchSpeed=0
}
function pull(p,dt){
 const h=p.hook;h.time+=dt;
 if(h.time<.28){h.start=p.feet;h.from=p.x;return}
 const t=Math.min(1,(h.time-.28)/.48);
 const feet=h.start+(182-h.start)*t-64*Math.sin(Math.PI*t);
 const x=h.from+(h.target-h.from)*t;
 const shield=walls.some(b=>b.type==="shield"&&Math.min(x,p.x)<b.x+b.w+6&&Math.max(x,p.x)>b.x-6);
 const blocked=walls.some(b=>b.type!=="shield"&&x>b.x&&x<b.x+b.w&&feet>b.y&&feet-28<b.y+b.h);
 if(shield||blocked){p.hook=null;return}
 p.feet=feet;p.x=x;p.vy=0;p.jump=1;position(p);
 if(t===1){p.hook=null;p.jump=0}
}
function drawYard(c){
 const lift=walls.find(b=>b.type==="lift");
 if(!lift)return;
 c.save();
 for(const x of anchors()){
  c.fillStyle="#283c43";c.fillRect(x-2,0,4,148);
  c.strokeStyle="#8ffff1";c.lineWidth=3;c.beginPath();c.arc(x,148,7,0,7);c.stroke();
  c.fillStyle="#d4fff6";c.fillText("⚓",x-4,151)
 }
 for(const x of [center-54,center+54]){
  c.fillStyle="#343e42";c.fillRect(x-2,0,4,lift.y);
  c.fillStyle=lift.warning&&Math.floor(lift.elapsed*6)%2?"#fff688":"#cb5625";c.fillRect(x-6,lift.y-6,12,6)
 }
 c.fillStyle="#3d302a";c.fillRect(lift.x,lift.y,lift.w,lift.h);
 c.fillStyle="#bb5734";c.fillRect(lift.x+2,lift.y+2,lift.w-4,lift.h-4);
 c.fillStyle="#793727";for(let x=lift.x+6;x<lift.x+lift.w;x+=8)c.fillRect(x,lift.y+3,3,18);
 c.fillStyle="#ffcf74";c.fillRect(lift.x,lift.y,lift.w,2);
 if(lift.warning){c.textAlign="center";c.fillText(lift.elapsed<7?"即将升起":"即将下降",center,lift.y-9)}
 c.restore()
}
function skillRing(c,p){
 c.save();c.translate(p.x+19,p.y-24);
 const max=[6,2.1,2.1,2.1,2.1,2.1,8,4,3,4][p.w];
 c.fillStyle="#152625";c.beginPath();c.arc(0,0,7,0,7);c.fill();
 c.strokeStyle="#ffd37c";c.lineWidth=1.5;c.beginPath();c.arc(0,0,6,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-p.skill/max));c.stroke();
 c.fillStyle="white";c.textAlign="center";c.font="bold 8px sans-serif";
 c.fillText(p.skill?Math.ceil(p.skill):p.guard||p.wind||p.charging?"…":p.w===9&&!anchors().some(x=>(x-p.x)*p.dx>6&&Math.abs(x-p.x)<202)?"–":"✓",0,3);c.restore()
}

const rotation={target:20,interval:12,notice:3,radius:48,respawn:3};
function shiftMode(){return cfg.mode===2&&cfg.rotation}
function shiftPoint(){
 const index=Math.floor(clock/rotation.interval);
 const offset=index%2?worldWidth*.18:-worldWidth*.18;
 return {x:center+offset,next:center-offset,left:(index+1)*rotation.interval-clock,label:index%2?"右":"左"}
}
function runShift(dt){
 const point=shiftPoint(),present=new Set();
 for(const p of players){
  if(!p.hp){
   p.revive=(p.revive??rotation.respawn)-dt;
   if(p.revive<=0)players[p.i]={...fighter(p.i,p.w),ready:true};
  }else if(!p.jump&&Math.abs(p.x-point.x)<=rotation.radius)present.add(p.team)
 }
 if(present.size===1){
  const [team]=present;cap[team]=(cap[team]||0)+dt;
  if(cap[team]+1e-8>=rotation.target){win(team);return}
 }
 clock+=dt
}
function drawShift(c){
 const point=shiftPoint();
 c.save();c.textAlign="center";c.font="bold 10px sans-serif";
 function marker(x,color,label){
  c.strokeStyle=color;c.lineWidth=2;c.strokeRect(x-rotation.radius,246,rotation.radius*2,4);
  c.fillStyle=color;c.fillText(label,x,203)
 }
 marker(point.x,"#ffe594","当前占领区");
 if(point.left<=rotation.notice)marker(point.next,"#83ede0","下一处");
 c.restore()
}
function shiftHud(){
 const point=shiftPoint();
 const next=point.left<=rotation.notice?" → "+(point.label==="左"?"右":"左"):"";
 return point.label+"点"+next+" "+Math.ceil(point.left)+"s · 橙 "+Math.floor(cap[0]||0)+" 蓝 "+Math.floor(cap[1]||0)+" / "+rotation.target
}
