(function(){
  window.AquarellaWatercolor = function(source,detail,contrast){
    const w=source.width,h=source.height,ctx=source.getContext("2d",{willReadFrequently:true}),img=ctx.getImageData(0,0,w,h),d=img.data;
    // Three broad value families, retaining the source hue and softening saturation.
    for(let i=0;i<d.length;i+=4){
      let r=d[i],g=d[i+1],b=d[i+2],lum=(.299*r+.587*g+.114*b)/255;
      const band=lum>.69?0:lum>.36?1:2;
      const targets=[.91,.56,.25], target=targets[band];
      const factor=(target/(lum+.001))*.72+.28;
      r*=factor;g*=factor;b*=factor;
      const avg=(r+g+b)/3, sat=.78;
      r=avg+(r-avg)*sat;g=avg+(g-avg)*sat;b=avg+(b-avg)*sat;
      // Warm paper tint and restrained pigment variation.
      const wash=(Math.sin(i*.0013)+Math.cos(i*.00041))*2.2;
      d[i]=Math.max(0,Math.min(255,r+wash+7));
      d[i+1]=Math.max(0,Math.min(255,g+wash+4));
      d[i+2]=Math.max(0,Math.min(255,b+wash-2));d[i+3]=255;
    }
    const result=document.createElement("canvas");result.width=w;result.height=h;result.getContext("2d").putImageData(img,0,0);
    // Subtle translucent paper wash, not a hard posterized filter.
    const wash=result.getContext("2d");
    wash.fillStyle="rgba(247,239,222,0.10)";wash.fillRect(0,0,w,h);
    return result;
  };
})();