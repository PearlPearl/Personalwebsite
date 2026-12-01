// Each point keeps its index when the selected field note changes.
const tau = Math.PI*2;
const count = 1080;
function project(x,y,z) {
  return [240 + x*.91 + z*.49, 150 + y*.93 - x*.24 + z*.37];
}

export function workShape(id) {
  return Array.from({ length:count }, (_,i) => {
    const u=(i%36)/35, v=(Math.floor(i/36)%30)/29;
    const angle=u*tau;
    switch (id) {
      case 'modernization': {
        const layer=Math.floor(i/216);
        const p=2*(i%36)/35-1, q=2*(Math.floor(i/36)%6)/5-1;
        return project(p*113,(layer-2)*26+Math.cos(p*2+q)*8,q*74);
      }
      case 'airline': {
        const lat=(v-.5)*Math.PI;
        if (i%9===0) return [240+Math.cos(i/count*tau)*150,150+Math.sin(i/count*tau)*38-Math.cos(i/count*tau)*50];
        return project(Math.cos(angle)*Math.cos(lat)*100,Math.sin(lat)*102,Math.sin(angle)*Math.cos(lat)*98);
      }
      case 'reporting':
        return project((u-.5)*250,Math.sin(u*8+v*3)*36+Math.sin(v*4+u*3)*24,(v-.5)*145);
      case 'utility': {
        const side=Math.floor(i/180)%6, x=((i%18)/17-.5)*130, y=((Math.floor(i/18)%10)/9-.5)*130;
        if (side<2) return project(x,y,side ? 65 : -65);
        if (side<4) return project(side===2 ? 65 : -65,x,y);
        return project(x,side===4 ? 65 : -65,y);
      }
      default: {
        const radius=(24+75*Math.sin(Math.PI*(.05+.91*v)))*(1-.38*v);
        return project(Math.cos(angle)*radius,(v-.5)*191,Math.sin(angle)*radius*.53);
      }
    }
  });
}
