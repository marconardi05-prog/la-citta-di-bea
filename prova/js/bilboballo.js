// Gli stessi abitanti che si incontrano lungo la Senna e in montagna.
import * as T from 'three';
import { luce } from './motore.js';
import { animal } from './animals.js';
import { dipinto, lume } from './bilbopalco.js';

const {sin,cos,PI}=Math, giro=2*PI;
const limita=x=>Math.min(1,Math.max(0,x));
const curva=x=>{x=limita(x);return x*x*(3-2*x)};
// Prima fila più stretta quando il telefono è in verticale.
const davanti={0:[-.73,.61],1:[.72,1.30],6:[-1.42,-.49],7:[1.68,-.6]};
const inviti=[
  // specie, mantello, x, z, taglia, direzione, altezza del salto, accessori
  ['volpe',0,-1.15,1.26,1.26,.4,.094],
  ['coniglio',3,1.49,1.25,1.15,-.45,.16],
  ['papera',0,-2.16,1.82,1.49,.62,.135,{hat:true,hatC:'#ed3767',coat:['#fff098','#ffbd5a']}],
  ['piccione',3,2.25,1.77,1.23,-.76,.112,{hatC:'#f95584',scarf:true}],
  ['orso',3,-2.84,.12,1.25,.25,.031],
  ['orso',0,2.98,.2,1.29,-.47,.038],
  ['gatto',6,-.87,-.57,1.35,-.06,.062,{hat:true,hatC:'#ffac33'}],
  ['marmotta',2,1.43,-.23,1.31,-.42,.057],
  ['coniglio',0,-1.98,-1.46,1.07,.59,.19],
  ['gatto',0,2.42,-1.45,1.32,.19,.075,{hat:false}],
  ['piccione',1,-3.09,-1.38,1.18,.74,.072,{hatC:'#f0a047'}],
  ['papera',1,3.19,-1.41,1.49,-.69,.13,{hat:true,hatC:'#62d7ba',coat:['#fff2e4','#ffc489']}]
];

// Sotto il collo il peso passa da una zampa all'altra. Testa e accessori si
// muovono insieme, la coda e le orecchie arrivano un poco dopo il colpo.
function peluche() {
  const m=luce({mossa:`
    float busto=smoothstep(.09,.40,p.y);
    float piede=(1.-smoothstep(.055,.175,p.y))*max(0.,sign(p.x)*danza.x);
    p.y+=piede*.042;
    p.z+=piede*.071;
    p.x+=danza.x*busto*.046+danza.z*(smoothstep(.54,.79,p.y)*.038+.066*smoothstep(.16,.33,-p.z));
    p.z+=busto*danza.y*.023;
    p.y+=busto*(danza.w*.02+danza.x*p.x*.14);
  `});
  m.vertexShader='uniform vec4 danza;\n'+m.vertexShader;
  m.uniforms.danza={value:new T.Vector4()};
  return m;
}
export function compagnia(r) {
  const g=r.g, macchia=dipinto(64,64,c=>lume(c,32,32,32,'#130627ee'));
  const forma=new T.PlaneGeometry(1.08,.82);
  const scuro=new T.MeshBasicMaterial({map:macchia,depthWrite:false,transparent:true});
  // Le ombre condividono una sola geometria, anche quando si salta tutti insieme.
  const ombre=new T.InstancedMesh(forma,scuro,inviti.length);
  ombre.frustumCulled=false;ombre.renderOrder=1;ombre.instanceMatrix.setUsage(T.DynamicDrawUsage);
  r.root.add(ombre);
  const om=new T.Object3D();om.rotation.x=-PI/2;
  const amici=inviti.map(([tipo,n,x,z,s,verso,hop,op],i)=>{
    const m=peluche(),a=r.mesh(animal(tipo,n,op),m,null,false);
    const lato=Math.sign(x),alt=i%3===0?-1:1,rit=i%4*.037;
    const [xv,zv]=davanti[i]||[x,z];
    let dx=0,dz=0,verticale=g.cam.aspect<.85?1:0;
    return (t,k,drop,dt)=>{
      const b=t-rit*(1-drop), p=b*PI, passo=sin(p)*alt, peso=cos(2*p);
      const salta=sin(PI*(b-Math.floor(b)))**2;
      const alto=hop*salta*(.74+.26*cos(p*.5))+.14*drop*salta;
      const rotazione=giro*curva(((b+i*3+28)%32-30)/2);
      verticale+=((g.cam.aspect<.85?1:0)-verticale)*(1-Math.exp(-dt*5));
      const X=x+(xv-x)*verticale+passo*.088,Z=z+(zv-z)*verticale+.048*cos(p*.5+i);
      let vx=0,vz=0;
      // Lasciano passare Bea e la sua tartarughina senza bloccare il joystick.
      for(const punto of [g.p,g.pp]) {
        const u=X-punto.x,v=Z-punto.z,d=Math.hypot(u,v);
        const f=Math.max(0,(punto===g.p ? .81 : .60)-d);
        if(f>0){vx+=f*(d>.05?u/d:lato);vz+=f*(d>.05?v/d:0)}
      }
      const l=1-Math.exp(-dt*14);
      dx+=(vx-dx)*l;dz+=(vz-dz)*l;
      a.position.set(X+dx,.015+alto,Z+dz);
      a.rotation.set(.062*peso,verso+.22*sin(.5*p+i)+.12*passo+lato*rotazione,-.09*passo);
      const q=1-.042*peso;
      a.scale.set(s*(1.5-.5*q),s*q,s);
      m.uniforms.danza.value.set(passo,peso,sin(p-.68)*alt,-peso);
      om.position.set(a.position.x,.017,a.position.z);
      om.scale.setScalar((s*.78)*(1-alto*.64));
      om.updateMatrix();ombre.setMatrixAt(i,om.matrix);
    };
  });
  r.balla.push((t,k,drop,dt)=>{for(const muovi of amici)muovi(t,k,drop,dt);ombre.instanceMatrix.needsUpdate=true});
}


// Gli abiti restano quelli scelti da Bea. Questo strato interviene dopo il
// normale aggiornamento della figura e sfuma appena si tocca il joystick.
const nomi=['Passo della volpe','Salto del coniglio','Giro di luna'];
export function ballerina(r){
  const g=r.g, h=g.hero, pet=g.pet;
  let w=0,stile=0,da=0;
  r.cambia=()=>{
    stile=(stile+1)%nomi.length; da=r.battito;
    g.ui.toast(nomi[stile],'nota',1350);
  };
  r.riposo=()=>{w=da=stile=0};
  r.balla.push((b,k,drop,dt)=>{
    const attiva=g.ground && g.spd<.25 && !g.ride && !g.cine && !g.act && !g.modal &&
      Math.abs(g.p.x)<3.54 && g.p.z<2.96 && g.p.z>-2.14;
    w+=((attiva?1:0)-w)*(1-Math.exp(-dt*(attiva?9:17)));
    if(w<.005)return;
    const db=b-da;
    if(db>=8){
      const n=Math.floor(db/8);
      stile=(stile+n)%nomi.length;da+=8*n;
    }
    const p=b*PI, passo=sin(p), accento=cos(2*p), su=(1-accento)*.5;
    const saltello=stile===1, gira=stile===2, mani=saltello||drop>.3;
    const altezza=su*((saltello ? .15 : .046)+drop*.135);
    const rot=gira?giro*curva(((b-da)%4-2)/2):0;
    const aggancia=angolo=>Math.atan2(sin(angolo),cos(angolo));
    const con=(a,v)=>a+w*(v-a);
    if(attiva)g.head+=aggancia(g.yaw-g.head)*(1-Math.exp(-6*dt));
    h.root.rotation.y=g.head;
    h.root.position.x+=.125*passo*w*cos(g.head);
    h.root.position.z-=.125*passo*w*sin(g.head);
    h.body.position.y=con(h.body.position.y,altezza+.006);
    h.body.rotation.set(con(h.body.rotation.x,.027+.045*accento),con(h.body.rotation.y,.16*passo+aggancia(rot)),con(h.body.rotation.z,-.124*passo));
    h.head.rotation.set(con(h.head.rotation.x,.072*accento-.035),con(h.head.rotation.y,-.097*passo),con(h.head.rotation.z,-.068*sin(p-.4)));
    for(let i=0;i<2;i++) {
      const dir=i?1:-1,A=h.arm[i],L=h.leg[i],d=dir*passo;
      const braccio=mani?1.29+.28*su+.08*d:gira?1.44+.27*d:1.12+.66*d+.04*accento;
      A.rotation.set(con(A.rotation.x,-.32+dir*.23*cos(p)),-dir*.46*w,con(A.rotation.z,dir*braccio));
      L.rotation.set(con(L.rotation.x,.42*d),0,con(L.rotation.z,dir*(.12+.31*Math.max(0,d))));
      L.position.y=con(L.position.y,.186+.053*Math.max(0,-d));
      const f=pet.ff[i]; f.rotation.z=con(f.rotation.z,dir*(.27-.77*accento+.22*d));
    }
    pet.body.rotation.set(con(pet.body.rotation.x,.11*accento),con(pet.body.rotation.y,-.35*passo),con(pet.body.rotation.z,.29*sin(p-.45)));
    pet.body.position.y=con(pet.body.position.y,.12*su-.059+.086*drop);
    pet.head.rotation.z=con(pet.head.rotation.z,.125*passo);
    pet.heart.scale.setScalar(1+.22*w*k);
    pet.hm.emissiveIntensity+=w*(.32*k+.28*drop);
    if(w>.55 && (drop>.2 || (mani && su>.65) || b%8>6.86)){
      for(const chi of [h,pet]){chi.eyes.set(1,true,false);chi.m0.visible=false;chi.m1.visible=true}
    }
  });
}
