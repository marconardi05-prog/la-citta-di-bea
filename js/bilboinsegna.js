// La stessa luna smaltata fa da insegna al Bilbò e da marchio sulla consolle.
export function smalto() {
  const tela = document.createElement('canvas');
  tela.width = 1024; tela.height = 384;
  const c = tela.getContext('2d'), pi = Math.PI;
  c.lineJoin = c.lineCap = 'round';
  function oro(y = 0, h = 376) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    ['#fff8ca','#ffbb62','#ffecab','#d07940','#ffeb98'].forEach((a,i)=>g.addColorStop(i / 4,a));
    return g;
  }
  function cornice(o, tinta, filo) {
    c.beginPath(); c.roundRect(10+o,10+o,1004-o*2,364-o*2,182-o);
    if (filo) { c.strokeStyle = tinta; c.lineWidth = filo; c.stroke(); }
    else { c.fillStyle = tinta; c.fill(); }
  }
  function luce(x,y,r,colore) {
    const l=c.createRadialGradient(x,y,0,x,y,r); l.addColorStop(0,colore); l.addColorStop(1,colore.slice(0,7)+'00');
    c.fillStyle=l; c.beginPath(); c.arc(x,y,r,0,2*pi); c.fill();
  }
  function fiore(x,y,w,h,t) {
    c.fillStyle=t; c.beginPath(); c.moveTo(x,y-h);
    c.quadraticCurveTo(x,y,x+w,y); c.quadraticCurveTo(x,y,x,y+h); c.quadraticCurveTo(x,y,x-w,y); c.quadraticCurveTo(x,y,x,y-h); c.fill();
  }
  cornice(0,oro()); cornice(11,'#5e2854'); cornice(15,'#2a144c'); cornice(37,oro(),4);
  const fondo=c.createLinearGradient(0,40,0,344); fondo.addColorStop(0,'#2c163f'); fondo.addColorStop(.52,'#57225d'); fondo.addColorStop(1,'#211634');
  cornice(42,fondo); cornice(45,'#eb7993',2);
  for (const s of [-1,1]) {
    const lamp=(x,y)=>{luce(x,y,14,'#ffb14099');c.beginPath();c.arc(x,y,5.4,0,2*pi);c.fillStyle='#ffefa5';c.fill();};
    for(let i=1;i<=19;i++) lamp(192+i*32,192+s*157);
    for(let j=0;j<=15;j++){const a=j*pi/15;lamp(512+s*(320+157*Math.sin(a)),192+157*Math.cos(a));}
  }
  luce(206,184,126,'#ff965059'); luce(788,165,110,'#ff589040');
  c.save(); c.translate(209,184); c.rotate(-.30); c.shadowBlur=22; c.shadowColor='#ff9954';
  c.beginPath(); c.arc(0,0,83,-1.23,1.22,true); c.bezierCurveTo(-60,28,-43,-54,28,-78); c.fillStyle=oro(-84,168);c.fill(); c.restore();
  for(const [x,y,a,b] of [[225,167,24,36],[261,125,9,13],[277,212,7,10],[841,134,13,22],[879,196,22,35],[830,243,9,12],[329,99,6,9],[704,267,5,8]]) {
    luce(x,y,b*1.35,'#ffc39773'); fiore(x,y,a,b,'#fff8c4');
  }
  c.save(); c.translate(553,203); c.rotate(-.046); c.textAlign='center'; c.textBaseline='middle';
  c.font='212px "Grand Hotel", cursive'; c.shadowColor='#ff398c';
  for(const [col,blur,w] of [['#f62e76',40,13],['#ff6090',18,8],['#ffc1cd',6,2]]) {
    c.strokeStyle=col; c.shadowBlur=blur;c.lineWidth=w;c.strokeText('Bilbò',0,-16,486);
  }
  c.fillStyle='#fff4dd'; c.fillText('Bilbò',0,-16,486);
  c.beginPath(); c.moveTo(-196,68); c.quadraticCurveTo(-60,43,174,66);
  c.bezierCurveTo(210,73,205,92,156,86); c.strokeStyle='#ff91be';c.lineWidth=6;c.stroke();
  c.restore(); return tela;
}

// Il piccolo fondale visibile fra le ante. Niente seconda scena 3D mentre si apre la porta.
export function anticamera(marchio){
  const tela=document.createElement('canvas');
  tela.width=384;tela.height=224;
  const c=tela.getContext('2d'), pi=Math.PI;
  const bagliore=c.createRadialGradient(192,148,5,192,148,205);
  bagliore.addColorStop(0,'#e45a8e');bagliore.addColorStop(.58,'#6e255e');bagliore.addColorStop(1,'#291549');
  c.fillStyle=bagliore;c.fillRect(0,0,384,224);
  c.save();
  for(let i=0;i<4;i++){
    c.strokeStyle=['#ffd580','#ff5399','#ffc2d2','#ad89ff'][i];
    c.shadowBlur=8;c.shadowColor=c.strokeStyle;c.lineWidth=i===1?6:3;
    c.beginPath();c.arc(192,144,134-i*15,pi,2*pi);c.stroke();
  }
  c.restore();
  const disco=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()};
  for(const s of [-1,1]){
    const x=192+s*128;
    c.fillStyle='#2c1234';c.fillRect(x-25,97,50,106);
    for(const y of [122,172]){
      disco(x,y,21,'#ffb156');disco(x,y,19,'#52134a');disco(x,y,11,'#c73881');disco(x,y,6,'#28102e');
    }
    for(let i=0;i<7;i++)disco(192+s*(29+i*10),142-Math.sqrt(97*97-(29+i*10)**2),2,'#fffac9');
  }
  c.fillStyle='#fbc56a';c.fillRect(191,0,2,38);
  disco(192,44,21,'#f1c8ff');
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<12){
    c.fillStyle=['#fff9e2','#94c4ff','#f88ebe','#a578e4'][(i*3+j*5+32)%4];c.fillRect(190+i*5,42+j*5,4,4);
  }
  disco(192,121,27,'#281344');
  c.fillStyle='#ffddd5';c.beginPath();c.moveTo(170,117);c.lineTo(170,92);c.lineTo(186,106);c.lineTo(199,106);c.lineTo(214,92);c.lineTo(214,120);c.fill();
  disco(192,122,22,'#ffddd5');
  for(const s of [-1,1]){disco(192+s*10,122,3,'#281344');disco(192+s*25,122,5,'#ffab49')}
  disco(192,129,2,'#c44979');
  c.fillStyle='#321433';c.fillRect(100,141,184,64);
  c.fillStyle='#ffcc6d';c.fillRect(100,141,184,4);c.fillRect(100,201,184,3);
  c.drawImage(marchio,133,151,118,44);
  for(let i=0;i<16;i++){
    c.fillStyle=['#6dd8f5','#fe68a4','#ac65d9','#f7a16b'][i%4];
    c.fillRect(i*24,207,22,17);
  }
  return tela;
}
