import * as T from 'three';
import { rng } from './core.js';
import { piatto } from './interni.js';
import { dipinto, tela, stella, lume } from './bilbopalco.js';
const { PI,cos,sin }=Math, TAU=2*PI;
const lamp='#ffe897', oro='#f9ad55',buio='#241436',prugna='#542053',salotto='#b53165',rosa='#ff5189';
function parigi(c,w,h,torre) {
  const rand=rng(55-40*torre),g=c.createLinearGradient(0,0,0,h);
  c.beginPath();c.arc(w/2,w/2,w/2,PI,TAU);c.lineTo(w,h);c.lineTo(0,h);c.closePath();c.clip();
  ['#171350','#403791','#a556a1','#ec5d83','#5d347b'].forEach((a,i)=>g.addColorStop(i/4,a));c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<130;i++){let x=rand()*w,y=rand()*h*.67,r=rand()*1.7+.3; if(i%11===0)stella(c,x,y,4,8,'#fff0c1');else{c.fillStyle='#ffdbb7';c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
  if(torre===1){
    c.save();c.translate(w*.50,h*.765);const L=h*.60;
    lume(c,0,-L*.42,w*.55,'#ffb8604a');
    c.strokeStyle='#ffce6b';c.shadowColor='#ffbf4c';c.shadowBlur=6;c.lineWidth=7;
    const cote=(s,t)=>[s*(10+100*(1-t)**2),-L*t];
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(...cote(s,0));for(let j=1;j<=20;j++) c.lineTo(...cote(s,j/20));c.stroke();
      for(let j=0;j<20;j++){let [x,y]=cote(s,j/20);c.fillStyle='#fff9c8';c.fillRect(x-2,y-2,4,4)}
    }
    for(const [t,e] of [[.265,80],[.51,50],[.925,20]]){
      c.fillStyle='#ffc15e';c.fillRect(-e,-t*L,e*2,11);c.fillStyle='#ffeed3';c.fillRect(-e,-t*L+2,e*2,4);
    }
    c.beginPath();c.arc(0,8,66,PI,TAU);c.stroke();c.lineWidth=2;
    for(let i=4;i<=13;i++) {let t=i/16;c.beginPath();c.moveTo(...cote((-1)**i,t));c.lineTo(...cote((-1)**(i+1),t+.063));c.stroke()}
    c.fillStyle='#fffad5';c.fillRect(-3,-L-35,6,74);stella(c,0,-L-38,10,26,'#fff8d5');c.restore();
  } else if(torre===0) {
    lume(c,188,234,155,'#ffd9a085');c.fillStyle='#fff3c9';c.beginPath();c.arc(188,234,65,0,TAU);c.fill();
    c.fillStyle=g;c.beginPath();c.arc(211,211,60,0,TAU);c.fill();
  }
  for(let k=0;k<3;k++){
    const col=['#7f4788','#4d326f','#211443'][k];
    for(let x=-15;x<w;){let a=41+rand()*55, y=h*(.75+k*.12)-rand()*96;
      if(torre===1&&Math.abs(x+a/2-256)<120)y+=78;
      c.fillStyle=col;c.fillRect(x,y,a,h-y);c.fillRect(x+12,y-39,8,40);
      c.beginPath();c.moveTo(x-3,y);c.lineTo(x+10,y-19);c.lineTo(x+a-8,y-19);c.lineTo(x+a+3,y);c.fill();
      for(let u=x+7;u<x+a-6;u+=14)for(let v=y+9;v<h;v+=24){c.fillStyle=rand()<.48?'#ffce87':'#ffb5a026';c.fillRect(u,v,6,13)}
      x+=a;
    }
  }
}
function balcon(r,i,u,t) {
  const p=r.p[i],G=p.G,W=1.81,H=2.93,hh=H-W/2;
  const [x,z]=r.su(i,u,.04),l=tela(p.grp,t,W,H,x,2.29,z);l.rotation.y=p.ry;
  G.at(u,.825,.048);
  for(const a of [-1,1]) {
    G.box(a*W/2,-.08,0,.098,hh+.095,.11,oro,{b:.018});
    for(let j=0;j<2;j++)G.cyl(a*(.978+.056*j),-.41,.06,.073,H+.45,j?prugna:salotto,9);
  }
  for(let j=0;j<2;j++){
    const P=Array.from({length:23},(_,a)=>[(W/2+.065*j)*cos(a*PI/22),hh+(W/2+.065*j)*sin(a*PI/22),0]);
    if(j)G.pipe(P,.043,oro,6);else G.lit(1,()=>G.pipe(P,.021,lamp,6));
  }
  G.box(0,-.071,.02,W+.26,.12,.27,oro,{b:.022});
  for(let j=0;j<7;j++)G.rod([-.73+j*.244,.012,.084],[-.73+j*.244,.285,.084],.011,oro,5);
  G.rod([-.91,.29,.084],[.91,.29,.084],.026,oro,8);G.up();
}
function salon(r,x,z,ry,long) {
  const G=r.M;G.at(x,0,z,ry);
  G.box(0,.036,0,long,.21,.76,buio,{b:.079});G.box(0,.17,0,long,.034,.79,oro,{b:.015});
  G.box(0,.204,0,long,.223,.8,salotto,{b:.095});
  const n=Math.floor(long/.212);
  for(let i=0;i<n;i++) {
    const u=(i+.5)/n-.5,y=.52+.19*cos(u*PI);
    G.at(long*u,.558,-.295,0,[1,1,.95],-.12);G.ball(0,0,0,.138,i%2?salotto:'#d94170',10,y*5.25);
    G.ball(0,.059,.129,.015,oro,6);G.up();
  }
  for(let s of [-1,1]){
    G.box(s*(long*.5-.098),.21,0,.22,.38,.84,prugna,{b:.091});
    G.at(s*(long*.5-.39),.606,-.013,0,[1,1,.54],-.235,s*.32);
    G.box(0,-.213,0,.43,.423,.36,s<0?'#d194e0':oro,{b:.088,skip:''});
    G.lit(1,()=>piatto(G,'stella',0,0,.192,.104,lamp));G.up();
  }
  G.up();r.C.obox(x,z,ry,0,0,long*.5,.402,0,.9);
}
function tavolo(r,x,z,s) {
  const G=r.M;G.at(x,0,z);
  G.lathe(0,.005,0,[[.25,0],[.22,.04],[.06,.08],[.044,.48],[.283,.51],[.373,.526],[.373,.567],[0,.573]],oro,21);
  G.disc(0,.58,0,.345,prugna,24);
  // Limonate con la cannuccia, la fetta di agrume e una ciliegia.
  for(const a of [-1,1]){
    G.at(a*.145,.581,.03*a);G.disc(0,.002,0,.087,oro,14);G.rod([-.02,.03,.057],[-.021,.16,.069],.0037,'#fff3e1',4);
    G.lathe(0,0,0,[[.057,0],[.06,.019],[.073,.176],[.075,.182],[0,.182]],['#ffc3cc',a>0?rosa:'#4695bd',a>0?'#ff9654':'#48dacc',lamp,'#fff9e6'],12);
    G.pipe([[0,.13,0],[a*.044,.26,0],[a*.081,.28,0]],.007,'#fff5b4',5);
    G.ball(-a*.05,.20,0,.024,'#fa245e',8);
    G.at(-a*.046,.187,.041,.3,1,PI/2);G.disc(0,0,0,.045,lamp,12);G.disc(0,.004,0,.036,'#ff933b',12);G.up();G.up();
  }
  G.up();r.C.cyl(x,z,.35,0,.602);
}
export function arreda(r) {
  const G=r.M, citta=[0,1,2].map(t=>dipinto(512,832,(c,w,h)=>parigi(c,w,h,t),r.scalaFondali));
  for(const p of r.p) {
    const F=p.G;
    F.box(0,0,-.106,p.L+.12,5.25,.182,'#301839');
    for(const y of [.14,.59,3.98,4.26]){
      F.box(0,y,-.015,p.L,.107,.116,prugna);
      F.lit(1,()=>F.box(0,y+.024,.049,p.L,.017,.016,y>3?rosa:'#ffb549'));
    }
    for(let i=0;i<28;i++) {
      const u=(i/27-.5)*p.L;F.box(u,.187,0,.027,.408,.038,oro);
    }
    for(let t=0;t<=20;t++){
      const u=(t/20-.5)*p.L, h=3.96+.11*cos(t*PI/5);
      if(t>0) F.rod([u-p.L/20,3.96+.11*cos((t-1)*PI/5),.19],[u,h,.19],.011,oro,5);
      F.lit(1,()=>F.ball(u,h-.05,.19,.046,t%2?lamp:'#ff767c',6,1.26));
    }
  }
  for(let s of [-1,1]){
    balcon(r,0,4.17*s,citta[s>0?1:0]);
    for(let j=0;j<3;j++)balcon(r,s===1?2:1,2.62*(j-1),citta[2]);
    for(let j=0;j<2;j++)balcon(r,3,s*(1.9+j*2.35),citta[2]);
    salon(r,s*4.096,-3.47,-s*.21,2.23);
    salon(r,s*4.93,.36,-s*PI/2,3.38);
    salon(r,s*3.59,3.596,-s*2.91,2.64);
    tavolo(r,3.89*s,-2.523,s);tavolo(r,4.011*s,.57,s);tavolo(r,3.08*s,2.8,s);
    for(let j=0;j<3;j++){
      const x=s*(4.91-j*.333),y=2.56+.31*cos(j*2.3);
      G.rod([x,5,-2.44],[x,y,-2.44],.008,oro,4);G.cyl(x,y,-2.44,.061,.084,oro);
      G.lit(1,()=>G.ball(x,y-.067,-2.44,.11,lamp,12,1.16));
      G.lathe(x,y-.028,-2.44,[[.22,0],[.135,.19],[.04,.2]],j%2?'#ff468e':oro,13);
    }
    r.luce(3.98*s,1.78,-2.44,2.3,2.6,'#ff9962');r.luce(4.61*s,1.25,1.17,1.95,2.7,'#c785ff');
  }
  // Accessibile anche quando la parete alle spalle di Bea è trasparente.
  const fondale=r.p[3], E=fondale.G;
  E.at(0,0,.127);
  const esci=r.portaUscita(3,0,{c:'#cb2456',c2:oro,label:'Esci dal Bilbò'});
  E.up();
  esci.r=11;esci.pr=-11;
  for(const a of [-1,1]){
    for(let i=0;i<11;i++)E.lit(1,()=>E.ball(a*.612,.087+i*.144,.243,.024,lamp,7));
    E.lit(.8,()=>piatto(E,'stella',a*.656,2.054,.114,.093,lamp));
    E.lit(.8,()=>piatto(E,'stella',a*.729,2.175,.115,.042,'#fff9e0'));
    r.luce(.62*a,1.574,3.54,.98,2.2,'#ffb566');
  }
  for(let i=0;i<=12;i++)E.lit(1,()=>E.ball(.61*cos(PI*i/12),1.55+.611*sin(PI*i/12),.243,.024,lamp,7));
  const dedica=dipinto(768,302,(c,w,h)=>{
    c.save();c.scale(1,.4);lume(c,w/2,h/.8,350,'#f528697a');c.restore();
    c.textAlign='center';c.textBaseline='middle';
    c.font='178px "Grand Hotel", cursive';
    c.shadowColor='#fe3c7b';c.shadowBlur=22;
    c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#ff5685';c.strokeText('Per Bea',384,166);
    c.fillStyle='#ffecc6';c.fillText('Per Bea',384,166);
    for(const a of [-1,1])stella(c,384+284*a,144,16,24,lamp);
  },r.scalaFondali);
  const scritta=tela(fondale.grp,dedica,2.02,.795,0,2.739,4.058);
  scritta.rotation.y=PI;
}
