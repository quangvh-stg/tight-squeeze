/* Tight Squeeze - procedural sound and music (Web Audio). No external files, no licences. v2: music tuned for phone speakers. */
(function(){
"use strict";
var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
var ctx=null,master=null,musicGain=null,sfxGain=null,filt=null,comp=null,muted=false;
try{muted=localStorage.getItem("squeeze.muted")==="1"}catch(e){}
function ensure(){
  if(ctx){if(ctx.state==="suspended")ctx.resume();return true}
  try{
    ctx=new AC();master=ctx.createGain();master.gain.value=muted?0:1;
    comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
    master.connect(comp);comp.connect(ctx.destination);
    filt=ctx.createBiquadFilter();filt.type="lowpass";filt.frequency.value=3200;filt.connect(master);
    musicGain=ctx.createGain();musicGain.gain.value=1.0;musicGain.connect(filt);
    sfxGain=ctx.createGain();sfxGain.gain.value=0.45;sfxGain.connect(master);
    return true;
  }catch(e){ctx=null;return false}
}
function tone(t,f,d,type,vol,dest,f2){
  var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
  o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+0.02);
}
var nbuf=null;
function noise(t,d,vol,dest,hp){
  if(!nbuf){nbuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);var a=nbuf.getChannelData(0);for(var i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  var s=ctx.createBufferSource();s.buffer=nbuf;s.loop=true;var g=ctx.createGain(),f=ctx.createBiquadFilter();f.type="highpass";f.frequency.value=hp||4000;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0001,t+d);s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+d+0.02);
}
/* ---- sound effects ---- */
function sfx(name,arg){
  if(!ensure()||muted)return;var t=ctx.currentTime;
  if(name==="start"){[0,4,7,12].forEach(function(n,i){tone(t+i*0.07,220*Math.pow(2,n/12),0.16,"square",0.14,sfxGain)})}
  else if(name==="shrink"){tone(t,520,0.09,"sine",0.1,sfxGain,260)}
  else if(name==="swell"){tone(t,260,0.11,"sine",0.1,sfxGain,560)}
  else if(name==="gate"){var n=Math.min(arg||0,24);var f=440*Math.pow(2,[0,2,4,7,9,12][n%6]/12+Math.floor(n/6)*0.5);tone(t,f,0.12,"triangle",0.2,sfxGain);tone(t+0.06,f*1.5,0.14,"triangle",0.14,sfxGain)}
  else if(name==="ach"){[0,4,7,12,16].forEach(function(n,i){tone(t+i*0.09,523*Math.pow(2,n/12),0.28,"square",0.12,sfxGain)})}
  else if(name==="die"){noise(t,0.35,0.5,sfxGain,800);tone(t,330,0.5,"sawtooth",0.22,sfxGain,45);tone(t+0.05,165,0.5,"square",0.12,sfxGain,30)}
}
window.SQ_AUDIO={sfx:sfx};
/* ---- music: 4-bar loop (Am F C G), arpeggio + bass + drums + lead. Kept in 200-1500 Hz so phone speakers play it. ---- */
var CH=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]];
var ARP=[0,1,2,1,0,1,2,1,0,1,2,1,0,2,1,2];
var LEAD=[
 [12,-1,15,-1,19,-1,15,12, -1,15,-1,17,15,-1,12,-1],
 [12,-1,17,-1,21,-1,17,12, -1,17,-1,19,17,-1,12,-1],
 [16,-1,19,-1,24,-1,19,16, -1,19,-1,21,19,-1,16,-1],
 [14,-1,17,-1,19,-1,17,14, -1,19,-1,23,19,-1,14,26]
];
var step=0,nextT=0,timer=null,playing=false,score=0;
function midi(m){return 440*Math.pow(2,(m-69)/12)}
function bpm(){return Math.min(148,100+score*1.4)}
function scheduleStep(t){
  var s=step%16,bar=Math.floor(step/16)%4,ch=CH[bar];
  if(s%4===0||s===10){var r=ch[0]-12;tone(t,midi(r),0.2,"sawtooth",0.22,musicGain);tone(t,midi(r+12),0.2,"triangle",0.16,musicGain)}
  tone(t,midi(ch[ARP[s]]+12),0.11,"square",0.07,musicGain);
  if(s%4===0){tone(t,170,0.12,"sine",0.5,musicGain,55);noise(t,0.03,0.18,musicGain,2500)}
  if(s%8===4)noise(t,0.12,0.3,musicGain,1400);
  if(s%2===1)noise(t,0.03,0.12,musicGain,7000);
  if(score>=3){var n=LEAD[bar][s];if(n>=0){tone(t,midi(57+n),0.16,"square",0.09,musicGain);if(score>=12)tone(t,midi(57+n+12),0.16,"triangle",0.07,musicGain)}}
  step++;
}
function tick(){
  if(!ctx||!playing)return;
  var spb=60/bpm()/4;
  while(nextT<ctx.currentTime+0.15){scheduleStep(nextT);nextT+=spb}
  filt.frequency.setTargetAtTime(2800+Math.min(score,25)*100,ctx.currentTime,0.3);
}
function musicStart(){if(!ensure())return;if(playing)return;playing=true;step=0;nextT=ctx.currentTime+0.05;timer=setInterval(tick,50)}
function musicStop(){playing=false;if(timer){clearInterval(timer);timer=null}}
window.SQ_AUDIO.music={start:musicStart,stop:musicStop,setScore:function(v){score=v},level:function(){return musicGain}};
/* ---- watch the game state (no changes to game code needed) ---- */
var prev={mode:"ready",held:false,score:0};
function watch(){
  var q=window.__sq;if(q&&q.S){
    var S=q.S;score=S.score;
    if(S.mode==="play"&&prev.mode!=="play"){sfx("start");musicStart()}
    if(S.mode!=="play"&&prev.mode==="play"){musicStop();if(S.mode==="dead")sfx("die")}
    if(S.mode==="play"){
      if(S.held&&!prev.held)sfx("shrink");
      if(!S.held&&prev.held)sfx("swell");
      if(S.score>prev.score)sfx("gate",S.score);
    }
    prev.mode=S.mode;prev.held=S.held;prev.score=S.score;
  }
  requestAnimationFrame(watch);
}
["pointerdown","keydown","touchstart"].forEach(function(ev){window.addEventListener(ev,function(){ensure()},{passive:true})});
document.addEventListener("visibilitychange",function(){if(!ctx)return;if(document.hidden){ctx.suspend()}else if(!muted){ctx.resume()}});
/* mute button */
function addButton(){
  var host=document.querySelector(".clock");if(!host)return;
  var b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Toggle sound");
  b.style.cssText="font:inherit;font-weight:600;font-size:12px;border:2px solid #111;background:#ffd400;padding:3px 8px;margin-top:6px;cursor:pointer";
  function label(){b.textContent=muted?"Sound: off":"Sound: on"}label();
  b.addEventListener("click",function(){
    muted=!muted;try{localStorage.setItem("squeeze.muted",muted?"1":"0")}catch(e){}
    ensure();if(master)master.gain.value=muted?0:1;label();
  });
  host.appendChild(b);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addButton);else addButton();
requestAnimationFrame(watch);
})();
