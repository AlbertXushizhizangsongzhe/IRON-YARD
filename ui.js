"use strict";
const $=s=>document.querySelector(s),arena=$("#arena"),ctx=arena.getContext("2d"),dialog=$("#dlg"),keys=$("#keyrow");
let sound=true,ac,peer,links=[],guest=false,hostLink,room="",netMsg="",netReady=false,lobbyCount=1,lastHud="",lastDuel="",lastSync=0,netEpoch=0;
function beep(f,t){if(!sound||!ac)return;let o=ac.createOscillator(),g=ac.createGain();o.type="square";o.frequency.value=f;g.gain.value=.017;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+t)}
function startAudio(){try{ac??=new AudioContext();ac.resume().catch(()=>{})}catch{}}
$("#sound").onclick=()=>{startAudio();sound=!sound;$("#sound").textContent="♪ 音效 "+(sound?"开":"关");beep(300,.05)};
keys.innerHTML=[["A / D","左右移动 / 转身"],["J","攻击 / 空弹枪托"],["Shift","滑铲"],["Space","跳跃"],["S","下楼"],["E","武器动作"],["R","换弹"],["Q","备战换武器"]].map(([k,n])=>'<div><kbd>'+k+'</kbd>'+n+'</div>').join("");
function buttons(arr,val,field,cls){return '<div class="'+cls+'">'+arr.map((v,i)=>'<button data-field="'+field+'" data-v="'+i+'" aria-pressed="'+(val===i)+'" class="'+(val===i?'active':'')+'">'+v+'</button>').join("")+'</div>'}
function mapPicker(){return '<label class="label">竞技场<select id="mapChoice">'+[...mapNames,'随机地图'].map((n,i)=>'<option '+(cfg.map===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'}
function updateMapTag(){$(".maptag").innerHTML='MAP 0'+(map+1)+' <b>'+mapNames[map]+'</b>'+(['',' · 跳板上按空格',' · 传送带上跳起可脱离',' · 空格二段跳 / S 下楼',' · 警灯预告升降'][map])}
$("#again").onclick=startTraining;$("#back").onclick=()=>leaveTraining();$("#playNow").onclick=()=>leaveTraining(true);
function setup(){
 $("#coach").hidden=!lesson;
 $("#duel").hidden=!!lesson;
if(phase==="idle")resetMap();let live=phase!=="idle";$("#settings").innerHTML='<fieldset '+(live?'disabled':'')+' style="margin:0;padding:0;border:0">'+buttons(["对战 AI","好友联机"],+cfg.online,"online","tabs")+'<label class="label">对战模式</label>'+buttons(["1 v 1","四人混战","2 v 2"],cfg.mode,"mode","modes")+'<div class="pair"><label class="label">AI 难度<select id="lvl">'+["普通","难","高难","地狱"].map((x,i)=>'<option '+(i===cfg.level?'selected':'')+'>'+x+'</option>').join("")+'</select></label><label class="label">胜利条件<select id="goal"><option>先赢 3 回合</option><option '+(cfg.goal===5?'selected':'')+'>先赢 5 回合</option></select></label></div><label class="check"><input type="checkbox" id="mirror" '+(cfg.mirror?'checked':'')+'> 镜像武器局</label>'+(cfg.online?'<label class="check"><input type="checkbox" id="fill" '+(cfg.fill?'checked':'')+'> 空位补 AI</label>':'')+(cfg.mode===2?'<label class="check"><input type="checkbox" id="rotation" '+(cfg.rotation?'checked':'')+'> 双点轮班 · 占领 20 秒得一胜</label>':'')+mapPicker()+'<label class="check"><input id="jump2" type="checkbox" '+(cfg.map===3?'checked disabled':cfg.doubleJump?'checked':'')+'> 二段跳'+(cfg.map===3?'（车间固定开启）':'')+'</label>'+([3,5].includes(cfg.map)?'<label class="check"><input id="moving" type="checkbox" '+(cfg.movingFlag?'checked':'')+'> 车间移动争点</label>':'')+'</fieldset><button class="launch" id="launch">'+(live?'返回大厅':cfg.online?'进入联机大厅':'▶　开始对战')+'<span>ENTER</span></button>';
$("#settings").querySelectorAll("[data-field]").forEach(b=>b.onclick=()=>{cfg[b.dataset.field]=b.dataset.field==="online"?!!+b.dataset.v:+b.dataset.v;setup();$('#settings [data-field="'+b.dataset.field+'"][data-v="'+b.dataset.v+'"]').focus()});$("#mapChoice").onchange=e=>{cfg.map=e.target.selectedIndex;map=cfg.map===5?0:cfg.map;resetMap();setup()};updateMapTag();$("#lvl").onchange=e=>cfg.level=e.target.selectedIndex;$("#goal").onchange=e=>cfg.goal=e.target.selectedIndex?5:3;$("#mirror").onchange=e=>cfg.mirror=e.target.checked;if($("#fill"))$("#fill").onchange=e=>cfg.fill=e.target.checked;$("#jump2").onchange=e=>cfg.doubleJump=e.target.checked;if($("#moving"))$("#moving").onchange=e=>cfg.movingFlag=e.target.checked;if($("#rotation"))$("#rotation").onchange=e=>cfg.rotation=e.target.checked;$("#launch").onclick=launch;
 if(!live){$("#settings").insertAdjacentHTML("beforeend",'<button id="tutorial">新手教程</button>');$("#tutorial").onclick=startTraining}}
function launch(){if(lesson){leaveTraining();return}startAudio();if(phase!=="idle"){modal('<h2>退出当前对局？</h2><button id="leave">退出对局</button>');$("#leave").onclick=()=>{disconnect();dialog.close();resetLobby()};return}if(cfg.online){openNet();return}slots=1;localId=0;newMatch();setup();document.activeElement.blur()}
function modal(html){held={};if(guest&&localId&&hostLink?.open)hostLink.send({type:"keys",keys:{}});$("#dialogBody").innerHTML=html;if(!dialog.open)dialog.showModal()}
function resetLobby(){map=cfg.map===5?0:cfg.map;phase="idle";players=[];resetMap();lastDuel="";setup()}
let joinTimer,lastCode="",retryJoin=false;
function disconnect(){clearTimeout(joinTimer);netEpoch++;retryJoin=false;let p=peer;peer=null;p?.destroy();links=[];room="";guest=false;netReady=false;localId=0;lobbyCount=1;hostLink=null}
$("#closeDlg").onclick=()=>dialog.close();dialog.addEventListener("close",()=>{if(phase==="idle")disconnect()});
function openNet(){modal('<h2>好友联机</h2><p>由房主选择赛制，好友输入六位房间码加入。</p><p><a href="iron-yard.html" download>下载便携网页版给好友</a></p><button id="create">创建房间</button><input id="code" type="text" maxlength="6" placeholder="六位房间码" aria-label="房间码"><button id="join">加入</button><button id="manual">免查房直连</button>');$("#manual").onclick=directMenu;$("#code").value=lastCode;$("#create").onclick=()=>connectRoom(false);$("#join").onclick=()=>{let v=$("#code").value.trim().toUpperCase();if(/^[A-Z0-9]{6}$/.test(v))connectRoom(true,v);else $("#code").focus()};$("#code").onkeydown=e=>{if(e.key==="Enter")$("#join").click()}}
function roomScreen(){
 const manual=peer?.manual;
 modal('<h2>'+(manual?'免查房直连':room&&(guest||netReady)?'房间 '+room:'连接房间')+'</h2><p id="networkStatus"></p>'+(!guest&&netReady?'<button id="roomStart">开始对战</button>':'')+(retryJoin?'<button id="sameRoom">重试加入</button>':'')+(manual?(!guest&&netReady&&links.length<(cfg.mode?3:1)?'<button id="addFriend">邀请好友</button>':''):'<button id="manual">免查房直连</button>')+'<button id="retry">重新选择房间</button>');if($("#manual"))$("#manual").onclick=directMenu;
 if($("#addFriend"))$("#addFriend").onclick=()=>{
  const link=peer.makeLink();peer.emit("connection",link);exchange(peer,link)
 };
 if($("#sameRoom"))$("#sameRoom").onclick=()=>connectRoom(true,lastCode);$("#networkStatus").textContent=netMsg||('已加入 '+lobbyCount+' / '+(cfg.mode?4:2)+' 人');$("#retry").onclick=()=>{disconnect();openNet()};if($("#roomStart"))$("#roomStart").onclick=()=>{slots=links.length+1;if(!cfg.fill&&slots<(cfg.mode?4:2)){netMsg="等待其他玩家加入，当前未启用 AI 补位。";roomScreen();return}newMatch();dialog.close();setup();sync()}}
// Open Relay publishes this shared static-auth value for TURN clients.
// https://www.metered.ca/tools/openrelay/  Never embed a private API key here.
async function roomConfig(){
 const iceServers=[{urls:"stun:stun.cloudflare.com:3478"},{urls:"stun:stun.l.google.com:19302"}];
 if(crypto.subtle){
  try{
   const username=Math.floor(Date.now()/1000+86400)+":yard-"+crypto.getRandomValues(new Uint32Array(1))[0];
   const enc=new TextEncoder();
   const key=await crypto.subtle.importKey("raw",enc.encode("openrelayprojectsecret"),{name:"HMAC",hash:"SHA-1"},false,["sign"]);
   const mac=await crypto.subtle.sign("HMAC",key,enc.encode(username));
   const host="staticauth.openrelay.metered.ca";
   iceServers.push({urls:["turn:"+host+":80?transport=udp","turn:"+host+":443?transport=tcp","turns:"+host+":443?transport=tcp"],username,credential:btoa(String.fromCharCode(...new Uint8Array(mac)))});
  }catch{ /* Keep direct connections available in restricted browsers. */ }
 }
 return {iceServers,sdpSemantics:"unified-plan"};
}
async function connectRoom(join,code,attempt=0,manual=false){
 disconnect();const epoch=netEpoch;guest=join;if(join)lastCode=code;
 room=code||Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x%32]).join("");
 const id="ironyard-yard-v6-"+room;
 let stage="service", seated=false;
 if(join)window.yardAnalytics?.room("room_join_attempt",stage);
 const active=()=>epoch===netEpoch;
 function status(msg){netMsg=msg;roomScreen()}
 function fail(msg){if(!active())return;if(join&&!seated)window.yardAnalytics?.room("room_join_failed",stage);disconnect();guest=join;room=join?code:"";retryJoin=join&&!manual;if(phase!=="idle")resetLobby();status(msg)}
 function deadline(msg,ms){clearTimeout(joinTimer);joinTimer=setTimeout(()=>fail(msg),ms)}
 status("正在连接联机服务…");deadline("无法访问房间服务 0.peerjs.com。请检查网络或切换热点。",14000);
 const config=await roomConfig();
 if(!active())return;
 try{peer=manual?new DirectRoom(join,config):new Peer(join?"yard-player-"+Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join(""):id,{config})}catch{fail("浏览器无法初始化联机服务。");return}
 let reconnects=0,reconnecting=false;
 function restore(){
  if(!active()||reconnecting||peer.destroyed||!peer.disconnected||phase!=="idle")return;
  if(reconnects>=4){
   if(phase==="idle")status("联机服务未恢复，暂时无法加入新玩家。请重新建房。");
   return
  }
  reconnecting=true;
  if(phase==="idle")status("正在恢复房间连接…");
  setTimeout(()=>{
   if(!active())return;
   reconnecting=false;
   if(phase==="idle"&&peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{restore()}
  },1000*++reconnects)
 }
 peer.on("disconnected",()=>{if(active()&&!join&&netReady)restore()});
 peer.on("error",e=>{
  if(!active())return;
  if(!join&&netReady&&phase!=="idle")return;
  if(!join&&netReady&&["webrtc","peer-unavailable","negotiation-failed"].includes(e.type))return;
  if(["network","socket-error","socket-closed","server-error"].includes(e.type)){
   if(join&&seated&&hostLink?.open)return;
   if(!join&&netReady&&!peer.destroyed){setTimeout(restore,100);return}
  }
  if(attempt<1&&phase==="idle"&&!netReady&&!seated&&["peer-unavailable","network","socket-error","webrtc"].includes(e.type)){
   clearTimeout(joinTimer);status("连接中断，正在自动重试…");
   joinTimer=setTimeout(()=>{if(active())connectRoom(join,code,attempt+1)},1200);return
  }
  fail(({"peer-unavailable":"找不到房间。请核对六位码，并确认房主仍在大厅。","unavailable-id":"房间码被占用，请重新创建。","network":"无法连接房间服务 0.peerjs.com，请检查网络或切换热点。","socket-error":"联机服务连接失败。","webrtc":"双方网络未能建立点对点连接。"}[e.type])||"联机连接失败 · "+e.type)});
 peer.on("connection",c=>{
  if(!active()||join){c.close();return}
  const handshake=manual?null:setTimeout(()=>{if(!links.includes(c))c.close()},24000);
  c.on("error",()=>{if(!links.includes(c))c.close()});
  c.on("data",d=>{
   if(!active())return;
   if(d.type==="hello"){
    clearTimeout(handshake);
    if(links.includes(c)){if(phase==="idle")refreshSeats();return}
    const reason=phase!=="idle"?"比赛已开始":links.length>=(cfg.mode?3:1)?"房间已满":"";
    if(reason){c.send({type:"reject",reason});setTimeout(()=>c.close(),400);return}
    links.push(c);refreshSeats();return
   }
   const i=links.indexOf(c)+1;if(i<1)return;
   if(d.type==="keys"&&d.keys&&typeof d.keys==="object")remoteKeys[i]=d.keys;if(d.type==="pick"&&Number.isSafeInteger(d.dir)&&Math.abs(d.dir)<=weapons.length)pick(i,Number(d.dir),d.ready)
  });
  c.on("close",()=>{clearTimeout(handshake);if(!active())return;const i=links.indexOf(c);if(i<0)return;
   if(phase==="idle"){links.splice(i,1);refreshSeats()}else fail("玩家离开，对局结束。")})
 });
 peer.on("open",()=>{
  if(!active())return;clearTimeout(joinTimer);
  if(!join){netReady=true;reconnects=0;if(phase==="idle")status("");if(manual)$("#addFriend")?.click();return}
  stage="lookup";status("正在查找房主并协商连接…");deadline("未能连上房主。请确认双方打开最新版游戏；可用原房间码重试。",18000);
  let c;
  try{c=hostLink=peer.connect(id,{reliable:true});if(!c)throw Error()}catch{fail("无法创建联机通道，请重试。");return}
  if(manual){clearTimeout(joinTimer);exchange(peer,c)}
  const rtc=c.peerConnection;
  function inspectRoute(){
   if(!active()||c.open||!rtc)return;
   if(rtc.iceConnectionState==="failed"){fail("已找到房主，但直连与中继均失败。请尝试手机热点。");return}
   if(rtc.remoteDescription&&netMsg.startsWith("正在查找")){
    stage="direct";window.yardAnalytics?.room("room_host_found",stage);status("已找到房主，正在尝试直连和中继…");
    deadline("已找到房主，但连接超时。可用原码重试或切换热点。",16000)
   }
  }
  rtc?.addEventListener("signalingstatechange",inspectRoute);rtc?.addEventListener("iceconnectionstatechange",inspectRoute);
  c.on("open",()=>{if(!active())return;if(stage==="lookup")window.yardAnalytics?.room("room_host_found","direct");stage="seat";status("已连接房主，正在确认席位…");deadline("房主未确认席位，请重试。",8000);
   function hello(){if(active()&&!seated&&c.open){c.send({type:"hello"});setTimeout(hello,1000)}}
   hello()});
  c.on("error",()=>fail("点对点连接失败，请重试或更换网络。"));
  c.on("close",()=>fail("与房主的连接已断开。"));
  c.on("data",d=>{
   if(!active())return;
   if(d.type==="reject"){fail(d.reason);return}
   if(d.type==="seat"){if(!seated)window.yardAnalytics?.room("room_join_success","seat");seated=true;clearTimeout(joinTimer);localId=d.id;slots=d.count;Object.assign(cfg,d.cfg);status("P"+(localId+1)+" 已就位 · 等待房主开始");return}
   if(d.type==="state"){const first=phase==="idle";capture();netStamp=performance.now();({map,players,walls,shots,effects,score,phase,clock,round,cap,message}=d);if(first){geometry();heard=0;if(dialog.open)dialog.close();setup()}}
  })
 })
}
function refreshSeats(){lobbyCount=links.length+1;links.forEach((c,i)=>c.send({type:"seat",id:i+1,count:lobbyCount,cfg}));netMsg="";roomScreen()}
function sync(){let d={type:"state",map,players,walls,shots,effects,score,phase,clock,round,cap,message};links.forEach(c=>{if(c.open&&!(c.dataChannel?.bufferedAmount>24000))c.send(d)})}
function pick(i,dir,ready){if(phase!=="prep"||!players[i]||players[i].ready)return;if(ready)players[i].ready=true;else if(!cfg.mirror)equip(players[i],players[i].w+dir)}
function keyboard(e,down){if(dialog.open)return;let k=e.code;if(phase==="idle"){if(down&&k==="Enter"&&(document.activeElement===document.body||document.activeElement===document.documentElement)){e.preventDefault();launch()}return}if(!["Tab","F5","F12"].includes(k))e.preventDefault();if(down&&k==="Escape"){launch();return}if(phase==="fight"&&!players[localId]?.hp&&["ArrowLeft","ArrowRight"].includes(k)&&down&&!e.repeat){
 let alive=players.filter(p=>p.hp),i=alive.findIndex(p=>p.i===spectator);
 if(alive.length)spectator=alive[(i+(k==="ArrowLeft"?-1:1)+alive.length)%alive.length].i;return}
if(phase==="done"&&down&&k==="Enter"){disconnect();resetLobby();return}if(phase==="prep"&&down&&!e.repeat&&["ArrowLeft","ArrowRight","KeyQ","Enter"].includes(k)){let dir=k==="ArrowLeft"?-1:1,ready=k==="Enter";if(guest)hostLink?.send({type:"pick",dir,ready});else pick(localId,dir,ready);return}if(!!held[k]===down)return;held[k]=down;if(guest&&hostLink?.open)hostLink.send({type:"keys",keys:held})}
onkeydown=e=>keyboard(e,true);onkeyup=e=>keyboard(e,false);onblur=()=>{held={};if(guest&&hostLink?.open)hostLink.send({type:"keys",keys:{}})};
function duel(){if(lesson){$("#duel").textContent="";return}let arr=phase==="idle"?[fighter(0,0),fighter(1,3)]:players;let key=arr.map(p=>[p.i,p.w,phase==="idle"?0:score[p.team],p.hp<=0]).join("/") + phase+cfg.mode;if(key===lastDuel)return;lastDuel=key;$("#duel").innerHTML=arr.map((p,i)=>(i===1&&arr.length===2?'<b class="vs">VS</b>':'')+'<div class="unit"><canvas id="p'+i+'" width="64" height="64"></canvas><span><small>'+(i===localId?'PLAYER':i<slots?'PLAYER':'CPU')+' 0'+(i+1)+'</small>'+(phase==="idle"?(i?'训练对手':'本机玩家'):weapons[p.w]+' · '+score[p.team]+' 胜'+(cfg.mode===2?' · '+['橙队','蓝队'][p.team]:''))+'</span></div>').join("");arr.forEach((p,i)=>portrait($("#p"+i).getContext("2d"),i))}
let previous=[],oldShots=new Map(),lastRound=0,netStamp=0;
function capture(){previous=players.map(p=>({x:p.x,y:p.y,feet:p.feet,stride:p.stride||0}));oldShots=new Map(shots.map(s=>[s.id,{x:s.x,y:s.y}]));lastRound=round}
function blend(p,old,f){
 if(!old||lastRound!==round)return p;
 const sample={...p,x:old.x+(p.x-old.x)*f,y:old.y+(p.y-old.y)*f};
 if(p.feet!==undefined){sample.feet=old.feet+(p.feet-old.feet)*f;sample.stride=old.stride+((p.stride||0)-old.stride)*f}
 return sample
}
let lastOverlay="";let heard=0;
arena.width=1280;arena.height=720;ctx.setTransform(2,0,0,2,0,0);
let scenery=document.createElement("canvas"),sceneryKey="";
const zoom=1.23,viewWidth=640/zoom;
let cameraX=0,cameraTime=0,cameraRound=-1,spectator=0;
scenery.width=worldWidth*2;scenery.height=720;
function drawScenery(t){
 if(sceneryKey!==map+":"+worldWidth){
  const c=scenery.getContext("2d");c.setTransform(2,0,0,2,0,0);
  paintArena(c,[],t,map);
  for(const f of platforms){let k=1280/worldWidth;c.fillStyle="#473d32";c.fillRect(f.x*k,f.y,f.w*k,7);c.fillStyle="#e0a35d";c.fillRect(f.x*k,f.y,f.w*k,2)}
  sceneryKey=map+":"+worldWidth
 }
 ctx.imageSmoothingEnabled=true;ctx.drawImage(scenery,cameraX/worldWidth*scenery.width,0,viewWidth/worldWidth*scenery.width,scenery.height,cameraX,0,viewWidth,360)
}
function draw(t,f){
 let idle=phase==="idle",arr=idle?[{...fighter(0,6),x:center-128},{...fighter(1,3),x:center+124}]:players.map((p,i)=>blend(p,previous[i],f));
 let focus=arr[localId];if(!focus?.hp){focus=arr.find(p=>p.hp&&p.i===spectator)||arr.find(p=>p.hp);if(focus)spectator=focus.i}
 let aim=idle?center:(focus?.x??center)+(focus?.dx||0)*48;
 let dest=Math.max(0,Math.min(worldWidth-viewWidth,aim-viewWidth/2));
 cameraX=cameraRound!==round||idle?dest:cameraX+(dest-cameraX)*(1-Math.exp(-9*Math.min(.1,t-cameraTime)));
 cameraRound=round;cameraTime=t;
 ctx.save();ctx.scale(zoom,zoom);ctx.translate(-cameraX,-32);drawScenery(t);
 paintMechanisms(ctx,map,t*1000,features[map]);paintProps(ctx,walls.filter(b=>b.type!=="lift"));if(map===4)drawYard(ctx);if(lesson)drawTraining();
 for(const p of arr)if(p.hp&&p.w===6){
  const ray=traceRifle(p,arr);
  ctx.strokeStyle="rgba(255,53,53,.8)";ctx.lineWidth=.8;ctx.beginPath();
  ctx.moveTo(p.x+p.dx*Math.min(16,ray.distance),p.y);ctx.lineTo(ray.x,p.y);ctx.stroke();
  if(ray.target||ray.prop){ctx.fillStyle="#ff6457";ctx.beginPath();if(ray.headshot){ctx.moveTo(ray.x,p.y-3);ctx.lineTo(ray.x+3,p.y);ctx.lineTo(ray.x,p.y+3);ctx.lineTo(ray.x-3,p.y);ctx.closePath()}else ctx.arc(ray.x,p.y,1.7,0,Math.PI*2);ctx.fill()}
 }
 ctx.lineWidth=1;
if(shiftMode()&&phase==="fight")drawShift(ctx);else if(!idle&&clock<=0&&phase==="fight"){ctx.strokeStyle="#ffc56b";ctx.strokeRect(center-30,flagHeight()-4,60,4);ctx.fillStyle="#ffc56b";ctx.fillText("⚑",center,flagHeight()-18);if(map===3&&cfg.movingFlag&&(-clock)%8>=6)ctx.fillText("下一处 ⚑",center,flagHeight(1)-12)}for(let p of arr){if(!p.hp||p.x<cameraX-45||p.x>cameraX+viewWidth+45)continue;paintFighter(ctx,p,t);
 if(p.i===localId)skillRing(ctx,p);
 if(p.hook){ctx.strokeStyle="#85ffe5";ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.hook.target,148);ctx.stroke();ctx.strokeRect(p.hook.target-10,178,20,4)}
 if(p.charging||p.recovery){ctx.fillStyle="#fff2a6";ctx.fillText(p.charging?"蓄力":"收招",p.x,p.y-40)}
 ctx.fillStyle="#172320";ctx.fillRect(p.x-11,p.y-25,22,3);ctx.fillStyle=["#ff9a53","#59c9d4","#b1cf77","#d1a1d3"][p.i];ctx.fillRect(p.x-11,p.y-25,22*p.hp/100,3);ctx.font="bold 8px monospace";ctx.textAlign="center";ctx.fillText(lesson&&p.i?"假人":idle?(p.i?"CPU":"P1"):"P"+(p.i+1),p.x,p.y-28);if(p.guard||p.brace||p.charge||p.wind){ctx.strokeStyle="#ffdc88";ctx.beginPath();ctx.arc(p.x,p.y,14,0,7);ctx.stroke()}}ctx.strokeStyle="#fff5ba";for(let bullet of shots){let s=blend(bullet,oldShots.get(bullet.id),f);if(s.wave){paintWave(ctx,s);continue}ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.dx*6,s.y-s.dy*6);ctx.stroke()}for(let e of effects){if(e.type==="tracer"){ctx.save();ctx.globalAlpha=e.t/e.life;ctx.strokeStyle="#fff2a4";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(e.a)*e.r,e.y);ctx.stroke();ctx.restore()}else if(e.type==="headshot"){ctx.save();ctx.fillStyle="#ffe68e";ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.fillText("爆头",e.x,e.y-31-(e.life-e.t)*10);ctx.restore()}else paintEffect(ctx,e,localId);if(e.id>heard&&e.owner===localId){if(e.type==="headshot")beep(1380,.08);if(e.type==="hit"){beep(720,.035);beep(1040,.055)}if(e.type==="block")beep(1550,.052)}heard=Math.max(heard,e.id)}ctx.restore();
 let edges=[0,0];for(const q of arr){
  if(!q.hp||idle||q.i===localId)continue;
  const sx=(q.x-cameraX)*zoom;if(sx>=10&&sx<=630)continue;
  const side=+(sx>320),y=115+edges[side]++*19;
  ctx.fillStyle="#24332f";ctx.fillRect(side?599:0,y-11,41,17);
  ctx.fillStyle="#ffe4bd";ctx.font="bold 11px sans-serif";ctx.textAlign="center";ctx.fillText(side?'P'+(q.i+1)+' ›':'‹ P'+(q.i+1),side?618:20,y+1)
 }
 let p=players[localId];let txt=phase==="prep"?'第 '+round+' 回合 · '+(cfg.mirror?'镜像配装':'选择武器')+'<br>‹ '+weapons[p.w]+' ›<small>E '+specials[p.w]+'　／　'+(p.ready?'已就绪':(cfg.mirror?'Enter 就绪':'Q 换武器　Enter 就绪'))+'　'+Math.ceil(clock)+'s</small>':phase==="result"?message:phase==="done"?message.replace('回合','比赛')+'<small>Enter 返回大厅</small>':phase==="fight"&&!p.hp?(shiftMode()?'复活倒计时 '+Math.ceil(p.revive||3):'已出局 · 观战中 · ← → 切换角色'):'';if(lastOverlay!==txt){$("#overlay").innerHTML=txt;lastOverlay=txt};let hud=lesson?"训练假人 · 无计分":idle?"● 待机画面":'R'+round+'　'+(phase==="fight"?(shiftMode()?shiftHud():clock>0?Math.ceil(clock)+' 秒':'争点 '+Math.max(0,...Object.values(cap)).toFixed(1)+'/5 秒'):'备战终端')+(phase==="fight"&&p?'　'+(isGun(p.w)?(p.reload?'换弹中':p.ammo?p.ammo+'/'+capacity[p.w]:'空弹 · J 枪托 / R 换弹')+'　':'')+'E '+(p.skill?'冷却中':specials[p.w]):'');if(hud!==lastHud){$("#live").textContent=hud;lastHud=hud}duel()}
const tickSeconds=1/60;
let prev=0,accumulator=0;
function frame(t){
 window.updateTouch?.();
 if(lesson){
 if($("#coach span").textContent!==trainingTip())$("#coach span").textContent=trainingTip();$("#playNow").hidden=lesson.index!==6;
 }else window.yardAnalytics?.phase(phase,cfg);
 const dt=Math.min(.1,(t-(prev||t))/1000);prev=t;
 if(!guest){
  accumulator+=dt;
  while(accumulator>=tickSeconds){capture();if(lesson)train(tickSeconds);else step(tickSeconds);accumulator-=tickSeconds}
  if(links.length&&phase!=="idle"&&t-lastSync>45){sync();lastSync=t}
 }
 draw(t/1000,guest?Math.min(1,(t-netStamp)/50):accumulator/tickSeconds);
 requestAnimationFrame(frame)
}
setup();requestAnimationFrame(frame);
