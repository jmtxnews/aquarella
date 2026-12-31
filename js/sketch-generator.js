(function(){
  window.AquarellaSketch = function(source,detail,contrast){
    const w=source.width,h=source.height,ctx=source.getContext("2d",{willReadFrequently:true}),img=ctx.getImageData(0,0,w,h),d=img.data;
    const levels=[244,177,91], thresholds=[.30,.64,.84];
    for(let i=0;i<d.length;i+=4){
      const lum=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;
      let v=lum>thresholds[0]?levels[0]:lum>thresholds[1]?levels[1]:levels[2];
      if(lum<.17)v=48;
      const grain=((Math.sin(i*0.017)+Math.cos(i*0.007))*1.4);
      v=Math.max(25,Math.min(250,v+grain));
      d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
    }
    const result=document.createElement("canvas");result.width=w;result.height=h;result.getContext("2d").putImageData(img,0,0);return result;
  };
})();