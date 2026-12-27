// Le luci non aggiungono passaggi di rendering. Anche sulla grafica leggera
// la pista, le tessere della sfera e i riflessi si muovono sullo stesso tempo.
import * as T from 'three';
import { rng } from './core.js';
import { dipinto, lume, stella } from './bilbopalco.js';
const { PI,cos,sin }=Math;
const vs=`varying vec2 v; varying vec3 n;
void main(){
 v=uv;n=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
function vetro(r,geo,uniforms,frag,op={}) {
  const m=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:`varying vec2 v; varying vec3 n;
  uniform float t, k, alba;
  void main(){
  ${frag}
  #include <colorspace_fragment>
  }`,toneMapped:false,...op});
  return r.mesh(geo,m,null,false);
}
function pista(r,U) {
  const G=r.F;
  G.box(0,-.39,0,r.w+.1,.384,r.d+.04,'#411944',{b:.062,skip:''});
  for(const a of [-1,1]) {
    G.box(a*3.48,0,.42,.18,.018,5.04,'#a24e6e');
    G.lit(1,()=>G.box(a*3.46,.019,.42,.026,.008,5.04,'#ffb35b'));
    G.lit(1,()=>G.box(0,.01,.42+a*2.50,6.91,.01,.022,'#ffb35b'));
  }
  const m=vetro(r,new T.PlaneGeometry(6.84,4.976),U,`
   vec2 p=v*vec2(11.,8.);
   vec2 a=floor(p)-vec2(5.,3.5),q=abs(fract(p)-.5);
   float d=max(q.x,q.y);
   float l=length(a);
   float salt=fract(sin(dot(a,vec2(31.3,17.1)))*913.277);
   float h=.50+.5*cos(.78*a.x+.65*a.y-t*.39+salt*1.12);
   vec3 c=mix(vec3(.038,.085,.53),vec3(.95,.051,.35),h);
   c=mix(c,vec3(.035,.67,.87),smoothstep(.76,1.,sin(a.x*.72-a.y*1.28+t*.39))*.85);
   c=mix(c,vec3(1.,.51,.19),smoothstep(.88,1.,sin(salt*15.+t*.196))*.9);
   float wave=.5+.5*cos(l*1.5-t*1.57);
   c*=.26+salt*.17+.31*wave+.15*k+.26*alba;
   c+=vec3(.081,.022,.1)*pow(d*2.,4.)+.06*wave;
   c=mix(c,vec3(.047,.012,.075),smoothstep(.465,.49,d));
   float led=1.-smoothstep(.003,.019,abs(d-.446));
   c+=led*(.13+.18*wave)*vec3(.84,.55,1.);
   vec2 pos=(v-.5)*vec2(6.84,4.976);
   float spec=pow(max(0.,cos(pos.x*3.+.15*sin(40.*pos.y)+t*.048)),12.);
   c+=spec*vec3(.33,.16,.13)*pow(1.-v.y,3.);
   float ph=t*.095;vec2 p1=mat2(cos(ph),-sin(ph),sin(ph),cos(ph))*pos;
   vec2 pa=fract(p1*1.85+cos(floor(p1*1.85).yx*3.13)*.27)-.5;
   c+=vec3(.64,.4,.32)*smoothstep(.88,1.,sin(floor(p1.x*1.85)*4.12+floor(p1.y*1.85)*3.12))*exp(-dot(pa,pa)*160.);
   gl_FragColor=vec4(c,1.);`);
  m.position.set(0,.003,.42);m.rotation.x=-PI/2;
}
function sfera(r,U,bagliore,scintilla) {
  const G=r.M;
  const m=vetro(r,new T.SphereGeometry(.46,48,32),U,`
   vec2 p=v*vec2(36.,19.);
   float f=fract(sin(dot(floor(p),vec2(58.1,13.7)))*4993.7);
   vec2 q=abs(fract(p)-.5);
   vec3 N=normalize(n); float y=clamp(.6+.4*N.y,0.,1.);
   vec3 c=mix(vec3(.5,.15,.53),vec3(.19,.62,1.),y)*(.19+f*f*1.15);
   c+=vec3(1.,.38,.22)*smoothstep(.42,.85,sin(N.x*4.+.7*N.y+f*1.3));
   c+=vec3(.47,.35,.74)*pow(1.-abs(N.z),2.);
   c+=1.2*step(.91,f)*(.5+.5*sin(t*.79+f*262.));
   c+=1.75*pow(max(0.,dot(N,normalize(vec3(-.4,.51,.85)))),14.);
   c*=1.-.84*smoothstep(.417,.49,max(q.x,q.y));
   gl_FragColor=vec4(c,1.);`);
  m.position.set(0,3.05,-1.47);
  G.cyl(0,3.5,-1.47,.015,1.66,'#ffc361',6);
  G.cyl(0,3.49,-1.47,.082,.08,'#ffca65');
  bagliore(0,3.05,-1.56,2.4,'#e582ff',.4);
  const a=scintilla(-.21,3.29,-1.076,.41,'#ffffff'),b=scintilla(.35,2.86,-1.185,.29,'#ffe7bd');
  r.balla.push(t=>{m.rotation.y=t*.173;a.material.opacity=.65+.35*sin(t*1.5);b.material.opacity=.55+.45*cos(t*.85)});
}
export function luci(r) {
  const U={t:{value:0},k:{value:0},alba:{value:0}},G=r.M;
  const luce=dipinto(128,128,c=>lume(c,64,64,64,'#ffffffd0'));
  const s=dipinto(128,128,c=>{lume(c,64,64,62,'#ffffffcf');stella(c,64,64,49,64,'white')});
  const sprite=tex=>(x,y,z,dim,color,opacity=.9)=>{
    const m=new T.Sprite(new T.SpriteMaterial({map:tex,color,blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false,toneMapped:false}));
    m.scale.setScalar(dim);m.position.set(x,y,z);m.renderOrder=3;r.root.add(m);return m;
  };
  const b=sprite(luce);
  pista(r,U);sfera(r,U,b,sprite(s));
  for(let a of [-1,1]){
    for(let i=0;i<(r.g.Q.name==='leggera'?1:2);i++){
      const x=a*(i?3.9:2.48),z=i?1.8:-2.42,y=i?3.71:3.34;
      const col=i?'#ff5097':'#4bdeff';
      G.cyl(x,y+.27,z,.019,5-y,'#f8c059');
      G.lathe(x,y,z,[[.13,0],[.15,.048],[.118,.27],[.05,.32]],'#291540',12);
      G.lit(1,()=>G.ball(x,y,z,.117,col,10,.5));
      b(x,y-.05,z,.91,col,.84);
      const beam=vetro(r,new T.CylinderGeometry(.062,.66,1,16,1,true),{...U,tinte:{value:new T.Color(col)}},`
        float a=abs(normalize(n).z); float k0=pow(v.y,1.4);
        gl_FragColor=vec4(tinte,(.06+.105*k0+.03*k)*a*smoothstep(.0,.19,v.y));`,
        {transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.FrontSide});
      beam.material.fragmentShader='uniform vec3 tinte;\n'+beam.material.fragmentShader;
      beam.renderOrder=2;
      const up=new T.Vector3(0,1,0),dir=new T.Vector3(),p=new T.Vector3(x,y,z);
      const alone=r.mesh(new T.PlaneGeometry(1.86,2.47),new T.MeshBasicMaterial({map:luce,color:col,opacity:.39,blending:T.AdditiveBlending,depthWrite:false,transparent:true}),null,false);
      alone.rotation.x=-PI/2;
      r.balla.push((t,k)=>{
        const tx=a*(1.71+1.35*sin(.3927*t+.6*a+2.55*i)),tz=.37+1.75*cos(.3927*t+i*2+a);
        dir.set(x-tx,y,z-tz);beam.position.copy(p).addScaledVector(dir,-.5);
        beam.scale.y=dir.length();beam.quaternion.setFromUnitVectors(up,dir.normalize());alone.position.set(tx,.009,tz);
        alone.material.opacity=.22+.14*k;
      });
    }
    for(let i=0;i<3;i++)b(a*(4.91-i*.333),2.48+.31*cos(i*2.3),-2.37,.78,'#ffb860',.53);
    b(2.07*a,1.65,-2.36,1.8,'#da408a',.28);
  }
  // Pulviscolo dorato, in una sola chiamata.
  const rd=rng(307),P=new Float32Array(126*3);for(let i=0;i<P.length;i+=3){P[i]=rd()*9.2-4.6;P[i+1]=rd()*3.8+.38;P[i+2]=rd()*5-3.78}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));
  const nuvola=new T.Points(geo,new T.PointsMaterial({map:s,size:.066,color:'#ffe3a2',depthWrite:false,blending:T.AdditiveBlending,transparent:true}));r.root.add(nuvola);
  r.balla.push((t,k,drop)=>{U.t.value=t;U.k.value=k;U.alba.value=drop;nuvola.position.y=.2*sin(.24*t);nuvola.rotation.y=sin(.108*t)*.116;nuvola.material.opacity=.55+.35*k});
}


// Una pioggia di stelle e cuoricini di carta, disegnata in due passaggi.
export function coriandoli(r) {
  const rd=rng(814), palette=['#ffe98c','#fff0e8','#ff8eb6','#77feff','#e5b0ff'];
  for(const cuore of [false,true]){
    const map=dipinto(64,64,c=>{
      if(!cuore){stella(c,32,32,31,31,'#ffffff');return}
      c.fillStyle='#fff';c.beginPath();c.moveTo(32,59);
      c.bezierCurveTo(27,54,-8,30,7,12);c.bezierCurveTo(12,5,24,3,32,15);
      c.bezierCurveTo(40,3,52,5,57,12);c.bezierCurveTo(72,30,37,54,32,59);c.fill();
    });
    const dati=Array.from({length:(cuore?42:68)*(r.g.Q.name==='leggera'?.5:1)},()=>({x:rd()*7.8-3.9,z:rd()*4.15-2.6,y:rd()*2.2,s:.05+.104*rd(),p:rd()*6.28}));
    const m=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}),dati.length);
    m.frustumCulled=false;m.visible=false;m.renderOrder=4;r.root.add(m);
    dati.forEach((v,i)=>m.setColorAt(i,new T.Color(cuore?(i%2?'#ff3e86':'#ffb7bb'):palette[i%5])));
    const o=new T.Object3D();
    r.balla.push((b,k,drop,dt,q)=>{
      m.visible=q>0 && q<8;
      if(!m.visible)return;
      dati.forEach(({x,y,z,s,p},i)=>{
        const h=3.56+y-q*.78+.11*cos(q+p);
        o.position.set(x+.38*sin(p+q*1.6),h,z+.14*cos(p+q));
        o.rotation.set(.37*sin(p+q),.94*cos(2*q+p),.84*sin(p+1.5*q));
        o.scale.setScalar(s*Math.max(0,Math.min(1,h*2)));
        o.updateMatrix();m.setMatrixAt(i,o.matrix);
      });
      m.instanceMatrix.needsUpdate=true;
    });
  }
}
