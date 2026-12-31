// APP: botons, idiomes i pantalla.
const $ = id => document.getElementById(id);
const llenc = $('llenc'), ctx = llenc.getContext('2d');
let foto, vistes = [], paletes = [], vista = 0, idioma = CONFIG.idioma;

// Aplica la configuració
for (const [nom, v] of Object.entries(CONFIG.colors)) document.documentElement.style.setProperty('--'+nom, v);
document.documentElement.style.setProperty('--titols', `"${CONFIG.fontTitols}"`);
document.documentElement.style.setProperty('--text', `"${CONFIG.fontText}"`);
$('fonts').href = 'https://fonts.googleapis.com/css2?' + [CONFIG.fontTitols, CONFIG.fontText].map(f => 'family=' + f.replace(/ /g,'+') + ':wght@400;700').join('&');
$('logo').src = CONFIG.logo; $('favicon').href = CONFIG.favicon;

function tradueix() {
  const t = TEXTOS[idioma];
  document.documentElement.lang = idioma; document.title = t.titol;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t[e.dataset.t]);
  $('pestanyes').replaceChildren(...t.vistes.map((nom, i) => {
    const b = document.createElement('button');
    b.textContent = nom; b.setAttribute('aria-pressed', i === vista);
    b.onclick = () => { vista = i; tradueix(); };
    return b;
  }));
  $('consell').textContent = t.consells[vista];
  dibuixa();
}

function dibuixa() {
  if (!vistes.length) return;
  ctx.putImageData(vistes[vista], 0, 0);
  if ($('quadricula').checked) {
    const pas = Math.max(llenc.width, llenc.height) / 6;
    ctx.strokeStyle = 'rgba(200,60,60,.6)'; ctx.beginPath();
    for (let x = pas; x < llenc.width; x += pas) { ctx.moveTo(x,0); ctx.lineTo(x,llenc.height); }
    for (let y = pas; y < llenc.height; y += pas) { ctx.moveTo(0,y); ctx.lineTo(llenc.width,y); }
    ctx.stroke();
  }
  $('mostres').replaceChildren(...(paletes[vista-3] || []).map(c => {
    const s = document.createElement('span');
    s.style.background = `rgb(${c.map(Math.round)})`;
    return s;
  }));
  if (vista < 3) $('mostres').replaceChildren();
}

function processa() {
  if (!foto) return;
  $('estat').dataset.t = 'calcul'; $('estat').textContent = TEXTOS[idioma].calcul;
  setTimeout(() => {   // deixa que es veja l'avís abans de calcular
    const { width:w, height:h } = foto;
    const linies = fesLinies(foto, +$('detall').value);
    const gris = esbos => {
      const eixida = new ImageData(w, h);
      linies.forEach((l, i) => {
        const p = i*4, ombra = esbos ? 255 - (255 - llum(foto.data[p], foto.data[p+1], foto.data[p+2]))*0.45 : 255;
        const v = ombra - (ombra - 55)*l;   // l = força del llapis
        eixida.data.set([v,v,v,255], p);
      });
      return eixida;
    };
    const aq = fesAquarella(foto, CONFIG.estils[$('estil').value]);
    vistes = [foto, gris(false), gris(true), ...aq.capes]; paletes = aq.paletes;
    $('estat').dataset.t = 'intro'; $('resultat').hidden = false; tradueix();
  }, 50);
}

$('fitxer').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const e = Math.min(1, CONFIG.midaMaxima / Math.max(img.width, img.height));
    llenc.width = Math.round(img.width*e); llenc.height = Math.round(img.height*e);
    ctx.drawImage(img, 0, 0, llenc.width, llenc.height);
    foto = ctx.getImageData(0, 0, llenc.width, llenc.height);
    vista = 0; processa(); URL.revokeObjectURL(img.src);
  };
  img.onerror = () => { $('estat').dataset.t = 'error'; tradueix(); };
  img.src = URL.createObjectURL(f);
};
$('estil').onchange = $('detall').onchange = processa;
$('quadricula').onchange = dibuixa;
$('idioma').value = idioma;
$('idioma').onchange = e => { idioma = e.target.value; tradueix(); };
$('obri').onclick = () => $('ajuda').showModal();
$('descarrega').onclick = () => { const a = document.createElement('a'); a.href = llenc.toDataURL(); a.download = `pas-${vista}.png`; a.click(); };
$('imprimix').onclick = () => print();
tradueix();
