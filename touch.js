(() => {
 const touchMode=navigator.maxTouchPoints>0||matchMedia("(any-pointer: coarse)").matches;
 if(!touchMode)return;
 const panel=document.querySelector("#touchPanel"),picker=document.querySelector("#touchPick");
 const fingers=new Map(),pending=new Map();let signature="",lastPhase="";
 function send(code,down){keyboard({code,repeat:false,preventDefault(){}},down)}
 function release(event){
  const item=fingers.get(event.pointerId);if(!item)return;
  fingers.delete(event.pointerId);
  if([...fingers.values()].some(f=>f.code===item.code))return;
  const finish=()=>{send(item.code,false);pending.delete(item.code)};
  const delay=event.type==="pointerup"?Math.max(0,48-performance.now()+item.time):0;
  pending.set(item.code,setTimeout(finish,delay));
 }
 function clear(){
  for(const id of pending.values())clearTimeout(id);
  for(const code of new Set([...pending.keys(),...[...fingers.values()].map(f=>f.code)]))send(code,false);
  pending.clear();fingers.clear()
 }
 panel.addEventListener("pointerdown",e=>{
  const button=e.target.closest("[data-key]");if(!button)return;
  e.preventDefault();const code=button.dataset.key;
  clearTimeout(pending.get(code));pending.delete(code);
  fingers.set(e.pointerId,{code,time:performance.now()});button.setPointerCapture(e.pointerId);send(code,true)
 });
 for(const type of ["pointerup","pointercancel","lostpointercapture"])panel.addEventListener(type,release);
 window.addEventListener("blur",clear);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});
 panel.oncontextmenu=e=>e.preventDefault();
 document.querySelector("#touchExit").onclick=()=>{clear();launch()};
 for(const [i,name] of weapons.entries()){
  const b=document.createElement("button");b.textContent=name;
  b.onclick=()=>{const dir=i-players[localId].w;if(guest)hostLink?.send({type:"pick",dir,ready:false});else pick(localId,dir,false)};
  picker.appendChild(b)
 }
 const ok=document.createElement("button");ok.textContent="就绪";ok.onclick=()=>{if(guest)hostLink?.send({type:"pick",dir:0,ready:true});else pick(localId,0,true)};picker.appendChild(ok);
 window.updateTouch=()=>{
  const p=players[localId];if(lastPhase!==phase){clear();lastPhase=phase}
  const key=[phase,p?.w,p?.ammo,!!p?.reload,!!p?.hp,p?.ready,cfg.mirror,map===3&&platforms.some(f=>p&&p.feet===f.y&&p.x>=f.x&&p.x<=f.x+f.w)].join("/");
  if(key===signature)return;signature=key;
  const active=phase!=="idle";document.body.classList.toggle("touchMatch",active);panel.hidden=!active;if(!active||!p)return;
  panel.dataset.phase=lesson?"fight":phase;panel.dataset.alive=p.hp?"yes":"no";
  const ammo=document.querySelector("#touchAmmo");ammo.hidden=!isGun(p.w)||phase!=="fight"||!p.hp;ammo.textContent=p.reload?"换弹中":p.ammo+"/"+capacity[p.w]+" 换弹";
  document.querySelector("#touchDrop").hidden=key.endsWith("/false");
  [...picker.children].forEach((b,i)=>{b.hidden=i<weapons.length&&(i>=weaponCount()||cfg.mirror&&i!==p.w);b.disabled=p.ready||(cfg.mirror&&i<weapons.length);b.classList.toggle("active",i===p.w)});
  ok.textContent=p.ready?"已就绪":"就绪";
 }
})();
