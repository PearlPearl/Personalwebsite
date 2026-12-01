import { useEffect, useRef, useState } from 'react';

const poster = './art/vedha-points.webp';
let fieldAsset;
function loadField() {
  if (!fieldAsset) {
    fieldAsset = Promise.all([
      import('./field.js'),
      fetch('./art/portrait.bin').then(response => {
        if (!response.ok) throw new Error('Portrait data unavailable');
        return response.arrayBuffer();
      }),
    ]).then(([renderer, bytes]) => ({ renderer, bytes })).catch(error => {
      fieldAsset = null;
      throw error;
    });
  }
  return fieldAsset;
}

export default function Portrait({ running, replay }) {
  const canvas = useRef(null);
  const [phase,setPhase] = useState('still');
  useEffect(() => {
    if (!running) { setPhase('still'); return; }
    let disposed = false;
    let stop = () => {};
    loadField().then(({renderer,bytes}) => {
      if (disposed) return;
      const element = canvas.current;
      const ctx = element.getContext('2d');
      if (!ctx) return;
      const { FIELD_WIDTH:width, FIELD_HEIGHT:height, FORMATION_MS:duration, makeField, paintField } = renderer;
      const field = makeField(new Uint8Array(bytes));
      let frame=0, elapsed=0, last=0, visible=true, formed=false;
      let pointer=null, strength=0;
      const draw = () => paintField(ctx, field, elapsed, pointer && { ...pointer, strength });
      function schedule() {
        if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
      }
      function tick(now) {
        frame=0;
        const delta=last ? Math.min(now-last,70) : 16;
        last=now;
        elapsed=Math.min(duration,elapsed+delta);
        const target=pointer?.inside ? 1 : 0;
        strength += (target-strength)*(1-Math.exp(-delta/85));
        if (Math.abs(strength-target)<.008) strength=target;
        if (target===0 && strength===0) pointer=null;
        draw();
        if (!formed && elapsed===duration) { formed=true; setPhase('formed'); }
        if (!formed || strength!==target) schedule();
        else last=0;
      }
      function syncVisibility() {
        if (visible && !document.hidden) { last=0; schedule(); }
        else { cancelAnimationFrame(frame); frame=0; last=0; }
      }
      const observer=new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; syncVisibility(); });
      observer.observe(element);
      function resize() {
        const rect=element.getBoundingClientRect();
        if (!rect.width) return;
        const ratio=Math.min(window.devicePixelRatio || 1,2,1450/rect.width);
        element.width=Math.max(1,Math.round(rect.width*ratio));
        element.height=Math.max(1,Math.round(rect.height*ratio));
        ctx.setTransform(element.width/width,0,0,element.height/height,0,0);
        draw();
      }
      function move(event) {
        if (event.pointerType==='touch' || !formed) return;
        const rect=element.getBoundingClientRect();
        pointer={ x:(event.clientX-rect.left)*width/rect.width, y:(event.clientY-rect.top)*height/rect.height, inside:true };
        schedule();
      }
      function leave() { if (pointer) { pointer.inside=false; schedule(); } }
      const resizeObserver=new ResizeObserver(resize);
      resizeObserver.observe(element);
      element.addEventListener('pointermove',move);
      element.addEventListener('pointerleave',leave);
      document.addEventListener('visibilitychange',syncVisibility);
      resize(); setPhase('gathering'); schedule();
      stop=() => {
        cancelAnimationFrame(frame); observer.disconnect(); resizeObserver.disconnect();
        element.removeEventListener('pointermove',move); element.removeEventListener('pointerleave',leave);
        document.removeEventListener('visibilitychange',syncVisibility);
      };
    }).catch(() => { if (!disposed) setPhase('still'); });
    return () => { disposed=true; stop(); };
  },[running,replay]);
  return <div className="portrait-field" data-phase={phase}>
    <img className="portrait-poster" src={poster} width="800" height="700" fetchPriority="high" alt="Vedha’s portrait drawn in cyan points, with dark glasses and a full beard."/>
    <canvas ref={canvas} aria-hidden="true" className="portrait-canvas" width="800" height="700"/>
  </div>;
}
