/* Tight Squeeze - daily streak + better sharing. Adds to the game; changes none of its rules. */
(function(){
"use strict";
var KEY="squeeze2.streak",st={last:"",n:0,best:0};
try{var j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&typeof j.n==="number")st=j}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
function dk(d){return d.toISOString().slice(0,10)}
function today(){return dk(new Date())}
function yesterday(){return dk(new Date(Date.now()-864e5))}
function tick(){
  var t=today();
  if(st.last===t)return;
  st.n=(st.last===yesterday())?st.n+1:1;
  st.last=t;if(st.n>st.best)st.best=st.n;save();
}
var LINK="https://quangvh-stg.github.io/tight-squeeze/squeeze-pwa/";

var box=null;
function render(){
  var near=document.getElementById("ov-near");if(!near||!near.parentNode)return;
  if(!box){box=document.createElement("p");box.style.cssText="margin:4px 0;font-size:13px;font-weight:700";near.parentNode.insertBefore(box,near.nextSibling)}
  var flame=st.n>=3?"\u{1F525} ":"";
  box.textContent=flame+"Daily streak: "+st.n+(st.n===1?" day":" days")+(st.best>st.n?" (best "+st.best+")":"")+(st.n>0?" \u2014 play again tomorrow to keep it.":"");
}

function shareText(){
  var S=(window.__sq&&window.__sq.S)||{};
  var sc=S.shareScore||0,n=Math.min(18,Math.ceil(sc/3)),bar="";
  for(var i=0;i<n;i++)bar+="\u{1F7E8}";bar+="\u{1F4A5}";
  var s="Tight Squeeze "+today()+"\n"+bar+"\n"+sc+" gates today"+(st.n>1?" \u00b7 "+st.n+"-day streak":"")+". Can you beat me?";
  return {text:s,url:LINK};
}

/* capture-phase: runs before the game's own share handler and replaces it */
var gs=document.getElementById("go-share");
if(gs){
  gs.addEventListener("click",function(ev){
    ev.stopImmediatePropagation();ev.preventDefault();
    var p=shareText(),full=p.text+"\n"+p.url,sh=document.getElementById("share");
    if(navigator.share){
      navigator.share({title:"Tight Squeeze",text:p.text,url:p.url}).catch(function(){});
      return;
    }
    if(sh){sh.value=full;sh.classList.remove("hidden");sh.focus();sh.select()}
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(full).then(function(){gs.textContent="Copied"},function(){})}catch(e){}
  },true);
}

/* a run ended when the title reads "<n> gates" */
var title=document.getElementById("ov-title");
if(title&&window.MutationObserver){
  new MutationObserver(function(){
    if(/gates$/.test(title.textContent||"")){tick();render()}
  }).observe(title,{childList:true,characterData:true,subtree:true});
}
})();
