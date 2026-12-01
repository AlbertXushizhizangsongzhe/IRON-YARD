"use strict";
const weapons=["短剑","长枪","战斧","手枪","霰弹枪","冲锋枪"], specials=["格挡","架枪","回旋斩","稳枪点射","枪托推击","集中连射"], capacity=[0,0,0,8,2,20];
const cfg={map:0,online:false,mode:0,level:0,goal:3,mirror:false,fill:true,allied:true};
const base=[[105,68,48,27,"crate"],[486,263,48,27,"crate"],[205,70,20,71,"wall"],[415,219,20,71,"wall"],[133,221,68,17,"wall"],[439,122,68,17,"wall"],[275,98,84,9,"rail"],[280,254,84,9,"rail"],[244,197,27,27,"crate"],[370,141,27,27,"crate"]];
const spawn=[[65,179],[575,179],[100,300],[540,55]];
let players=[],walls=[],shots=[],effects=[],score=[],phase="idle",clock=0,round=0,cap={},message="",lastMirror=-1,localId=0,slots=1,aiInputs={},held={},remoteKeys={},demoTime=0;
const mapNames=["货运堆场","弹射船坞","逆流分拣站"];
const layouts=[base,
 [[127,72,55,24,"crate"],[458,264,55,24,"crate"],[188,236,62,15,"wall"],[390,99,62,15,"wall"],[270,64,23,30,"crate"],[347,266,23,30,"crate"]],
 [[130,62,71,18,"wall"],[439,280,71,18,"wall"],[115,239,36,27,"crate"],[489,94,36,27,"crate"],[249,91,51,12,"rail"],[340,257,51,12,"rail"]]];
const features=[[],[
 {type:"pit",x:294,y:106,w:52,h:49},{type:"pit",x:294,y:205,w:52,h:49},
 {type:"pad",x:244,y:122,w:30,h:25,dx:1,dy:-.3,tx:381,ty:100},
 {type:"pad",x:366,y:213,w:30,h:25,dx:-1,dy:.3,tx:259,ty:260}],
 [{type:"belt",x:165,y:147,w:310,h:26,dx:1,dy:0},{type:"belt",x:165,y:187,w:310,h:26,dx:-1,dy:0}]];
let map=0,serial=0;
function inside(x,y,f,r=0){return x+r>f.x&&x-r<f.x+f.w&&y+r>f.y&&y-r<f.y+f.h}
function fx(type,p,r=12,life=.2){effects.push({id:++serial,type,x:p.x,y:p.y,a:Math.atan2(p.dy,p.dx),r,w:p.w,owner:p.i,t:life,life})}
function resetMap(){walls=layouts[map].map(([x,y,w,h,type])=>({x,y,w,h,type}));shots=[];effects=[]}
function fighter(i,w){let [x,y]=spawn[i];return {x,y,i,w,dx:i%2?-1:1,dy:0,hp:100,team:cfg.mode===2?(cfg.allied?Math.floor(i/2):i%2):i,ammo:capacity[w],slide:0,jump:0,cd:0,skill:0,guard:0,brace:0,charge:0,burst:0,reload:0,wind:0,ready:false,old:{}}}
function equip(p,w){p.w=(w+6)%6;p.ammo=capacity[p.w]}
function newRound(){let old=players;resetMap();round++;clock=5;phase="prep";cap={};aiInputs={};lastMirror=lastMirror<0?Math.floor(Math.random()*6):(lastMirror+1+Math.floor(Math.random()*5))%6;players=Array.from({length:cfg.mode?4:2},(_,i)=>fighter(i,cfg.mirror?lastMirror:old[i]?.w??(i?Math.floor(Math.random()*6):0)));held={};remoteKeys={}}
function newMatch(){map=cfg.map===3?Math.floor(Math.random()*3):cfg.map;score=[0,0,0,0];players=[];round=0;lastMirror=-1;newRound()}
function win(team){if(team!=null)score[team]++;message=team==null?"本回合平局":(cfg.mode===2?["橙队","蓝队"][team]:"P"+(team+1))+" 赢得回合";phase=score[team]>=cfg.goal?"done":"result";clock=2.2}
const norm=(x,y)=>{let n=Math.hypot(x,y)||1;return [x/n,y/n]};
function blocked(x,y,r=5,jump=0){return x<18+r||x>622-r||y<18+r||y>342-r||(!jump&&features[map].some(f=>f.type==="pit"&&inside(x,y,f,r)))||walls.some(o=>(o.type!=="rail"||jump<=0)&&x+r>o.x&&x-r<o.x+o.w&&y+r>o.y&&y-r<o.y+o.h)}
function move(p,x,y){if(!blocked(p.x+x,p.y,5,p.jump))p.x+=x;if(!blocked(p.x,p.y+y,5,p.jump))p.y+=y}
function hit(p,d,dx,dy,owner){let origin={...p,i:owner,dx,dy};if(p.guard>0&&p.dx*dx+p.dy*dy<-.25){fx("block",origin,15);p.guard=0;p.shield=.08;return}if(p.shield>0)return;p.hp=Math.max(0,p.hp-d);p.flash=.14;p.hx=dx;p.hy=dy;fx("hit",origin,14,.23)}
function arc(p,range,damage,wide,push=0,type="swing"){for(let q of players){if(q.hp<=0||q.team===p.team)continue;let x=q.x-p.x,y=q.y-p.y,d=Math.hypot(x,y)||1;if(d<range&&((x*p.dx+y*p.dy)/d>wide)){hit(q,damage,x/d,y/d,p.i);move(q,x/d*push,y/d*push)}}fx(type,p,range,.18)}
function shoot(p,angle,damage,range){shots.push({id:++serial,owner:p.i,x:p.x,y:p.y,dx:Math.cos(angle),dy:Math.sin(angle),team:p.team,damage,range})}
function attack(p,special=false){let w=p.w;if(p.cd||p.reload)return;if(w<3){arc(p,[30,49,37][w],[29,34,44][w],[.1,.78,-.1][w]);p.cd=[.3,.52,.7][w]}else{if(!p.ammo)return;p.ammo--;if(!p.ammo)p.emptyLatch=true;p.recoil=.09;fx("muzzle",p,12,.09);let a=Math.atan2(p.dy,p.dx);for(let j=0;j<(w===4?6:1);j++)shoot(p,a+(w===4?(j-2.5)*.095:w===5&&!special?(Math.random()-.5)*.25:0)+(p.jump?(Math.random()-.5)*.15:0),[0,0,0,21,10,10][w],special&&w===3?550:[0,0,0,320,140,300][w]);p.cd=[0,0,0,.32,.78,.105][w]}beep(w<3?135:80,.026)}
function navigate(p,tx,ty){let grid=18,cell=v=>Math.round(v/grid),sx=cell(p.x),sy=cell(p.y),queue=[[sx,sy,0,0]],seen=new Set([sx+','+sy]),best=null,dist=Infinity;for(let j=0;j<queue.length;j++){let [x,y,fx,fy]=queue[j],d=Math.hypot(x*grid-tx,y*grid-ty);if(j&&d<dist){dist=d;best=[fx*grid-p.x,fy*grid-p.y];if(d<18)break}for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){let u=x+a,v=y+b,k=u+','+v;if(!seen.has(k)&&!blocked(u*grid,v*grid,7)&&!blocked((u+x)*grid/2,(v+y)*grid/2,7)){seen.add(k);queue.push([u,v,j?fx:u,j?fy:v])}}}return best||[tx-p.x,ty-p.y]}
function bot(p,dt){let state=aiInputs[p.i]||{};if((state.next||0)>0){state.next-=dt;return state.k}let q=players.filter(q=>q.hp&&q.team!==p.team).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(!q)return {};let x=q.x-p.x,y=q.y-p.y,d=Math.hypot(x,y),clear=true;for(let s=8;s<d;s+=9)if(blocked(p.x+x*s/d,p.y+y*s/d,1,1))clear=false;let dest=clock<=0&&Math.hypot(p.x-320,p.y-180)>25?[320,180]:[q.x,q.y],pad=features[map].find(f=>f.type==="pad"&&Math.hypot(p.x-f.x-f.w/2,p.y-f.y-f.h/2)+Math.hypot(dest[0]-f.tx,dest[1]-f.ty)+55<Math.hypot(dest[0]-p.x,dest[1]-p.y)),mv=navigate(p,...(pad?[pad.x+pad.w/2,pad.y+pad.h/2]:dest));if(clear&&p.w>=3&&d<140&&clock>0)mv=d<60?[-x,-y]:[0,0];let aim=Math.atan2(y,x)+(Math.random()-.5)*[.55,.32,.15,.04][cfg.level],k={jump:!!pad&&inside(p.x,p.y,pad),mx:Math.sign(mv[0])*(Math.abs(mv[0])>3),my:Math.sign(mv[1])*(Math.abs(mv[1])>3),ax:Math.cos(aim),ay:Math.sin(aim),fire:clear&&d<(p.w<3?43:310),e:clear&&Math.random()<.18&&d<(p.w<3||p.w===4?45:210),r:p.w>=3&&!p.ammo,shift:Math.random()<.1&&d>50};aiInputs[p.i]={k,next:[.37,.26,.17,.10][cfg.level]};return k}
function controls(h){return {mx:+!!h.KeyD-+!!h.KeyA,my:+!!h.KeyS-+!!h.KeyW,fire:!!h.KeyJ,e:h.KeyE,shift:h.ShiftLeft||h.ShiftRight,jump:h.Space,r:h.KeyR}}
function tick(p,k,dt){if(!p.hp)return;let old=p.old;for(let key of ["slide","jump","recoil","cd","skill","guard","brace","flash","shield","wind","reload"]) {let v=p[key]||0;p[key]=Math.max(0,v-dt);if(v&&!p[key]){if(key==="reload")p.ammo=capacity[p.w];if(key==="wind"){arc(p,48,40,-2,16);walls=walls.filter(o=>o.type!=="crate"||Math.hypot(o.x+o.w/2-p.x,o.y+o.h/2-p.y)>59)}}}
let [mx,my]=norm(k.mx||0,k.my||0);if(!p.brace&&!p.burst){if(k.ax||k.ay)[p.dx,p.dy]=norm(k.ax,k.ay);else if(mx||my){p.dx=mx;p.dy=my}}
if(k.shift&&!old.shift&&!p.jump&&!p.slide){p.slide=.26;p.sx=mx||my?mx:p.dx;p.sy=mx||my?my:p.dy}
if(k.jump&&!old.jump&&!p.slide&&!p.jump){let pad=features[map].find(f=>f.type==="pad"&&inside(p.x,p.y,f));p.jump=pad ? .72 : .48;p.flight=pad?{x:pad.tx,y:pad.ty}:null;p.jx=p.x;p.jy=p.y;fx("dust",p)}
if(p.flight){let t=1-p.jump/.72;p.x=p.jx+(p.flight.x-p.jx)*t;p.y=p.jy+(p.flight.y-p.jy)*t;p.air=Math.sin(t*Math.PI)*26;if(!p.jump){p.flight=null;fx("dust",p)}}else if(p.slide)move(p,p.sx*dt*215,p.sy*dt*215);else if(!p.brace)move(p,mx*dt*(p.charge?34:80),my*dt*(p.charge?34:80));if(!p.jump&&p.jx!=null){if(blocked(p.x,p.y)){p.x=p.jx;p.y=p.jy}p.jx=null}
let belt=features[map].find(f=>f.type==="belt"&&inside(p.x,p.y,f));if(!p.jump&&belt)move(p,belt.dx*52*dt,0);
if(!k.fire)p.emptyLatch=false;
if(k.r&&p.w>=3&&!p.reload&&p.ammo<capacity[p.w])p.reload=1.25;
if(k.e&&!old.e&&!p.skill&&!p.reload){p.skill=2.1;switch(p.w){case 0:p.guard=.48;break;case 1:p.brace=1;break;case 2:p.wind=.32;break;case 3:p.charge=1;break;case 4:arc(p,31,9,-.1,26,"stock");break;case 5:if(p.ammo>=5)p.burst=5;break}}
if(p.charge&&!k.e){p.charge=0;attack(p,true)}if(p.burst&&!p.cd){attack(p,true);p.burst--}if(p.brace){if(!k.e)p.brace=0;else if(players.some(q=>q.hp&&q.team!==p.team&&Math.hypot(q.x-p.x,q.y-p.y)<44&&((q.x-p.x)*p.dx+(q.y-p.y)*p.dy)>22)){arc(p,47,33,.55,18);p.brace=0}}
if(k.fire&&!k.e&&!p.wind&&!p.burst&&!p.brace){if(p.w>=3&&!p.ammo){if(!p.emptyLatch&&!p.cd&&!p.reload){arc(p,22,8,.2,5,"stock");p.cd=.45}}else{attack(p);if(p.w>=3&&!p.ammo)p.emptyLatch=true}}p.old={...k}}
function step(dt){if(phase==="prep"){clock-=dt;if(clock<=0||players.slice(0,slots).every(p=>p.ready)){phase="fight";clock=50;held={};remoteKeys={}}return}if(phase==="result"){clock-=dt;if(clock<=0)newRound();return}if(phase!=="fight")return;clock-=dt;players.forEach((p,i)=>tick(p,i<slots?controls(i===0?held:remoteKeys[i]||{}):bot(p,dt),dt));
shots=shots.filter(s=>{for(let j=0;j<3;j++){let d=dt*320/3;s.x+=s.dx*d;s.y+=s.dy*d;s.range-=d;if(s.range<=0)return false;if(blocked(s.x,s.y,0,1)){fx("wall",{...s,i:s.owner},8,.14);return false};let q=players.find(p=>p.team!==s.team&&p.hp&&Math.hypot(p.x-s.x,p.y-s.y)<9);if(q){hit(q,s.damage,s.dx,s.dy,s.owner);return false}}return true});effects=effects.filter(e=>(e.t-=dt)>0);let teams=[...new Set(players.filter(p=>p.hp).map(p=>p.team))];if(teams.length<=1){win(teams[0]);return}if(clock<=0){let on=[...new Set(players.filter(p=>p.hp&&Math.hypot(p.x-320,p.y-180)<37).map(p=>p.team))];if(on.length===1){let team=on[0];cap[team]=(cap[team]||0)+dt;if(cap[team]>=5)win(team)}}}
resetMap();
