// FILTRES: les transformacions de la imatge.
const llum = (r,g,b) => 0.299*r + 0.587*g + 0.114*b;

// Desenfocament ràpid: mitjana mòbil en horitzontal i després en vertical.
function desenfoca(v, w, h, r) {
  const passada = (src, files, llarg, salt, entre) => {
    const out = new Float32Array(src.length);
    for (let f=0; f<files; f++) {
      const en = k => src[f*entre + Math.min(llarg-1, Math.max(0,k))*salt];
      let suma = 0;
      for (let k=-r; k<=r; k++) suma += en(k);
      for (let k=0; k<llarg; k++) {
        out[f*entre + k*salt] = suma/(2*r+1);
        suma += en(k+r+1) - en(k-r);
      }
    }
    return out;
  };
  return passada(passada(v, h, w, 1, w), w, h, w, 1);
}

// LÍNIES: busca les vores, les seguix i les dibuixa com a traços de llapis.
function fesLinies(img, detall) {
  const { width:w, height:h, data:d } = img;
  let g = new Float32Array(w*h).map((_, i) => llum(d[i*4], d[i*4+1], d[i*4+2]));
  g = desenfoca(desenfoca(g, w, h, 2), w, h, 1);

  // 1. Força de cada vora; ens quedem només amb la cresta (vora fina).
  const força = new Float32Array(w*h), crestes = new Float32Array(w*h);
  const gx = new Float32Array(w*h), gy = new Float32Array(w*h);
  for (let y=1; y<h-1; y++) for (let x=1; x<w-1; x++) {
    const i = y*w+x;
    gx[i] = g[i+1]-g[i-1]; gy[i] = g[i+w]-g[i-w];
    força[i] = Math.hypot(gx[i], gy[i]);
  }
  for (let y=2; y<h-2; y++) for (let x=2; x<w-2; x++) {
    const i = y*w+x, f = força[i];
    if (f < 3) continue;
    const salt = Math.round(gy[i]/f)*w + Math.round(gx[i]/f);
    if (f >= força[i+salt] && f > força[i-salt]) crestes[i] = f;
  }
  const valors = crestes.filter(v => v > 0).sort();
  const alt = valors[(valors.length*(0.93 - detall*0.035))|0] || Infinity;

  // 2. Seguim cada vora píxel a píxel per a formar traços.
  const usat = new Uint8Array(w*h);
  const veins = [-w-1,-w,-w+1,-1,1,w-1,w,w+1];
  const segueix = i => {
    const punts = [];
    for (;;) {
      let seguent = -1;
      for (const v of veins) {
        const j = i+v;
        if (!usat[j] && crestes[j] > alt*0.4 && (seguent < 0 || crestes[j] > crestes[seguent])) seguent = j;
      }
      for (const v of veins) usat[i+v] = 1;     // evita línies dobles
      if (seguent < 0) return punts;
      i = seguent; punts.push([i%w, (i/w)|0]);
    }
  };

  // 3. Dibuixem els traços: suavitzats, amb les puntes fines i un poc de tremolor.
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = c.getContext('2d'); t.lineCap = 'round';
  for (let i=0; i<w*h; i++) {
    if (usat[i] || crestes[i] < alt) continue;
    usat[i] = 1;
    const a = segueix(i), b = segueix(i);
    const punts = [...a.reverse(), [i%w, (i/w)|0], ...b];
    if (punts.length < 34 - detall*2) continue;   // fora els traços curts
    const net = [];
    for (let k=0; k<punts.length; k+=7) {
      const tros = punts.slice(Math.max(0,k-5), k+6);
      net.push([0,1].map(e => tros.reduce((s,p) => s+p[e], 0)/tros.length));
    }
    net.push(punts[punts.length-1]);
    for (const [gruix, opac, soroll] of [[2,0.75,0.6], [0.8,0.35,2.2]]) {  // traç i repàs
      t.strokeStyle = `rgba(0,0,0,${opac})`;
      const p = net.map(([x,y]) => [x+(Math.random()-0.5)*soroll, y+(Math.random()-0.5)*soroll]);
      for (let k=1; k<p.length; k++) {
        const ant = p[k-1], act = p[k], seg = p[k+1] || act, abans = p[k-2] || ant;
        t.lineWidth = gruix*(0.4 + Math.sin(Math.PI*(k-0.5)/(p.length-1)));
        t.beginPath();
        t.moveTo((abans[0]+ant[0])/2, (abans[1]+ant[1])/2);
        t.quadraticCurveTo(ant[0], ant[1], (ant[0]+act[0])/2, (ant[1]+act[1])/2);
        if (seg === act) t.lineTo(act[0], act[1]);
        t.stroke();
      }
    }
  }
  const px = t.getImageData(0,0,w,h).data;
  return new Float32Array(w*h).map((_, i) => px[i*4+3]/255);   // 0 paper, 1 llapis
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

// AQUAREL·LA: cada pas mostra NOMÉS les taques d'eixe to sobre paper blanc.
function fesAquarella(img, estil) {
  const { width:w, height:h, data:d } = img;
  const canals = [0,1,2].map(c => desenfoca(new Float32Array(w*h).map((_, i) => d[i*4+c]), w, h, 3));
  const pixel = i => [canals[0][i], canals[1][i], canals[2][i]];
  const llums = new Float32Array(w*h).map((_, i) => llum(...pixel(i)));
  const pintat = llums.filter(l => l < CONFIG.blanc).sort();
  const tall1 = pintat[(pintat.length*0.3)|0] || 0, tall2 = pintat[(pintat.length*0.65)|0] || 0;
  const to = Array.from(llums, l => l >= CONFIG.blanc ? -1 : l > tall2 ? 0 : l > tall1 ? 1 : 2);
  const paletes = [], capes = [];
  for (let pas=0; pas<3; pas++) {
    const mostra = [];
    for (let i=0; i<w*h; i+=7) if (to[i] === pas) mostra.push(pixel(i));
    const colors = paleta(mostra, Math.ceil(estil.colors/2));
    const classe = to.map((t, i) => t === pas && colors.length ? proper(pixel(i), colors)+1 : 0);

    // Taques: cada píxel agafa la classe majoritària del voltant (0 = paper).
    const millor = new Float32Array(w*h), taca = new Uint8Array(w*h);
    for (let k=0; k<=colors.length; k++) {
      const pes = desenfoca(new Float32Array(w*h).map((_, i) => classe[i] === k ? 1 : 0), w, h, estil.radi+2);
      pes.forEach((v, i) => { if (v > millor[i]) { millor[i] = v; taca[i] = k; } });
    }

    const capa = new ImageData(w, h), mou = 2 + estil.tremolor;
    const en = (x,y) => taca[Math.min(h-1,Math.max(0,y|0))*w + Math.min(w-1,Math.max(0,x|0))];
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      // Vores irregulars
      const xx = x + mou*(Math.sin(y/13 + x/29) + 0.5*Math.sin(y/4));
      const yy = y + mou*(Math.cos(x/17 + y/23) + 0.5*Math.cos(x/5));
      const k = en(xx, yy);
      let c = [255,255,255];
      if (k) {
        const vora = [en(xx+3,yy), en(xx-3,yy), en(xx,yy+3), en(xx,yy-3)].some(v => v !== k);
        // Pigment desigual i vora més marcada, com en l'aquarel·la real
        let q = 0.12 + 0.08*Math.sin(x/37 + Math.sin(y/29)*3)*Math.sin(y/41);
        if (vora) q -= 0.14;
        const gra = (Math.random()-0.5)*estil.gra;
        c = aigua(colors[k-1], q).map(v => v + gra);
      }
      capa.data.set([...c, 255], (y*w+x)*4);
    }
    paletes.push(colors); capes.push(capa);
  }
  return { capes, paletes };
}
