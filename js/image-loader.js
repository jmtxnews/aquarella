(function(){
  window.AquarellaImageLoader = {
    loadFile(file){
      return new Promise((resolve,reject)=>{
        if(!file || !/^image\/(png|jpeg|webp)$/.test(file.type)){reject(new Error("Tria un fitxer JPG, PNG o WEBP."));return;}
        const url=URL.createObjectURL(file), img=new Image();
        img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};
        img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("No s’ha pogut obrir aquesta imatge."));};
        img.src=url;
      });
    },
    toCanvas(img,maxSide=1400){
      const scale=Math.min(1,maxSide/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
      canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      canvas.getContext("2d",{willReadFrequently:true}).drawImage(img,0,0,canvas.width,canvas.height);
      return canvas;
    }
  };
})();