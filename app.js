const $=s=>document.querySelector(s)
const studies=[
{title:'Veloce',type:'Graphics',tag:'Art direction, Visual identity',brief:'Announce the Veloce night run. A commuter should be able to spot the 10K distance and the 18 October date on a passing screen.',decision:'Keep the runner’s eye clear of the wordmark. Reserve the bottom strip for race information so that a change of date never requires retouching the photograph.',notes:[
['Brief alignment','Missing','The draft sells speed, but gives runners no date or distance. The revision groups both facts with the event name in a single line.'],
['Typography','Revise','The slanted wordmark echoes the runner’s posture. Repeating that angle in the date would slow down scanning. Set the numbers upright with generous spacing.'],
['Crop','Keep','The streaks lead left to right into the face. Keep the nose inside the frame and crop the trailing blur first when adapting the banner.']]},
{title:'Phase Shift',type:'UI/UX',tag:'Product design, Interaction',brief:'Let a listener resume a saved track and move back ten seconds with one tap. Keep elapsed and total time visible throughout.',decision:'Pull the transport controls into one row. The main action stays centered when playback changes state. Try the silent timing prototype below.',notes:[
['Task completion','Missing','Previous track and rewind are different actions. A listener trying to recover one phrase risks leaving the song. Give the ten-second jump its own labeled control.'],
['Hierarchy','Revise','The waveform and slider compete for the same gesture. Keep a single scrubber with a visible thumb and two time labels.'],
['Visual continuity','Keep','The lavender play target stands out from the dark panel. Carry that relationship into the pause state so the control stays easy to find.']]},
{title:'Orbit',type:'Motion',tag:'Motion design, Creative coding',brief:'Build a looping identity for a digital arts festival. The name must stay readable at any point, including a paused frame.',decision:'Use one repeated contour with staggered rotation. The motion builds from the inside out, while the wordmark sits on a fixed plane.',notes:[
['Recognition','Missing','The mark alone could belong to any event. Anchor the festival name in the upper left so a single captured frame carries the identity.'],
['Rhythm','Revise','A rigid rotation makes the nested rings read as a flat disc. Delay each path by 80 milliseconds to open a moving gap between contours.'],
['Accessibility','Keep','Black on chartreuse keeps the silhouette clear. The static composition preserves the event name and spacing when reduced motion is enabled.']]}]
function orbit(draft=false){
 return '<div class="artwork"><svg class="spin" viewBox="0 0 400 300" aria-hidden="true">'+Array.from({length:24},(_,i)=>{
 const r=137-i*3.8
 return '<path style="--n:'+(draft?0:i)+'" fill="none" stroke="black" stroke-width="3.5" d="M '+(200-r)+' 150 Q200 '+(150-r*1.7)+' '+(200+r)+' 150 Q200 '+(150+r*1.7)+' '+(200-r)+' 150Z"/>'}).join('')+'</svg>'+(draft?'':'<div class="stamp">Orbit</div>')+'</div>'
}
function art(i,draft=true){
 if(i===2)return orbit(draft)
 if(i===1&&!draft)return '<div class="artwork player"><strong>Phase Shift</strong><div>1:24 ━━━━━━━━━ 3:56</div><div>−10s　 ▶　 +10s</div></div>'
 return '<img alt="'+(i?'Lavender music player on a phone':'Veloce running campaign')+'" src="assets/'+(i?'phase':'veloce')+'.webp">'+(draft?'':'<div class="race">NIGHT RUN <span>10K / 18 OCT</span></div>')
}
function visual(i,draft=i!==2){return '<div class="visual">'+art(i,draft)+'</div>'}
function showWork(filter){
 $('.grid').innerHTML=studies.map((s,i)=>filter==='All'||filter===s.type?'<button class="card" data-id="'+i+'">'+visual(i)+'<h3>'+s.title+'<span>↗</span></h3><p>'+s.tag+'</p></button>':'').join('')
}
function lab(i){
 rubric(i)
 const s=studies[i]
 $('#compare').innerHTML=visual(i,false)+visual(i,true)+'<div class="bar"></div><input type="range" aria-label="Draft visibility" value="46">'
 $('#compare input').oninput=e=>$('#compare').style.setProperty('--split',e.target.value+'%')
 $('#compare').style.removeProperty('--split')
 $('#notes').innerHTML='<h3>'+s.title+' / The brief</h3><p>'+s.brief+'</p>'+s.notes.map(([name,state,copy],n)=>'<details '+(!n?'open':'')+'><summary>'+name+'<span>'+state+'</span></summary><p>'+copy+'</p></details>').join('')
}
function bind(selector,fn){
 const buttons=document.querySelectorAll(selector+' button')
 buttons.forEach((button,i)=>button.onclick=()=>{
 buttons.forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',b===button)})
 fn(i,button.textContent)})
 buttons[0].click()
}
bind('#work .filters',(_,name)=>showWork(name))

let figure=0
function change(step){
 figure=(figure+step+3)%3
 $('.art').innerHTML=figure===0?'<img src="assets/knot.webp" alt="Chrome knot">':figure===1?orbit(false):art(0)
 $('#figure').textContent='0'+(figure+1)+' / 03'
}
$('#prev').onclick=()=>change(-1)
$('#next').onclick=()=>change(1)
const modal=$('dialog'),content=$('#content')
let timer
$('#close').onclick=()=>modal.close()
modal.onclose=()=>{clearInterval(timer);content.innerHTML=''}
function openView(html){content.innerHTML=html;modal.showModal();modal.scrollTop=0}
$('.grid').onclick=e=>{
 const card=e.target.closest('.card')
 if(!card)return
 const i=+card.dataset.id,s=studies[i]
 openView('<small>Concept study / 0'+(i+1)+'</small><h2>'+s.title+'</h2>'+visual(i,false)+'<h3>The brief</h3><p>'+s.brief+'</p><h3>Design direction</h3><p>'+s.decision+'</p><button id="inspect" class="pill green">Compare versions ↓</button>')
 $('#inspect').onclick=()=>{modal.close();$('#tabs').children[i].click();location.hash='lab';$('#lab').scrollIntoView()}
 if(i===1)player()
}
function player(){
 const panel=$('dialog .player')
 panel.innerHTML='<strong>Phase Shift</strong><input type="range" aria-label="Playback position" max="236" value="84"><output></output><div><button aria-label="Back ten seconds">−10</button><button aria-label="Play">▶</button><button aria-label="Forward ten seconds">+10</button></div>'
 const range=panel.querySelector('input'),buttons=panel.querySelectorAll('button')
 let running=false
 function update(step=0){
 range.value=+range.value+step
 const t=+range.value
 if(t===236)running=false
 panel.querySelector('output').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+' / 3:56'
 buttons[1].textContent=running?'Ⅱ':'▶'
 buttons[1].setAttribute('aria-label',running?'Pause':'Play')
 }
 buttons[0].onclick=()=>update(-10)
 buttons[2].onclick=()=>update(10)
 buttons[1].onclick=()=>{if(+range.value===236)range.value=0;running=!running;update()}
 range.oninput=()=>update()
 update()
 timer=setInterval(()=>{if(running)update(1)},1000)
}
$('#play').onclick=()=>{
 openView('<small>Codesign / Showreel</small><div id="screen"></div><input aria-label="Showreel position" class="reelbar" type="range" min="0" max="119" value="0"><div class="heading"><button id="toggle">Ⅱ Pause</button><span id="time"></span></div>')
 let running=true,frame=-1
 const slider=$('.reelbar')
 function render(){
 const t=+slider.value,i=Math.floor(t/40)
 if(frame!==i){
 frame=i
 $('#screen').innerHTML=visual(i)+'<h3>0'+(i+1)+' / '+studies[i].title+'</h3>'
 }
 const img=$('#screen img')
 if(img&&!matchMedia('(prefers-reduced-motion: reduce)').matches)img.style.transform='scale('+(1.24-(t%40)*.005)+') translateX('+((t%40)*.1-2)+'%)'
 $('#time').textContent='00:'+String(Math.floor(t/10)).padStart(2,'0')+' / 00:12'
 }
 slider.oninput=render
 $('#toggle').onclick=()=>{running=!running;$('#screen').classList.toggle('paused',!running);$('#toggle').textContent=running?'Ⅱ Pause':'▶ Play'}
 render()
 timer=setInterval(()=>{if(running){slider.value=(+slider.value+1)%120;render()}},100)
}

const checks=[
 ['Distance reads at a glance','Date is unambiguous','Wordmark clears the eyes'],
 ['Jump controls specify seconds','Only one scrubber is visible','Both timestamps stay visible'],
 ['Event name stays fixed','Contours move in sequence','Still frame retains identity']
]
const ratings=checks.map(()=>[false,false,false])
function rubric(i){
 const total=()=>$('#total').textContent=ratings[i].filter(Boolean).length+' / 3 requirements met'
 $('#criteria').innerHTML=checks[i].map((text,n)=>'<label><input type="checkbox" '+(ratings[i][n]?'checked':'')+'>'+text+'</label>').join('')
 document.querySelectorAll('#criteria input').forEach((box,n)=>box.onchange=()=>{ratings[i][n]=box.checked;total()})
 total()
}

bind('#tabs',lab)
