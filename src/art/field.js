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
  return 'rgb('+Math.round(5+150*t**2.3)+','+Math.round(54+201*t**.67)+','+Math.round(64+191*t**.7)+')';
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
    let x = 213 + (column + (row % 2)*.39 + (random()-.5)*.37)*3.02;
    let y = 39 + (row + (random()-.5)*.31)*3.02;
    if (column>83 && random()<(column-83)/250) {
      x+=6+random()**2*88;
      y+=(random()-.5)*17;
    }
    const angle = random()*Math.PI*2;
    const flight = 64 + random()**1.45*385;
    const point = {
      x, y, size: .80 + 2.08*tone + random()*.35,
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
  const anchors = [];
  for (let i=0;i<points.length;i+=89) {
    const p=points[i];
    if (p.x>400 && p.band>4 && p.y>100 && p.y<550) anchors.push(i);
  }
  const facets = [];
  for (const [index,a] of anchors.entries()) {
    const near = anchors.slice(index+1).map(b => ({
      b, distance:(points[a].x-points[b].x)**2+(points[a].y-points[b].y)**2,
    })).filter(edge => edge.distance<56**2).sort((l,r) => l.distance-r.distance);
    for (const edge of near.slice(0,2)) facets.push([a,edge.b]);
  }
  const drawOrder=points.map((_,i) => i).sort((a,b) => points[a].band-points[b].band);
  return { points, links, dust, anchors, facets, drawOrder, positions:new Float32Array(points.length*2) };
}

export function paintField(ctx, field, time, pointer = null) {
  const { points, links, positions, dust, anchors, facets, drawOrder } = field;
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
  let band=-1;
  for (const i of drawOrder) {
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
    if (band!==p.band) { band=p.band; ctx.fillStyle=palette[band]; }
    const size = p.size*(.51+.49*eased);
    ctx.fillRect(x-size/2,y-size/2,size,size);
  }
  ctx.beginPath();
  for (const [a,b] of links) {
    const x=positions[2*a], y=positions[2*a+1];
    const xx=positions[2*b], yy=positions[2*b+1];
    if ((xx-x)**2+(yy-y)**2 < 23**2) { ctx.moveTo(x,y); ctx.lineTo(xx,yy); }
  }
  ctx.strokeStyle = 'rgba(95,235,219,'+(.37+.31*(1-progress))+')';
  ctx.lineWidth=.68; ctx.stroke();
  // A second, coarser net makes the connections legible as the right cheek resolves.
  ctx.beginPath();
  for (const [a,b] of facets) {
    const x=positions[2*a], y=positions[2*a+1];
    const xx=positions[2*b], yy=positions[2*b+1];
    if ((xx-x)**2+(yy-y)**2<100**2) { ctx.moveTo(x,y);ctx.lineTo(xx,yy); }
  }
  ctx.strokeStyle='rgba(156,255,243,'+(.34+.22*(1-progress))+')';
  ctx.lineWidth=.82;ctx.stroke();
  ctx.fillStyle='#c4fff3';
  for (const i of anchors) ctx.fillRect(positions[i*2]-1.2,positions[i*2+1]-1.2,2.4,2.4);
}
