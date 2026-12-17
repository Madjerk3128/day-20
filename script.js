'use strict';
const $=s=>document.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,
MOB=/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)||innerWidth<700,
sleep=s=>new Promise(r=>setTimeout(r,s*(RM?500:1000))),lp=(a,b,t)=>a+(b-a)*t,
ui=()=>{$('#m').classList.toggle('on',A.on);$('#m').setAttribute('aria-pressed',A.on)};

/* ================= AUDIO ================= */
const A={c:null,on:false,manual:false,
start(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 if(!this.c){const c=this.c=new C(),m=this.m=c.createGain(),f=c.createBiquadFilter(),d=c.createDelay(1),fb=c.createGain(),fx=this.fx=c.createGain();
  m.gain.value=0;f.type='lowpass';f.frequency.value=2600;m.connect(f);f.connect(c.destination);
  d.delayTime.value=.34;fb.gain.value=.4;d.connect(fb);fb.connect(d);d.connect(m);fx.connect(m);fx.connect(d);
  const ch=[[174.6,220,261.6,329.6],[146.8,220,261.6,349.2],[130.8,196,261.6,329.6],[146.8,174.6,220,293.7]],
  vs=ch[0].map(fq=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=fq;g.gain.value=.045;o.connect(g);g.connect(m);o.start();return o});
  let i=0;setInterval(()=>{i++;vs.forEach((o,k)=>o.frequency.setTargetAtTime(ch[i%4][k],c.currentTime,1.4))},8000);
  setInterval(()=>{if(this.on&&Math.random()<.8)this.note()},1600)}
 this.c.resume();this.on=true;this.m.gain.setTargetAtTime(.9,this.c.currentTime,.4);ui()},
toggle(){this.manual=true;if(!this.on)this.start();else{this.on=false;this.m.gain.setTargetAtTime(0,this.c.currentTime,.2);ui()}},
tone(f,d=1.8,g=.05,type='sine',sl=0){if(!this.c||!this.on)return;const c=this.c,t=c.currentTime,o=c.createOscillator(),e=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(f*sl,t+d);
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+.03);e.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(e);e.connect(this.fx);o.start(t);o.stop(t+d+.05)},
note(){this.tone([523.3,587.3,659.3,784,880,1046.5][Math.random()*6|0],2.2,.045)},
tap(){this.tone(880,.35,.07,'triangle',1.5);this.tone(1318,.5,.04)},
chime(){[659.3,784,1046.5].forEach((f,i)=>setTimeout(()=>this.tone(f,1.4,.06),i*160))},
mirror(){this.tone(196,3,.09,'sine',4);[1,1.25,1.5,2,2.5].forEach((r,i)=>setTimeout(()=>this.tone(523.3*r,1.6,.05),i*700))},
open(){if(!this.c||!this.on)return;const c=this.c,t=c.currentTime,n=c.sampleRate*.8,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.setValueAtTime(600,t);f.frequency.exponentialRampToValueAtTime(4000,t+.8);
 g.gain.value=.12;s.connect(f);f.connect(g);g.connect(this.fx);s.start(t);setTimeout(()=>this.chime(),700)}};
$('#m').onclick=()=>A.toggle();
document.addEventListener('visibilitychange',()=>{if(!A.c)return;document.hidden?A.c.suspend():A.on&&A.c.resume()});

/* ================= 3D WORLD ================= */
function initWorld(){
 if(!window.THREE||!window.gsap)return null;
 let R;try{R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:!MOB,powerPreference:'high-performance'})}catch(e){return null}
 gsap.defaults({overwrite:'auto'});
 R.toneMapping=THREE.ACESFilmicToneMapping;R.outputEncoding=THREE.sRGBEncoding;
 const AD=THREE.AdditiveBlending,S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,120),rand=Math.random,
 K={exp:.03,spread:0,pull:0,glow:.35,rip:1,gather:0,ms:1,dis:0,dust:0,cz:2.8,sw:1,seal:0},H={m:0};
 let D=8.2,shift=1.3,envLock=false;
 const to=(o,v,d=1.5,e='power2.inOut',x={})=>gsap.to(o,{...v,duration:d,ease:e,...x}),
 tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t},
 glow=tex(64,64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}),
 pts=(a,o)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:glow,transparent:true,depthWrite:false,blending:AD,toneMapped:false,...o}));p.frustumCulled=false;S.add(p);return p},
 spr=(c,o,s)=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:c,transparent:true,opacity:o,blending:AD,depthWrite:false}));p.scale.setScalar(s);return p},
 pop=(o,s=1,d=1.4,dl=0)=>{o.visible=true;gsap.to(o.scale,{x:s,y:s,z:s,duration:d,delay:dl,ease:s?'back.out(1.5)':'power2.in',onComplete:()=>{o.visible=s>0}})},
 col=(c,h)=>{const k=new THREE.Color(h);to(c,{r:k.r,g:k.g,b:k.b},2.2)};

 /* atmosphere */
 S.fog=new THREE.FogExp2(0x140a2c,.05);
 S.background=tex(2,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#0c0420'],[.55,'#2a1050'],[.8,'#5b2a7a'],[1,'#1a0a33']].forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,w,h)});
 try{const es=new THREE.Scene();es.background=new THREE.Color(0x1a0a33);
  [[0xffe2b0,0,6,4,5],[0xff9ec4,-6,2,0,3],[0xb9a4ff,6,3,-2,3],[0xffffff,0,8,0,4]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[4],a[4],a[4]),new THREE.MeshBasicMaterial({color:new THREE.Color(a[0]).multiplyScalar(4)}));m.position.set(a[1],a[2],a[3]);es.add(m)});
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(es,.04).texture;pm.dispose()}catch(e){}
 S.add(new THREE.HemisphereLight(0xb9a4ff,0x2a0f4a,.5));
 const LT=[[0xffd9a0,2,0,3,3.5],[0xff8fc0,1.4,-3.5,2,1],[0xb7a0ff,1.4,3.5,3.5,-1]].map(a=>{const l=new THREE.PointLight(a[0],a[1],16);l.position.set(a[2],a[3],a[4]);S.add(l);return l}),ML=LT[0];

 /* mirror */
 const arch=(w,h)=>{const s=new THREE.Shape(),x=w/2;s.moveTo(-x,-h/2);s.lineTo(x,-h/2);s.lineTo(x,h/2-x);s.absarc(0,h/2-x,x,0,Math.PI,false);s.lineTo(-x,-h/2);return s},
 band=(w1,h1,w2,h2,d,b,m)=>{const s=arch(w1,h1);s.holes.push(arch(w2,h2));return new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:28}),m)},
 gold=new THREE.MeshStandardMaterial({color:0xe3c079,metalness:1,roughness:.26,envMapIntensity:1.4}),
 gem=new THREE.MeshStandardMaterial({color:0xff9ec4,emissive:0xff5f9e,emissiveIntensity:.9,roughness:.2,metalness:.2,flatShading:true}),
 pearl=new THREE.MeshStandardMaterial({color:0xfff0d0,metalness:.6,roughness:.2,emissive:0xffe0b0,emissiveIntensity:.2}),
 GM=new THREE.ShaderMaterial({uniforms:{t:{value:0},g:{value:.3},r:{value:1},k:{value:1},d:{value:0},a:{value:new THREE.Color('#2a0f4a')},b:{value:new THREE.Color('#c9a0ff')}},
 vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float t,g,r,k,d;uniform vec3 a,b;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec2 p=v/vec2(1.25,1.95);float q=n(p*2.+t*.12)+.5*n(p*5.-t*.2);
if(n(p*7.+3.)<d)discard;
vec3 c=mix(a,b,smoothstep(-1.,1.,p.y*.8+q-.5));float e=length(p-vec2(0.,-.1));
float ring=smoothstep(.12,0.,abs(e-r*1.8))*(1.-r);float s=smoothstep(.07,0.,abs(p.x*.8+p.y-.4+sin(t*.5)*.6))*.22;
c*=.5+g*.7;c+=vec3(1.,.88,.7)*(ring*1.2+s+g*.18*(1.-e));c+=b*smoothstep(.55,1.,e)*g*.5;
gl_FragColor=vec4(c*k,1.);}`}),
 mir=new THREE.Group(),
 edge=band(2.46,3.96,2.36,3.86,.02,0,new THREE.MeshBasicMaterial({color:0xff9ec4,transparent:true,opacity:.7,blending:AD,depthWrite:false})),
 hit=new THREE.Mesh(new THREE.PlaneGeometry(6,7),new THREE.MeshBasicMaterial({visible:false}));
 mir.add(band(3,4.5,2.4,3.9,.22,.07,gold));
 const gl=new THREE.Mesh(new THREE.ShapeGeometry(arch(2.5,4),24),GM);gl.position.z=.04;mir.add(gl);
 edge.position.z=.13;mir.add(edge);hit.position.z=.3;mir.add(hit);
 const mp=arch(2.7,4.2).getSpacedPoints(48),pr=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,10,8),pearl,mp.length),o3=new THREE.Object3D();
 mp.forEach((p,i)=>{o3.position.set(p.x,p.y,.3);o3.updateMatrix();pr.setMatrixAt(i,o3.matrix)});mir.add(pr);
 [[0,2.3,.3,.24],[-.62,2.12,.28,.12],[.62,2.12,.28,.12],[0,-2.28,.28,.14]].forEach(a=>{const g=new THREE.Mesh(new THREE.OctahedronGeometry(1),gem);g.position.set(a[0],a[1],a[2]);g.scale.set(a[3],a[3]*1.5,a[3]);mir.add(g)});
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.03,8,24,Math.PI*1.5),gold);t.position.set(a[0]*1.62,a[1]*1.7,.1);t.rotation.z=Math.atan2(a[1],a[0])+Math.PI/4+Math.PI*.25;mir.add(t)});
 mir.position.y=2.45;S.add(mir);
 const refl=mir.clone();refl.position.y=-2.45;refl.scale.y=-1;S.add(refl);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshStandardMaterial({color:0x1b0b36,roughness:.18,metalness:.55,transparent:true,opacity:.78}));fl.rotation.x=-Math.PI/2;S.add(fl);
 const pool=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshBasicMaterial({map:glow,color:0xff9ec4,transparent:true,opacity:.4,blending:AD,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.y=.02;pool.renderOrder=1;S.add(pool);

 /* crystals, light shafts, orbs */
 const CR=[...Array(9)].map((_,i)=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),new THREE.MeshStandardMaterial({color:i%2?0xb9a4ff:0xff9ec4,emissive:i%2?0x6a4fd0:0xd04a86,emissiveIntensity:.8,flatShading:true,transparent:true,opacity:.88,roughness:.15,metalness:.3}));
  m.position.set((i-4)*1.15+rand()*.4,.7+rand()*.9,-1.2-rand()*3.5);m.scale.set(.7,1.8,.7).multiplyScalar(.7+rand()*.7);m.userData={y:m.position.y,p:rand()*6};S.add(m);return m}),
 grad=tex(4,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}),
 RY=[-1,1,0].map((s,i)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,2.6,10,20,1,true),new THREE.MeshBasicMaterial({map:grad,color:i==2?0xffd9a0:0xe6c8ff,transparent:true,opacity:.1,blending:AD,depthWrite:false,side:THREE.DoubleSide}));m.position.set(s*3.2,5,-2.6);m.rotation.z=-s*.4;S.add(m);return m}),
 OR=[...Array(8)].map(()=>{const s=spr(0xffe2b0,.55,.5+rand()*.6);S.add(s);return{s,x:(rand()-.5)*8,y:1+rand()*5,z:rand()*6-3,p:rand()*6}});

 /* ambient particles */
 const N=MOB?380:650,B=new Float32Array(N*3),Cc=new Float32Array(N*3),sd=[],pal=[0xffe2a8,0xffa8cc,0xcdb8ff].map(h=>new THREE.Color(h)),
 amb=pts(new Float32Array(N*3),{size:.13,vertexColors:true});
 for(let i=0;i<N;i++){B[i*3]=(rand()-.5)*20;B[i*3+1]=rand()*9;B[i*3+2]=rand()*18-8;sd[i]=rand();const c=pal[i%3];Cc.set([c.r,c.g,c.b],i*3)}
 amb.geometry.setAttribute('color',new THREE.BufferAttribute(Cc,3));
 const DN=MOB?220:340,DB=new Float32Array(DN*3),DV=new Float32Array(DN*3),dst=pts(new Float32Array(DN*3),{size:.12,color:0xffd98a,opacity:0});
 for(let i=0;i<DN*3;i+=3){DB.set([(rand()-.5)*2.3,2.45+(rand()-.5)*3.7,.1],i);DV.set([(rand()-.5)*5,rand()*3+.5,rand()*3],i)}

 /* petals */
 const PN=MOB?26:44,pet=new THREE.InstancedMesh(new THREE.PlaneGeometry(.2,.13),new THREE.MeshBasicMaterial({color:0xffa8cc,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}),PN),
 pd=[...Array(PN)].map(()=>({x:(rand()-.5)*12,y:rand()*9,z:rand()*8-4,s:.4+rand()*.6,p:rand()*6}));pet.frustumCulled=false;S.add(pet);

 /* butterflies */
 const ws=new THREE.Shape();ws.moveTo(0,0);ws.bezierCurveTo(.2,.7,1,.9,1,.35);ws.bezierCurveTo(1,.05,.6,-.05,.35,-.15);ws.bezierCurveTo(.7,-.35,.55,-.85,.25,-.6);ws.bezierCurveTo(.1,-.5,.05,-.2,0,0);
 const wg=new THREE.ShapeGeometry(ws);wg.scale(.35,.35,.35);
 const BC=[0xffd98a,0xff9ec4,0xcdb8ff,0xffe9b0],
 BF=[...Array(14)].map((_,i)=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:BC[i%4],transparent:true,opacity:.9,side:THREE.DoubleSide,blending:AD,depthWrite:false});
  g.userData.w=[1,-1].map(d=>{const p=new THREE.Group(),w=new THREE.Mesh(wg,m);w.scale.x=d;p.add(w);g.add(p);return p});
  g.add(spr(BC[i%4],.7,1.1));g.visible=false;S.add(g);
  return{g,c:new THREE.Vector3((rand()-.5)*7,1.2+rand()*4,(rand()-.5)*4+1),a:[1+rand()*1.5,.5+rand()*.8,.8+rand()],sp:.25+rand()*.3,ph:rand()*6,sc:i&&i<6?1:0,r:1}});

 /* heart of lights */
 const HN=MOB?260:400,HF=new Float32Array(HN*3),HT=new Float32Array(HN*3),heart=pts(new Float32Array(HN*3),{size:.1,color:0xff9ec4});
 for(let i=0;i<HN;i++){const a=rand()*6.2832,k=rand()<.4?1:Math.sqrt(rand()),s=Math.sin(a);
  HT.set([s*s*s*k,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2.5)/16*k,(rand()-.5)*.3],i*3);HF.set([(rand()-.5)*6,(rand()-.5)*6,(rand()-.5)*3],i*3)}
 const setHeart=()=>{const p=heart.geometry.attributes.position;for(let i=0;i<HN*3;i++)p.array[i]=lp(HF[i],HT[i],H.m);p.needsUpdate=true};
 setHeart();heart.position.set(0,2.55,.5);heart.scale.setScalar(.001);heart.visible=false;

 /* garden */
 const FG=new THREE.Group(),stm=new THREE.MeshStandardMaterial({color:0x6ec9a0,emissive:0x1e6b55,emissiveIntensity:.5}),
 ptm=new THREE.MeshStandardMaterial({color:0xffb3cf,emissive:0xff6fa6,emissiveIntensity:.55,roughness:.4}),
 ctm=new THREE.MeshStandardMaterial({color:0xffe2a0,emissive:0xffc860,emissiveIntensity:.9});
 for(let i=0;i<9;i++){const f=new THREE.Group(),st=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,1,6),stm),h=new THREE.Group();st.position.y=.5;h.position.y=1;h.rotation.x=-.3;
  for(let j=0;j<6;j++){const a=j/6*6.283,p=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),ptm);p.position.set(Math.cos(a)*.2,Math.sin(a)*.2,0);p.scale.set(1.2,.7,.5);p.rotation.z=a;h.add(p)}
  h.add(new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),ctm));f.add(st,h);f.position.set(-2.4+i*.6,0,.3+(i%3)*.45);f.userData.s=.8+(i%4)*.18;f.scale.setScalar(.001);FG.add(f)}
 FG.visible=false;S.add(FG);

 /* teddy + stars */
 const ted=new THREE.Group(),tm=new THREE.MeshStandardMaterial({color:0xf0c58a,roughness:.75,emissive:0xff9f5a,emissiveIntensity:.35}),
 dk=new THREE.MeshStandardMaterial({color:0x3b2148,roughness:.4}),lt=new THREE.MeshStandardMaterial({color:0xffe6c4,roughness:.8,emissive:0xffc89a,emissiveIntensity:.3}),
 sph=(r,x,y,z,sc,m,p=ted)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.scale.set(sc[0],sc[1],sc[2]);p.add(o)};
 sph(.5,0,0,0,[1,1.1,.9],tm);sph(.38,0,.78,0,[1,.95,.95],tm);sph(.14,-.3,1.1,0,[1,1,.6],tm);sph(.14,.3,1.1,0,[1,1,.6],tm);sph(.16,0,.7,.32,[1.1,.8,.8],lt);sph(.05,0,.76,.46,[1.3,1,1],dk);
 sph(.045,-.14,.84,.34,[1,1,1],dk);sph(.045,.14,.84,.34,[1,1,1],dk);sph(.2,-.28,-.52,.12,[1,.8,1.2],tm);sph(.2,.28,-.52,.12,[1,.8,1.2],tm);sph(.17,-.55,.12,.05,[1,1.4,1],tm);sph(.09,0,.05,.42,[1.2,1,.4],gem);
 const arm=new THREE.Group();arm.position.set(.5,.3,0);ted.add(arm);sph(.17,.1,.22,0,[1,1.5,1],tm,arm);
 const aura=spr(0xffc89a,.4,3.2);aura.position.z=-.3;ted.add(aura);
 ted.position.set(-1,1.15,1.7);ted.scale.setScalar(.001);ted.visible=false;S.add(ted);
 const SA=new Float32Array(120);for(let i=0;i<120;i+=3){const a=rand()*6.283,r=.9+rand()*.9;SA.set([Math.cos(a)*r,(rand()-.3)*1.8,Math.sin(a)*r*.6],i)}
 const ST=pts(SA,{size:.18,color:0xffe2a0});ST.scale.setScalar(.001);ST.visible=false;ST.position.set(-1,1.9,1.7);

 /* envelope */
 const EV=new THREE.Group(),em=new THREE.MeshStandardMaterial({color:0xf3dfc6,roughness:.6,emissive:0x4a2a55,emissiveIntensity:.3,side:THREE.DoubleSide}),
 ep=new THREE.MeshStandardMaterial({color:0xe6c9aa,roughness:.6,emissive:0x4a2a55,emissiveIntensity:.25,side:THREE.DoubleSide}),
 poly=a=>new THREE.Shape(a.map(p=>new THREE.Vector2(p[0],p[1]))),
 pc=document.createElement('canvas');pc.width=256;pc.height=176;
 const paperT=new THREE.CanvasTexture(pc);paperT.encoding=THREE.sRGBEncoding;
 const drawPaper=()=>{const x=pc.getContext('2d');x.fillStyle='#fbf1de';x.fillRect(0,0,256,176);x.strokeStyle='rgba(120,90,140,.28)';for(let y=62;y<170;y+=22){x.beginPath();x.moveTo(22,y);x.lineTo(234,y);x.stroke()}x.fillStyle='#8b3a68';x.font='700 30px Caveat,cursive';x.fillText('Netraa Maa ❤',22,40);paperT.needsUpdate=true};
 drawPaper();if(document.fonts)document.fonts.load('700 30px Caveat').then(drawPaper).catch(()=>0);
 const back=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.7),ep);back.position.z=-.03;
 const pock=new THREE.Mesh(new THREE.ShapeGeometry(poly([[-1.3,-.85],[1.3,-.85],[1.3,.85],[0,-.02],[-1.3,.85]])),em);pock.position.z=.03;
 const paper=new THREE.Mesh(new THREE.PlaneGeometry(2.3,1.6),new THREE.MeshStandardMaterial({map:paperT,roughness:.8,emissive:0x2a1a30,emissiveIntensity:.2,side:THREE.DoubleSide}));paper.position.y=-.05;
 const fp=new THREE.Group();fp.position.set(0,.85,.045);fp.add(new THREE.Mesh(new THREE.ShapeGeometry(poly([[-1.3,0],[1.3,0],[0,-.92]])),em));
 const sealG=new THREE.Group();sealG.position.set(0,-.84,.03);fp.add(sealG);
 const wax=new THREE.Mesh(new THREE.CylinderGeometry(.21,.24,.06,28),new THREE.MeshStandardMaterial({color:0xb02a55,emissive:0xff3a7a,emissiveIntensity:.5,roughness:.3}));wax.rotation.x=Math.PI/2;sealG.add(wax);
 const hs=new THREE.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.9,.1,-.5,.8,0,.35);hs.bezierCurveTo(.5,.8,.9,.1,0,-.5);
 const hm=new THREE.Mesh(new THREE.ShapeGeometry(hs),new THREE.MeshBasicMaterial({color:0xffe2b0}));hm.scale.setScalar(.17);hm.position.z=.04;sealG.add(hm);
 const sealGlow=spr(0xff6fa6,.3,1.1);sealGlow.position.z=.08;sealG.add(sealGlow);
 EV.add(back,paper,pock,fp);EV.position.set(0,2.1,1.1);EV.scale.setScalar(.001);EV.visible=false;S.add(EV);

 /* framing, input, loop */
 const fit=()=>{const w=innerWidth,h=innerHeight,t=Math.tan(cam.fov*Math.PI/360);R.setPixelRatio(Math.min(devicePixelRatio||1,MOB?1.6:2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  D=Math.max(4.7/.62/(2*t),3.5/(2*t*cam.aspect));shift=cam.aspect<.9?1.3:.5};
 fit();addEventListener('resize',fit);
 const ray=new THREE.Raycaster(),v2=new THREE.Vector2(),api={tapFn:null};
 R.domElement.addEventListener('pointerdown',e=>{if(!api.tapFn)return;v2.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(v2,cam);
  if(ray.intersectObject(hit).length){const f=api.tapFn;api.tapFn=null;f(e)}});
 R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('nogl')});
 let last=0;
 function loop(ms){requestAnimationFrame(loop);const t=ms/1000,dt=Math.min(.05,t-last),mv=RM?.3:1;last=t;
  const u=GM.uniforms,my=2.45+Math.sin(t*.8)*.05;
  R.toneMappingExposure=K.exp;u.t.value=t;u.g.value=K.glow;u.r.value=K.rip;u.k.value=Math.min(1,K.exp);u.d.value=K.dis;
  ML.intensity=.5+K.glow*1.5;edge.material.opacity=.3+K.glow*.35;pool.material.opacity=.25+K.glow*.3;
  mir.visible=refl.visible=K.ms>.02;if(mir.visible){mir.scale.setScalar(K.ms);refl.scale.set(K.ms,-K.ms,K.ms);mir.position.y=my;refl.position.y=-my}
  /* ambient particles */
  let P=amb.geometry.attributes.position;const sp=K.spread,pl=K.pull;
  for(let i=0;i<N;i++){const j=i*3,s=sd[i];let x=B[j]+Math.sin(t*.3*mv+s*9)*.35,y=B[j+1]+Math.cos(t*.35*mv+s*7)*.3,z=B[j+2]+Math.sin(t*.25*mv+s*5)*.3;
   x*=sp;y=2.5+(y-2.5)*sp;z*=sp;const q=pl*(.55+.45*s);P.array[j]=lp(x,0,q);P.array[j+1]=lp(y,2.5,q);P.array[j+2]=lp(z,.4,q)}
  P.needsUpdate=true;
  P=dst.geometry.attributes.position;const k=K.dust;
  for(let i=0;i<DN*3;i+=3){P.array[i]=DB[i]+DV[i]*k;P.array[i+1]=DB[i+1]+DV[i+1]*k-k*k*.8;P.array[i+2]=DB[i+2]+DV[i+2]*k}
  P.needsUpdate=true;dst.material.opacity=k<=0?0:Math.sin(Math.PI*Math.min(1,k));
  /* petals */
  pd.forEach((p,i)=>{p.y-=dt*.25*p.s*mv;if(p.y<0)p.y=9;o3.position.set(p.x+Math.sin(t*.6+p.p)*.8,p.y,p.z+Math.cos(t*.5+p.p)*.6);o3.rotation.set(t*p.s+p.p,t*.7*p.s,t*.5);o3.scale.setScalar(1);o3.updateMatrix();pet.setMatrixAt(i,o3.matrix)});pet.instanceMatrix.needsUpdate=true;
  /* butterflies */
  const gk=K.gather*.8,gw=1-gk*.5;
  BF.forEach(b=>{const g=b.g,s=t*b.sp*mv+b.ph;g.visible=b.sc>.02;if(!g.visible)return;
   g.position.set(lp(b.c.x,0,gk)+Math.sin(s)*b.a[0]*b.r*gw,lp(b.c.y,2.6,gk)+Math.cos(s*1.3)*b.a[1]*b.r,lp(b.c.z,1,gk)+Math.cos(s)*b.a[2]*b.r*gw);
   g.rotation.set(-.3,Math.sin(s)*.6,Math.cos(s)*.25);const f=Math.sin(t*(11+b.ph)+b.ph)*.95;g.userData.w[0].rotation.y=f;g.userData.w[1].rotation.y=-f;g.scale.setScalar(b.sc)});
  OR.forEach(o=>o.s.position.set(o.x+Math.sin(t*.2*mv+o.p)*.6,o.y+Math.sin(t*.3*mv+o.p)*.5,o.z));
  CR.forEach(m=>{m.position.y=m.userData.y+Math.sin(t*.6*mv+m.userData.p)*.15;m.rotation.y=t*.3*mv});
  RY.forEach((r,i)=>r.material.opacity=.06+.05*Math.sin(t*.4+i)+K.glow*.04);
  if(ted.visible){arm.rotation.z=-.1+Math.sin(t*5)*.5;ted.position.y=1.15+Math.sin(t*1.2)*.06}
  if(ST.visible){ST.rotation.y=t*.4;ST.material.size=.16+Math.sin(t*3)*.04}
  if(heart.visible){heart.rotation.y=Math.sin(t*.6)*.25;heart.material.size=.1+Math.sin(t*3)*.015}
  if(EV.visible&&!envLock){EV.position.y=2.1+Math.sin(t*1.3)*.07;EV.rotation.y=Math.sin(t*.7)*.14;EV.rotation.x=Math.sin(t*.9)*.04}
  sealGlow.material.opacity=.25+K.seal*.7+.1*Math.sin(t*4);wax.material.emissiveIntensity=.4+K.seal*1.4;
  const sw=RM?0:K.sw;cam.position.set(Math.sin(t*.22)*.4*sw,2.2+Math.sin(t*.17)*.12*sw,K.cz*D);cam.lookAt(0,2.45-shift*K.cz,0);
  R.render(S,cam)}
 requestAnimationFrame(loop);

 /* chapters: [mirror low, mirror high, glow, exposure, camera] */
 const CH=[['#5a2a6a','#ffd98a',1.1,1,1.05],['#12052a','#7a3a8a',.5,.6,1.05],['#3a2160','#ffb3c7',1,1,1.05],['#2b1a5a','#b9a4ff',.9,.95,1.05],['#8a5aa8','#fff1d6',1.8,1.35,1.2]],
 grow=(f,i,d=0)=>to(f.scale,{x:f.userData.s,y:f.userData.s,z:f.userData.s},1.8,'back.out(1.7)',{delay:d+i*.22}),
 EX={
  1(){BF.slice(6).forEach((b,i)=>to(b,{sc:1},1.5,'back.out(1.6)',{delay:.2*i}));const h=BF[0];h.c.set(0,2.5,.6);h.r=.25;to(h.c,{x:0,y:2.9,z:2.4},2.4,'power2.out');to(h,{sc:1.7},2,'back.out(1.4)',{delay:.8})},
  2(){const h=BF[0];to(h.c,{x:1.8,y:4.6,z:1.2},2.5);to(h,{sc:1.1,r:1},2.5);H.m=0;setHeart();pop(heart,1,2.2);to(H,{m:1},3.6,'power2.inOut',{delay:.8,onUpdate:setHeart})},
  3(){pop(heart,0,1.4);FG.visible=true;FG.children.forEach((f,i)=>grow(f,i,.5))},
  4(){FG.children.forEach((f,i)=>to(f.scale,{x:.001,y:.001,z:.001},1,'power2.in',{delay:i*.05}));ST.position.set(-1,1.9,1.7);pop(ST,1,1.6,.8);pop(ted,.9,1.6,.4)},
  5(){FG.children.forEach((f,i)=>grow(f,i));H.m=1;setHeart();pop(heart,.85,2);to(ST.position,{x:0,y:2.6,z:.7},2.5);pop(ST,2.2,2);to(K,{gather:1},3.5)}};

 Object.assign(api,{
  intro(){to(K,{spread:1},7);to(K,{exp:.8},9,'sine.inOut',{delay:2});to(K,{cz:1.9},16,'sine.inOut')},
  enter(){to(K,{cz:1.35,exp:1,glow:.55},3.4);to(S.fog,{density:.02},3.4)},
  touch(){return new Promise(r=>{K.rip=0;to(K,{rip:1},2.6,'power1.out');gsap.timeline({onComplete:r}).to(K,{exp:.55,glow:1.25,pull:1,cz:1.05,duration:2.4,ease:'power2.inOut'}).to(K,{pull:0,exp:.95,duration:1.4,ease:'power2.out'})})},
  chapter(n){const c=CH[n-1];col(GM.uniforms.a.value,c[0]);col(GM.uniforms.b.value,c[1]);to(K,{glow:c[2],exp:c[3],cz:c[4]},2.4);EX[n]()},
  dissolve(){[heart,ted,ST].forEach(o=>pop(o,0,1.2));FG.children.forEach(f=>to(f.scale,{x:.001,y:.001,z:.001},1));
   return new Promise(r=>{K.dust=0;gsap.timeline({onComplete:r}).to(K,{dis:1.1,dust:1,gather:0,glow:2,duration:2.8,ease:'power1.inOut'}).to(K,{ms:0,duration:.8,ease:'power2.in'},1.9)})},
  envelope(){EV.visible=true;envLock=false;to(EV.scale,{x:.9,y:.9,z:.9},1.6,'back.out(1.5)');to(K,{cz:1,exp:1.05,glow:.6},2.2)},
  open(){return new Promise(r=>{envLock=true;gsap.timeline({onComplete:r})
   .to(K,{seal:1,duration:1})
   .to(EV.rotation,{x:.1,y:.3,duration:.9,ease:'power2.inOut'},0)
   .to(fp.rotation,{x:-3.05,duration:1.2,ease:'power2.inOut'},1)
   .to(paper.position,{y:1.2,z:.12,duration:1.5,ease:'power2.out'},2.2)
   .to(paper.position,{y:1.5,z:.7,duration:1.2,ease:'power2.inOut'},3.7)
   .to(paper.scale,{x:1.15,y:1.15,duration:1.2,ease:'power2.inOut'},3.7)
   .to(K,{cz:.85,duration:1.6,ease:'power2.inOut'},3.4)})},
  envOut(){to(EV.scale,{x:.001,y:.001,z:.001},1,'power2.in',{onComplete:()=>{EV.visible=false}})},
  mirrorBack(){K.dust=1;K.dis=1.1;K.ms=.01;gsap.timeline().to(K,{ms:1,duration:1.4,ease:'back.out(1.3)'}).to(K,{dis:0,dust:0,glow:1.3,exp:1,cz:1.15,duration:2.6,ease:'power1.inOut'},.3)},
  finalHeart(){heart.position.set(0,2.55,.55);H.m=0;setHeart();pop(heart,1.35,2);to(H,{m:1},3.4,'power2.inOut',{onUpdate:setHeart});to(K,{glow:2,gather:1},3)},
  peace(){BF.forEach((b,i)=>to(b,{sc:i?1:1.2,r:1},2));to(BF[0].c,{x:2,y:3.5,z:1},2);ST.position.set(0,2.6,.7);pop(ST,2.4,2);to(K,{exp:.95,glow:.8,gather:0,cz:1.5,sw:2.6},4)}
 });
 return api}

/* ================= STORY ================= */
const world=initWorld(),W=world||new Proxy({},{get:()=>()=>Promise.resolve()}),GL=!!world;
if(!GL){document.body.classList.add('nogl');const f=$('#fb');for(let i=0;i<28;i++){const d=document.createElement('i');d.style.cssText=`left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*9}s`;f.appendChild(d)}}

const t=$('#t'),b=$('#b'),dots=$('#dots'),
put=(l,g=0,h=-1,off=0)=>{t.innerHTML=l.map((x,i)=>`<p${i==h?' class="h"':''} style="animation-delay:${off+i*g}s">${x}</p>`).join('')},
say=async(l,g=2,h=-1,off=0)=>{put(l,g,h,off);await sleep(off+(l.length-1)*g+1.8)},
out=async()=>{t.querySelectorAll('p').forEach(p=>p.classList.add('x'));await sleep(.7);t.innerHTML=''},
one=async(s,hold,h)=>{put([s],0,h?0:-1);await sleep(hold);await out()},
setDot=i=>[...dots.children].forEach((d,j)=>d.className=j<i?'d':j==i?'a':''),
burst=(x,y)=>{for(let i=0;i<14;i++){const d=document.createElement('i'),a=Math.random()*6.28,r=40+Math.random()*60;d.className='sp';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);
 d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(0)`,opacity:0}],{duration:700+Math.random()*400,easing:'ease-out'}).onfinish=()=>d.remove()}},
press=e=>{burst(e.clientX||innerWidth/2,e.clientY||innerHeight-80);A.tap()},
btn=label=>new Promise(r=>{b.textContent=label;b.classList.add('show');b.onclick=e=>{b.onclick=null;press(e);b.classList.remove('show');r()}});

const CHAP=[
 {l:["Netraa Maa...","Unakku theriyama nee sila peroda days ah konjam better aa maathura.","Sometimes, just your presence is enough to make someone's day special."],g:2.2,h:0,b:'NEXT LITTLE SECRET'},
 {l:["Sometimes you may not realise how special you are.","You might compare yourself with others. You might think you're not enough.","But maa, you never have to become someone else to deserve love.","You're already enough."],g:2.6,h:3,b:'KEEP LOOKING'},
 {l:["I wish you beautiful mornings.","I wish you peaceful nights.","I wish you people who understand your silence.","I wish you opportunities that make your dreams come true.","And most importantly, I wish you happiness that doesn't depend on anyone else."],g:2.2,h:4,b:'ONE MORE WISH'},
 {l:["One day you'll grow up.","You'll have responsibilities, dreams, work and a thousand things to think about.","But please maa...","Don't lose that little girl inside you.","Keep laughing at silly jokes. Keep getting excited over little things. Keep being you."],g:2.3,h:3,b:'ALMOST THERE'},
 {l:["If I could give you one thing...","I would let you see yourself through my eyes.","So you would finally understand how special you are to me.","Not because you're perfect.","But simply because you're YOU."],g:2.4,h:4,b:'CONTINUE'}],
LETTER=["Enna maa Netraa...","Unakku naan eppadi theriyum nu enakku theriyadhu. Aana enakku nee romba special maa.","Sometimes nee unna nee paakkura maari naan unna paakka maaten. Nee un mistakes ah mattum yosippa. Unakku irukkura chinna chinna flaws ah yosippa. Mathavanga unna pathi enna nenappaanga nu yosippa.","Aana unakku theriyuma maa...","Unna nee underestimate pannura alavukku nee ordinary illa.","Nee happy aa irukkanum. Unakku pudicha maari vaazhanum. Un dreams ellame achieve pannanum. Unakku nalladhu nenakkura people mattum un life la irukkanum.","Oru naal nee romba periya aal aagiduva. Unakku un own world irukkum. Un own dreams irukkum.","Aana andha journey la unna nee marandhudaadha maa.","Nee eppadi irundhaalum, unakku nee mukkiyam.","And please, un smile ah lose pannidaadha.","Love you so much, en thangoomay.","- Un annan ❤️"],
letter=()=>new Promise(res=>{const Lb=$('#L'),n=LETTER.length;
 Lb.innerHTML=`<div class="paper">${LETTER.map((p,i)=>`<p class="${i==0?'f':i==n-1?'s':''}" style="animation-delay:${i*.45}s">${p}</p>`).join('')}<button id="lb" class="gb" type="button" style="animation:in 1s ${n*.45+.3}s both">CLOSE THE LETTER</button></div>`;
 Lb.classList.add('on');$('#lb').onclick=e=>{press(e);Lb.classList.remove('on');setTimeout(()=>{Lb.innerHTML='';res()},1000)}});

(async function run(){
 W.intro();await sleep(3);
 for(const s of["Somewhere in this world...","There is a girl who doesn't always see how special she is.","Today, I want to show her something."])await one(s,s.length>40?4.2:3);
 await say(["Netraa Maa...","Come, let me show you something."],1.8,0);
 await btn('ENTER MY WORLD');
 if(!A.on&&!A.manual)A.start();A.chime();
 W.enter();await out();await sleep(2.4);
 put(["Touch the mirror."]);W.tapFn=e=>b.onclick&&b.onclick(e);
 await btn('TOUCH THE MIRROR');W.tapFn=null;A.mirror();
 await Promise.all([W.touch(),out()]);
 dots.classList.add('on');
 for(let i=0;i<5;i++){const c=CHAP[i];setDot(i);W.chapter(i+1);A.chime();
  await say(c.l,c.g,c.h,1.2);await btn(c.b);await out()}
 A.chime();await W.dissolve();setDot(5);dots.classList.remove('on');
 W.envelope();await sleep(1.8);
 await say(["One last thing, Netraa Maa..."],0,0);
 await btn('OPEN YOUR LETTER ❤️');A.open();await out();
 await W.open();await letter();
 W.envOut();W.mirrorBack();A.mirror();await sleep(3.4);
 await one("Now, one last time...",2.8);
 await one("Look into the mirror, Netraa Maa.",3.4,1);
 W.finalHeart();A.chime();
 await one("THIS IS THE GIRL I SEE.",3.8,1);
 await one("MY NETRAA.",3.8,1);
 await say(["Day 20 completed ❤️","20 days of little surprises. And still so many memories to create."],2,0);
 await btn('STAY A LITTLE LONGER');await out();
 W.peace();await sleep(2);
 await say(["Stay as long as you like, Netraa Maa. 🌙"],0,-1);
 await sleep(6);await btn('WATCH AGAIN');location.reload()
})();
