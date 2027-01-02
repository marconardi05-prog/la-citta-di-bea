// 32 battute, 122 BPM: house calda. Lo stesso lettore suona al Bilbò e in macchina. Pista e figure leggono il tempo del disco anche
// se il telefono disegna meno fotogrammi o l'app passa in secondo piano.
import { banco, mood } from './audio.js';

const hz=122/60;
export const durata=128/hz;
export function disco(r,pezzo=()=>'bilbo',forte=.84){
  let attivo, lettore, filtro, uscita, volume, zero, prova, prossimo, i;
  const volumeMusica=()=>{
    const a=banco();if(!a)return;
    const v=mood.zitto?0:a.vm;
    if(!uscita){
      if(attivo && v>0)carica(attivo.signal);
      return;
    }
    if(v!==volume){
      volume=v;
      uscita.gain.setTargetAtTime(v*forte,a.C.currentTime,.037);
    }
    // Se il browser non riesce a decodificare il disco, la ritmica
    // del sintetizzatore della città tiene comunque il passo.
    if(prova && v>0) {
      const t=a.C.currentTime;
      if(prossimo<t){i=Math.ceil((t-zero)*hz);prossimo=zero+i/hz}
      while(prossimo<t+.156){
        a.tone(filtro,prossimo,58,.21,.53,'sine',{a:.002,to:30});
        a.tone(filtro,prossimo+.5/hz,[31,31,34,29,31,31,27,29][i%8],.127,.19,'triangle',{a:.009});
        a.tone(filtro,prossimo+.5/hz,104,.038,.019,'square');
        if(i%2)a.tone(filtro,prossimo,79,.064,.045,'triangle',{to:56});
        prossimo=zero+(++i)/hz;
      }
    }
  };
  async function carica(segnale) {
    const a=banco(); if(!a)return;
    const {C,master}=a;
    uscita=C.createGain(); uscita.gain.value=0;uscita.connect(master);
    filtro=C.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=20500;filtro.Q.value=-4;
    filtro.connect(uscita);
    volume=-1;volumeMusica();
    try{
      const resp=await fetch(new URL('../musica/'+pezzo()+'.mp3',import.meta.url),{signal:segnale});
      if(!resp.ok)throw Error('Disco non disponibile');
      const buf=await C.decodeAudioData(await resp.arrayBuffer());
      if(segnale.aborted)return;
      const s=C.createBufferSource();s.buffer=buf;s.loop=true;
      // WebKit e Chromium trattano in modo diverso il ritardo MP3.
      s.loopStart=Math.min(.02302,Math.max(0,buf.duration-durata));
      s.loopEnd=Math.min(buf.duration,s.loopStart+durata);
      s.connect(filtro);
      zero=C.currentTime+.046;
      s.start(zero,s.loopStart);lettore=s;
    } catch(e) {
      if(segnale.aborted)return;
      zero=C.currentTime+.045;prossimo=zero;i=0;prova=true;
      console.warn('Disco: ritmica di riserva',e);
    }
  }
  r.suona=()=>{
    attivo=new AbortController();zero=null;prova=false;
    mood.brano=volumeMusica;
    volumeMusica();
  };
  r.tempo=t=>{
    if(mood.zitto && volume>0)volumeMusica();
    if(zero==null)return t*hz;
    return Math.max(0,(banco().C.currentTime-zero)*hz);
  };
  r.lancio=b=>{
    if(!filtro||zero==null)return;
    const t=banco().C.currentTime, p=filtro.frequency, via=zero+b/hz;
    p.cancelScheduledValues(t);
    p.setValueAtTime(19000,t);
    p.exponentialRampToValueAtTime(620,Math.max(t+.02,via-.055));
    p.exponentialRampToValueAtTime(20500,Math.max(t+.06,via+.008));
  };
  r.ferma=()=>{
    attivo?.abort();
    if(mood.brano===volumeMusica)mood.brano=null;
    if(uscita) {
      const t=banco().C.currentTime, out=uscita,lp=filtro, src=lettore;
      out.gain.setTargetAtTime(0,t,.024);
      if(src)src.stop(t+.13);
      setTimeout(()=>{src?.disconnect();lp.disconnect();out.disconnect()},200);
    }
    uscita=filtro=lettore=attivo=zero=null;
    prova=false;
  };
}
