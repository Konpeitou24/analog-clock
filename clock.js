/*! analog-clock : <analog-clock theme="neon" mode="dark" motion="tick"></analog-clock> */
(()=>{
'use strict';
const ClockTheme=Object.freeze({NEON:'neon',CLASSIC:'classic',MINIMAL:'minimal',STEAMPUNK:'steampunk',SAKURA:'sakura',FLUENT:'fluent',FLAT:'flat',MATERIAL:'material'});
const ClockMode=Object.freeze({LIGHT:'light',DARK:'dark'});
const ClockWobble=Object.freeze({NONE:0,SOFT:0.5,NORMAL:1,WILD:2.5});
// おすすめのメインの色（color 属性に渡す）
const ClockColor=Object.freeze({OCEAN:'#1e88e5',SKY:'#29b6d8',EMERALD:'#1abc9c',LEAF:'#5a9e47',SUNSET:'#ff8a3d',CORAL:'#ef5b5b',SAKURA:'#ec6a94',GRAPE:'#8e5bb5',GOLD:'#c9a227',SLATE:'#546e7a'});
// 指定値をばねの強さに変換する倍率（小さいほど全体がおとなしい）
const WOBBLE_SCALE=0.4;
// 光源の位置（light 属性に渡す）。中心が 0,0、右と下がプラス、±1 が盤面の端
const ClockLight=Object.freeze({TOP_LEFT:'-0.7,-0.7',TOP:'0,-1',TOP_RIGHT:'0.7,-0.7',LEFT:'-1,0',CENTER:'0,0',RIGHT:'1,0',BOTTOM_LEFT:'-0.7,0.7',BOTTOM:'0,1',BOTTOM_RIGHT:'0.7,0.7'});
// "x,y" を盤面の座標にする。不正な値は左上
function parseLight(v){
  const n=(v||'').split(',').map(t=>t.trim()===''?NaN:Number(t));
  const [x,y]=n.length===2&&n.every(Number.isFinite)?n:ClockLight.TOP_LEFT.split(',').map(Number);
  const c=q=>Math.max(-5,Math.min(5,q))*200;
  return {x:c(x),y:c(y)};
}
const ClockMotion=Object.freeze({TICK:'tick',SWEEP:'sweep'});

// face/edge: 盤面の中心と外側, rim: 枠, ink: 目盛りと数字, hour/min/sec: 針
const P=(face,edge,rim,ink,hour,min,sec,gears)=>({face,edge,rim,ink,hour,min,sec,gears});
// num: 文字盤, hands: 針の形, shadow: 針の影の濃さ, base: mode 未指定のとき
const STYLES={
  neon:{num:'roman',glow:true,font:'Georgia,serif',base:'dark',
    light:P('#ffffff','#dbe6f7',['#ffffff','#8f9db8'],'#17233f','#17233f','#3d4f78','#007f99','#5a6f9e'),
    dark:P('#4a5f96','#141d38',['#f4f7ff','#3b465e'],'#dbe7ff','#e8efff','#aebfe4','#3ff0ff','#8fa6d8')},
  classic:{num:'arabic',font:'Georgia,serif',base:'light',
    light:P('#fffdf6','#e9e0c8',['#f7d98a','#7a5a1c'],'#2b2418','#1d1a14','#1d1a14','#b3261e'),
    dark:P('#2d2a24','#121110',['#f7d98a','#6b4d14'],'#f1e6c8','#f1e6c8','#f1e6c8','#ff6b5e')},
  minimal:{num:'none',font:'sans-serif',base:'light',
    light:P('#ffffff','#f1f1f3',['#d9d9de','#d9d9de'],'#111111','#111111','#111111','#ff5a1f'),
    dark:P('#1c1c1f','#111113',['#3a3a40','#3a3a40'],'#f2f2f2','#f2f2f2','#f2f2f2','#ff7a45')},
  // metal: 金属仕上げ。rim=外枠の地金, ring=文字盤リングの地金, face/edge=中央の鉄板, gears=歯車の地金
  // metal: 金属仕上げ。rim=外枠の地金, ring=文字盤リング, face/edge=中央の地板, gears=歯車の地金
  steampunk:{num:'roman',font:"'Times New Roman',Georgia,serif",base:'dark',metal:true,hands:'breguet',shadow:.5,
    // frost: 針と機械の間の磨りガラス, edgeLine: 針の縁取り
    light:{...P('#6d665a','#35302a',['#9a8358','#9a8358'],'#2b2318','#101a33','#101a33','#c2200f',['#a89060','#8d6248','#8b8d8c']),ring:'#cfc6b0',frost:['#ffffff',.3],edgeLine:'#fff6da'},
    dark:{...P('#1c1711','#060504',['#5e4a2f','#5e4a2f'],'#d8c393','#101a33','#101a33','#d92a0c',['#7d653e','#6b432f','#55585a']),ring:'#2a2218',frost:['#e6e2d8',.27],edgeLine:'#fff0c4'}},
  sakura:{num:'dots',font:'sans-serif',base:'light',
    light:P('#fff5f8','#ffd3e0',['#ffc1d5','#c2577c'],'#7a2e4b','#7a2e4b','#a8446a','#ff4f87'),
    dark:P('#4a2236','#1f0d17',['#ff9dbd','#6d2644'],'#ffd9e5','#ffd9e5','#ff9dbd','#ff5f95')},
  fluent:{num:'quarter',acrylic:true,hands:'round',shadow:.18,font:"'Segoe UI Variable','Segoe UI',sans-serif",base:'light',
    light:P('#ffffff','#eef3fa',['#ffffff','#cfd8e6'],'#1b1b1b','#1b1b1b','#424242','#0078d4'),
    dark:P('#343434','#242424',['#5a5a5a','#2e2e2e'],'#ffffff','#ffffff','#cfcfcf','#60cdff')},
  flat:{num:'long',hands:'flat',shadow:.13,font:'sans-serif',base:'light',
    // bg: 外側の面, long: ロングシャドウ（背景の濃い色）
    light:{...P('#ffffff','#ffffff',['#1abc9c','#1abc9c'],'#34495e','#34495e','#34495e','#e74c3c'),long:'#16a085'},
    dark:{...P('#22303f','#22303f',['#8e5bb5','#8e5bb5'],'#ecf0f1','#ecf0f1','#ecf0f1','#f1c40f'),long:'#6c3f91'}},
  material:{num:'arabic',hands:'round',shadow:.25,knob:true,font:'Roboto,sans-serif',base:'light',
    light:P('#f3edf7','#f3edf7',['#e8def8','#e8def8'],'#1d1b20','#6750a4','#625b71','#b3261e'),
    dark:P('#2b2930','#2b2930',['#4a4458','#4a4458'],'#e6e0e9','#d0bcff','#ccc2dc','#f2b8b5')}
};
const ROMAN=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];

// "#abc" か "#aabbcc" だけを受け付ける
function parseHex(v){
  const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((v||'').trim());
  if(!m)return null;
  const h=m[1].length===3?m[1].replace(/./g,'$&$&'):m[1];
  return '#'+h.toLowerCase();
}
// a と b を混ぜる。t は b の割合
function mix(a,b,t){
  return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
}
// 指定されたメインの色をテーマに当てはめる（枠・差し色を中心に置き換える）
function recolor(name,c,col){
  const out={...c,sec:col,rim:[mix(col,'#ffffff',.4),mix(col,'#000000',.35)]};
  if(c.gears)out.gears=col;
  if(c.metal){const m=mix(col,'#6e675c',.4);out.rim=[m,m];out.ring=c.ink==='#d8c393'?mix(col,'#000000',.78):mix(col,'#cfc8b8',.72);out.gears=[m,mix(m,'#000000',.2),mix(m,'#ffffff',.2)]}
  if(name===ClockTheme.MINIMAL)out.rim=[col,col];
  if(name===ClockTheme.FLAT){out.rim=[col,col];out.long=mix(col,'#000000',.2)}
  if(name===ClockTheme.MATERIAL){const r=mix(col,c.face,.6);out.rim=[r,r];out.hour=col}
  return out;
}
function gear(x,y,r,n,dir=1){
  let d='';
  for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,q=(i%4<2)?r:r-7;d+=(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}
  let spoke='';for(let i=0;i<5;i++)spoke+=`<line y1="${-r*.25}" y2="${9-r}" stroke-width="4" transform="rotate(${i*72})"/>`;
  return `<g transform="translate(${x} ${y})"><g class="gear" data-n="${n}" data-d="${dir}"><path d="${d}Z"/><circle r="${r*.25}"/>${spoke}</g></g>`;
}
// くすんだ金属。明暗の差は小さめにする
function metal(id,base,x2=1,y2=1){
  const stops=[[0,mix(base,'#fff4dc',.42)],[.3,base],[.55,mix(base,'#000000',.38)],[.75,mix(base,'#fff4dc',.16)],[1,mix(base,'#000000',.45)]]
    .map(([o,col])=>`<stop offset="${o}" stop-color="${col}"/>`).join('');
  return `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops}</linearGradient>`;
}
// 旋盤の削り跡と細かなくすみ。一度だけ描いて使い回す
let grainUrl;
function grain(){
  if(grainUrl)return grainUrl;
  const cv=document.createElement('canvas');cv.width=cv.height=512;
  const g=cv.getContext('2d');
  for(let r=2;r<256;r+=1.4){
    g.strokeStyle=Math.random()<.5?`rgba(255,240,210,${Math.random()*.16})`:`rgba(0,0,0,${Math.random()*.2})`;
    g.beginPath();g.arc(256,256,r,0,Math.PI*2);g.stroke();
  }
  for(let i=0;i<9000;i++){
    g.fillStyle=Math.random()<.35?'rgba(255,240,210,.14)':'rgba(30,18,6,.22)';
    g.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*1.5,1+Math.random()*1.5);
  }
  return grainUrl=cv.toDataURL();
}
// 磨いた金属の面：放射状の反射＋旋盤の細い削り跡。色ごとに一度だけ描く
const faces=new Map();
function metalFace(base){
  if(faces.has(base))return faces.get(base);
  const cv=document.createElement('canvas');cv.width=cv.height=384;
  const g=cv.getContext('2d'),c=192;
  const hi=t=>mix(base,'#fff1cf',t),lo=t=>mix(base,'#000000',t);
  // 研磨面：暗い帯と白く飛ぶ反射を鋭く切り替える
  const sheen=g.createConicGradient(-2.3,c,c);
  [[0,'#ffffff'],[.035,hi(.55)],[.09,lo(.2)],[.17,lo(.68)],[.29,lo(.15)],[.39,hi(.35)],[.45,hi(.92)],[.5,'#ffffff'],[.555,hi(.45)],[.64,lo(.45)],[.73,lo(.72)],[.84,lo(.1)],[.93,hi(.6)],[1,'#ffffff']]
    .forEach(([o,col])=>sheen.addColorStop(o,col));
  g.fillStyle=sheen;g.fillRect(0,0,384,384);
  const ring=(r,w,style,from=0,to=Math.PI*2)=>{g.strokeStyle=style;g.lineWidth=w;g.beginPath();g.arc(c,c,r,from,to);g.stroke()};
  // 細かい刃の送り跡
  for(let r=3;r<c;r+=2.4){
    ring(r,1.1,`rgba(20,10,0,${.16+Math.random()*.22})`);
    ring(r+1.1,.9,`rgba(255,248,225,${.08+Math.random()*.24})`);
  }
  // 段差になった深い切削溝（暗い線の隣に光る縁）
  for(const k of [.3,.52,.74,.88]){ring(c*k,3,'rgba(15,8,0,.6)');ring(c*k+3,1.6,'rgba(255,250,230,.75)')}
  // 途中で切れる引っかき傷
  for(let i=0;i<240;i++){
    const from=Math.random()*Math.PI*2;
    ring(Math.random()*c,.8,Math.random()<.5?'rgba(255,250,232,.5)':'rgba(10,5,0,.4)',from,from+.1+Math.random()*.7);
  }
  faces.set(base,cv);
  return faces.get(base);
}
// ---- 機械部分（canvas に描く。歯車を軽く滑らかに回すため） ----
// 1秒に進む歯の数。1枚分ちょうどだと止まって見えるので半端にする
const TEETH_PER_TICK=.4, ZOOM=1.17;
function newCanvas(size){const cv=document.createElement('canvas');cv.width=cv.height=size;return cv}
// 歯車の形。kind: curve=曲がり腕 / spoke=直線の腕 / escape=ガンギ車 / holes=穴あき / pinion=小歯車
function gearShape(r,n,kind){
  const body=new Path2D(),spokes=[],step=Math.PI*2/n;
  for(let i=0;i<n;i++){
    const a=i*step;
    const pts=kind==='escape'?[[a,r*.7],[a+step*.55,r],[a+step*.68,r],[a+step*.5,r*.7]]:[[a,r-5],[a+step*.18,r],[a+step*.42,r],[a+step*.6,r-5]];
    pts.forEach(([t,q],j)=>body[i||j?'lineTo':'moveTo'](Math.cos(t)*q,Math.sin(t)*q));
  }
  body.closePath();
  const hole=(x,y,q)=>{body.moveTo(x+q,y);body.arc(x,y,q,0,Math.PI*2)};
  if(kind==='holes')for(let i=0;i<6;i++)hole(Math.cos(i*Math.PI/3)*r*.52,Math.sin(i*Math.PI/3)*r*.52,r*.17);
  else if(kind!=='pinion'){
    const inner=kind==='escape'?r*.56:r-10;
    hole(0,0,inner);
    const arm=new Path2D(kind==='curve'
      ?`M-4 0Q${-r*.34} ${-r*.5} -2 ${-inner-1}L4 ${-inner-1}Q${-r*.2} ${-r*.5} 4 0Z`
      :`M-2 0L-1.2 ${-inner-1}H1.2L2 0Z`);
    for(let i=0;i<5;i++)spokes.push([arm,i*Math.PI*.4]);
    const hub=new Path2D();hub.arc(0,0,r*.17,0,Math.PI*2);spokes.push([hub,0]);
  }
  return {body,spokes};
}
function silhouette(shape,half,k,color){
  const cv=newCanvas(half*2),g=cv.getContext('2d');
  g.translate(half,half);g.scale(k,k);g.fillStyle=color;g.fill(shape.body,'evenodd');
  for(const [path,a] of shape.spokes){g.save();g.rotate(a);g.fill(path);g.restore()}
  return cv;
}
function gearList(c){
  const [a,b,d]=c.gears,dim=col=>mix(col,'#000000',.3),colors=[a,b,d];
  // [x, y, 半径, 歯数, 向き, 形]
  const back=[[-66,-14,30,21,1,'spoke'],[-6,-62,28,20,1,'spoke'],[2,66,34,24,-1,'spoke'],[-68,52,24,17,1,'holes'],
    [72,6,28,20,1,'spoke'],[62,-56,22,16,1,'holes'],[68,54,20,14,-1,'spoke'],[4,-8,40,28,-1,'holes'],[-72,-52,20,14,-1,'pinion'],[34,80,18,13,1,'pinion']]
    .map((g,i)=>[...g,dim(colors[(i+1)%3])]);
  const main=[[-36,30,58,40,1,'curve'],[44,-31,27,15,-1,'escape'],[-33,-54,30,21,-1,'holes'],[22,-64,18,12,1,'holes']]
    .map((g,i)=>[...g,colors[i%3]]);
  const small=[[-36,30,17,12,1],[44,-31,11,8,-1],[-33,-54,12,9,-1],[-1,-30,17,12,1],[6,44,19,13,-1],[72,30,14,10,-1],[-74,18,15,11,-1]]
    .map((g,i)=>[...g,'pinion',i%2?a:d]);
  return [...back,...main,...small];
}
function disc(g,x,y,r,stops){
  const f=g.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);
  stops.forEach((col,i)=>f.addColorStop(i/(stops.length-1),col));
  g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
}
function buildMechanism(canvas,c,px){
  canvas.width=canvas.height=px;
  const k=px/400, z=k*ZOOM, brass=[mix(c.rim[0],'#fff4dc',.55),c.rim[0],mix(c.rim[0],'#000000',.6)];
  // 動かない地板（丸い磨き模様とネジ）
  const base=newCanvas(px),g=base.getContext('2d');
  g.translate(px/2,px/2);g.scale(k,k);
  g.beginPath();g.arc(0,0,123,0,Math.PI*2);g.clip();
  disc(g,0,0,140,[c.face,c.edge]);
  for(let y=-132;y<=132;y+=18)for(let x=-132+(Math.abs(y/18)%2)*9;x<=132;x+=18)
    disc(g,x,y,12,['rgba(255,240,215,.08)','rgba(255,240,215,.02)','rgba(0,0,0,.10)']);
  [[-52,-72],[30,-84],[88,-24],[86,36],[46,84],[-34,84],[-86,30],[-90,-30],[24,18],[-14,70]]
    .forEach(([x,y])=>disc(g,x*ZOOM,y*ZOOM,3.6,brass));
  const gears=gearList(c).map(([x,y,r,n,d,kind,color])=>{
    const shape=gearShape(r,n,kind),half=Math.ceil((r+2)*z);
    return {x:x*ZOOM,y:y*ZOOM,r,n,d,half,scratch:newCanvas(half*2),face:metalFace(color),
      shadow:silhouette(shape,half,z,'#000'),side:silhouette(shape,half,z,mix(color,'#000000',.68)),
      light:silhouette(shape,half,z,mix(color,'#fff1cf',.62))};
  });
  return {px,k,base,gears,brass,g2:c.gears[2]};
}
// beat: 秒針に合わせて進む値（カチカチなら秒ごとに跳ねる）, time: テンプ用の時刻
function drawMechanism(canvas,m,beat,time){
  const g=canvas.getContext('2d'),{px,k,brass}=m;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);g.drawImage(m.base,0,0);
  const put=(img,x,y,a,half)=>{g.setTransform(1,0,0,1,px/2+x*k,px/2+y*k);g.rotate(a);g.drawImage(img,-half,-half)};
  for(const w of m.gears){
    const a=w.d*((beat*TEETH_PER_TICK/w.n)%1)*Math.PI*2,h=w.half;
    g.globalAlpha=.45;put(w.shadow,w.x+4,w.y+6,a,h);g.globalAlpha=1;
    put(w.side,w.x+1.4,w.y+2.2,a,h);put(w.light,w.x-.7,w.y-1,a,h);
    // 表面：歯車の形は回し、反射の向きは固定する
    const s=w.scratch.getContext('2d');
    s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-over';s.clearRect(0,0,h*2,h*2);
    s.translate(h,h);s.rotate(a);s.drawImage(w.light,-h,-h);
    s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-in';s.drawImage(w.face,0,0,h*2,h*2);
    put(w.scratch,w.x,w.y,0,h);
    g.setTransform(k,0,0,k,px/2,px/2);
    disc(g,w.x,w.y,Math.max(4,w.r*.14),brass);
    disc(g,w.x,w.y,Math.max(2.4,w.r*.08),['#ffb3bd','#b3263c','#3d0710']);
  }
  // アンクル、テンプ、ひげゼンマイ
  const sw=Math.sin((time%1)*Math.PI*4);
  g.setTransform(k,0,0,k,px/2,px/2);g.translate(44*ZOOM,4*ZOOM);g.scale(ZOOM,ZOOM);
  g.rotate(Math.cos(beat*Math.PI)*.19); // アンクルは秒ごとに左右へ切り替わる
  g.fillStyle=m.g2;g.fill(new Path2D('M-3 16L-2 -6L-13 -17L-10 -22L0 -12L10 -22L13 -17L2 -6L3 16L7 22L4 24L0 19L-4 24L-7 22Z'));
  disc(g,0,0,3,['#ffb3bd','#7d1f2c']);
  g.setTransform(k,0,0,k,px/2,px/2);g.translate(40*ZOOM,45*ZOOM);g.scale(.62*ZOOM,.62*ZOOM);
  g.save();g.rotate(sw*2.3);g.strokeStyle=brass[1];g.lineWidth=6;g.beginPath();g.arc(0,0,33,0,Math.PI*2);g.moveTo(-31,0);g.lineTo(31,0);g.stroke();g.restore();
  g.save();g.rotate(sw*.44);g.scale(1+sw*.08,1+sw*.08);g.strokeStyle='rgba(157,180,224,.3)';g.lineWidth=.9;g.beginPath();
  for(let i=1;i<=150;i++){const t=i*.17,q=3+i*.12;g.lineTo(Math.cos(t)*q,Math.sin(t)*q)}
  g.stroke();g.restore();
  disc(g,0,0,6,brass);disc(g,0,0,3,['#ffb3bd','#7d1f2c']);
}
function metalParts(c){
  const screw=(a,r)=>`<g transform="rotate(${a}) translate(0 ${-r})"><circle r="4.5" fill="url(#brass)" stroke="#120c06" stroke-width=".8"/><line x1="-3.4" x2="3.4" stroke="#120c06" stroke-width="1.2" transform="rotate(${a*1.7})"/></g>`;
  const line=(r,w,col,o=1)=>`<circle r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${o}"/>`;
  return {
    defs:metal('brass',c.rim[0])+
      `<clipPath id="inner"><circle r="121"/></clipPath><clipPath id="ringclip"><path clip-rule="evenodd" d="M-163 0a163 163 0 1 0 326 0a163 163 0 1 0-326 0ZM-121 0a121 121 0 1 0 242 0a121 121 0 1 0-242 0Z"/></clipPath>
       <radialGradient id="deep"><stop offset=".76" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
       <radialGradient id="shade"><stop offset=".62" stop-color="#3a2608" stop-opacity="0"/><stop offset="1" stop-color="#1a0f02" stop-opacity=".55"/></radialGradient>`,
    // 中央（半径121まで）は塗らず、下の canvas を見せる。その上に白い磨りガラス
    plate:`${line(185,10,'url(#brass)')}<g transform="rotate(180)">${line(171.5,17,'url(#brass)')}</g>${line(166.5,7,'url(#brass)')}
      <circle r="121" fill="${c.frost[0]}" opacity="${c.frost[1]}"/>
      <image href="${grain()}" x="-125" y="-125" width="250" height="250" opacity=".25" clip-path="url(#inner)"/>
      <circle r="121" fill="url(#deep)"/>
      ${line(142,42,c.ring)}
      <image href="${grain()}" x="-190" y="-190" width="380" height="380" opacity=".8" clip-path="url(#ringclip)"/>
      <circle r="163" fill="url(#shade)" clip-path="url(#ringclip)"/>
      ${line(121,4,'url(#brass)')}${line(118.5,1.5,'#000',.6)}${line(163,2.5,'#000',.6)}
      ${[45,135,225,315].map(a=>screw(a,176)).join('')}`
  };
}
// Fluent：すりガラスの角丸カード。飾りは足さず、ぼけと細い縁 1 本だけで見せる
function acrylicPlate(c){
  const dark=c.ink>'#888888';
  const card='x="-172" y="-172" width="344" height="344" rx="56"';
  return {defs:`<linearGradient id="edge" class="lit" gradientUnits="userSpaceOnUse" x1="-210" y1="0" x2="210" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="${dark?.3:.9}"/><stop offset=".5" stop-color="#fff" stop-opacity="${dark?.08:.35}"/><stop offset="1" stop-color="#fff" stop-opacity="${dark?.24:.55}"/></linearGradient>
      <linearGradient id="depth" class="lit" gradientUnits="userSpaceOnUse" x1="-210" y1="0" x2="210" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="${dark?.1:.95}"/><stop offset=".45" stop-color="#fff" stop-opacity="${dark?.01:.25}"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="${dark?'#fff':'#000'}" stop-opacity="${dark?.1:.26}"/></linearGradient>
      <linearGradient id="side" class="lit" gradientUnits="userSpaceOnUse" x1="-210" y1="0" x2="210" y2="0"><stop offset=".4" stop-color="#fff" stop-opacity="${dark?.02:.5}"/><stop offset="1" stop-color="${dark?'#8b93a8':'#5b6478'}" stop-opacity="${dark?.3:.55}"/></linearGradient>
      <clipPath id="incard"><rect ${card}/></clipPath>
      <mask id="outcard" maskUnits="userSpaceOnUse" x="-200" y="-200" width="400" height="400"><rect x="-200" y="-200" width="400" height="400" fill="#fff"/><rect ${card} fill="#000"/></mask>`,
    plate:`<g mask="url(#outcard)"><g class="thick"><rect ${card} fill="url(#side)"/></g></g>
      <rect ${card} fill="${dark?'#1c1d22':'#ffffff'}" opacity="${dark?.6:.3}"/>
      <g clip-path="url(#incard)"><rect ${card} fill="none" stroke="url(#depth)" stroke-width="16" opacity=".75"/></g>
      <rect x="-164" y="-164" width="328" height="328" rx="48" fill="none" stroke="url(#edge)" stroke-width=".9" opacity=".3"/>
      <rect ${card} fill="none" stroke="url(#edge)" stroke-width="1.2"/>`};
}
function markup(c){
  let marks='';
  const soft=c.shadow??.35;
  const steel=c.metal?metalParts(c):null;
  const glass=c.acrylic?acrylicPlate(c):null;
  for(let i=0;i<60;i++){
    const big=i%5===0;
    if(c.num==='dots')marks+=`<circle cy="-154" r="${big?4:1.4}" fill="${c.ink}" transform="rotate(${i*6})"/>`;
    else if(c.num==='long'){if(i%15===0)marks+=`<rect x="-2.5" y="-162" width="5" height="24" rx="2.5" fill="${c.ink}" transform="rotate(${i*6})"/>`;else if(big)marks+=`<circle cy="-150" r="3" fill="${c.ink}" opacity=".35" transform="rotate(${i*6})"/>`}
    else if(c.num==='quarter'){if(big)marks+=`<line y1="-156" y2="${i%15?-148:-138}" stroke="${c.ink}" stroke-width="${i%15?3:6}" stroke-linecap="round" transform="rotate(${i*6})"/>`}
    else if(c.metal)marks+=`<line y1="-161" y2="${big?-150:-155}" stroke="${c.ink}" stroke-width="${big?2.2:.7}" transform="rotate(${i*6})"/>`;
    else if(c.num!=='none'||big)marks+=`<line y1="-160" y2="${big?-144:-153}" stroke="${c.ink}" stroke-width="${big?3:1}" transform="rotate(${i*6})"/>`;
  }
  if(c.num==='roman'||c.num==='arabic')for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    marks+=`<text x="${Math.sin(a)*(c.metal?139:122)}" y="${-Math.cos(a)*(c.metal?139:122)}" font-size="${c.metal?19:20}" fill="${c.ink}" text-anchor="middle" dominant-baseline="central" font-family="${c.font}">${c.num==='roman'?ROMAN[i]:i||12}</text>`;
  }
  const ring=(y,r,q)=>`M${-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0ZM${-q} ${y}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0Z`;
  const SHAPES={
    // 針先に丸い輪が付く、古典的な懐中時計の針
    breguet:['M-6 24L-4 -52H4L6 24Z'+ring(-66,15,8)+'M-4.5 -80L0 -106L4.5 -80Z','M-4.5 30L-2.8 -102H2.8L4.5 30Z'+ring(-112,11,5.5)+'M-3.2 -122L0 -152L3.2 -122Z'],
    flat:['M-4.5 0V-96A4.5 4.5 0 0 1 4.5 -96V0A4.5 4.5 0 0 1 -4.5 0Z','M-2.5 0V-144A2.5 2.5 0 0 1 2.5 -144V0A2.5 2.5 0 0 1 -2.5 0Z'],
    pointed:['M-6 18L-4 -78L0 -94L4 -78L6 18Z','M-4 24L-2.5 -122L0 -138L2.5 -122L4 24Z'],
    round:['M-6 0V-88A6 6 0 0 1 6 -88V0A6 6 0 0 1 -6 0Z','M-4 0V-132A4 4 0 0 1 4 -132V0A4 4 0 0 1 -4 0Z'],
    block:['M-7 20V-92H7V20Z','M-4.5 26V-136H4.5V26Z']};
  const [H,M]=SHAPES[c.hands||'pointed'];
  const glow=c.glow?`style="filter:drop-shadow(0 0 4px ${c.sec})"`:'';
  return `<style>:host{display:block;width:100%;aspect-ratio:1}:host{position:relative;container-type:inline-size;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}svg{display:block;width:100%;height:100%;position:relative}canvas{position:absolute;inset:0;width:100%;height:100%;filter:blur(.18cqw)}</style>
${steel?'<canvas></canvas>':''}${glass?'<div style="position:absolute;inset:7%;border-radius:16.3%;backdrop-filter:blur(7cqw) saturate(1.6);-webkit-backdrop-filter:blur(7cqw) saturate(1.6)"></div>':''}
<svg viewBox="-200 -200 400 400" role="img" aria-label="アナログ時計">
<defs>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.rim[0]}"/><stop offset="1" stop-color="${c.rim[1]}"/></linearGradient>
<radialGradient id="face"><stop offset="0" stop-color="${c.face}"/><stop offset="1" stop-color="${c.edge}"/></radialGradient>
<filter id="blur" x="-200" y="-200" width="400" height="400" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="1.1"/></filter>
${steel?steel.defs:metal('unused','#888888')}
${glass?glass.defs:''}
</defs>
${steel?steel.plate:glass?glass.plate:c.long?`<clipPath id="round"><circle r="190"/></clipPath><circle r="190" fill="url(#rim)"/><g clip-path="url(#round)"><rect x="-176" width="352" height="320" class="long" fill="${c.long}" transform="rotate(-45)"/></g><circle r="176" fill="url(#face)"/>`:`<circle r="190" fill="url(#rim)"/><circle r="174" fill="url(#face)"/>`}
${c.gears&&!steel?`<g fill="none" stroke="${c.gears}" stroke-width="2" opacity=".35">${gear(-38,44,58,24)}${gear(41,44,28,11,-1)}${gear(53,-10,36,15)}</g>`:''}
${marks}
<g ${c.long?'':'filter="url(#blur)"'} opacity="${soft}" fill="#000"><path class="hs" fill-rule="evenodd" d="${H}" ${steel?'stroke="#000" stroke-width="1.8" stroke-linejoin="round"':''}/><path class="ms" fill-rule="evenodd" d="${M}" ${steel?'stroke="#000" stroke-width="1.8" stroke-linejoin="round"':''}/><g class="ss"><path class="sec" fill="none" stroke="#000" stroke-width="${steel?3.4:2}" stroke-linecap="round"/><circle cy="30" r="5"/>${c.knob?'<circle class="knob" cy="-112" r="9"/>':''}</g><circle class="cs" r="9"/></g>
<path class="h" fill-rule="evenodd" d="${H}" fill="${c.hour}" ${steel?`stroke="${c.edgeLine}" stroke-width="1.8" stroke-linejoin="round"`:''}/><path class="m" fill-rule="evenodd" d="${M}" fill="${c.min}" ${steel?`stroke="${c.edgeLine}" stroke-width="1.8" stroke-linejoin="round"`:''}/>
<g class="s" ${glow}><path class="sec" fill="none" stroke="${c.sec}" stroke-width="${steel?3.4:2}" stroke-linecap="round"/><circle cy="30" r="5" fill="${c.sec}"/>${c.knob?`<circle class="knob" cy="-112" r="9" fill="${c.sec}"/>`:''}</g>
<circle r="9" fill="url(#${steel?'brass':'rim'})"/><circle r="3" fill="${c.sec}"/>
${steel?'<path d="M-160 -20A161 161 0 0 1 60 -150Q-60 -110 -160 -20Z" fill="#fff" opacity=".09"/><path d="M135 88A161 161 0 0 1 40 156Q105 125 135 88Z" fill="#fff" opacity=".06"/>':''}
</svg>`;
}
function spring(o,target,freq,damp,dt,wobble){
  if(wobble<=0){o.a=target;o.v=0;return}
  damp=Math.min(1,Math.max(.02,damp/wobble));
  const w=2*Math.PI*freq,diff=((target-o.a)%360+540)%360-180;
  o.v+=(w*w*diff-2*damp*w*o.v)*dt;o.a+=o.v*dt;
}

class AnalogClock extends HTMLElement{
  static observedAttributes=['theme','mode','color','light','opacity','passthrough','float','size'];
  constructor(){super();this.attachShadow({mode:'open'});this.light=parseLight(null)}
  connectedCallback(){this.light=parseLight(this.getAttribute('light'));this.build();this.last=performance.now();this.frame=requestAnimationFrame(t=>this.draw(t))}
  disconnectedCallback(){cancelAnimationFrame(this.frame)}
  attributeChangedCallback(name){
    if(name==='light')this.light=parseLight(this.getAttribute('light')); // 光源だけなら作り直さない
    else if(['opacity','passthrough','float','size'].includes(name))this.options(); // 重ね方の指定も作り直さない
    else if(this.isConnected)this.build();
  }
  // 透明度・クリックの通過・浮かせて重ねる指定
  options(){
    const style=this.shadowRoot.querySelector('.opt');
    if(!style)return;
    let css='';
    const o=parseFloat(this.getAttribute('opacity'));
    if(Number.isFinite(o))css+=`opacity:${Math.min(1,Math.max(0,o))};`;
    if(this.hasAttribute('passthrough')&&this.getAttribute('passthrough')!=='false')css+='pointer-events:none;';
    const size=this.getAttribute('size'),sized=size&&CSS.supports('width',size);
    const place={'top-left':'top:2vmin;left:2vmin','top-right':'top:2vmin;right:2vmin','bottom-left':'bottom:2vmin;left:2vmin',
      'bottom-right':'bottom:2vmin;right:2vmin',center:'top:50%;left:50%;transform:translate(-50%,-50%)'};
    const float=this.getAttribute('float');
    if(Object.hasOwn(place,float))css+=`position:fixed;z-index:2147483000;${place[float]};width:${sized?size:'30vmin'};`;
    else if(sized)css+=`width:${size};`;
    style.textContent=`:host{${css}}`;
  }
  build(){
    const name=this.getAttribute('theme');
    const key=Object.hasOwn(STYLES,name)?name:ClockTheme.NEON,st=STYLES[key];
    const asked=this.getAttribute('mode');
    const mode=Object.values(ClockMode).includes(asked)?asked:st.base;
    const color=parseHex(this.getAttribute('color')),look={...st,...st[mode]};
    this.look=color?recolor(key,look,color):look;
    this.shadowRoot.innerHTML=markup(this.look)+'<style class="opt"></style>';
    this.options();
    const svg=this.shadowRoot.querySelector('svg');
    this.els=Object.fromEntries(['h','m','s','hs','ms','ss'].map(k=>[k,svg.querySelector('.'+k)]));
    this.long=svg.querySelector('.long');this.thick=svg.querySelector('.thick');this.lit=svg.querySelectorAll('.lit');
    this.canvas=this.shadowRoot.querySelector('canvas');this.mech=null;this.secs=svg.querySelectorAll('.sec');this.gears=svg.querySelectorAll('.gear');
    const p=this.time();
    this.sec={a:Math.floor(p.s)*6,v:0};this.tip={a:this.sec.a,v:0};this.min={a:p.m*6,v:0};this.hour={a:p.h*30,v:0};this.lastSec=-1;this.lastPhase=NaN;
  }
  // wobble 属性（0〜3）。未指定や数値でない値は NORMAL
  wobble(){const v=parseFloat(this.getAttribute('wobble'));return (Number.isFinite(v)?Math.min(3,Math.max(0,v)):ClockWobble.NORMAL)*WOBBLE_SCALE}
  time(){const t=new Date(),s=t.getSeconds()+t.getMilliseconds()/1000,m=t.getMinutes()+s/60;return{s,m,h:t.getHours()%12+m/60}}
  draw(now){
    const dt=Math.min(Math.max(now-this.last,0)/1000,.05);this.last=now;
    const p=this.time(),whole=Math.floor(p.s),tick=this.getAttribute('motion')!==ClockMotion.SWEEP;
    const {sec,tip,min,hour,els,light}=this,wob=this.wobble();
    if(tick&&whole!==this.lastSec){min.v+=22*wob;hour.v+=10*wob}
    this.lastSec=whole;
    const target=(tick?whole:p.s)*6,n=Math.max(1,Math.ceil(dt*1200));
    for(let i=0;i<n;i++){
      const h=dt/n;
      if(tick)spring(sec,target,7,.16,h,wob);else{sec.a=target;sec.v=0;tip.a=target;tip.v=0}
      spring(min,p.m*6,11,.08,h,wob);spring(hour,p.h*30,14,.1,h,wob);
      if(tick)spring(tip,sec.a,12,.07,h,wob);
    }
    const bend=Math.max(-30,Math.min(30,(((tip.a-sec.a)%360+540)%360-180)*3.2*Math.min(wob,1.5)));
    this.secs.forEach(e=>e.setAttribute('d',`M0 36L0 0Q0 -80 ${bend} -150`));
    this.shadowRoot.querySelectorAll('.knob').forEach(e=>e.setAttribute('cx',bend*.53)); // しなった針の上に丸を乗せる
    const len=Math.hypot(light.x,light.y)||1,k=Math.min(len/150,1.4),ux=-light.x/len*k,uy=-light.y/len*k;
    this.long?.setAttribute('transform',`rotate(${Math.atan2(-ux,uy)*180/Math.PI})`); // ロングシャドウも光の反対へ
    // ガラスの縁の光も光源に合わせる
    this.lit.forEach(e=>e.setAttribute('gradientTransform',`rotate(${Math.atan2(light.y,light.x)*180/Math.PI-180})`));
    this.thick?.setAttribute('transform',`translate(${ux*3} ${uy*3})`); // ガラスの側面は光の反対側に出る
    const rot=(e,a,d=0)=>e.setAttribute('transform',`translate(${ux*d} ${uy*d}) rotate(${a})`);
    rot(els.h,hour.a);rot(els.m,min.a);rot(els.s,sec.a);// 影のずれ＝針の高さ。大きくすると針が浮いて見える
    rot(els.hs,hour.a,2);rot(els.ms,min.a,2.6);rot(els.ss,sec.a,3.2);
    this.shadowRoot.querySelector('.cs').setAttribute('transform',`translate(${ux*3.2} ${uy*3.2})`);
    const phase=tick?sec.a/6:p.s+p.m*60;
    if(Math.abs(phase-this.lastPhase)>.005||Number.isNaN(this.lastPhase)){
    this.lastPhase=phase;
    this.gears.forEach(g=>{
      const a=(g.dataset.d*phase*360/g.dataset.n)%360;
      g.setAttribute('transform',`rotate(${a})`);
    });
    }
    if(this.canvas){
      const px=Math.min(900,Math.round(this.clientWidth*devicePixelRatio));
      if(px>0){
        if(this.mech?.px!==px)this.mech=buildMechanism(this.canvas,this.look,px);
        drawMechanism(this.canvas,this.mech,tick?sec.a/6:p.s+p.m*60,(Date.now()%3600000)/1000);
      }
    }
    this.frame=requestAnimationFrame(t=>this.draw(t));
  }
}
window.ClockTheme=ClockTheme;window.ClockMode=ClockMode;window.ClockWobble=ClockWobble;window.ClockColor=ClockColor;window.ClockLight=ClockLight;window.ClockMotion=ClockMotion;
if(!customElements.get('analog-clock'))customElements.define('analog-clock',AnalogClock);
})();
