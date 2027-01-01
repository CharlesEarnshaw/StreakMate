// Device-local audio preferences, independent of the habit database.
(()=>{
 const byId=id=>document.getElementById(id);
 const key='streakmate.audio.v1';
 const prefs={voice:true,voiceVolume:65,teasing:false,effects:true,music:false,effectsVolume:50,musicVolume:25};
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  for(const k in prefs)if(typeof saved?.[k]===typeof prefs[k])prefs[k]=typeof prefs[k]==='boolean'?saved[k]:Math.max(0,Math.min(100,saved[k]));
 }catch{}
 const buffers=new Map();
 let ctx,vocal,bgm,fx,track,loading=false,started=false,hidden=document.hidden,serial=0,last=-Infinity;
 const note=byId('soundStatus');
 function decode(name){
  if(!buffers.has(name)){
   const bytes=Uint8Array.from(atob(name.startsWith('voice')?lines[name.slice(5)].audio:window.streakSounds[name]),c=>c.charCodeAt(0));
   buffers.set(name,ctx.decodeAudioData(bytes.buffer));
  }
  return buffers.get(name);
 }
 function volumes(){
  if(!ctx)return;
  fx.gain.setTargetAtTime(prefs.effects?prefs.effectsVolume/100:0,ctx.currentTime,.015);
  vocal.gain.setTargetAtTime(prefs.voice?prefs.voiceVolume/100:0,ctx.currentTime,.015);
  bgm.gain.setTargetAtTime(prefs.music?prefs.musicVolume/100*(speech?.buffer ? .24 : 1):0,ctx.currentTime,.065);
 }
 function problem(){note.textContent='Audio unavailable. Reopen the app online and try again.'}
 async function music(){
  if(!ctx||hidden||loading||!prefs.music||track)return;
  loading=true;
  try{
   const buffer=await decode('music');
   if(hidden||!prefs.music)return;
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   source.loopEnd=Math.min(buffer.duration,26+2/3);
   source.connect(bgm);source.start();track=source;
  }catch{problem()}finally{loading=false}
 }
 function unlock(){
  if(hidden||(!prefs.effects&&!prefs.music&&!prefs.voice))return;
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    vocal=ctx.createGain();vocal.connect(ctx.destination);fx=ctx.createGain();bgm=ctx.createGain();fx.gain.value=bgm.gain.value=0;
    fx.connect(ctx.destination);bgm.connect(ctx.destination);volumes();
   }
   if(ctx.state!=='running')ctx.resume().catch(problem);
   started=true;music();
  }catch{problem()}
 }
 async function play(name){
  if(!prefs.effects||!prefs.effectsVolume||hidden)return;
  const now=performance.now();
  if(now-last<85&&['tap','pop'].includes(name))return;
  last=now;const ticket=++serial;
  unlock();if(!ctx)return;
  try{
   const buffer=await decode(name);
   if(hidden||ticket!==serial||!prefs.effects)return;
   const src=ctx.createBufferSource();src.buffer=buffer;src.connect(fx);src.start();
  }catch{problem()}
 }
 const lines=window.aeriLines||{};
 let speech=null,timer,request=0,previous='',nextAllowed=0;
 const select=byId('voiceChoice'),preview=byId('voicePreview');
 for(const [id,line] of Object.entries(lines).sort())select.add(new Option(id+' · '+line.label,id));
 function selection(){stopVoice();byId('voiceText').textContent=lines[select.value]?.line||'Voice pack unavailable.'}
 select.onchange=selection;
 function stopVoice(){
  clearTimeout(timer);request++;
  if(speech){speech.onended=null;speech.stop();speech=null}
  byId('spokenLine').hidden=true;
  preview.textContent='▶ Preview voice';
  volumes();
 }
 async function speak(id,mode){
  if(hidden||!prefs.voice||!prefs.voiceVolume||!lines[id])return;
  stopVoice();unlock();if(!ctx)return;
  const ticket=request;
  try{
   const buffer=await decode('voice'+id);
   if(ticket!==request||hidden)return;
   speech=ctx.createBufferSource();speech.buffer=buffer;speech.connect(vocal);
   speech.onended=()=>{if(ticket===request)stopVoice()};
   if(mode==='preview')preview.textContent='■ Stop preview';
   else{
    previous=id;
    nextAllowed=performance.now()+buffer.duration*1000+2600;
    if(mode!=='checkin'){
     byId('spokenLine').textContent='“'+lines[id].line+'”';
     byId('spokenLine').hidden=false;
    }
   }
   volumes();speech.start();
  }catch{stopVoice();problem()}
 }
 function say(kind){
  if(!prefs.voice||hidden||!prefs.voiceVolume)return;
  const reward=kind==='gift'||kind==='checkin';
  if(!reward&&(speech||performance.now()<nextAllowed))return;
  const ids={tap:'06',head:'06',face:prefs.teasing?'09':'06',stroke:'07',hold:'10',
   double:prefs.teasing&&previous==='03'?'04':'03',rapid:'12',gift:'08',checkin:Math.random()<.5?'01':'02'};
  const id=ids[kind];if(!id)return;
  clearTimeout(timer);unlock();
  timer=setTimeout(()=>speak(id,kind),reward?620:480);
 }
 preview.onclick=()=>speech?stopVoice():speak(select.value,'preview');
 byId('teasing').onchange=e=>{prefs.teasing=e.target.checked;save()};
 byId('teasing').checked=prefs.teasing;
 selection();
 window.streakAudio={play,say,stopVoice};

 function visibility(off){
  hidden=off;
  if(!ctx)return;
  if(off){stopVoice();serial++;ctx.suspend().catch(()=>{})}
  else if(started)unlock();
 }
 document.addEventListener('visibilitychange',()=>visibility(document.hidden));
 window.addEventListener('pagehide',()=>visibility(true));
 window.addEventListener('pageshow',()=>visibility(document.hidden));
 for(const type of ['click','keydown','touchend'])document.addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('click',e=>{
  if(!e.target.closest('button')||e.target.closest('#talk,#soundPanel,#checkinBtn,#sendGift'))return;
  const before=serial;
  setTimeout(()=>{if(before===serial)play('tap')},0);
 },true);
 function draw(){
  for(const k of ['effects','music','voice']){
   byId(k+'Switch').checked=prefs[k];
   const id=k+'Volume';
   byId(id).value=prefs[id];byId(id).disabled=!prefs[k];
   byId(id+'Value').textContent=prefs[id]+'%';
  }
  preview.disabled=!prefs.voice||!prefs.voiceVolume||!select.length;
  byId('teasing').disabled=!prefs.voice;
  byId('previewSound').disabled=!prefs.effects;
 }
 function save(){
  if(!prefs.voice||!prefs.voiceVolume)stopVoice();
  draw();unlock();volumes();
  if(!prefs.music&&track){track.stop(ctx.currentTime+.25);track=null}
  try{localStorage.setItem(key,JSON.stringify(prefs))}catch{note.textContent='Sound preferences could not be saved.'}
 }
 for(const k of ['effects','music','voice']){
  byId(k+'Switch').onchange=e=>{prefs[k]=e.target.checked;save();if(k==='effects')play('pop')};
  byId(k+'Volume').oninput=e=>{prefs[k+'Volume']=Number(e.target.value);save()};
 }
 byId('effectsVolume').onchange=()=>play('mission');
 byId('previewSound').onclick=()=>play('checkin');
 draw();
})();
