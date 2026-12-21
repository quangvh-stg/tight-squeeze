/* Tight Squeeze - procedural sound and music (Web Audio). No external files, no licences. */
(function(){
"use strict";
var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
var ctx=null,master=null,musicGain=null,sfxGain=null,filt=null,muted=false;
try{muted=localStorage.getItem("squeeze.muted")==="1"}catch(e){}
function ensure(){
  if(ctx){if(ctx.state==="suspended")ctx.resume();return true}
  try{
    ctx=new AC();master=ctx.createGain();master.gain.value=muted?0:0.9;master.connect(ctx.destination);
    filt=ctx.createBiquadFilter();filt.type="lowpass";filt.frequency.value=900;filt.connect(master);
    musicGain=ctx.createGain();musicGain.gain.value=0.16;musicGain.connect(filt);
    sfxGain=ctx.createGain();sfxGain.gain.value=0.5;sfxGain.connect(master);
    return true;
  }catch(e){ctx=null;return false}
}
function tone(t,f,d,type,vol,dest,f2){
  var o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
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
  if(name==="start"){[0,4,7,12].forEach(function(n,i){tone(t+i*0.07,220*Math.pow(2,n/12),0.16,"square",0.18,sfxGain)})}
  else if(name==="shrink"){tone(t,520,0.09,"sine",0.12,sfxGain,260)}
  else if(name==="swell"){tone(t,260,0.11,"sine",0.12,sfxGain,560)}
  else if(name==="gate"){var n=Math.min(arg||0,24);var f=440*Math.pow(2,[0,2,4,7,9,12][n%6]/12+Math.floor(n/6)*0.5);tone(t,f,0.12,"triangle",0.22,sfxGain);tone(t+0.06,f*1.5,0.14,"triangle",0.16,sfxGain)}
  else if(name==="die"){noise(t,0.35,0.5,sfxGain,800);tone(t,330,0.5,"sawtooth",0.22,sfxGain,45);tone(t+0.05,165,0.5,"square",0.12,sfxGain,30)}
}
/* ---- music: 16-step loop in A minor, tempo and brightness rise with score ---- */
var SCALE=[0,2,3,5,7,8,10],BASS=[0,0,3,0,5,0,3,7],step=0,nextT=0,timer=null,playing=false,score=0;
function midi(m){return 440*Math.pow(2,(m-69)/12)}
function bpm(){return Math.min(150,104+score*1.3)}
function scheduleStep(t){
  var s=step%16,root=57;
  if(s%2===0){var b=BASS[(s/2)%8];tone(t,midi(root-24+b),0.18,"square",0.5,musicGain)}
  if(s%4===0)tone(t,70,0.12,"sine",0.9,musicGain,38);
  if(s%4===2||score>6)noise(t,0.04,0.25,musicGain,6000);
  if(score>3||s%4===0){var deg=SCALE[(s*3+Math.floor(step/16)*2)%7];var oct=score>12?24:12;tone(t,midi(root+oct+deg),0.14,"triangle",0.3,musicGain)}
  step++;
}
function tick(){
  if(!ctx||!playing)return;
  var spb=60/bpm()/4;
  while(nextT<ctx.currentTime+0.15){scheduleStep(nextT);nextT+=spb}
  filt.frequency.setTargetAtTime(700+Math.min(score,25)*130,ctx.currentTime,0.3);
}
function musicStart(){if(!ensure())return;if(playing)return;playing=true;step=0;nextT=ctx.currentTime+0.05;timer=setInterval(tick,50)}
function musicStop(){playing=false;if(timer){clearInterval(timer);timer=null}}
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
    ensure();if(master)master.gain.value=muted?0:0.9;label();
  });
  host.appendChild(b);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",addButton);else addButton();
requestAnimationFrame(watch);
})();
