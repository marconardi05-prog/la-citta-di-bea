// Palco del Bilbò. Fra gli archi della sala c'è un gatto con due giradischi.
import * as T from 'three';
import { Geo, rng } from './core.js';
import { animal } from './animals.js';
import { targa } from './bilbo.js';
const { PI, sin, cos } = Math, TAU=2*PI;
const oro='#ffb350', burro='#ffe599', viola='#481b59', buio='#1d102f', lamp='#fff2ac', lilla='#8a52cf', rosa='#ff438d', menta='#4fffdf';
export function dipinto(w,h,disegna,scala=1){
  const c=document.createElement('canvas');c.width=Math.round(w*scala);c.height=Math.round(h*scala);
  const pennello=c.getContext('2d');pennello.scale(c.width/w,c.height/h);disegna(pennello,w,h);
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;return t;
}
export function lume(c,x,y,r,t) {
  const b=c.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,t);b.addColorStop(1,t.slice(0,7)+'00');
  c.fillStyle=b;c.fillRect(x-r,y-r,2*r,2*r);
}
export function stella(c,x,y,w,h,t){
  c.fillStyle=t;c.beginPath();c.moveTo(x,y-h);c.quadraticCurveTo(x,y,x+w,y);c.quadraticCurveTo(x,y,x,y+h);c.quadraticCurveTo(x,y,x-w,y);c.quadraticCurveTo(x,y,x,y-h);c.fill();
}
export function tela(parent,t,w,h,x,y,z) {
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:true,depthWrite:false}));
  m.position.set(x,y,z);parent.add(m);return m;
}
function sfondo(c,w,h) {
  const rand=rng(804);c.fillStyle='#241038';c.fillRect(0,0,w,h);
  const ca=c.createLinearGradient(0,0,w,0);
  ['#1a143d','#9c205d','#341443','#6f164e','#25153f','#aa235f','#211243'].forEach((col,i)=>ca.addColorStop(i/6,col));
  c.fillStyle=ca;c.fillRect(0,0,w,h);
  for(let i=0;i<42;i++){c.fillStyle='rgba(25,6,56,'+(.36+.19*sin(i))+')';c.fillRect(24.4*i,0,9,h)}
  const X=w/2,Y=h*.66; c.save();c.beginPath();c.arc(X,Y,411,PI,TAU);c.lineTo(X+411,h);c.lineTo(X-411,h);c.clip();
  c.fillStyle='#291041';c.fillRect(0,0,w,h);lume(c,X,Y,413,'#ee398bca');
  for(let i=0;i<500;i++){let x=rand()*w,y=rand()*h; if(i%13===0)stella(c,x,y,3+rand()*5,10,'#ffc586');
    else{c.fillStyle=i%2?'#ffffffaf':'#e17cff';c.beginPath();c.arc(x,y,.4+rand()*1.8,0,TAU);c.fill()}}
  for(let i=-18;i<18;i++){c.save();c.translate(X,Y);c.rotate(i*PI/36);let g=c.createLinearGradient(0,0,0,-410);g.addColorStop(0,'#ffecb200');g.addColorStop(.7,'#ffbd7224');g.addColorStop(1,'#ffecb200');c.fillStyle=g;c.fillRect(-2,-390,4,270);c.restore()}
  c.restore();
  for(let [r,cl,t] of [[443,'#ffad38',5],[422,'#ff246b',9],[384,'#ff76bf',7],[304,'#ffb352',4],[240,'#bd6cff',7]]){
    c.beginPath();c.arc(X,Y,r,PI,TAU);c.shadowColor=cl;c.shadowBlur=34;c.lineWidth=t*2;c.strokeStyle=cl;c.stroke();c.stroke();c.strokeStyle='#ffeed6';c.lineWidth=t*.55;c.stroke();
  }
}
function caschi(r,m){
  const G=new Geo();
  for(const s of [-1,1]){
    G.at(s*.206,.42,.004,0,1,0,-s*PI/2);
    G.lathe(0,-.045,0,[[.068,0],[.091,.011],[.093,.044],[.081,.058],[.084,.07],[.07,.088],[0,.089]],[buio,buio,'#614082',oro,viola,viola,viola],20);
    G.lit(1,()=>{G.ring(0,.045,0,.058,.006,menta,16);G.ball(0,.048,0,.024,rosa,9,.15)});G.up();
  }
  const C=Array.from({length:25},(_,i)=>[cos(i*PI/24)*.237,.428+sin(i*PI/24)*.24,-.02]);
  G.pipe(C,.027,buio,8);G.pipe(C.map(([x,y,z])=>[x,y,z+.024]),.008,oro,6);
  r.mesh(G.build(),r.mats.both,m,false);
}
function platos(r,G){
  // Mélodie alterna i vinili con le zampette.
  const dj=r.mesh(animal('gatto',1,{hat:false,hatC:rosa}),r.mats.both,null,false);
  dj.scale.setScalar(1.86); caschi(r,dj);
  r.balla.push((b,k)=>{dj.position.set(.085*sin(b*PI/2),.59+.049*(1-k),-3.13);dj.rotation.set(.035+.064*k,.26*sin(PI*b/4),-.105*sin(b*PI))});
  G.box(0,1.016,-2.61,2.28,.074,.70,buio,{b:.032});
  for(const s of [-1,1]){
    const x=s*.743; G.cyl(x,1.086,-2.61,.297,.046,oro,32);
    G.lit(1,()=>G.ring(x,1.123,-2.61,.285,.012,s<0?menta:rosa,32,5));
    const vin=r.pezzo(D=>{
      D.cyl(0,0,0,.267,.015,'#1c102c',40);
      for(let j=0;j<5;j++) D.ring(0,.015,0,.102+j*.033,.0025,'#603e76',40,4);
      D.disc(0,.019,0,.086,s>0?rosa:menta,24); D.ball(0,.023,0,.017,burro,8);
      D.disc(.138,.02,0,.016,lamp,8);
    },x,1.132,-2.61,0,r.mats.both,false);
    G.pipe([[x+s*.286,1.09,-2.42],[x+s*.286,1.185,-2.42],[x+s*.218,1.185,-2.55],[x+s*.161,1.176,-2.60]],.009,burro);
    G.box(x+s*.156,1.155,-2.610,.055,.024,.035,rosa);
    const paw=r.pezzo(D=>{D.ball(0,0,0,.10,'#fff6e3',12,.77);D.ball(.028,.029,.052,.045,'#fff8dd',9)},0,0,0,0,r.mats.both,false);
    const braccio=r.pezzo(D=>D.cyl(0,0,0,.068,1,'#fff6e3',9,.085),0,0,0,0,r.mats.both,false);
    const dir=new T.Vector3(),su=new T.Vector3(0,1,0);
    r.balla.push((b,k)=>{
      const a=b*PI,mano=.5+.5*s*cos(a/4);
      vin.rotation.y=-b*1.65+.5*s*sin(a);
      paw.position.set(s*(.17+.44*mano),1.226+.035*(1+s*sin(a))+.016*k,-2.845+.09*mano);
      braccio.position.set(dj.position.x+s*.157,1.103,-3.02);
      dir.subVectors(paw.position,braccio.position);
      braccio.scale.y=dir.length();braccio.quaternion.setFromUnitVectors(su,dir.normalize());
    });
  }
  for(let i=-3;i<=3;i++){
    const x=i*.106;G.box(x,1.091,-2.60,.022,.005,.242,'#8a5489');G.box(x,1.096,-2.60+sin(i*9)*.081,.079,.053,.05,burro);
    for(let j=0;j<3;j++)G.lit(1,()=>G.box(x,1.09,-2.347-j*.074,.072,.012,.042,[rosa,menta,lamp][j]));
    G.cyl(x,1.09,-2.815,.033,.055,oro,8);
  }
}
function casse(G,s){
  G.at(s*2.15,.22,-2.98,-s*.20);
  G.box(0,0,0,.97,2.0,.76,buio,{b:.064});G.box(0,.045,.36,.91,1.91,.083,viola,{b:.039});
  for(let i=0;i<2;i++){
    const y=.516+i*.86, R=i?.297:.38;
    G.at(0,y,.404,0,1,PI/2);G.lathe(0,0,0,[[R,0],[R,.04],[R*.83,.066],[R*.66,.057],[R*.36,.014],[.005,.014]],[buio,oro,'#512447','#251632','#1e1032',buio],32);
    G.ball(0,.017,0,R*.36,'#733977',12,.38);
    G.lit(1,()=>G.ring(0,.069,0,R*.87,.013,i?menta:rosa,36));G.up();
  }
  G.lit(1,()=>{for(const t of [-1,1])G.box(.437*t,.067,.41,.018,1.851,.011,oro);for(let i=-1;i<=1;i++)G.ball(.088*i,1.817,.411,.023,lamp,6)});
  G.up();
}
export function palco(r) {
  const G=r.M,wall=r.p[0].grp;
  const p=tela(wall,dipinto(1024,768,sfondo,r.scalaFondali),6,4.5,0,2.26,-4.123);
  p.material.transparent=false;p.material.depthWrite=true;
  G.box(0,0,-3.15,5.75,.22,1.9,viola,{b:.089});
  G.box(0,.19,-3.095,5.6,.065,1.79,oro,{b:.021});
  G.box(0,0,-2.24,4.5,.112,.44,buio,{b:.045});
  G.lit(1,()=>{G.box(0,.076,-2.016,4.34,.021,.022,rosa);G.box(0,.179,-2.18,5.59,.02,.02,menta)});
  r.C.box(0,-3.125,2.84,1.0,0,2.4);
  for(let s of [-1,1]){
    casse(G,s);
    for(let j=0;j<3;j++){
      const x=s*(2.89+.12*j);
      G.cyl(x,0,-3.926,.088,4.55,['#632252','#982a64',viola][j],12);
      G.lit(1,()=>G.cyl(x,.4,-3.82,.012,3.8,[rosa,oro,lilla][j],6));
    }
  }
  for(let i=0;i<30;i++){
    const a=PI*(i+.5)/30;
    G.lit(1,()=>G.ball(cos(a)*2.02,1.55+sin(a)*2.02,-4.05,.047,lamp,7));
  }
  G.box(0,.25,-2.695,3.12,.728,.795,viola,{b:.102});
  for(let i=-16;i<=16;i++)G.cyl(i*.091,.275,-2.3,.046,.68,i%2?'#a8367f':'#651858',8);
  for(const y of [.23,.93]){G.box(0,y,-2.67,3.24,.088,.92,oro,{b:.039});G.lit(1,()=>G.box(0,y+.031,-2.201,3.134,.024,.021,rosa))}
  const sig=targa(1.75);sig.position.set(0,.613,-2.195);r.root.add(sig);
  for(let s of [-1,1]) for(let i=0;i<6;i++) {
    const m=r.pezzo(G=>{G.lit(1,()=>G.box(0,0,0,.053,1,.026,[menta,menta,burro,rosa,rosa,lilla][i]))},s*(.96+i*.089),.365,-2.209,0,r.mats.both,false);
    r.balla.push((b,k)=>m.scale.y=.073+.13*k+.24*(.5+.5*sin(i*1.6+b*PI+s)));
  }
  platos(r,G);r.luce(0,1.82,-2.48,1.3,2.88,'#ff818b');
}
