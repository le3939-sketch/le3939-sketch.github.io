const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
let angle = 0
let seed = 3939
function random(){
  seed = (Math.imul(1664525,seed)+1013904223) >>> 0
  return seed / 4294967296
}

// Stylized molecular surface, not a measured electrostatic map.
const atoms = []
for(const [x,y,z,r] of [
  [-109,-49,10,99],[-44,-108,-10,98],[65,-90,17,85],
  [114,13,-5,102],[53,105,5,98],[-58,82,-20,112],
  [-37,2,52,85],[32,-30,-74,85]
]){
  atoms.push([x,y,z,r*.76])
  for(let i=0;i<95;i++){
    const a=random()*Math.PI*2, h=random()*2-1
    const radius=r*(.56+.38*random()), d=radius*Math.sqrt(1-h*h)
    atoms.push([x+d*Math.cos(a),y+d*Math.sin(a),z+radius*h,13+random()*15])
  }
}
const charges=Array.from({length:80},(_,i)=>[
  random()*380-190,random()*380-190,random()*280-140,i%2?1:-1
])

function draw(){
  const n=Math.min(1000,Math.round(canvas.clientWidth*devicePixelRatio))
  if(!n)return
  canvas.width=canvas.height=n
  const scale=n/540, c=Math.cos(angle), s=Math.sin(angle)
  const depth=new Float32Array(n*n).fill(-500)
  // Blend overlapping spheres into a continuous surface.
  for(const [x,y,z,r] of atoms){
    const cx=270+x*c+z*s, cy=258+y, cz=z*c-x*s
    for(let j=Math.ceil((cy-r)*scale);j<=(cy+r)*scale;j++){
      const rr=r*r-(j/scale-cy)**2
      const width=Math.sqrt(rr)
      for(let i=Math.ceil((cx-width)*scale);i<=(cx+width)*scale;i++){
        const k=j*n+i, front=cz+Math.sqrt(Math.max(0,rr-(i/scale-cx)**2))
        const overlap=Math.max(0,12-Math.abs(front-depth[k]))
        depth[k]=Math.max(front,depth[k])+overlap*overlap/48
      }
    }
  }
  const frame=ctx.createImageData(n,n)
  const steps=[6,16,34].map(d=>Math.round(d*scale))
  for(let k=0;k<depth.length;k++){
    const z=depth[k]
    if(z===-500)continue
    const x=(k%n)/scale-270, y=Math.floor(k/n)/scale-258
    const nx=(depth[k-1]-depth[k+1])*scale/2
    const ny=(depth[k-n]-depth[k+n])*scale/2
    const light=Math.max(0,(.78-.38*nx-.49*ny)/Math.sqrt(1+nx*nx+ny*ny))
    let shade=0
    for(const d of steps){
      for(const offset of [d,-d,d*n,-d*n]){
        shade+=Math.min(1,Math.max(0,(depth[k+offset]-z)*scale/d))
      }
    }
    const brightness=(.6+.48*light)*(1-shade*.052)*(.94+z*.0006)
    const u=x*c-z*s, v=z*c+x*s
    let field=0
    for(const q of charges){
      const distance=((u-q[0])**2+(y-q[1])**2+(v-q[2])**2)/2600
      field+=q[3]/(1+distance)**2
    }
    const t=Math.tanh(Math.abs(field)*3.2)
    const color=field>0?[23,74,235]:[235,29,52]
    for(let channel=0;channel<3;channel++){
      frame.data[k*4+channel]=(249+(color[channel]-249)*t)*brightness+18*light**16
    }
    frame.data[k*4+3]=255
  }
  ctx.putImageData(frame,0,0)
}
new ResizeObserver(draw).observe(canvas)
document.querySelector('#shape').onclick=()=>{
  angle=(angle+Math.PI/3)%(Math.PI*2)
  draw()
}
