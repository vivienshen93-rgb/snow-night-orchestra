// Shared score transport. All instruments use the same bar clock.
const BEAT=.6, BAR=4*BEAT;
let ac=null,master=null,buffers=[],loading=null,mode='jingle',section=0;
let running=false,origin=0,nextBar=0,full=false,voices=new Map(),nodes=Array.from({length:7},()=>new Set());
let pulseUntil=Array(7).fill(0),lastHit=Array(7).fill(-Infinity),toastTimer;
const cards=document.querySelector('#cards'),concert=document.querySelector('#concert');
function toast(s){let e=document.querySelector('#toast');e.textContent=s;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),1600)}
function initAudio(){
 if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=.62;let lim=ac.createDynamicsCompressor();master.connect(lim);lim.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume();
 if(!loading)loading=Promise.all(AUDIO.map(async b=>{let raw=atob(b),u=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);return ac.decodeAudioData(u.buffer)})).then(b=>buffers=b);
 return loading;
}
function note(i,at,rate=1,duration=.7,volume=.65,sample=i){
 if(!buffers[sample]||at<ac.currentTime-.02)return;
 let src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner();
 src.buffer=buffers[sample];src.playbackRate.value=rate;pan.pan.value=Math.max(-.75,Math.min(.75,defs[i].x/10));
 src.connect(gain);gain.connect(pan);pan.connect(master);
 let d=Math.min(duration,(buffers[sample].duration-.015)/rate),t=Math.max(at,ac.currentTime+.005),attack=Math.min(.018,d*.2),release=Math.min(.075,d*.3);
 gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.002,volume),t+attack);
 gain.gain.setValueAtTime(Math.max(.002,volume),t+d-release);
 gain.gain.exponentialRampToValueAtTime(.001,t+d);
 src.start(t,0,d*rate);nodes[i].add(src);
 src.onended=()=>{nodes[i].delete(src);src.disconnect();gain.disconnect();pan.disconnect()};
 let wait=Math.max(0,(t-ac.currentTime)*1000);
 setTimeout(()=>{pulseUntil[i]=performance.now()+Math.min(d,.55)*1000;},wait);
}
function stopVoice(i){voices.delete(i);for(let s of nodes[i]){try{s.stop()}catch(e){}}nodes[i].clear();pulseUntil[i]=0;refresh()}
function stopAll(){running=false;full=false;for(let i=0;i<7;i++)stopVoice(i);voices.clear();refresh()}
function refresh(){
 for(let i=0;i<7;i++){let b=cards.children[i];if(!b)continue;let v=voices.get(i);b.classList.toggle('on',!!v?.loop);b.classList.toggle('hit',pulseUntil[i]>performance.now());b.setAttribute('aria-pressed',String(!!v?.loop))}
 concert.textContent=full?'■ 停止合奏':'▶ 副歌合奏';
}
function begin(){if(running)return;running=true;origin=ac.currentTime+.14;nextBar=0}
function nextBoundary(){return Math.max(0,Math.ceil((ac.currentTime+.05-origin)/BAR))}
function scheduleVoiceBar(i,v,bar){
 let start=origin+bar*BAR,sourceBar=full?bar%8:section+bar%4;
 for(let n of SCORE)if(n.i===i&&n.bar===sourceBar)note(i,start+n.b*BEAT,n.rate,n.d,n.v*v.volume,n.s??i);
}
let epoch=0;
async function trigger(i,loop=true,reverse=false,collision=false){
 let ticket=epoch;await initAudio();if(ticket!==epoch)return;
 if(mode==='single'){note(i,ac.currentTime+.025,reverse?.84:1,.9,.75);return}
 // A collision adds a part. Repeated contact leaves that part playing.
 if(collision&&(full||voices.has(i)))return;
 if(full){epoch++;stopAll()}
 if(loop&&voices.get(i)?.loop){stopVoice(i);if(!voices.size)running=false;toast(defs[i].name+' · 已停止');return}
 begin();let start=nextBoundary();
 // Keep already scheduled notes in the current bar, then replace the voice.
 if(voices.has(i))stopVoice(i);
 let v={start,end:loop?Infinity:start+4,loop,volume:reverse?.78:1};voices.set(i,v);
 // A second click can arrive while the upcoming bar is already queued.
 if(start<nextBar&&origin+start*BAR>ac.currentTime+.025)scheduleVoiceBar(i,v,start);
 else if(start<nextBar){v.start=nextBar;v.end=loop?Infinity:nextBar+4;start=nextBar}
 refresh();pump();toast(defs[i].name+(start>Math.floor((ac.currentTime-origin)/BAR)?' · 下一小节加入':' · 四小节'));
}
function toggleInstrument(i){trigger(i,true)}
function hitInstrument(i,reverse){trigger(i,true,reverse,true)}
function pump(){
 if(!running||!ac)return;
 let now=ac.currentTime;
 for(let [i,v] of voices)if(now>=origin+v.end*BAR){voices.delete(i)}
 if(!voices.size){running=false;full=false;refresh();return}
 let current=Math.floor((now-origin)/BAR);
 if(nextBar<current)nextBar=current;
 while(origin+nextBar*BAR<now+.20){
  let bar=nextBar++,start=origin+bar*BAR;
  for(let [i,v] of voices){
   if(bar<v.start||bar>=v.end)continue;
   scheduleVoiceBar(i,v,bar);
  }
 }
 refresh();
}
setInterval(pump,25);
function changeMode(m){
 if(m===mode)return;epoch++;stopAll();mode=m;
 document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('chosen',b.dataset.mode===m);b.setAttribute('aria-pressed',String(b.dataset.mode===m))});
 document.querySelector('#section').disabled=m==='single';
 document.querySelector('#modeHint').textContent=m==='single'?'点击或碰撞播放单音':'点击或碰撞加入循环，再点席位停止';
 toast(m==='single'?'单音模式':'Jingle Bells · 四小节模式');
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.mode));
document.querySelector('#section').onchange=e=>{epoch++;stopAll();section=Number(e.target.value);toast(section?'片段 B · 第 5–8 小节':'片段 A · 第 1–4 小节')};
document.querySelector('#clear').onclick=()=>{epoch++;stopAll();toast('已停止播放')};
concert.onclick=async()=>{
 if(full){epoch++;stopAll();return}
 let ticket=++epoch;stopAll();await initAudio();if(ticket!==epoch)return;
 full=true;begin();for(let i=0;i<7;i++)voices.set(i,{start:0,end:8,loop:false,volume:1});
 refresh();pump();toast('Jingle Bells · 八小节合奏');
};
defs.forEach((d,i)=>{
 let b=document.createElement('button');b.className='card';b.style.setProperty('--c',d.color);
 b.innerHTML='<b>'+['♩','♬','≋','♪','◈','♧','◎'][i]+'</b>'+d.name+'<small>'+d.en+'</small>';
 b.setAttribute('aria-pressed','false');b.onclick=()=>{if(mode==='single')trigger(i,false);else toggleInstrument(i)};cards.appendChild(b)
});
