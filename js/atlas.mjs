import {regions,neighbors} from './iller.mjs';

function trace(ctx, paths, fill, stroke) {
  ctx.beginPath();
  for (const ring of paths) {
    ctx.moveTo(...ring[0]);
    for (const [x,y] of ring) ctx.lineTo(x,y);
    ctx.closePath();
  }
  ctx.fillStyle=fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle=stroke; ctx.stroke(); }
}

export function terrain(i) {
  const r=regions[i], canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const ctx=canvas.getContext('2d'), scale=2048*80/(1000*r.radius);
  ctx.translate(1024,1024);
  ctx.scale(scale,scale);
  ctx.translate(-r.x,-r.y);
  ctx.lineWidth=2/scale;
  trace(ctx,neighbors,'#c1bb99');
  for(const q of regions) if(q!==r) trace(ctx,q.paths,'#99b387','#dae0b0');
  ctx.lineWidth=6/scale;
  trace(ctx,r.paths,['#91c873','#afc867','#88bd80','#aec87d'][i%4],'#ffde89');
  for(const [x,y] of r.plots){
    ctx.beginPath();
    ctx.moveTo(r.x,r.y);
    ctx.lineTo(x,y);
    ctx.strokeStyle='#fff3c0';
    ctx.lineWidth=3/scale;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x,y,10/scale,0,Math.PI*2);
    ctx.fillStyle='#334e60';
    ctx.fill();
  }
  return canvas;
}

const maps=new Map();
export function atlas(i) {
  if(maps.has(i)) return maps.get(i);
  const r=regions[i], points=r.paths.flat();
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const left=Math.min(...xs),top=Math.min(...ys);
  const w=Math.max(...xs)-left,h=Math.max(...ys)-top;
  const k=Math.min(310/w,185/h);
  const project=([x,y])=>[180+(x-left-w/2)*k,115+(y-top-h/2)*k];
  const paths=r.paths.map(ring=>'M'+ring.map(p=>project(p).map(n=>n.toFixed(1)).join(',')).join('L')+'Z').join('');
  const svg=`<svg role="img" aria-label="İl sınırı ve üç yatırım arsası" viewBox="0 0 360 230" style="width:100%;background:#123849;border-radius:16px">
    <path d="${paths}" fill="#227e72" stroke="#8de4bd" stroke-width="1.5"/>
    <text x="16" y="25" fill="white">↑ K</text>
    ${r.plots.map((p,j)=>{
      const [x,y]=project(p);
      return `<g transform="translate(${x},${y})"><circle r="12" fill="#ffdb7d"/><text text-anchor="middle" y="5" font-weight="bold" fill="#143446">${j+1}</text></g>`;
    }).join('')}
    <circle cx="${project([r.x,r.y])[0]}" cy="${project([r.x,r.y])[1]}" r="5" fill="white"/>
  </svg>`;
  maps.set(i,svg);
  return svg;
}
