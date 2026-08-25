
'use strict';
// element trace search (paginated chunks; BM-SITE data contract)
async function traceLookup(){
  const q = document.getElementById('elq').value.trim().toUpperCase();
  const out = document.getElementById('elout');
  if(!q){ out.textContent=''; return; }
  const map = await (await fetch('data/elements/search_map.json')).json();
  if(!(q in map)){
    out.innerHTML = '<p>No element <code>'+q+'</code>. IDs look like '+
      '<code>PW0-S042</code>, <code>CW3-S180</code>, '+
      '<code>MC5-S310</code>.</p>';
    return;
  }
  const chunk = await (await fetch('data/elements/'+map[q]+'.json')).json();
  const e = chunk.find(r=>r.id===q);
  out.innerHTML =
   '<table><tr><th>element</th><td class="mono">'+e.id+'</td></tr>'+
   '<tr><th>story / type</th><td>'+e.story+' / '+e.type+'</td></tr>'+
   '<tr><th>section [m] / material</th><td class="mono">'+e.section+
     ' / '+e.material+'</td></tr>'+
   '<tr><th>governing check</th><td>'+e.check+'</td></tr>'+
   '<tr><th>combo</th><td class="mono">'+e.combo+'</td></tr>'+
   '<tr><th>demand / capacity</th><td class="mono">'+e.demand+' / '+
     e.capacity+' (kN or kN·m per check type)</td></tr>'+
   '<tr><th>DCR</th><td class="mono">'+e.dcr+'</td></tr>'+
   '<tr><th>registry rows</th><td class="mono">elements.'+e.id+
     ' · checks.CHK-'+e.id+'</td></tr></table>'+
   '<p class="mono" style="font-size:.75rem">chain: element → '+
   'governing check → combo → loads (BOD §5–§6 profiles of record) '+
   '→ sources (docs/DATA_SOURCES.md) — the same chain the G4 '+
   'spot-pulls verified 12/12.</p>';
}
document.addEventListener('DOMContentLoaded',()=>{
  const b=document.getElementById('elgo');
  if(b){ b.addEventListener('click',traceLookup);
    document.getElementById('elq').addEventListener('keydown',
      e=>{ if(e.key==='Enter') traceLookup(); });
    const qid = new URLSearchParams(location.search).get('id');
    if(qid){ document.getElementById('elq').value = qid;
      traceLookup(); } }
  if(document.getElementById('twin')) twinInit();
});
// dependency-free twin viewer: orthographic point cloud, drag-rotate
let TW=null;
async function twinInit(){
  const pts = await (await fetch('data/twin_points.json')).json();
  const cv = document.getElementById('twin');
  const ctx = cv.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  TW = {pts, cv, ctx, ax: -1.05, az: 0.6,
    green: css.getPropertyValue('--gate-green').trim(),
    red: css.getPropertyValue('--red').trim(),
    ink: css.getPropertyValue('--ink').trim()};
  let drag=null;
  cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];});
  addEventListener('pointerup',()=>{drag=null;});
  addEventListener('pointermove',e=>{ if(!drag) return;
    TW.az += (e.clientX-drag[0])*0.008;
    TW.ax += (e.clientY-drag[1])*0.005; drag=[e.clientX,e.clientY];
    twinDraw(); });
  twinDraw();
}
function twinDraw(){
  const {pts,cv,ctx,ax,az}=TW;
  const W=cv.width, H=cv.height;
  ctx.clearRect(0,0,W,H);
  const ca=Math.cos(az), sa=Math.sin(az),
        cb=Math.cos(ax), sb=Math.sin(ax);
  const s = H/1750;
  for(const p of pts){
    const x=p[0], y=p[1], z=p[2], d=p[3];
    const xr = x*ca - y*sa, yr = x*sa + y*ca;
    const yv = z*cb - yr*sb;
    const px = W/2 + xr*s, py = H-40 - yv*s;
    ctx.fillStyle = d>=1.0 ? TW.red :
      (d>=0.7 ? '#b07a30' : TW.green);
    ctx.globalAlpha = 0.55;
    ctx.fillRect(px, py, 1.6, 1.6);
  }
  ctx.globalAlpha = 1;
}
