// FILTRES: les transformacions de la imatge.
const llum = (r,g,b) => 0.299*r + 0.587*g + 0.114*b;

// Desenfocament ràpid: fa la mitjana en horitzontal i després en vertical.
function desenfoca(v, w, h, r) {
  const passada = (src, dx) => src.map((_, i) => {
    const x = i % w, y = (i / w) | 0; let s = 0;
    for (let k = -r; k <= r; k++) {
      const xx = dx ? Math.min(w-1, Math.max(0, x+k)) : x;
      const yy = dx ? y : Math.min(h-1, Math.max(0, y+k));
      s += src[yy*w+xx];
    }
    return s / (2*r+1);
  });
  return passada(passada(v, true), false);
}

// LÍNIES: compara dos desenfocaments; on es diferencien hi ha un contorn.
function fesLinies(img, detall) {
  const { width:w, height:h, data:d } = img;
  const gris = new Float32Array(w*h).map((_, i) => llum(d[i*4], d[i*4+1], d[i*4+2]));
  const fi = desenfoca(gris, w, h, 1), ample = desenfoca(gris, w, h, 4);
  const llindar = 14 - detall;     // més detall = llindar més baix
  return fi.map((v, i) => ample[i] - v > llindar ? 1 : 0);
}

// Filtre Kuwahara: allisa els colors però conserva les vores (efecte pintura).
function allisa(img, r) {
  const { width:w, height:h, data:d } = img, eixida = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let millor = Infinity, color;
    for (const [ox, oy] of [[-r,-r],[0,-r],[-r,0],[0,0]]) {  // quatre quadrants
      let n=0, R=0, G=0, B=0, L=0, L2=0;
      for (let j = oy; j <= oy+r; j+=2) for (let i = ox; i <= ox+r; i+=2) {
        const p = (Math.min(h-1,Math.max(0,y+j))*w + Math.min(w-1,Math.max(0,x+i)))*4;
        const l = llum(d[p], d[p+1], d[p+2]);
        R+=d[p]; G+=d[p+1]; B+=d[p+2]; L+=l; L2+=l*l; n++;
      }
      const variacio = L2/n - (L/n)**2;
      if (variacio < millor) { millor = variacio; color = [R/n, G/n, B/n]; }
    }
    eixida.set(color, (y*w+x)*4);
  }
  return eixida;
}

// Agrupa una llista de colors en k colors representatius (k-means).
function paleta(colors, k) {
  if (!colors.length) return [];
  const ord = [...colors].sort((a,b) => llum(...a) - llum(...b));
  let centres = Array.from({length:k}, (_, i) => ord[((i+0.5)*ord.length/k)|0]);
  for (let volta = 0; volta < 6; volta++) {
    const sumes = centres.map(() => [0,0,0,0]);
    for (const c of colors) { const s = sumes[proper(c, centres)]; s[0]+=c[0]; s[1]+=c[1]; s[2]+=c[2]; s[3]++; }
    centres = sumes.map((s,i) => s[3] ? [s[0]/s[3], s[1]/s[3], s[2]/s[3]] : centres[i]);
  }
  return centres;
}
function proper(c, centres) {
  let millor = 0, dist = Infinity;
  centres.forEach((m,i) => { const q = (c[0]-m[0])**2 + (c[1]-m[1])**2 + (c[2]-m[2])**2; if (q < dist) { dist = q; millor = i; } });
  return millor;
}
const aigua = (c, q) => c.map(v => v + (255-v)*q);   // q: 0 pur, 1 blanc

// AQUAREL·LA: retorna les tres capes acumulades i els colors de cada pas.
function fesAquarella(img, estil) {
  const { width:w, height:h } = img, d = allisa(img, estil.radi);
  const pixel = i => [d[i*4], d[i*4+1], d[i*4+2]];
  const llums = Array.from({length:w*h}, (_, i) => llum(...pixel(i)));
  // Els tons es repartixen en tres terços segons la mateixa foto.
  const pintat = llums.filter(l => l < CONFIG.blanc).sort((a,b) => a-b);
  const tall1 = pintat[(pintat.length*0.3)|0] || 0, tall2 = pintat[(pintat.length*0.65)|0] || 0;
  const to = llums.map(l => l >= CONFIG.blanc ? -1 : l > tall2 ? 0 : l > tall1 ? 1 : 2);
  const paletes = [0,1,2].map(t => {
    const mostra = [];
    for (let i = 0; i < w*h; i+=7) if (to[i] === t) mostra.push(pixel(i));
    return paleta(mostra, estil.colors);
  });
  const capes = [0,1,2].map(pas => {
    const capa = new ImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      // El tremolor desplaça un poc les vores, com l'aigua sobre el paper.
      const xx = Math.min(w-1, Math.max(0, Math.round(x + Math.sin(y/9 + x/23)*estil.tremolor)));
      const yy = Math.min(h-1, Math.max(0, Math.round(y + Math.cos(x/11 + y/19)*estil.tremolor)));
      const i = yy*w+xx, t = to[i];
      let c = [255,255,255];
      if (t >= 0 && paletes[t].length) {
        c = paletes[t][proper(pixel(i), paletes[t])];
        if (t > pas) c = aigua(c, (t-pas)*0.3);   // capa de base, més aigualida
      }
      const gra = (Math.random()-0.5)*estil.gra;
      capa.data.set([c[0]+gra, c[1]+gra, c[2]+gra, 255], (y*w+x)*4);
    }
    return capa;
  });
  return { capes, paletes };
}
