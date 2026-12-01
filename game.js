"use strict";
const weapons=["短剑","长枪","战斧","手枪","霰弹枪","冲锋枪","狙击枪"], specials=["格挡","架枪","回旋斩","稳枪点射","枪托推击","集中连射","固定护盾"], capacity=[0,0,0,8,2,20,3];
const cfg={map:0,online:false,mode:0,level:0,goal:3,mirror:false,fill:true,allied:true};
const floorY=250;
const worldWidth=1280, center=worldWidth/2;
const spawn=[463,817,400,880];
let players=[],walls=[],shots=[],effects=[],score=[],phase="idle",clock=0,round=0,cap={},message="",lastMirror=-1,localId=0,slots=1,aiInputs={},held={},remoteKeys={},demoTime=0;
const mapNames=["货运堆场","弹射船坞","逆流分拣站"];
const layouts=[[[235,218,34,32,"crate"],[547,230,32,20,"crate"],[701,230,32,20,"crate"],[1011,218,34,32,"crate"]],[],[]];
const features=[[],[
 {type:"pad",x:487,y:250,w:36,h:8,dx:1,tx:747},
 {type:"pad",x:757,y:250,w:36,h:8,dx:-1,tx:533}],
 [{type:"belt",x:355,y:250,w:255,h:10,dx:1},
  {type:"belt",x:670,y:250,w:255,h:10,dx:-1}]];
let map=0,serial=0;
function inside(x,y,f,r=0){return x+r>f.x&&x-r<f.x+f.w&&y+r>f.y&&y-r<f.y+f.h}
function fx(type,p,r=12,life=.2){effects.push({id:++serial,type,x:p.x,y:p.y,a:Math.atan2(p.dy,p.dx),r,w:p.w,owner:p.i,t:life,life})}
function resetMap(){walls=layouts[map].map(([x,y,w,h,type])=>({x,y,w,h,type,hp:60}));shots=[];effects=[]}
function fighter(i,w){let x=cfg.mode===2&&cfg.allied?[463,400,817,880][i]:spawn[i];return {x,y:floorY-16,feet:floorY,vy:0,i,w,dx:x<center?1:-1,dy:0,hp:100,team:cfg.mode===2?(cfg.allied?Math.floor(i/2):i%2):i,ammo:capacity[w],slide:0,jump:0,cd:0,skill:0,guard:0,brace:0,charge:0,burst:0,reload:0,wind:0,ready:false,old:{}}}
function equip(p,w){p.w=(w+weapons.length)%weapons.length;p.ammo=capacity[p.w]}
function newRound(){let old=players;resetMap();round++;clock=5;phase="prep";cap={};aiInputs={};lastMirror=lastMirror<0?Math.floor(Math.random()*weapons.length):(lastMirror+1+Math.floor(Math.random()*(weapons.length-1)))%weapons.length;players=Array.from({length:cfg.mode?4:2},(_,i)=>fighter(i,cfg.mirror?lastMirror:old[i]?.w??(i?Math.floor(Math.random()*weapons.length):0)));held={};remoteKeys={}}
function newMatch(){map=cfg.map===3?Math.floor(Math.random()*3):cfg.map;score=[0,0,0,0];players=[];round=0;lastMirror=-1;newRound()}
function win(team){if(team!=null)score[team]++;message=team==null?"本回合平局":(cfg.mode===2?["橙队","蓝队"][team]:"P"+(team+1))+" 赢得回合";phase=score[team]>=cfg.goal?"done":"result";clock=2.2}
function position(p){p.y=p.feet-(p.slide?6:16)}
function move(p,distance){
 let x=Math.max(12,Math.min(worldWidth-12,p.x+distance));
 for(const box of walls){
  if(p.feet<=box.y+.01)continue;
  if(distance>0&&p.x<=box.x-6&&x>box.x-6)x=box.x-6;
  if(distance<0&&p.x>=box.x+box.w+6&&x<box.x+box.w+6)x=box.x+box.w+6;
 }
 for(const other of players){
  if(!other.hp||other.team===p.team||Math.abs(other.feet-p.feet)>19)continue;
  if(distance>0&&p.x<=other.x-10&&x>other.x-10)x=other.x-10;
  if(distance<0&&p.x>=other.x+10&&x<other.x+10)x=other.x+10;
 }
 p.x=x;
}
function device(p,type){return features[map].find(f=>f.type===type&&p.x>=f.x&&p.x<=f.x+f.w&&p.feet>=floorY-.1)}
function damageBox(box,d){box.hp-=d;if(box.hp<=0)walls=walls.filter(item=>item!==box)}
function hit(p,d,dx,dy,owner){let origin={...p,i:owner,dx,dy};if(p.guard>0&&p.dx*dx+p.dy*dy<-.25){fx("block",origin,15);p.guard=0;p.shield=.08;return}if(p.shield>0)return;p.hp=Math.max(0,p.hp-d);p.flash=.14;p.hx=dx;p.hy=dy;fx("hit",origin,14,.23)}
function deployShield(p){
 const x=Math.max(0,Math.min(worldWidth-8,p.x+p.dx*22-4));
 if(players.some(q=>q.hp&&q.x+6>x&&q.x-6<x+8)||walls.some(b=>x<b.x+b.w&&x+8>b.x))return false;
 walls.push({type:"shield",x,y:0,w:8,h:floorY+1,hp:150,ttl:2});return true
}
function traceRifle(p,actors=players){
 let distance=p.dx>0?worldWidth-p.x:p.x, target=null, prop=null;
 function visit(left,right,actor,wall){
  if((p.dx>0&&right<p.x)||(p.dx<0&&left>p.x))return;
  const d=Math.max(0,p.dx>0?left-p.x:p.x-right);
  if(d<distance){distance=d;target=actor;prop=wall}
 }
 for(const wall of walls)if(p.y>=wall.y&&p.y<=wall.y+wall.h)visit(wall.x,wall.x+wall.w,null,wall);
 for(const q of actors)if(q.hp&&q.team!==p.team&&p.y>=q.y-(q.slide?4:12)&&p.y<=q.y+(q.slide?6:16))visit(q.x-7,q.x+7,q,null);
 return {x:p.x+p.dx*distance,target,prop,distance}
}
function arc(p,range,damage,wide,push=0,type="swing"){
 p.swing=.18;
 const barriers=walls.filter(o=>o.type==="shield");
 const blockedByShield=x=>barriers.some(b=>p.x<b.x&&x>=b.x+b.w||p.x>b.x+b.w&&x<=b.x);
 for(const box of [...walls]){
  const mid=box.x+box.w/2;
  if(!blockedByShield(mid)&&Math.abs(mid-p.x)<range+box.w/2&&p.y>=box.y-range&&p.y<=box.y+box.h+range&&(wide< -1||(mid-p.x)*p.dx>0))damageBox(box,p.w===2&&wide< -1&&box.type==="crate"?Math.max(box.hp,damage):damage)
 }
 for(const q of players){
  if(!q.hp||q.team===p.team||blockedByShield(q.x))continue;
  const x=q.x-p.x,y=q.y-p.y,d=Math.hypot(x,y)||1;
  if(d<range&&x*p.dx/d>wide){hit(q,damage,x/d,y/d,p.i);move(q,x/d*push)}
 }
 fx(type,p,range,.18)
}
function shoot(p,angle,damage,range){shots.push({id:++serial,owner:p.i,x:p.x,y:p.y,dx:Math.cos(angle),dy:Math.sin(angle),team:p.team,damage,range})}
function attack(p,special=false){let w=p.w;if(p.cd||p.reload)return;if(w<3){arc(p,[30,49,37][w],[29,34,44][w],[.1,.78,-.1][w]);p.cd=[.3,.52,.7][w]}else{if(!p.ammo)return;p.ammo--;if(!p.ammo)p.emptyLatch=true;p.recoil=.09;fx("muzzle",p,12,.09);if(w===6){
 const ray=traceRifle(p);if(ray.target)hit(ray.target,70,p.dx,0,p.i);else if(ray.prop)damageBox(ray.prop,70);
 fx("tracer",p,ray.distance,.115);p.cd=1.2;beep(62,.08);return
}let a=Math.atan2(p.dy,p.dx);for(let j=0;j<(w===4?6:1);j++)shoot(p,a+(w===4?(j-2.5)*.095:w===5&&!special?(Math.random()-.5)*.25:0),[0,0,0,21,10,10][w],special&&w===3?550:[0,0,0,320,140,300][w]);p.cd=[0,0,0,.32,.78,.105][w]}beep(w<3?135:80,.026)}
function bot(p,dt){
 const state=aiInputs[p.i];
 if(state&&state.next>0){state.next-=dt;return state.keys}
 const targets=players.filter(q=>q.hp&&q.team!==p.team);
 const target=targets.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
 if(!target)return {};
 const gap=Math.abs(target.x-p.x),dir=Math.sign(target.x-p.x)||p.dx;
 const obstacle=walls.some(b=>dir*(b.x+b.w/2-p.x)>0&&Math.abs(b.x+b.w/2-p.x)<42);
 const danger=shots.some(s=>s.team!==p.team&&s.dx*(p.x-s.x)>0&&Math.abs(p.x-s.x)<75);
 let mx=dir;
 if(clock<=0)mx=Math.abs(center-p.x)>12?Math.sign(center-p.x):0;
 else if(!obstacle&&gap<(p.w<3?20:130)&&p.dx===dir)mx=0;
 const keys={mx,fire:gap<(p.w===6?worldWidth:p.w<3?48:315)||obstacle,r:p.w>=3&&!p.ammo,
 jump:obstacle||!!device(p,"pad")||(danger&&Math.random()<.18+cfg.level*.2),
 shift:gap>65&&Math.random()<.12,e:Math.random()<.16&&gap<(p.w<3||p.w===4?42:180)};
 aiInputs[p.i]={keys,next:[.36,.25,.16,.09][cfg.level]};return keys
}
function controls(h){return {mx:+!!h.KeyD-+!!h.KeyA,fire:!!h.KeyJ,e:h.KeyE,shift:h.ShiftLeft||h.ShiftRight,jump:h.Space,r:h.KeyR}}
function tick(p,k,dt){if(!p.hp)return;let old=p.old;for(let key of ["slide","swing","recoil","cd","skill","guard","brace","flash","shield","wind","reload"]) {let v=p[key]||0;p[key]=Math.max(0,v-dt);if(v&&!p[key]){if(key==="reload")p.ammo=capacity[p.w];if(key==="wind"){arc(p,48,40,-2,16)}}}
const mx=k.mx||0;
if(mx&&!p.brace&&!p.burst)p.dx=Math.sign(mx);
if(k.shift&&!old.shift&&!p.jump&&!p.slide){p.slide=.26;p.sx=p.dx}
p.jumpBuffer=(k.jump&&!old.jump) ? .10 : Math.max(0,(p.jumpBuffer||0)-dt);
if(p.jumpBuffer>0&&!p.slide&&!p.jump){
 p.jumpBuffer=0;
 const pad=device(p,"pad");
 p.vy=pad?-310:-236;
 p.launchSpeed=pad?(pad.tx-p.x)/(620/660):0;
 p.jump=1;fx("dust",p)
}
const startX=p.x;
if(p.jump&&p.launchSpeed)move(p,p.launchSpeed*dt);
else if(p.slide)move(p,p.sx*215*dt);
else if(!p.brace)move(p,mx*dt*(p.charge?38:115));
const belt=device(p,"belt");if(!p.jump&&belt)move(p,belt.dx*52*dt);
let surface=floorY;
for(const box of walls)if(p.x+5>box.x&&p.x-5<box.x+box.w&&p.feet<=box.y+.01)surface=Math.min(surface,box.y);
const nextFeet=p.feet+p.vy*dt+330*dt*dt;p.vy+=660*dt;
if(nextFeet>=surface&&p.vy>=0){if(p.jump)fx("dust",{...p,y:surface});p.feet=surface;p.vy=0;p.jump=0;p.launchSpeed=0}
else {p.feet=nextFeet;p.jump=1}
position(p);
p.speed=Math.abs(p.x-startX)/dt;p.stride=(p.stride||0)+Math.abs(p.x-startX)*.16;
if(!k.fire)p.emptyLatch=false;
p.fireBuffer=k.fire&&!old.fire ? .10 : Math.max(0,(p.fireBuffer||0)-dt);
if(k.r&&p.w>=3&&!p.reload&&p.ammo<capacity[p.w])p.reload=p.w===6?2:1.25;
if(k.e&&!old.e&&!p.skill&&!p.reload){p.skill=2.1;switch(p.w){case 0:p.guard=.48;break;case 1:p.brace=1;break;case 2:p.wind=.32;break;case 3:p.charge=1;break;case 4:arc(p,31,9,-.1,26,"stock");break;case 5:if(p.ammo>=5)p.burst=5;break;case 6:p.skill=deployShield(p)?8:0;break}}
if(p.charge&&!k.e){p.charge=0;attack(p,true)}if(p.burst&&!p.cd){attack(p,true);p.burst--}if(p.brace){if(!k.e)p.brace=0;else if(players.some(q=>q.hp&&q.team!==p.team&&Math.hypot(q.x-p.x,q.y-p.y)<44&&((q.x-p.x)*p.dx+(q.y-p.y)*p.dy)>22)){arc(p,47,33,.55,18);p.brace=0}}
if((k.fire||p.fireBuffer>0)&&!k.e&&!p.wind&&!p.burst&&!p.brace&&!p.cd&&!p.reload){p.fireBuffer=0;if(p.w>=3&&!p.ammo){if(!p.emptyLatch&&!p.cd&&!p.reload){arc(p,22,8,.2,5,"stock");p.cd=.45}}else{attack(p);if(p.w>=3&&!p.ammo)p.emptyLatch=true}}p.old={...k}}
function step(dt){if(phase==="prep"){clock-=dt;if(clock<=0||players.slice(0,slots).every(p=>p.ready)){phase="fight";clock=50;held={};remoteKeys={}}return}if(phase==="result"){clock-=dt;if(clock<=0)newRound();return}if(phase!=="fight")return;clock-=dt;walls=walls.filter(b=>b.type!=="shield"||(b.ttl-=dt)>0);players.forEach((p,i)=>tick(p,i<slots?controls(i===0?held:remoteKeys[i]||{}):bot(p,dt),dt));
shots=shots.filter(s=>{for(let j=0;j<3;j++){let d=dt*320/3;s.x+=s.dx*d;s.y+=s.dy*d;s.range-=d;if(s.range<=0)return false;if(s.x<0||s.x>worldWidth||s.y>=floorY)return false;let box=walls.find(b=>inside(s.x,s.y,b));if(box){damageBox(box,s.damage);fx("wall",{...s,i:s.owner},8,.14);return false};let q=players.find(p=>p.team!==s.team&&p.hp&&Math.abs(p.x-s.x)<7&&s.y>=p.feet-(p.slide?10:28)&&s.y<=p.feet);if(q){hit(q,s.damage,s.dx,s.dy,s.owner);return false}}return true});effects=effects.filter(e=>(e.t-=dt)>0);let teams=[...new Set(players.filter(p=>p.hp).map(p=>p.team))];if(teams.length<=1){win(teams[0]);return}if(clock<=0){let on=[...new Set(players.filter(p=>p.hp&&Math.abs(p.x-center)<30&&p.feet===floorY).map(p=>p.team))];if(on.length===1){let team=on[0];cap[team]=(cap[team]||0)+dt;if(cap[team]>=5)win(team)}}}
resetMap();
