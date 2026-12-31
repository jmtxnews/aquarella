(function(){
  window.AquarellaLines = function(source,detail,contrast){
    const w=source.width,h=source.height,ctx=source.getContext("2d",{willReadFrequently:true});
    const src=ctx.getImageData(0,0,w,h), out=ctx.createImageData(w,h), gray=new Float32Array(w*h);
    for(let i=0;i<w*h;i++){const p=i*4;gray[i]=.299*src.data[p]+.587*src.data[p+1]+.114*src.data[p+2];}
    const threshold= Math.max(22, 68-detail*7-contrast*3);
    for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
      const i=y*w+x;
      const gx=-gray[i-w-1]+gray[i-w+1]-2*gray[i-1]+2*gray[i+1]-gray[i+w-1]+gray[i+w+1];
      const gy=-gray[i-w-1]-2*gray[i-w]-gray[i-w+1]+gray[i+w-1]+2*gray[i+w]+gray[i+w+1];
      let edge=Math.sqrt(gx*gx+gy*gy);
      // A light threshold keeps the page clean while retaining meaningful contours.
      const ink=edge>threshold?Math.min(225,Math.round((edge-threshold)*1.45+35)):0;
      const p=i*4, paper=ink?Math.max(20,255-ink):255;
      out.data[p]=paper;out.data[p+1]=paper;out.data[p+2]=paper;out.data[p+3]=255;
    }
    for(let x=0;x<w;x++){for(const y of [0,h-1]){let p=(y*w+x)*4;out.data[p]=out.data[p+1]=out.data[p+2]=255;out.data[p+3]=255;}}
    for(let y=0;y<h;y++){for(const x of [0,w-1]){let p=(y*w+x)*4;out.data[p]=out.data[p+1]=out.data[p+2]=255;out.data[p+3]=255;}}
    const result=document.createElement("canvas");result.width=w;result.height=h;result.getContext("2d").putImageData(out,0,0);return result;
  };
})();