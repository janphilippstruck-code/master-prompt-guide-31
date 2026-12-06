const $=id=>document.getElementById(id);
const svg=$('map'),photos=data.photos,ns='http://www.w3.org/2000/svg';
function put(tag,attr,parent=svg){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attr))el.setAttribute(k,v);parent.append(el);return el}
const points=data.track.map(p=>p.join(',')).join(' ');
if(data.camp)put('polygon',{points:data.camp.map(p=>p.join(',')).join(' '),class:'camp'});
put('polyline',{points,fill:'none',stroke:'#0b1410','stroke-width':12,'stroke-linecap':'round','stroke-linejoin':'round'});
put('polyline',{points,fill:'none',stroke:'#ecba78','stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'});
const [sx,sy]=data.start;
put('path',{d:`M ${sx} ${sy-9} l 9 9 -9 9 -9 -9 z`,fill:'#f6f7ed',stroke:'#264035','stroke-width':2});
const campLabel=put('text',{x:sx<590?sx+14:sx-14,y:sy-13,fill:'#fff6e8','font-size':18,'font-weight':780,'text-anchor':sx<590?'start':'end','paint-order':'stroke',stroke:'#172b20','stroke-width':3});campLabel.textContent='Start/Ziel';
const stopNodes=[];
const groups=[];
for(const [i,p] of photos.entries()){
 const g=groups.at(-1),delta=g?Math.hypot(p.xy[0]-g.anchor.xy[0],p.xy[1]-g.anchor.xy[1]):Infinity;
 if(g&&(p.d-g.anchor.d<350||delta<35)&&p.d-g.anchor.d<700){g.indices.push(i)}else{groups.push({anchor:p,indices:[i]})}
}
const position=[];
for(const [j,g] of groups.entries()){
 const mid=g.indices[Math.floor((g.indices.length-1)/2)],p=photos[mid]; let [x,y]=p.xy;
 const collision=(a,b)=>position.some(q=>Math.hypot(q[0]-a,q[1]-b)<34)||Math.hypot(a-sx,b-sy)<21;
 if(collision(x,y)){for(let r=23;r<=83&&collision(x,y);r+=12){for(let q=0;q<8;q++){const a=p.xy[0]+Math.cos(q*Math.PI/4)*r,b=p.xy[1]+Math.sin(q*Math.PI/4)*r;if(a>21&&a<739&&b>21&&b<529&&!collision(a,b)){[x,y]=[a,b];break}}}}
 position.push([x,y]);if(x!==p.xy[0]||y!==p.xy[1])put('line',{x1:p.xy[0],y1:p.xy[1],x2:x,y2:y,stroke:'#ffe1ad','stroke-width':2});
 const stop=put('g',{class:'stop',tabindex:0,role:'button','aria-label':`Fotostopp ${j+1}, ${g.indices.length} ${g.indices.length===1?"Bild":"Bilder"}`,'aria-pressed':'false',transform:`translate(${x} ${y})`});put('circle',{r:24,fill:'transparent'},stop);put('circle',{class:'spot',r:15},stop);put('text',{'text-anchor':'middle',y:5},stop).textContent=String(j+1);
 const select=()=>show(g.indices[0]);stop.addEventListener('click',select);stop.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();select()}});stopNodes.push(stop);
}
let current=0; const fmt=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
const slider=$('slider');slider.max=String(photos.length-1);
function show(index){
 current=Math.max(0,Math.min(photos.length-1,index));const p=photos[current];if(!p)return;
 const group=groups.findIndex(g=>g.indices.includes(current));stopNodes.forEach((s,i)=>s.setAttribute('aria-pressed',String(i===group)));
 $('photo').src='/streckenkarte/'+p.file;$('counter').textContent=`Foto ${current+1} von ${photos.length}`;$('distance').textContent=`ca. km ${fmt.format(p.d/1000)}`;
 $('status').textContent=`Fotostopp ${group+1} von ${groups.length} · Originalaufnahme vom Streckencheck`;
 slider.value=String(current);slider.setAttribute('aria-valuetext',`Foto ${current+1} bei Kilometer ${fmt.format(p.d/1000)}`);
 $('prev').disabled=current===0;$('next').disabled=current===photos.length-1;
}
$('prev').onclick=()=>show(current-1);$('next').onclick=()=>show(current+1);slider.oninput=()=>show(Number(slider.value));$('enlarge').onclick=()=>{if(photos[current]){$('full').src='/streckenkarte/'+photos[current].file;$('detail').showModal()}};$('close').onclick=()=>$('detail').close();
show(0);
