/* Tight Squeeze - themed scenery (visual only, hit boxes are unchanged). Draws over the plain walls. */
(function(){
"use strict";
var W=360,H=520,BX=90,SP=210,WALLW=34,cx=null;
function slotH(i){return Math.max(19,48-i*0.8)}
function gx(i){return 420+i*SP}
var ZN=8,THEMES=[
 {n:"Mt. Fuji, Japan",sky:[200,226,240],far:[170,196,216]},
 {n:"Paris, France",sky:[236,214,206],far:[208,184,178]},
 {n:"Amazon, Brazil",sky:[190,222,176],far:[150,196,140]},
 {n:"Giza, Egypt",sky:[246,224,170],far:[226,196,130]}];
var bgC=THEMES[0].sky.slice(),farC=THEMES[0].far.slice(),lastZ=-1,zT=0,prevM="ready";
function rgb(a){return "rgb("+(a[0]|0)+","+(a[1]|0)+","+(a[2]|0)+")"}
function hs(i,k){var t=Math.sin(i*127.1+k*311.7)*43758.5453;return t-Math.floor(t)}
function poly(p,fill){cx.beginPath();cx.moveTo(p[0],p[1]);for(var k=2;k<p.length;k+=2)cx.lineTo(p[k],p[k+1]);cx.closePath();if(fill){cx.fillStyle=fill;cx.fill()}cx.stroke()}
function ln(a,b,c,d){cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke()}
function farScene(z,d){
  var sp=120,off=d*.35,b=Math.floor(off/sp),px=-(off-b*sp);
  cx.fillStyle=rgb(farC);
  for(var j=-1;j<5;j++){
    var X=px+j*sp,n=b+j,r=hs(n,1),r2=hs(n,2);
    if(z===0){cx.beginPath();cx.moveTo(X-10,H);cx.lineTo(X+55,H-70-r*90);cx.lineTo(X+130,H);cx.fill()}
    else if(z===1){var bw=30+r*18,bh=50+r2*110;cx.fillRect(X,H-bh,bw,bh);cx.fillRect(X+bw+6,H-bh*.6,bw*.8,bh*.6);
      if(r>.6){cx.beginPath();cx.moveTo(X+30,H);cx.lineTo(X+50,H-190);cx.lineTo(X+70,H);cx.fill()}}
    else if(z===2){var th=70+r*60;cx.fillRect(X+28,H-th,7,th);cx.beginPath();cx.arc(X+31,H-th,26+r2*10,0,6.283);cx.fill()}
    else{cx.beginPath();cx.moveTo(X-20,H);cx.lineTo(X+40,H-60-r*70);cx.lineTo(X+100,H);cx.fill();
      cx.beginPath();cx.moveTo(X+60,H);cx.quadraticCurveTo(X+90,H-30-r2*20,X+140,H);cx.fill()}
  }
}
function drawBottom(z,i,x,by){
  var W=WALLW,hh=H+4-by,k,t,yy;
  cx.lineWidth=3;cx.strokeStyle="#111";
  if(z===0){
    k=hh*.5+6;poly([x,by,x+W,by,x+W+k,H+4,x-k,H+4],"#7283ad");
    var sc=Math.min(26,hh*.5+8),kk=k*sc/hh;
    poly([x,by,x+W,by,x+W+kk,by+sc,x+W*.72,by+sc-7,x+W*.5,by+sc,x+W*.28,by+sc-7,x-kk,by+sc],"#fff");
  }else if(z===1){
    k=hh*.35+4;poly([x,by,x+W,by,x+W+k,H+4,x-k,H+4],"#7a5c3e");
    cx.lineWidth=1.5;
    for(yy=by+7;yy<H;yy+=22){t=(yy-by)/hh;var t2=Math.min(1,(yy+22-by)/hh);
      ln(x-k*t,yy,x+W+k*t2,yy+22);ln(x+W+k*t,yy,x-k*t2,yy+22);ln(x-k*t,yy,x+W+k*t,yy)}
    cx.lineWidth=3;
    if(hh>50){var ar=Math.min(26,hh*.4);cx.beginPath();cx.arc(x+W/2,H+4,ar,Math.PI,0);cx.closePath();cx.fillStyle=rgb(bgC);cx.fill();cx.stroke()}
    cx.fillStyle="#4d3a26";cx.fillRect(x,by,W,7);cx.strokeRect(x,by,W,7);
  }else if(z===2){
    if(hh>40)poly([x+3,H-34,x-7,H+4,x+W+7,H+4,x+W-3,H-34],"#7a4f2a");
    cx.fillStyle="#7a4f2a";cx.fillRect(x+3,by,W-6,hh);cx.strokeRect(x+3,by,W-6,hh);
    cx.lineWidth=1.5;for(yy=by+14;yy<H;yy+=18)ln(x+7,yy,x+W-9,yy+5);cx.lineWidth=3;
    /* den: the animal rises into the hit box as the ball approaches */
    var dh=Math.min(32,hh),p=Math.max(0,Math.min(1,(210-(x-BX))/150));p=1-Math.pow(1-p,3);
    cx.save();cx.beginPath();cx.rect(x,by,W,dh);cx.clip();
    cx.fillStyle="#24160b";cx.fillRect(x,by,W,dh);
    cx.fillStyle="#ffd400";cx.fillRect(x+9,by+18,4,3);cx.fillRect(x+21,by+18,4,3);
    var oy=(1-p)*34,cxm=x+W/2;
    if(i%2===0){ /* tiger */
      cx.fillStyle="#f08a1e";cx.beginPath();cx.arc(cxm,by+16+oy,15,0,6.283);cx.fill();cx.stroke();
      cx.beginPath();cx.arc(x+6,by+5+oy,5,0,6.283);cx.arc(x+W-6,by+5+oy,5,0,6.283);cx.fill();cx.stroke();
      cx.fillStyle="#fff";cx.beginPath();cx.arc(cxm-6,by+14+oy,3.4,0,6.283);cx.arc(cxm+6,by+14+oy,3.4,0,6.283);cx.fill();
      cx.fillStyle="#111";cx.fillRect(cxm-7,by+12+oy,2,5);cx.fillRect(cxm+5,by+12+oy,2,5);
      cx.lineWidth=2;ln(cxm-15,by+9+oy,cxm-9,by+11+oy);ln(cxm+15,by+9+oy,cxm+9,by+11+oy);ln(cxm-1,by+3+oy,cxm-1,by+8+oy);ln(cxm+3,by+3+oy,cxm+3,by+8+oy);cx.lineWidth=3;
      cx.fillStyle="#fff";cx.fillRect(cxm-7,by+22+oy,14,6);cx.fillStyle="#111";cx.fillRect(cxm-1,by+22+oy,2,6);
      cx.fillRect(cxm-6,by+22+oy,2,4);cx.fillRect(cxm+4,by+22+oy,2,4);
    }else{ /* snake */
      cx.fillStyle="#5aa23a";cx.fillRect(x+5,by+16+oy,W-10,60);
      cx.beginPath();cx.ellipse(cxm,by+14+oy,15,13,0,0,6.283);cx.fill();cx.stroke();
      cx.fillStyle="#ffd400";cx.beginPath();cx.arc(cxm-6,by+10+oy,3.5,0,6.283);cx.arc(cxm+6,by+10+oy,3.5,0,6.283);cx.fill();
      cx.fillStyle="#111";cx.fillRect(cxm-7,by+8+oy,2,5);cx.fillRect(cxm+5,by+8+oy,2,5);
      cx.strokeStyle="#d92b2b";cx.lineWidth=2;ln(cxm,by+22+oy,cxm,by+30+oy);ln(cxm,by+30+oy,cxm-4,by+34+oy);ln(cxm,by+30+oy,cxm+4,by+34+oy);
      cx.strokeStyle="#111";cx.lineWidth=3;
    }
    cx.restore();
    cx.strokeRect(x,by,W,dh);
  }else{
    k=hh*.55+6;poly([x,by,x+W,by,x+W+k,H+4,x-k,H+4],"#e0b45a");
    poly([x+W*.55,by,x+W,by,x+W+k,H+4,x+W*.55+k*.1,H+4],"#c28f3a");
    cx.lineWidth=1.5;for(yy=by+14;yy<H;yy+=14){var u=(yy-by)/hh;ln(x-k*u,yy,x+W+k*u,yy)}cx.lineWidth=3;
  }
}
function drawTop(z,i,x,ty){
  var W=WALLW,hh=ty+4,yy,jj;
  cx.lineWidth=3;cx.strokeStyle="#111";
  if(z===0){ /* cloud */
    for(jj=0;jj<2;jj++){
      cx.fillStyle=jj?"#fff":"#111";
      if(jj){cx.lineWidth=0;cx.fillRect(x,-4,W,hh);}else{cx.lineWidth=3;cx.strokeRect(x,-4,W,hh)}
      for(yy=ty-8;yy>-10;yy-=16){
        cx.beginPath();cx.arc(x+5,yy,9,0,6.283);cx.arc(x+W-5,yy-4,9,0,6.283);cx.arc(x+W/2,yy-8,9,0,6.283);
        if(jj)cx.fill();else{cx.lineWidth=6;cx.stroke()}
      }
    }
    cx.lineWidth=3;
    cx.fillStyle="#fff";cx.fillRect(x+1,Math.max(-4,ty-14),W-2,14);
    cx.beginPath();cx.arc(x+8,ty-7,8,0,6.283);cx.arc(x+W/2,ty-7,8,0,6.283);cx.arc(x+W-8,ty-7,8,0,6.283);cx.fillStyle="#fff";cx.fill();
    cx.strokeStyle="#111";cx.beginPath();cx.arc(x+8,ty-8,8,Math.PI*.1,Math.PI*.9);cx.arc(x+W/2,ty-8,8,Math.PI*.1,Math.PI*.9);cx.arc(x+W-8,ty-8,8,Math.PI*.1,Math.PI*.9);cx.stroke();
  }else if(z===1){
    cx.fillStyle="#7a5c3e";cx.fillRect(x,-4,W,hh);cx.strokeRect(x,-4,W,hh);
    cx.lineWidth=1.5;for(yy=-4;yy<ty;yy+=W){var e=Math.min(yy+W,ty);ln(x,yy,x+W,e);ln(x+W,yy,x,e)}cx.lineWidth=3;
    cx.fillStyle="#4d3a26";cx.fillRect(x,ty-7,W,7);cx.strokeRect(x,ty-7,W,7);
  }else if(z===2){
    cx.fillStyle="#2f7a2f";cx.fillRect(x,-4,W,hh);cx.strokeRect(x,-4,W,hh);
    cx.strokeStyle="#1b4d1b";cx.lineWidth=2;
    for(jj=0;jj<3;jj++){cx.beginPath();cx.moveTo(x+6+jj*11,-4);cx.bezierCurveTo(x+14+jj*11,ty*.3,x-2+jj*11,ty*.6,x+8+jj*11,ty-9);cx.stroke()}
    cx.strokeStyle="#111";cx.lineWidth=3;
    cx.fillStyle="#4fb04f";for(jj=0;jj<3;jj++){cx.beginPath();cx.arc(x+6+jj*11,ty-6,6,0,6.283);cx.fill();cx.stroke()}
  }else{
    cx.fillStyle="#c99a45";cx.fillRect(x,-4,W,hh);cx.strokeRect(x,-4,W,hh);
    cx.fillStyle="#7a5a22";for(yy=ty-24;yy>-6;yy-=22){cx.fillRect(x+6,yy,6,10);cx.fillRect(x+16,yy+3,12,4)}
    cx.fillStyle="#8a6428";cx.fillRect(x,ty-7,W,7);cx.strokeRect(x,ty-7,W,7);
  }
}

window.SQ_SCENE=function(c2d,S){
  cx=c2d;var C=S.C;if(!C||!C.length)return;
  var d=S.mode==="ready"?(performance.now()/1000*60):S.dist;
  var ig=Math.max(0,Math.floor((d-420+SP/2)/SP)),za=Math.floor(ig/ZN),zt=za%4,TH=THEMES[zt],nowT=performance.now();
  for(var q=0;q<3;q++){bgC[q]+=(TH.sky[q]-bgC[q])*.05;farC[q]+=(TH.far[q]-farC[q])*.05}
  if(S.mode!=="ready"&&(prevM==="ready"||za!==lastZ)){zT=nowT}
  prevM=S.mode;lastZ=za;
  cx.fillStyle=rgb(bgC);cx.fillRect(-10,-10,W+20,H+20);
  farScene(zt,d);
  var i0=Math.max(0,Math.floor((d-WALLW-420)/SP));
  for(var i=i0;i<i0+4&&i<C.length;i++){
    var x=gx(i)-d,c=C[i],h=slotH(i),zi=Math.floor(i/ZN)%4;
    drawTop(zi,i,x,c-h/2);drawBottom(zi,i,x,c+h/2);
  }
  cx.fillStyle="#111";cx.fillRect(0,H-6,W,6);
  if(S.mode!=="ready"&&nowT-zT<2600){
    cx.save();cx.globalAlpha=Math.min(1,(2600-(nowT-zT))/900);cx.font="16px 'Archivo Black',Impact,sans-serif";cx.textAlign="center";
    cx.lineWidth=5;cx.strokeStyle="rgba(255,255,255,.85)";cx.strokeText(TH.n,W/2,78);cx.fillStyle="#111";cx.fillText(TH.n,W/2,78);cx.restore();
  }
};
})();
