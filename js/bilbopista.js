// La pista del Bilbò. La camera, l'abito, il salto e la mappa restano quelli della città.
import { Stanza, sfumato } from './interni.js';
import { palco } from './bilbopalco.js';
import { arreda } from './bilbosala.js';
import { luci, coriandoli } from './bilboluci.js';
import { compagnia, ballerina } from './bilboballo.js';
import { disco } from './bilbosuono.js';
import { S, save } from './save.js';
export function sala(g) {
  const r=new Stanza(g,{nome:'Bilbò',sotto:'Mélodie ai dischi  ·  122 BPM',d:8.4,w:10.8,h:5.2,amb:.66,
    dist:3.87, pitch:.15, centro:.23, centroz:.21,cz:.5,sp:3.6, salto:5.4,ingresso:[0,0,.81,0,0],
    luci:{cielo:'#ffdcfb',terra:'#d581e8',sole:'#ffe1c9',hi:1.75,si:1.96,bloom:.23},sole:[-34,64,80]});
  // Si alleggeriscono solo i fondali lontani. Insegna e personaggi restano nitidi.
  r.scalaFondali=g.Q.name==='leggera'?.5:g.Q.name==='media'?.75:1;
  r.balla=[];
  r.sfondo=sfumato('#160e33','#3b1950','#1d1240');
  palco(r);arreda(r);luci(r);compagnia(r);ballerina(r);
  disco(r);coriandoli(r);
  let insieme=-100,inizio=0,contata=0;
  // Una serata in pista: conta la prima volta che balla davvero, una per ogni visita.
  const serata=()=>{if(contata)return;contata=1;S.n.pista=(S.n.pista||0)+1;save();g.emit('ballo')};
  const inPista=()=>Math.abs(g.p.x)<3.54 && g.p.z<2.96 && g.p.z>-2.14;
  const punto={x:0,z:.36,r:4.7};
  r.cosa({...punto,icon:'nota',label:'Cambia passo',pr:.2,when:inPista,fn:()=>{serata();r.cambia()}});
  // Mantieni il pulsante al suo posto mentre scendono i coriandoli.
  r.cosa({...punto,icon:'cuore',label:'Tutti insieme!',when:inPista,fn:()=>{
    if(r.battito<insieme+7)return;
    serata();
    insieme=Math.ceil(r.battito+.72);
    r.lancio(insieme);
  }});
  r.prima=()=>{
    inizio=g.t;insieme=-100;contata=0;r.battito=0;r.riposo();r.suona();
    document.body.classList.add('bilbo');
  };
  r.via=()=>{
    document.body.classList.remove('bilbo');
    r.ferma();r.riposo();
  };
  // Il motore conserva le stanze finché c'è memoria. Quando le scarica,
  // libera anche i materiali del locale, preservando quelli della città.
  const libera=r.butta.bind(r),condivisi=new Set(Object.values(r.mats));
  r.butta=()=>{
    r.ferma();
    const propri=new Set();
    r.root.traverse(o=>{if(o.material&&!condivisi.has(o.material))propri.add(o.material)});
    libera();
    propri.forEach(m=>m.dispose());
  };
  r.upd.push((dt,t)=>{
    r.dist+=((g.cam.aspect<.85 ? 4.34 : 3.87)-r.dist)*(1-Math.exp(-dt*5));
    const b=r.battito=r.tempo(t-inizio);
    const q=b-insieme;
    const drop=q<0?0:Math.min(1,Math.max(0,(6-q)*.5));
    for(const f of r.balla)f(b,Math.exp(-5*(b%1)),drop,dt,q);
  });
  return r.fatto();
}
