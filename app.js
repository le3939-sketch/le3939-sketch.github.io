// 내용을 입력하면 기본 소개 문구가 교체됩니다.
const profile = { name: '', bio: '', intro: '', githubUsername: '' }
const select = selector => document.querySelector(selector)
for(const key of ['name','bio','intro']){
 if(profile[key]) select('#'+key).textContent=profile[key]
}
if(profile.name) document.title=profile.name+' | Portfolio'
if(profile.githubUsername){
 select('#github').href='https://github.com/'+encodeURIComponent(profile.githubUsername)
 select('#github').hidden=false
}

const palette=select('#palette')
function paint(colors){
 select('output').textContent=''
 select('.colors').replaceChildren(palette)
 for(const hex of colors){
  const swatch=document.createElement('button')
  swatch.textContent=hex
  swatch.style.background=hex
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16))
  swatch.style.color=r*.299+g*.587+b*.114>145?'black':'white'
  swatch.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(hex)
    select('output').textContent=hex+' 복사 완료'
   }catch{
    select('output').textContent='직접 복사해 주세요　'+hex
   }
  }
  select('.colors').append(swatch)
 }
}
paint(['#203EE7','#6685FF','#B9CCFF','#FFC59F','#FF6235'])
palette.onclick=()=>paint(Array.from({length:5},()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0').toUpperCase()))

let remaining=1500000, deadline, interval
const play=select('#play')
function render(){
 const seconds=Math.ceil(remaining/1000)
 select('strong').textContent=[Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,'0')).join(':')
}
function stop(){
 clearInterval(interval)
 interval=null
 play.textContent=remaining===1500000?'시작':remaining?'계속':'다시 시작'
 render()
}
function tick(){
 remaining=Math.max(0,deadline-Date.now())
 render()
 if(!remaining)stop()
}
play.onclick=()=>{
 if(interval){tick();stop();return}
 deadline=Date.now()+(remaining||1500000)
 play.textContent='일시정지'
 tick()
 interval=setInterval(tick,250)
}
select('#reset').onclick=()=>{remaining=1500000;stop()}
