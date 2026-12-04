'use strict';
const $=s=>document.querySelector(s), menu=$('dialog'), stage=$('main');
const panels=[...document.querySelectorAll('.panel')],stops=[0,.17,.272,.477,.635,.812,1];
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer:coarse)');
const clamp=n=>Math.min(1,Math.max(0,n));
function smooth(a,b,p){const n=clamp((p-a)/(b-a));return n*n*(3-2*n)}
const distance=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
let progress=clamp(scrollY/distance()),raf=0,flight=null,last=0,x=0,y=0,tx=0,ty=0;
function wake(){if(!raf)raf=requestAnimationFrame(update)}
function pause(){
  flight=null;
  $('#play').setAttribute('aria-label','Play journey');
  $('#play path').setAttribute('d','M6 4L20 12 6 20Z');
}
function travel(to,automatic=false){
  pause();
  if(reduced.matches&&!automatic){scrollTo(0,to*distance());wake();return}
  if(automatic&&progress>.998){progress=0;scrollTo(0,0)}
  flight={start:progress,to,time:0,duration:automatic?45000*(1-progress):360+Math.abs(progress-to)*600,automatic};
  $('#play').setAttribute('aria-label','Pause journey');
  $('#play path').setAttribute('d','M5 4H10V20H5ZM14 4H19V20H14Z');wake();
}
const next=()=>travel(stops[chapter+1]??0);
const previous=()=>travel(stops[Math.max(0,chapter-1)]);
$('#next').onclick=next;$('#prev').onclick=previous;
$('#advance').onclick=()=>chapter===6?travel(0):next();
$('#play').onclick=()=>flight?pause():travel(1,true);
$('#home').onclick=()=>travel(0);
document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>travel(stops[b.dataset.jump]));
const entries=[
 ['AI-Powered Email Assistant','Python · RAG · LangChain · Ollama · Streamlit',
 'In a test with 10 emails, the assistant cut processing time from roughly 10 minutes to 5 minutes, a 50% reduction.',
 'I built a Streamlit inbox that classifies and prioritises messages, summarises threads and turns email data into charts. When someone asks a question, LangChain retrieves relevant messages by meaning and passes them to a local language model running in Ollama.'],
 ['AI Micro-Learning Assistant','Python · FastAPI · LangGraph · OpenAI API · pytest',
 'Researching a new topic often means comparing sources before deciding what to practise. I built a LangGraph workflow that searches in parallel, checks evidence across sources and turns the findings into a lesson, exercises and a quiz.',
 'I exposed the workflow through FastAPI and separated the model provider from the research logic. I can switch providers without rewriting the workflow, track token usage and latency, and run the same pytest checks across providers.'],
 ['Heart Disease Risk Model','Python · scikit-learn · Streamlit · CI/CD',
 'I trained a model to estimate heart disease risk from structured patient data. I exported the trained model and connected it to a Streamlit interface for predictions.',
 'I set up a CI/CD pipeline for the application. This is a machine learning demonstration for educational use.'],
 ['Split Expenses','Python · Kivy · Google Sheets · Apps Script',
 'I built an Android app for groups sharing expenses. Each group has its own participants and payments. The app calculates who owes whom after a trip or event.',
 'I added local storage, optional cross-device synchronisation and separate group access codes, then packaged it as an Android APK.'],
 ['Mohamed Talha Hussain','AI Engineer · Cambridge, UK'],
 ['Let’s connect','Cambridge, UK',
 'I’m interested in AI, data and software engineering roles in the UK. Message me on LinkedIn or explore my work on GitHub.']
];
entries.push(
 ['The deadline changed','Illustrative inbox','Original message • Tuesday, 09:10 — “Please send the report by Friday at 5 pm.”','Reply • Wednesday, 14:20 — “We’ve moved the deadline to Monday at noon. Please use the new date.”'],
 ['Finding relevant messages','Semantic search','Text embeddings represent the meaning of questions and messages with numbers. Searching for nearby embeddings helps retrieve emails about similar topics.','Both emails mention the same deadline. Meaning alone cannot tell us which date is current. The assistant also needs the order of the messages and the wording of the update.'],
 ['Which answer holds up?','Illustrative comparison','Incomplete answer — “Friday at 5 pm.” This repeats the original request and misses the newer message.','Supported answer — “Monday at noon.” The later reply explicitly changes the deadline.','This example illustrates the review process. It is separate from the ten-email timing test.']
);
const flows=[
 ['Email thread|Select the emails to review. The example in the tour uses fictional messages.','Semantic retrieval|Retrieve the messages closest in meaning to the question.','Local language model|Route the task to a local model for summarisation or reply drafting.','Human review|Check the suggested answer against the original messages.'],
 ['Topic|FastAPI passes the learner’s topic to the LangGraph workflow.','Parallel search|Search branches gather material from multiple sources at the same time.','Evidence check|Compare claims across sources before combining findings into a lesson.','Lesson and quiz|Turn the synthesis into structured explanations, exercises and quiz questions.'],
 ['Structured inputs|Use structured patient data for an educational prediction task.','Data preparation|Prepare the features used by the model.','Saved model|Load the exported scikit-learn model for inference.','Streamlit result|Show the prediction in a Streamlit interface.'],
 ['Group expenses|Add participants and record who paid for each expense.','Individual shares|Allocate each cost to the people sharing it.','Net balances|Compare what each participant paid with their share.','Settlement plan|Show who owes whom and how much.']
];
function diagram(n){
 $('#diagram').hidden=n>3;if(n>3)return;
 const box=$('.stack');box.replaceChildren();
 flows[n].forEach((item,i)=>{
  const [name,description]=item.split('|'),b=document.createElement('button');b.textContent=name;
  b.style.setProperty('--i',i);
  b.onclick=()=>{for(const el of box.children)el.setAttribute('aria-pressed',el===b);
   $('#step').textContent=description};
  box.append(b);
 });box.firstChild.click();
}
function openDetail(n){
 pause();const [title,category,...body]=entries[n];
 $('#detail-title').textContent=title;$('#category').textContent=category;
 $('#body').replaceChildren(...body.map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
 menu.dataset.entry=n;
 $('#cv').hidden=n!==4;
 $('#profiles').hidden=n!==5&&n!==4;diagram(n);menu.showModal();menu.scrollTop=0;
}
document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.project));
$('#experience').onclick=()=>openDetail(4);
$('#contact').onclick=()=>travel(1);
$('#close').onclick=()=>menu.close();
menu.onclick=e=>{if(e.target===menu)menu.close()};
$('input').oninput=e=>{pause();scrollTo(0,e.target.value/1000*distance());wake()};
addEventListener('scroll',wake,{passive:true});
addEventListener('wheel',pause,{passive:true});
addEventListener('touchstart',e=>{if(!e.target.closest('button'))pause()},{passive:true});
document.onkeydown=e=>{
  if(menu.open||e.target.matches('input'))return;
  if(e.key==='ArrowRight')next();
  else if(e.key==='ArrowLeft')previous();
  else if(['ArrowUp','ArrowDown','PageDown','PageUp','Home','End',' '].includes(e.key))pause();
};
let drag;
stage.onpointerdown=e=>{
  if(e.target.closest('button,input,a')||!e.isPrimary)return;
  pause();drag=[e.clientX,e.clientY,scrollY,e.pointerType];stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
  if(drag){
    const a=drag[0]-e.clientX,b=drag[1]-e.clientY;
    if(drag[3]==='mouse'||Math.abs(a)>Math.abs(b)*1.3)
      scrollTo(0,drag[2]+(Math.abs(a)>Math.abs(b)?a*innerHeight/innerWidth:b)*1.6);
  }
  if(!reduced.matches){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;wake()}
};
stage.onpointerup=stage.onpointercancel=stage.onpointerleave=()=>{drag=null;tx=ty=0;wake()};
document.onvisibilitychange=()=>{last=0;if(!document.hidden)wake()};
reduced.onchange=()=>{pause();tx=ty=0;wake()};
// The wind and sustained tones are synthesised locally only after a tap.
let audio,volume,playing=false;
$('#sound').onclick=async()=>{
  if(!audio){
    audio=new AudioContext();volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
    const noise=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const wind=audio.createBufferSource(),filter=audio.createBiquadFilter();
    wind.buffer=noise;wind.loop=true;filter.frequency.value=460;wind.connect(filter).connect(volume);wind.start();
    for(const hz of [110,164.81,220.25,277.18]){
      const tone=audio.createOscillator(),level=audio.createGain();
      tone.frequency.value=hz;level.gain.value=.045;tone.connect(level).connect(volume);tone.start();
    }
  }
  await audio.resume();playing=!playing;
  volume.gain.setTargetAtTime(playing?.16:0,audio.currentTime,.18);
  $('#sound').setAttribute('aria-pressed',playing);
  $('#audioLabel').textContent=playing?'Sound on':'Sound off';
};

// A single reversible timeline controls the camera, geometry, audio and HTML.
const canvas=$('#world'),ctx=canvas.getContext('2d',{alpha:false}),slider=$('input'),symbols=$('#symbols');
let W,H,S,X,Y,small,quality=1.55,frames=0,slow=0,chapter=-1,chip=-1,scrollMax=1;
const art={};
for(const key of ['signal','board','silicon','projects','path','mark']){
 const img=art[key]=new Image();img.onload=wake;img.src=key+'.webp';
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;small=W<760&&H>W;
 S=small?Math.min(W*.98,H*.58):Math.min(W*.525,H*.93);
 X=small?W*.5:W*.746;Y=small?H*.263:H*.49;
 const ratio=Math.min(devicePixelRatio,quality,1900/Math.max(W,H));
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);scrollMax=distance();wake();
}
const mix=(a,b,t)=>a+(b-a)*t;
const fade=(p,a,b,c,d)=>smooth(a,b,p)*(1-smooth(c,d,p));
function path(pts,color,width=1,fill=false){
 ctx.beginPath();ctx.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)ctx.lineTo(...pts[j]);
 if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}else{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
}
function wire(pts,k=1){
 path(pts,'#ff63091c',12*k);path(pts,'#ff791951',5*k);path(pts,'#ffb159',1.6*k);path(pts,'#fff7dd',.64*k);
}
function light(u,v,r){
 const g=ctx.createRadialGradient(u,v,0,u,v,r);
 g.addColorStop(0,'#fffce3');g.addColorStop(.1,'#ffca76');g.addColorStop(.3,'#ff80118c');g.addColorStop(1,'#ff600000');
 ctx.fillStyle=g;ctx.fillRect(u-r,v-r,2*r,2*r);
}
function photo(key,cx,cy,w,alpha){
 const im=art[key];if(alpha<=0||!im.naturalWidth)return;
 const h=w*im.naturalHeight/im.naturalWidth;
 ctx.save();ctx.globalAlpha=alpha;ctx.globalCompositeOperation='screen';
 ctx.drawImage(im,cx-w/2,cy-h/2,w,h);ctx.restore();
}
// Project rows of documents and circuit components along a curved camera path.
function corridor(p,alpha,board){
 if(alpha<=0)return;
 ctx.save();
 const travel=board?(p-.204)*62:(p-.07)*46,near=board?.5:.63;
 const eye=X+S*(Math.sin(travel*.84)*.1+x*.032),base=Y+S*(board?-.14:.01+y*.03);
 const project=(u,v,z)=>[eye+S*u/z,base+S*v/z];
 for(let j=14;j>=0;j--){
  const z=j*1.22+1.05-travel;
  if(z<near||z>11)continue;
  ctx.globalAlpha=alpha*smooth(near,near+.55,z)*(1-smooth(6,11,z));
  if(board){
   for(const sign of [-1,1]){
    const a=sign*(.46+.09*Math.sin(j*73)),b=a+sign*.36,f=.63,h=.14+.26*Math.cos(j*25.6);
    const point=(u,v,d)=>project(u,v,z+d);
    const A=point(a,h,0),B=point(b,h,0),C=point(b,h,.85),D=point(a,h,.85);
    path([A,D,point(a,f,.85),point(a,f,0)],'#392215',1,true);
    path([A,B,point(b,f,0),point(a,f,0)],'#15100e',1,true);
    path([A,B,C,D],'#30271f',1,true);path([B,A,D],'#ce965d',1.1);
    for(let n=0;n<4;n++)path([point(a,h+.17,n*.2),point(a,f,n*.2),point(a-sign*.065,f,n*.2)],'#b6824f',1.4);
   }
  }else{
   const a=(j%2?-.58:.58)+.09*Math.sin(j),b=a+Math.sign(a)*1.02;
   const q=(u,v)=>project(mix(a,b,u),v,z+u*.45);
   const edges=[q(0,-.67),q(1,-.67),q(1,.67),q(0,.67),q(0,-.67)];
   path(edges,'rgba(53,32,20,.86)',1,true);path(edges,'#d99961',.95);
   for(let n=0;n<11;n++){const r=-.51+n*.1;path([q(.08,r),q(n%3?.88:.57,r)],n===6?'#ffac50':'#dfc2a059',n===6?3:1.7)}
  }
 }
 ctx.globalAlpha=alpha;
 const trace=[];
 for(let j=0;j<=40;j++){const z=1/(.06+j*.04);trace.push(project(.12*Math.sin(z+travel),board?.63:.11,z))}
 wire(trace);light(...trace[23],16);ctx.restore();
}
function inference(p,alpha){
 if(alpha<=0)return;
 ctx.save();ctx.globalAlpha=alpha;
 const t=smooth(.39,.46,p),zoom=.87+.16*Math.sin((p-.4)*19);
 const layers=[];
 for(let i=0;i<6;i++){
  const a=i/5-.5,depth=1/(1.05+a*.52+x*a*.18),row=[];
  for(let j=0;j<7;j++){
   const angle=j*2.4+i*1.54,r=.105*Math.sqrt(j/7);
   const u=mix(a*.92+Math.sin(angle)*r,a*.91,t);
   const v=mix(Math.cos(i*2)*.17+Math.cos(angle)*r,(j-3)*.105,t);
   row.push([X+S*(u*zoom*depth+.028*x),Y+S*(v*depth+.022*y)]);
  }
  layers.push(row);
 }
 for(let i=1;i<6;i++)for(let j=0;j<7;j++)for(let k=0;k<7;k+=2)
  path([layers[i-1][j],layers[i][k]],'rgba(255,193,124,'+(.05+.14*t)+')',.72);
 for(const row of layers)for(const [u,v] of row){
   ctx.fillStyle='#f7dcc0';ctx.beginPath();ctx.arc(u,v,S*.005,0,7);ctx.fill();
 }
 const active=layers.map((row,i)=>row[[3,1,4,2,3,3][i]]);wire(active);
 const idx=clamp((p-.345)/.198)*4.999,n=Math.floor(idx);
 light(...active[n].map((v,j)=>mix(v,active[n+1][j],idx-n)),S*.048);ctx.restore();
}
function paint(p){
 ctx.fillStyle='#080706';ctx.fillRect(0,0,W,H);
 const dx=x*9,dy=y*7;
 if(p<.124){
  const f=smooth(.025,.125,p),w=S*(1.8+f*1.25),cx=X-.22*w+dx,cy=Y+.07*w+dy;
  photo('signal',cx,cy,w,1-smooth(.079,.124,p));
  const u=cx-w*.012,v=cy+w*.132;
  ctx.save();ctx.globalAlpha=1-smooth(.06,.115,p);
  const start=small?0:W*.405;
  wire([[start,v],[u,v]],.65);light(mix(start,u,clamp(.8+p*3)),v,11);ctx.restore();
 }
 if(p>.17&&p<.405){
  const a=smooth(.19,.313,p),b=smooth(.278,.389,p);
  photo('board',X+dx-S*.175*a,Y+dy,S*(1.59+a*.65),fade(p,.18,.24,.267,.312));
  photo('silicon',X+dx-S*.23*b,Y+dy,S*(1.65+b*.68),fade(p,.273,.307,.335,.399));
 }
 corridor(p,fade(p,.065,.114,.191,.237),false);
 corridor(p,fade(p,.19,.22,.232,.261)*.96,true);
 inference(p,fade(p,.341,.395,.516,.578));
 if(p>.492&&p<.77){
  const s=smooth(.5,.61,p),w=S*(1.45-.45*s+.29*smooth(.68,.766,p));
  const cy=Y+dy-(small?H*.026:0),cx=X+dx;
  photo('projects',cx,cy,w,fade(p,.504,.579,.688,.759));
  symbols.style.transform='translate3d('+(cx-w*.476)+'px,'+(cy-w*.145)+'px,0)';
  symbols.style.width=w*.952+'px';symbols.style.height=w*.25+'px';
 }
 if(p>.684)photo('path',X+dx,Y+dy-(small?.048*H:0),S*(1.18+.28*(p-.81)),fade(p,.69,.765,.846,.928));
 if(p>.842)photo('mark',X+dx,Y+dy-(small?.015*H:0),S*(1.85-.42*smooth(.85,.99,p)),smooth(.85,.95,p));
}
const cuts=[.112,.22,.424,.54,.73,.886];
function draw(p){
 let i=0;while(i<cuts.length&&p>=cuts[i])i++;
 const f=reduced.matches?stops[i]:p;
 if(chapter!==i){
  chapter=i;$('#num').textContent='0'+(i+1);
  if(playing&&audio&&audio.state==='running'){
   const osc=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime;
   osc.frequency.value=[220,329,440,494,554,659,880][i];g.gain.setValueAtTime(.032,at);g.gain.exponentialRampToValueAtTime(.0001,at+.44);osc.connect(g).connect(audio.destination);osc.start();osc.stop(at+.45);
  }
  symbols.inert=i!==4;
  $('#advance').hidden=i!==0&&i!==6;
  $('#hint').textContent=i===6?'Replay':touch.matches?'Swipe to explore':'Scroll to explore';
 }
 const state=f<.291?0:f<.35?1:2;
 if(chip!==state){
  chip=state;
  $('#chipTitle').textContent=['Across the board','Inside the processor','Finding evidence'][chip];
  $('#chipText').textContent=['Follow the signal from an inbox to the chip that processes the question.','A model represents the question as a list of numbers called an embedding.','Semantic search finds both emails. The dates tell us which one matters.'][chip];
 }
 paint(f);
 panels.forEach((panel,j)=>{
  const a=i!==j?0:reduced.matches?1:Math.min(j?smooth(cuts[j-1],cuts[j-1]+.024,p):1,j===6?1:1-smooth(cuts[j]-.024,cuts[j],p));
  if(panel.inert!==(a<.4))panel.inert=a<.4;
  if(a===0&&panel.style.opacity==='0')return;
  panel.style.opacity=a;
  panel.style.transform='translate3d(0,calc(-50% + '+((1-a)*(p<stops[j]?18:-18))+'px),0)';
 });
 slider.value=Math.round(p*1000);slider.style.setProperty('--done',p*100+'%');
 slider.setAttribute('aria-valuetext',Math.round(p*100)+' percent');
}
function update(now){
 raf=0;
 const delta=last?Math.min(120,now-last):16;last=now;
 if(flight){
  flight.time+=delta;
  const u=clamp(flight.time/flight.duration);
  progress=mix(flight.start,flight.to,flight.automatic?u:smooth(0,1,u));
  scrollTo(0,progress*scrollMax);if(u===1)pause();
 }else progress=clamp(scrollY/scrollMax);
 x+=(tx-x)*.18;y+=(ty-y)*.18;
 const tick=performance.now();draw(progress);
 if(performance.now()-tick>18||(flight&&delta>36))slow++;
 if(++frames===30){if(slow>7&&quality>.9){quality=Math.max(.9,quality-.3);resize()}frames=slow=0}
 if(flight||Math.abs(tx-x)+Math.abs(ty-y)>.008)wake();
}
addEventListener('resize',resize);resize();
