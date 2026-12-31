const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
let angle=0, twist=3
function draw(){
 const size=canvas.width=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,3))
 canvas.height=size
 ctx.setTransform(size/8,0,0,size/8,size/2,size/2)
 const tau=2*Math.PI, {sin,cos}=Math
 function center(t){
  let r=2+.94*cos(twist*t), a=2*t+angle
  return [r*cos(a),r*sin(a),1.17*sin(twist*t)]
 }
 const rings=[], faces=[]
 for(let i=0;i<=240;i++){
  let t=i*tau/240,p=center(t),[x,y,z]=center(t+.001).map((v,j)=>v-p[j])
  let l=Math.hypot(x,y,z),h=Math.hypot(x,y)
  let u=[-y/h,x/h,0],v=[-z*x/h/l,-z*y/h/l,h/l]
  let ring=[]
  for(let j=0;j<=36;j++){
   let a=j*tau/36
   let [X,Y,Z]=p.map((n,k)=>n+.72*(cos(a)*u[k]+sin(a)*v[k]))
   ring.push([X,Y*.94-Z*.341,Y*.341+Z*.94])
   if(i&&j){
    let points=[rings[i-1][j-1],rings[i-1][j],ring[j],ring[j-1]]
    faces.push({points,z:points.reduce((sum,q)=>sum+q[2],0)/4})
   }
  }
  rings.push(ring)
 }
 ctx.lineWidth=.009
 ctx.strokeStyle='#234cff'
 for(let {points,z} of faces.sort((a,b)=>a.z-b.z)){
  ctx.beginPath()
  for(let [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath()
  ctx.fillStyle='hsl(225 100% '+(93+z*2.8)+'%)'
  ctx.fill()
  ctx.stroke()
 }
}
new ResizeObserver(draw).observe(canvas)
document.querySelector('#shape').onclick=()=>{
 twist=twist===3?5:3
 angle+=.4
 draw()
}
