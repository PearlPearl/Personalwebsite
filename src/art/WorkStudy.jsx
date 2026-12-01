import { useEffect, useRef } from 'react';
import { workShape } from './work-shapes.js';

export default function WorkStudy({ id, running }) {
  const canvas=useRef(null);
  const current=useRef(null);
  useEffect(() => {
    const el=canvas.current;
    const ctx=el.getContext('2d');
    if (!ctx) return;
    const dest=workShape(id);
    const from=current.current || dest;
    let frame=0, start=null, lastFraction=from===dest || !running ? 1 : 0;
    function draw(fraction) {
      const t=1-(1-fraction)**3;
      ctx.clearRect(0,0,480,300);
      const positions=[];
      for (let i=0;i<dest.length;i++) {
        const x=from[i][0]+(dest[i][0]-from[i][0])*t;
        const y=from[i][1]+(dest[i][1]-from[i][1])*t;
        positions.push([x,y]);
        ctx.fillStyle=i%7===0 ? '#ffbf8e' : i%3===0 ? '#d0fff1' : '#43c1b9';
        const size=i%7===0 ? 2.2 : 1.6;
        ctx.fillRect(x,y,size,size);
        if (i%36>0 && i%5===0) {
          ctx.beginPath();ctx.moveTo(...positions[i-1]);ctx.lineTo(x,y);
          ctx.strokeStyle='rgba(90,218,204,.24)';ctx.lineWidth=.7;ctx.stroke();
        }
      }
      current.current=positions;
      lastFraction=fraction;
    }
    function tick(now) {
      if (start===null) start=now;
      const f=Math.min(1,(now-start)/640);
      draw(f);
      if (f<1) frame=requestAnimationFrame(tick);
    }
    function resize() {
      const w=el.getBoundingClientRect().width;
      el.width=Math.max(1,Math.round(w*Math.min(devicePixelRatio || 1,2)));
      el.height=Math.round(el.width*300/480);
      ctx.setTransform(el.width/480,0,0,el.height/300,0,0);
      draw(lastFraction);
    }
    resize();
    if (lastFraction<1) frame=requestAnimationFrame(tick);
    const observer=new ResizeObserver(resize); observer.observe(el);
    return () => { cancelAnimationFrame(frame);observer.disconnect(); };
  },[id,running]);
  return <canvas className="work-study" ref={canvas} width="480" height="300" aria-hidden="true"/>;
}
