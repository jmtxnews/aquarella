(function(){
  const $=id=>document.getElementById(id);
  const fileInput=$("fileInput"),drop=$("dropZone"),preview=$("preview"),empty=$("emptyState");
  const generateBtn=$("generateBtn"),downloadBtn=$("downloadBtn"),detail=$("detail"),contrast=$("contrast");
  let source=null, outputs={},active="lines",fileName="aquarella-guide";
  const labels={lines:"Línies principals",values:"Esbós tonal · clar, mitjà i fosc",watercolor:"Guia d’aquarel·la · colors en tres valors"};
  const descriptions={
    lines:"Fes servir aquesta guia per a dibuixar els contorns principals sobre el paper.",
    values:"Observa les tres masses de llum: reserva el blanc, construeix els tons mitjans i guarda els foscos per al final.",
    watercolor:"Una referència de color suau i simplificada. Interpreta-la amb capes transparents i deixa respirar el blanc del paper."
  };
  function updateRangeLabels(){
    $("detailValue").textContent=["Molt senzill","Senzill","Equilibrat","Detallat","Molt detallat"][+detail.value-1];
    $("contrastValue").textContent=["Molt suau","Suau","Mitjà","Marcat","Molt marcat"][+contrast.value-1];
  }
  detail.addEventListener("input",updateRangeLabels);contrast.addEventListener("input",updateRangeLabels);
  function acceptFile(file){
    AquarellaImageLoader.loadFile(file).then(img=>{
      source=AquarellaImageLoader.toCanvas(img);
      fileName=(file.name.replace(/\.[^.]+$/,"").replace(/[^a-z0-9-_]+/gi,"-")||"aquarella-guide");
      $("fileMeta").textContent=`${file.name} · ${source.width} × ${source.height} px`;
      generateBtn.disabled=false;$("status").textContent="Fotografia preparada";
      generate();
    }).catch(err=>{ $("fileMeta").textContent=err.message; });
  }
  fileInput.addEventListener("change",e=>{if(e.target.files[0])acceptFile(e.target.files[0]);});
  ["dragenter","dragover"].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.add("dragging");}));
  ["dragleave","drop"].forEach(type=>drop.addEventListener(type,e=>{e.preventDefault();drop.classList.remove("dragging");}));
  drop.addEventListener("drop",e=>{const f=e.dataTransfer.files[0];if(f)acceptFile(f);});
  function generate(){
    if(!source)return;
    generateBtn.disabled=true;$("status").textContent="Generant…";
    // Run after the UI updates so the user sees the processing state.
    requestAnimationFrame(()=>{
      try{
        const d=+detail.value,c=+contrast.value;
        outputs={lines:AquarellaLines(source,d,c),values:AquarellaSketch(source,d,c),watercolor:AquarellaWatercolor(source,d,c)};
        $("status").textContent="Tres guies preparades";empty.hidden=true;preview.hidden=false;$("previewCaption").hidden=false;
        show(active);
      }catch(err){$("status").textContent="No s’ha pogut processar";$("fileMeta").textContent=err.message;}
      finally{generateBtn.disabled=false;}
    });
  }
  generateBtn.addEventListener("click",generate);
  function show(view){
    active=view;
    document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===view));
    if(!outputs[view])return;
    preview.width=outputs[view].width;preview.height=outputs[view].height;
    preview.getContext("2d").clearRect(0,0,preview.width,preview.height);
    preview.getContext("2d").drawImage(outputs[view],0,0);
    $("captionTitle").textContent=labels[view];$("dimensions").textContent=`${preview.width} × ${preview.height} px`;
    $("description").textContent=descriptions[view];downloadBtn.disabled=false;
  }
  document.querySelectorAll(".tab").forEach(t=>t.addEventListener("click",()=>show(t.dataset.view)));
  downloadBtn.addEventListener("click",()=>{
    if(!outputs[active])return;
    const a=document.createElement("a");a.href=outputs[active].toDataURL("image/png");a.download=`${fileName}-${active}.png`;a.click();
  });
  updateRangeLabels();
})();