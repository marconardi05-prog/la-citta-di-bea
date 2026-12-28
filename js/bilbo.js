// Il tappeto, la targa e le ante della discoteca.
import * as T from 'three';
import { H, P } from './map.js';
import { Porta } from './porte.js';
import { smalto, anticamera } from './bilboinsegna.js';
import { FRONTE } from './bilboesterno.js';
const a=0, x=P.mill.x, z=P.mill.z+FRONTE, y=H(x,z)+.012;
export const sagrato = {x, y:y+.018, z:z+1.1, ry:a, pt:.12};
// L'esterno e la consolle condividono la stessa tela. La texture vive con la città.
let marchio;
export function targa(w) {
  if(!marchio){
    marchio=new T.CanvasTexture(smalto());
    marchio.colorSpace=T.SRGBColorSpace;
    marchio.keep=true;
  }
  return new T.Mesh(new T.PlaneGeometry(w,w*3/8), new T.MeshBasicMaterial({map:marchio,transparent:true,alphaTest:.02,toneMapped:false}));
}

export function setup(g) {
  const scritta=targa(4.44);
  const fondale=new T.CanvasTexture(anticamera(marchio.image));fondale.colorSpace=T.SRGBColorSpace;
  const pt = g.bilboPorta = new Porta(g,{x,y,z,ry:a,w:1.24,h:1.78,c:'#ac204e',fissa:1,lungo:1.45,
    tinte:['#44206f','#562777','#dc6591','#ffbc73','#7c295a'],stanza:[2.8,3.27,3.7],fondo:fondale});
  for(const k of [-1,1]) g.C.obox(x,z,a,.881*k,.84,.042,.59,y,y+.61);
  g.C.obox(x,z,a,0,.77,1.19,1.395,y-.3,y);
  g.C.obox(x,z,a,0,1.005,.655,1.095,y-.3,y+.018);
  g.C.obox(x,z,a,0,-.475,1.255,.435,y-.65,y+1.93);
  scritta.position.set(0,2.965,.445);pt.root.add(scritta);
  const entra=()=>g.entra('bilbo',async()=> (await import('./bilbopista.js')).sala(g),{...sagrato,head:a,yaw:a},pt);
  g.thing({...sagrato,vx:x,vz:z,r:1.92,pr:.25,icon:'nota',serra:'bilbo',label:'Entra al Bilbò',fn:entra});
}
