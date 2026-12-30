// Il Bilbò, un padiglione da ballo. La facciata fissa si unisce agli edifici del quartiere.
// P.mill rimane la chiave del luogo nelle partite già salvate.
import { Geo, rng } from './core.js';
import { H, P } from './map.js';
const { PI, sin, cos } = Math, TAU=2*PI;
export const FRONTE=3.12;
const oro='#ffbe50', burro='#fff0c1', lamp='#fff2ae', velluto='#5b1d55', notte='#301844',
  prugna='#852061', petalo='#ff9da7', lampone='#df386a', pesca='#ffc59b', rosa='#ff4fa6',
  lilla='#a569dd', acqua='#64e6da', cremisi='#bd235b';
const lati=[-1,1];
const arco=(r,y,z,n=24)=>Array.from({length:n+1},(_,j)=>[-cos(PI*j/n)*r,y+sin(PI*j/n)*r,z]);
const lampada=(G,x,y,z,r=.044)=>G.lit(1,()=>G.ball(x,y,z,r,lamp,5));
function nota(G,x,y,z,k,a=0){
  G.at(x,y,z,0,k,0,a);
  G.lit(.94,()=>{
    G.ball(-.22,.04,0,.135,lamp,9,.76);
    G.ball(.15,.15,0,.135,lamp,9,.76);
    G.rod([-.122,.026,0],[-.122,.49,0],.029,lamp,7);
    G.rod([.248,.145,0],[.248,.60,0],.029,lamp,7);
    G.rod([-.135,.47,0],[.26,.582,0],.067,lamp,7);
  });G.up();
}
// Le finestre dei palchi, con tendine e un cuore nel ventaglio.
function fenetre(G,x,y,z,a,k=1){
  G.at(x,y,z,a,k);
  G.box(0,0,0,.88,1.31,.10,notte,{b:.032});
  for(let i=0;i<10;i++){
    const u=i*PI/10,v=(i+1)*PI/10;
    G.quad([0,1.30,.04],[.435*cos(u),1.30+.435*sin(u),.04],[.435*cos(v),1.30+.435*sin(v),.04],[0,1.30,.04],i%2?cremisi:prugna);
  }
  G.pipe([[-.452,-.03,.05],...arco(.452,1.3,.05,12),[.452,-.03,.05]],.046,oro,6);
  for(const s of lati){
    G.lit(.90,()=>G.box(.19*s,.102,.049,.297,1.16,.025,'#ffb573'));
    for(let i=0;i<2;i++)G.rod([s*(.16+.135*i),1.33,.115],[s*(.38+.02*i),.57,.115],.079,i?cremisi:rosa,7);
    G.rod([s*.38,.59,.12],[s*.31,.05,.12],.073,cremisi,6);
    G.ball(s*.375,.57,.17,.052,oro,6);
  }
  G.box(0,1.285,.092,.89,.05,.04,oro);
  G.lit(.96,()=>G.shape('cuore',{rosa:burro},0,1.497,.082,.256));
  G.box(0,-.065,.047,1.07,.116,.265,burro,{b:.024});G.up();
}
// Una vetrata curva su ogni lato della porta, con le barre colorate di un equalizzatore.
function loggia(G,s){
  G.at(2.94*s,0,1.315);
  const anello=(y,r,h,c,r2=r)=>G.cyl(0,y,0,r,h,c,32,r2);
  anello(-2.70,1.32,3.04,pesca);
  anello(.12,1.365,.115,oro);
  anello(.25,1.345,.21,petalo,1.31);
  anello(.45,1.32,.081,burro);
  anello(.525,1.274,2.369,notte);
  for(let j=0;j<20;j++){
    const t=j*TAU/20;
    G.at(0,0,0,t);
    G.box(0,.61,1.267,.372,2.11,.02,j%2?'#49225e':'#542870');
    if(j%2===0) G.cyl(0,.5,1.29,.031,2.31,oro,7);
    const n=[4,5,3,7,5,2,4,3,5,4][j%10];
    G.lit(.87,()=>{for(let i=0;i<n;i++)G.box(0,.641+.089*i,1.298,.235,.058,.022,[acqua,acqua,'#83bcff',lilla,rosa,petalo,lamp][i])});
    if(j%2===1){
      G.lit(.94,()=>G.shape('stella',{oro:lamp},0,2.39,1.306,.173));
      G.cyl(0,2.484,1.302,.011,.29,oro,4);
    }
    G.up();
  }
  for(const a of [0,s*PI*.4]){
    G.at(0,1.807,0,a);
    G.ring(0,0,1.342,.464,.033,oro,24,7,true);
    G.lit(.92,()=>G.ring(0,0,1.348,.408,.017,rosa,24,5,true));
    nota(G,0,-.2,1.39,.721,-.105);
    G.up();
  }
  anello(2.72,1.345,.16,cremisi);
  anello(2.88,1.392,.085,oro);
  anello(2.965,1.432,.234,petalo,1.40);
  anello(3.19,1.419,.08,burro);
  anello(3.27,1.375,.129,lampone,1.215);
  anello(3.39,1.21,.085,oro);
  anello(3.47,1.16,.169,prugna,.99);
  anello(3.63,1.005,.064,petalo);
  for(let j=0;j<28;j++)lampada(G,1.42*sin(j*TAU/28),3.071,1.42*cos(j*TAU/28));
  G.up();
}
function cornice(G){
  // La fascia centrale continua sul retro, dove si vedono le finestre dei palchetti.
  G.box(0,-3,-.17,7.88,6.21,4.85,petalo,{b:.23});
  for(const [w,y,h,d,c] of [[8.08,-2.8,3.12,5.02,pesca],[8.13,.207,.12,5.07,burro],[8.03,.37,.075,4.99,oro],
    [8.05,2.78,.11,4.98,oro],[8.18,2.89,.36,5.11,cremisi],[8.22,3.15,.095,5.14,burro],[7.89,3.24,.23,4.88,prugna],
    [7.6,3.47,.12,4.72,lampone],[7.09,3.59,.195,4.38,velluto]])G.box(0,y,-.17,w,h,d,c,{b:Math.min(.11,h*.42)});
  for(const j of [-2,-1,0,1,2])fenetre(G,j*1.432,.791,-2.598,PI);
  for(const s of lati){
    for(const z of [-1.76,-.382]) fenetre(G,3.94*s,.79,z,s*PI/2);
    loggia(G,s);
  }
  // Facciata decò a gradoni, in due toni di lampone.
  G.box(0,-1.7,2.48,4.04,5.09,.88,prugna,{b:.12});
  for(let j=0;j<4;j++){
    const z=2.28-j*.188,w=4.55-.61*j,h=3.67+.26*j;
    G.box(0,1.8,z,w,h-1.8,1.35,j%2?velluto:cremisi,{b:.067});
    G.box(0,h-.065,z,w+.08,.087,1.44,oro,{b:.028});
    for(const s of lati)G.cyl(s*(w/2-.155),3.36,z+.693,.049,h-3.31,petalo,7);
  }
  for(const s of lati){
    G.at(1.525*s,0,2.911);
    G.box(0,0,0,.49,1.95,.32,lampone,{b:.075});
    for(let j=-1;j<=1;j++)G.cyl(j*.118,.28,.16,.053,1.48,j===0?burro:oro,9);
    G.box(0,.038,.05,.49,.263,.455,pesca,{b:.04});
    G.box(0,1.685,.05,.51,.155,.455,oro,{b:.042});
    G.up();
  }
}
export function padiglione(G,C,W){
  const {x,z}=P.mill, y=H(x,z)+.012;
  G.at(x,y,z);cornice(G);sfera(G,W,x,y,z);
  G.at(0,0,FRONTE);ingresso(G);G.up();G.up();
  C.box(x,z-.17,3.97,2.457,y-3,y+3.6);
  C.box(x,z+2.55,1.985,.416,y-3,y+3.96);
  for(const s of lati)C.cyl(x+2.94*s,z+1.315,1.325,y-3,y+3.695);
}
// Un solo oggetto mobile per le tessere. Nessuna luce aggiunta alla città.
function sfera(G,W,x,y,z){
  const A=new Geo(), rand=rng(811), R=1.145;
  const azzurri=['#6cc6fb','#389eda','#92fff3','#b2b6ff','#f2e7fb','#b3d4ff','#78dee1'];
  const viola=['#8666eb','#883cb5','#6047ba','#ce96ff','#8d77f9','#6456be','#dc90d9'];
  const fucsia=['#ff629e','#ff95dc','#ff8eb9','#fff1ce','#c94797','#ffb7de','#ff9869'];
  A.lit(.5,()=>A.ball(0,0,0,R-.009,'#4e396e',32));
  const p=(u,v)=>[R*cos(v)*sin(u),R*sin(v),R*cos(v)*cos(u)];
  for(let j=0;j<16;j++){
    const v=j*PI/16-PI/2,m=v+PI/32, n=Math.max(6,Math.round(32*cos(m)));
    for(let i=0;i<n;i++){
      const u=TAU*i/n, d=TAU/n;
      const t=sin(2*u+v*.5)+1.4*m;
      const pal=t>.55?azzurri:t<-.6?viola:fucsia;
      const tono=rand()<.11?'#fffef3':pal[Math.floor(rand()*pal.length)];
      const l=u+d*.035, r=u+d*.965, a=v+.006, b=v+PI/16-.006;
      A.lit(.67+.33*rand(),()=>A.quad(p(l,a),p(r,a),p(r,b),p(l,b),tono));
    }
  }
  const disco=W.motore.mobile(A.build(),'both');
  disco.position.set(x,y+5.60,z+1.57);(W.ombrosi||=[]).push(disco);
  W.upd.push((dt,t,cam)=>{
    if(cam && (cam.x-x)**2+(cam.z-z)**2>65*65)return;
    disco.rotation.y=(t*.34)%TAU;
  });
  // Cuffie come quelle di Mélodie, con una stella al centro di ogni padiglione.
  G.at(0,5.60,1.57);
  G.pipe(arco(1.412,.018,0,24),.135,notte,9);
  G.pipe(arco(1.478,.018,.052,24),.076,oro,7);
  G.lit(.91,()=>G.pipe(arco(1.382,.018,.134,24),.034,rosa,6));
  for (const s of lati){
    G.at(1.088*s,.018,0,0,1,0,-s*1.351);
    for(const [h,r,l,c] of [[0,.514,.186,notte],[.173,.541,.204,oro],[.37,.479,.106,cremisi],[.47,.37,.045,prugna]])
      G.cyl(0,h,0,r,l,c,22);
    G.ring(0,.492,0,.427,.032,petalo,22,6);
    G.at(0,.516,0,0,1,-PI/2);
    G.lit(1,()=>G.shape('stella',{oro:lamp},0,0,0,.447));G.up();G.up();
  }
  // Piccoli riflessi a rombo sulle tessere.
  for(const [u,v,w] of [[-.43,.49,.204],[.56,-.29,.138],[-.66,.22,.076]]){
    const zz=Math.sqrt(R*R-u*u-v*v)+.048;
    G.at(u,v,zz,Math.asin(u/R),1,-Math.asin(v/R));
    G.lit(1,()=>{
      G.quad([0,-w,0],[.025,0,0],[0,w,0],[-.025,0,0],'#fffdf4');
      G.quad([-w*.78,0,.004],[0,-.023,.004],[w*.78,0,.004],[0,.023,.004],'#fffdf4');
    });G.up();
  }
  G.up();
  G.at(0,3.8,1.55);
  G.lathe(0,0,0,[[1.04,0],[1.14,.42],[1.14,.53],[1.02,.68],[.79,.79],[.0,.8]],[notte,oro,prugna,petalo,oro,oro],28);
  G.up();
}

// Le parti ferme vengono disegnate assieme al resto della facciata.
function ingresso(G){
  const crema='#ffe0a6', oro='#ffb43f', prugna='#47143f', rosa='#c52762';
  // Nessuna scala. Pietra a filo del prato, tappeto sottile e bordi ricamati.
  G.box(0,-.14,.77,2.38,.14,2.79,crema,{b:.04});
  G.box(0,0,1.005,1.31,.018,2.19,rosa);
  G.box(0,.018,2.025,1.18,.003,.022,oro);
  for(const k of [-1,1]){
    G.box(.58*k,.018,1.005,.022,.003,2.06,oro);
    for(let i=0;i<5;i++){
      const v=.225+i*.432;
      G.box(.913*k,0,v,.488,.006,.42,i%2?'#ffe5bc':'#ffedcd',{b:.002});
    }
  }
  G.box(0,-.18,-.51,2.52,2.09,.83,prugna,{b:.07});
  G.box(0,1.78,.09,3.55,.22,1.21,'#911845',{b:.055});
  G.box(0,1.79,.09,3.58,.045,1.24,oro,{b:.021});
  for(const k of [-1,1]){
    G.box(.94*k,0,-.08,.54,1.8,.11,'#8e235a',{b:.04});
    for(let i=0;i<5;i++) G.cyl(k*(.764+i*.084),.13,-.018,.046,1.55,i%2?rosa:'#a32658',9);
    G.cyl(k*.66,.02,0,.052,1.74,oro,10);
    for(let i=0;i<11;i++) G.lit(1,()=>G.ball(k*.665,.12+.151*i,.058,.033,'#ffe8ad',6));
    for(const X of [.69,1.2]) for(const h of [.05,1.65]) G.box(k*X,h,-.03,.185,.115,.22,crema,{b:.02});
    G.lit(1,()=>G.shape('stella',{oro:'#ffe090'},k*.96,1.21,.098,.25));
    for(let i=0;i<2;i++){
      const Z=.28+i*1.12,X=.881*k;
      G.lathe(X,.005,Z,[[.139,0],[.12,.04],[.06,.075],[.028,.105],[.023,.545],[.05,.575],[.04,.61]],oro,12);
      G.lit(.85,()=>G.ball(X,.645,Z,.079,'#ffe592',10));
    }
    const corda=Array.from({length:15},(_,j)=>[.881*k,.56-.17*Math.sin(Math.PI*j/14),.28+j*.08]);
    G.pipe(corda,.033,rosa,8);
  }
  for(let i=0;i<21;i++)G.lit(1,()=>G.ball((i-10)*.157,1.90,.704,.038,'#ffecaf',5));
}
