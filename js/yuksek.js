import * as T from 'three';
export function hills(w){
 const root=new T.Group();w.scene.add(root);
 const rock=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
 const ice=new T.MeshStandardMaterial({color:0xe7f5ff,flatShading:true,roughness:.75});
 const peaks=[],r=()=>{seed=seed*16807%2147483647;return seed/2147483647};let seed=11;
 for(let i=-3;i<=3;i++){
  const k=i+3,h=14+12*r(),geo=new T.PlaneGeometry(34,30,22,20).rotateX(-Math.PI/2),p=geo.attributes.position,colors=[];
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j),q=Math.max(0,1-Math.hypot(x/17,z/15));
   const v=(.9+r()*.25)*q*h;
   p.setY(j,v);
   const c=new T.Color(v>9?0x7e817a:v>4?0x526848:0x709752).multiplyScalar(.8+r()*.28);
   colors.push(c.r,c.g,c.b)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const a=new T.Mesh(geo,rock);a.position.set(i*17,-.51,-114+5*Math.cos(k));root.add(a);
  const cap=new T.Mesh(geo,ice);cap.position.copy(a.position);root.add(cap);
  peaks.push({a,cap,h})
 }
 const coords=Float32Array.from({length:6900},()=>r()-.5);
 const flakes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(coords,3)),new T.PointsMaterial({color:0xffffff,size:.33,transparent:true,opacity:.88}));
 flakes.scale.set(118,28,28);flakes.position.set(0,22,-114);root.add(flakes);
 let region=-1;
 function update(dt,on,wind,fall=true){
  if(region!==w.regionIndex){
   region=w.regionIndex;
   for(const {a} of peaks){
    const {x,z}=a.position;
    a.visible=[-12,0,12].every(d=>w.onLand(x+d,z)&&w.onLand(x,z+d))&&!w.sites?.some(p=>Math.hypot(p.mesh.position.x-x,p.mesh.position.z-z)<24);
   }
  }
  for(const {a,cap,h} of peaks){
   cap.visible=a.visible&&on;
   cap.scale.set(.49,.62,.49);cap.position.y=.42*h;
  }
  flakes.visible=fall&&on&&peaks.some(v=>v.a.visible);
  if(flakes.visible){
   for(let i=0;i<coords.length;i+=3){
    coords[i+1]-=dt*(.073+.025*Math.sin(i));if(coords[i+1]<-.5)coords[i+1]+=1;
    coords[i]+=dt*(wind?.07:.006);if(coords[i]>.5)coords[i]-=1;
   }
   flakes.geometry.attributes.position.needsUpdate=true;
  }
 }
 function visit(){
  const peak=peaks.filter(v=>v.a.visible).sort((a,b)=>Math.abs(a.a.position.x)-Math.abs(b.a.position.x))[0];
  if(!peak)return false;
  w.siteView=true;w.anchor=peak.a.position;
  Object.assign(w.cam,{tx:w.anchor.x,tz:w.anchor.z,tdist:112,taz:.18,ttilt:-.28,vx:0,vz:0});return true
 }
 return {update,visit,peaks};
}
