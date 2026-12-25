"use strict";
// Exchange complete session descriptions in a private chat instead of a signaling server.
class YardEvents {
 constructor(){this.handlers=new Map()}
 on(name,fn){this.handlers.set(name,fn)}
 emit(name,value){this.handlers.get(name)?.(value)}
}
class YardChannel extends YardEvents {
 constructor(pc,done){
  super();this.pc=pc;this.done=done;this.open=false;
  pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed")this.close()};
 }
 bind(dc){
  this.dataChannel=dc;
  dc.onopen=()=>{this.open=true;this.emit("open")};
  dc.onmessage=e=>{
   let d;try{d=JSON.parse(e.data)}catch{return}
   if(d&&typeof d.type==="string")this.emit("data",d)
  };
  dc.onclose=dc.onerror=()=>this.close()
 }
 send(d){if(this.dataChannel?.readyState==="open")this.dataChannel.send(JSON.stringify(d))}
 close(){
  if(this.closed)return;
  this.closed=true;this.open=false;this.pc.close();this.done();this.emit("close")
 }
}
class DirectRoom extends YardEvents {
 constructor(join,config){
  super();this.manual=true;this.join=join;this.config=config;this.channels=new Set();
  queueMicrotask(()=>{if(!this.destroyed)this.emit("open")})
 }
 connect(){return this.makeLink()}
 makeLink(){
  const pc=new RTCPeerConnection(this.config);
  const link=new YardChannel(pc,()=>this.channels.delete(link));
  this.channels.add(link);
  if(this.join)pc.ondatachannel=e=>link.bind(e.channel);
  else link.bind(pc.createDataChannel("yard"));
  return link
 }
 destroy(){this.destroyed=true;for(const link of this.channels)link.close()}
 async describe(pc){
  await pc.setLocalDescription(await (this.join?pc.createAnswer():pc.createOffer()));
  if(pc.iceGatheringState!=="complete")await new Promise(resolve=>{
   const finish=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()};
   const timer=setTimeout(finish,5000);
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==="complete")finish()}
  });
  const sdp=pc.localDescription?.sdp;
  if(!sdp?.includes("a=candidate:"))throw Error("浏览器未提供网络地址。请允许本地网络访问或更换网络。");
  return (this.join?"IY-A-":"IY-O-")+btoa(sdp)
 }
 async accept(pc,text){
  const token=text.replace(/\s/g,"");
  if(!token.startsWith(this.join?"IY-O-":"IY-A-")||token.length>65536)throw Error(this.join?"请粘贴房主的完整邀请":"请粘贴好友的完整回执");
  await pc.setRemoteDescription({type:this.join?"offer":"answer",sdp:atob(token.slice(5))})
 }
}
function directMenu(){
 disconnect();
 modal('<h2>免查房直连</h2><p>不需要六位码。双方都选直连，每位好友使用单独邀请。</p><p>邀请和回执含网络地址，仅私发给信任的好友。</p><button id="invite">我是房主</button><button id="accept">我是好友</button><button id="normal">六位码联机</button>');
 $("#invite").onclick=()=>connectRoom(false,"",0,true);
 $("#accept").onclick=()=>connectRoom(true,"",0,true);
 $("#normal").onclick=openNet
}
function exchange(session,link){
 const join=session.join,pc=link.pc;
 const alive=()=>session===peer&&!session.destroyed&&phase==="idle"&&!link.closed;
 modal('<h2>免查房直连</h2><p id="step"></p><textarea id="outToken" readonly hidden rows="3" aria-label="发送内容"></textarea><button id="copyToken" hidden>复制</button><textarea id="inToken" rows="3" maxlength="65536" aria-label="接收内容"></textarea><button id="submitToken"></button><button id="cancelToken">取消</button>');
 const step=$("#step"),out=$("#outToken"),input=$("#inToken"),copy=$("#copyToken"),submit=$("#submitToken");
 step.textContent=join?"粘贴房主发来的邀请。":"正在生成邀请…";
 input.placeholder=join?"粘贴邀请 IY-O-…":"粘贴好友回执 IY-A-…";
 submit.textContent=join?"生成回执":"确认连接";
 submit.disabled=!join;
 $("#cancelToken").onclick=()=>{if(join)directMenu();else{link.close();roomScreen()}};
 copy.onclick=async()=>{
  out.select();
  try{await navigator.clipboard.writeText(out.value);copy.textContent="已复制"}catch{copy.textContent="已选中，请手动复制"}
 };
 async function publish(){
  const token=await session.describe(pc);
  if(!alive())return;
  out.value=token;copy.hidden=out.hidden=false;
  step.textContent=join?"把回执私发给房主，留在这里等待确认。":"复制邀请私发给一位好友，再粘贴对方的回执。";
  if(!join)submit.disabled=false
 }
 submit.onclick=async()=>{
  submit.disabled=true;
  try{
   await session.accept(pc,input.value);
   if(!alive())return;
   input.hidden=submit.hidden=true;
   if(join){step.textContent="正在生成回执…";await publish()}
   else{copy.hidden=out.hidden=true;step.textContent="回执已接受，正在连接…"}
   setTimeout(()=>{if(alive()&&!link.open)step.textContent="仍未连通。请确认房主已粘贴回执，或双方切换到同一 Wi-Fi 后重新邀请。"},20000)
  }catch(e){step.textContent=e.name==="Error"?e.message:"内容不完整或不匹配，请核对后重试。";submit.disabled=false}
 };
 if(!join)publish().catch(e=>{step.textContent=e.message})
}
