// Coordinates are shared by the live renderer and the still portrait.
export const FIELD_WIDTH = 800;
export const FIELD_HEIGHT = 700;
export const FORMATION_MS = 2650;

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const palette = Array.from({ length: 18 }, (_, i) => {
  const t = i / 17;
  return 'rgb('+Math.round(7+188*t**1.85)+','+Math.round(55+199*t)+','+Math.round(59+183*t)+')';
});

export function makeField(bytes) {
  if (!bytes.length || bytes.length % 3) throw new Error('Incomplete portrait field');
  const random = randomGenerator(6710);
  const points = [];
  const cells = new Map();
  const links = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const [column, row, light] = [bytes[i], bytes[i+1], bytes[i+2]];
    const tone = (light/255)**0.63;
    const x = 213 + (column + (row % 2)*.39 + (random()-.5)*.37)*3.02;
    const y = 39 + (row + (random()-.5)*.31)*3.02;
    const angle = random()*Math.PI*2;
    const flight = 64 + random()**1.45*385;
    const point = {
      x, y, size: .70 + 1.86*tone + random()*.35,
      band: Math.round(clamp(tone*.94+random()*.055)*17),
      dx: Math.cos(angle)*flight + (x-400)*.25,
      dy: Math.sin(angle)*flight*.72,
      arc: (random()-.5)*180,
      delay: clamp((row/202)*.12+random()*.27+Math.abs(column-63)/126*.12),
    };
    // Trace sparse edges locally. The mesh follows the sample pattern at facial landmarks.
    if (random() < .095 && light > 45) {
      const neighbor = cells.get((row-2)*256+column-1) ?? cells.get((row-1)*256+column+2);
      if (neighbor !== undefined) links.push([neighbor, points.length]);
    }
    cells.set(row*256+column, points.length);
    points.push(point);
  }
  const dust = Array.from({ length: 320 }, (_, i) => {
    const a = random()*Math.PI*2;
    const r = 1 + random()*.94;
    const x = 402 + Math.cos(a)*184*r + (random()-.5)*110;
    const y = 341 + Math.sin(a)*264*r + (random()-.5)*66;
    return { x, y, size: .65 + random()**2*3.2, alpha:.16+random()*.58,
      trail:i%9 === 0 ? random()*25+4 : 0, warm:i%33===0 };
  });
  return { points, links, dust, positions:new Float32Array(points.length*2) };
}

export function paintField(ctx, field, time, pointer = null) {
  const { points, links, positions, dust } = field;
  const progress = clamp(time / FORMATION_MS);
  ctx.clearRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  // Exposures around the silhouette remain sparse enough to leave the eyes readable.
  for (const d of dust) {
    const offset = (1-progress)*30;
    ctx.globalAlpha = d.alpha;
    ctx.fillStyle = d.warm ? '#f6b782' : '#5fe6e0';
    ctx.fillRect(d.x+offset, d.y-offset*.4, d.size, d.size);
    if (d.trail) {
      ctx.globalAlpha = d.alpha*.38;
      ctx.fillRect(d.x+offset-d.trail-2, d.y-offset*.4, d.trail, .8);
    }
  }
  ctx.globalAlpha = 1;
  for (let i=0; i<points.length; i++) {
    const p = points[i];
    const t = clamp((progress - p.delay)/(1-p.delay));
    const eased = 1-(1-t)**3;
    const remaining = 1-eased;
    let x = p.x + remaining*p.dx + Math.sin(Math.PI*eased)*p.arc;
    let y = p.y + remaining*p.dy - Math.sin(Math.PI*eased)*p.arc*.42;
    if (pointer) {
      const dx = x-pointer.x, dy = y-pointer.y;
      const distance = Math.sqrt(dx*dx+dy*dy);
      if (distance < 87 && distance > .01) {
        const offset = (1-distance/87)**2*pointer.strength*15/distance;
        x += dx*offset; y += dy*offset;
      }
    }
    positions[2*i]=x; positions[2*i+1]=y;
    ctx.fillStyle = palette[p.band];
    const size = p.size*(.51+.49*eased);
    ctx.fillRect(x-size/2,y-size/2,size,size);
  }
  ctx.beginPath();
  for (const [a,b] of links) {
    const x=positions[2*a], y=positions[2*a+1];
    const xx=positions[2*b], yy=positions[2*b+1];
    if ((xx-x)**2+(yy-y)**2 < 23**2) { ctx.moveTo(x,y); ctx.lineTo(xx,yy); }
  }
  ctx.strokeStyle = 'rgba(95,235,219,'+(.22+.31*(1-progress))+')';
  ctx.lineWidth=.68; ctx.stroke();
}
