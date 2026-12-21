/* Tight Squeeze - achievements (local, no server). Watches window.__sq; changes nothing in the game itself. */
(function(){
"use strict";
var LIST=[
 {id:"g1",need:1,name:"First Squeeze",desc:"Pass your first gate"},
 {id:"g5",need:5,name:"Warming Up",desc:"Score 5"},
 {id:"g10",need:10,name:"Getting the Hang",desc:"Score 10"},
 {id:"g20",need:20,name:"Tight Fit",desc:"Score 20"},
 {id:"g30",need:30,name:"Eye of the Needle",desc:"Score 30"},
 {id:"g50",need:50,name:"Legend",desc:"Score 50"},
 {id:"d3",days:3,name:"Regular",desc:"Play on 3 different days"}
];
var KEY="squeeze2.ach",st={got:{},days:[]};
try{var j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.got)st=j;if(!st.days)st.days=[]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function today(){return new Date().toISOString().slice(0,10)}

var toast=document.createElement("div");
toast.style.cssText="position:fixed;left:50%;top:12px;transform:translate(-50%,-140%);transition:transform .35s;background:#ffd400;color:#111;border:3px solid #111;padding:8px 14px;font:700 14px system-ui,sans-serif;z-index:9999;pointer-events:none;text-align:center;max-width:90vw";
document.body.appendChild(toast);
var q=[],showing=false;
function pump(){
  if(showing||!q.length)return;showing=true;var a=q.shift();
  toast.textContent="Achievement: "+a.name+" - "+a.desc;toast.style.transform="translate(-50%,0)";
  if(window.SQ_AUDIO)window.SQ_AUDIO.sfx("ach");
  setTimeout(function(){toast.style.transform="translate(-50%,-140%)";setTimeout(function(){showing=false;pump()},400)},2200);
}
function award(a){if(st.got[a.id])return;st.got[a.id]=1;save();q.push(a);pump();render()}

var box=null;
function render(){
  if(!box){
    var sub=document.getElementById("ov-sub");if(!sub||!sub.parentNode)return;
    box=document.createElement("div");box.style.cssText="margin:6px 0;font-size:12px;line-height:1.5";
    sub.parentNode.insertBefore(box,sub.nextSibling);
  }
  var n=0,h="";
  LIST.forEach(function(a){var g=!!st.got[a.id];if(g)n++;
    h+='<span title="'+a.desc+'" style="display:inline-block;margin:2px 4px 2px 0;padding:1px 6px;border:2px solid #111;background:'+(g?"#ffd400":"transparent")+';opacity:'+(g?1:.55)+'">'+(g?"\u2605 ":"\u2606 ")+a.name+'</span>'});
  box.innerHTML="<b>Achievements "+n+"/"+LIST.length+"</b><br>"+h;
}

var prevMode="ready",best=0;
function loop(){
  var w=window.__sq;
  if(w&&w.S){
    var S=w.S;
    if(S.mode==="play"&&prevMode!=="play"){
      best=0;var d=today();
      if(st.days.indexOf(d)<0){st.days.push(d);save();if(st.days.length>=3)award(LIST[6])}
    }
    if(S.mode==="play"){
      LIST.forEach(function(a){if(a.need&&S.score>=a.need)award(a)});
    }
    prevMode=S.mode;
  }
  requestAnimationFrame(loop);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",render);else render();
requestAnimationFrame(loop);
})();
