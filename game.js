import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = s => document.querySelector(s);
const canvas = $('#world'), ui = { welcome:$('#welcome'), play:$('#play'), hud:$('#hud'), bottom:$('#bottom-hud'), title:$('#quest-title'), text:$('#quest-text'), fill:$('#quest-fill'), count:$('#quest-count'), location:$('#location'), interaction:$('#interaction'), interactionLabel:$('#interaction-label'), toast:$('#toast'), pause:$('#pause-chip'), speed:$('#speed'), map:$('#minimap'), error:$('#error') };
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9d2dc');
scene.fog = new THREE.FogExp2('#c4d6c6', 0.00155);
const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, .1, 650);
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
scene.add(new THREE.HemisphereLight('#d9efff','#59634a',2.05));
const sun = new THREE.DirectionalLight('#fff0d3',3.3); sun.position.set(-85,125,-65); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-115; sun.shadow.camera.right=115; sun.shadow.camera.top=115; sun.shadow.camera.bottom=-115; sun.shadow.bias=-.0002; sun.shadow.normalBias=.035; scene.add(sun);
const fillLight=new THREE.DirectionalLight('#bfdde4',.65);fillLight.position.set(45,34,65);scene.add(fillLight);
const mat=(color,rough=.85,extra={})=>new THREE.MeshStandardMaterial({color,roughness:rough,...extra});
const M={grass:mat('#638750'),grass2:mat('#78965b'),darkGrass:mat('#466c43'),dirt:mat('#9a7652'),stone:mat('#aaa18b'),stoneLight:mat('#d1c5a9'),wood:mat('#765039'),woodDark:mat('#49362b'),leaf:mat('#52764a'),leaf2:mat('#6e8c50'),pine:mat('#315c48'),water: new THREE.MeshPhysicalMaterial({color:'#69b8c0',roughness:.19,metalness:.08,transparent:true,opacity:.85,clearcoat:.9,clearcoatRoughness:.12}),roof:mat('#a94f37'),roof2:mat('#c16b48'),cream:mat('#e6d9bb'),yellow:mat('#e2bd5b'),white:mat('#eee8d8'),black:mat('#34372e')};
const boxGeo=new THREE.BoxGeometry(1,1,1), sphereGeo=new THREE.SphereGeometry(1,12,10), cylinderGeo=new THREE.CylinderGeometry(1,1,1,10), coneGeo=new THREE.ConeGeometry(1,1,9);
const rnd=(a,b)=>a+Math.random()*(b-a), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function mesh(geo,material,parent=scene){const o=new THREE.Mesh(geo,material);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function block(parent,material,x,y,z,sx,sy,sz){const o=mesh(boxGeo,material,parent);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
function ball(parent,material,x,y,z,sx,sy=sx,sz=sx){const o=mesh(sphereGeo,material,parent);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
function cyl(parent,material,x,y,z,r1,r2,h,segments=10){const o=mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material,parent);o.position.set(x,y,z);return o}
function groundY(x,z){return .2+Math.sin(x*.035)*.42+Math.sin(z*.042)*.34+Math.sin((x+z)*.021)*.3+Math.max(0,Math.abs(x)-68)*.055+Math.max(0,Math.abs(z)-85)*.065;}
// broad rolling pasture, sculpted procedurally into soft foothills
{
 const n=145,size=340,g=new THREE.PlaneGeometry(size,size,n,n);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);let y=groundY(x,z);y+=2.8*Math.exp(-((x-112)**2+(z+90)**2)/2100)+3.6*Math.exp(-((x+135)**2+(z-90)**2)/2400);p.setY(i,y)}g.computeVertexNormals();const land=mesh(g,new THREE.MeshStandardMaterial({color:'#718d59',roughness:1,vertexColors:false}));land.receiveShadow=true;land.castShadow=false;
}
function pathStrip(points,width,material,y=.42){const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,y,z)));const verts=[],idx=[];const steps=100;for(let i=0;i<=steps;i++){const t=i/steps,p=curve.getPoint(t),tan=curve.getTangent(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();for(const q of [-1,1])verts.push(p.x+side.x*width/2*q,p.y,p.z+side.z*width/2*q);if(i<steps){let a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,material)}
// meandering clear river through the eastern valley
pathStrip([[91,-105],[74,-75],[64,-48],[46,-28],[39,1],[50,29],[69,52],[76,82],[96,112]],15,M.water,.22);
pathStrip([[87,-105],[70,-75],[60,-48],[42,-28],[35,1],[46,29],[65,52],[72,82],[92,112]],19,mat('#746b51'),-.35);
// waterfall cliff and ledge
function rock(x,y,z,sx,sy,sz,color='#777d66'){let o=ball(scene,mat(color),x,y,z,sx,sy,sz);o.rotation.set(rnd(-.3,.3),rnd(0,6),rnd(-.2,.2));return o}
for(let i=0;i<13;i++)rock(59+rnd(-7,7),rnd(1.5,5),-49+rnd(-7,5),rnd(2,5),rnd(2,5),rnd(2,5),i%2?'#85836b':'#6e7864');
const fall=new THREE.Mesh(new THREE.PlaneGeometry(10,15),new THREE.MeshPhysicalMaterial({color:'#b8e4df',transparent:true,opacity:.78,roughness:.14,side:THREE.DoubleSide,metalness:.05}));fall.position.set(53,5.4,-43);fall.rotation.y=-.23;scene.add(fall);
const fallFoam=mesh(new THREE.TorusGeometry(6,.35,8,42),new THREE.MeshBasicMaterial({color:'#d5eee0',transparent:true,opacity:.66}));fallFoam.rotation.x=Math.PI/2;fallFoam.position.set(50,.45,-34);
const droplets=[];for(let i=0;i<85;i++){const d=mesh(new THREE.SphereGeometry(rnd(.035,.12),6,5),new THREE.MeshBasicMaterial({color:'#daf3e8',transparent:true,opacity:.62}));d.userData={x:rnd(48,58),z:rnd(-43,-32),phase:rnd(0,6),height:rnd(3,14)};droplets.push(d)}
// mountains frame the horizon
for(let i=0;i<17;i++){const x=-175+i*22,z=-151-rnd(-8,24),h=rnd(28,57),r=rnd(19,34);const m=mesh(new THREE.ConeGeometry(r,h,7),mat(i%3?'#718b78':'#829780'));m.position.set(x,h/2-2,z);m.rotation.y=rnd(0,6);m.castShadow=false;const cap=mesh(new THREE.ConeGeometry(r*.56,h*.58,7),mat('#d4d7c4'));cap.position.set(x,h*.75,z);cap.castShadow=false}
// high drifting cloud banks, softly lit puffs
const clouds=[];for(let i=0;i<23;i++){const c=new THREE.Group();const cm=new THREE.MeshStandardMaterial({color:'#f5f4e9',roughness:1,transparent:true,opacity:.72});let count=4+Math.floor(Math.random()*4);for(let j=0;j<count;j++){let p=mesh(sphereGeo,cm,c);p.castShadow=false;p.scale.set(rnd(4,9),rnd(1.4,2.8),rnd(2.5,5));p.position.set(rnd(-8,8),rnd(-1.5,1.5),rnd(-3,3))}c.position.set(rnd(-160,160),rnd(43,72),rnd(-145,35));c.userData.speed=rnd(.35,1);scene.add(c);clouds.push(c)}
// cobbled lanes and the flower-ringed village square
const cobbleMat=new THREE.MeshStandardMaterial({color:'#9c998b',roughness:.98});
pathStrip([[-82,3],[-42,2],[-21,1],[0,2],[24,4],[42,8]],5.2,cobbleMat,.49);
pathStrip([[-5,-72],[-4,-38],[-2,-17],[0,2],[3,25],[8,43]],4.4,cobbleMat,.5);
const square=mesh(new THREE.CircleGeometry(13,48),mat('#b0a994'));square.rotation.x=-Math.PI/2;square.position.set(-2,.53,1);
// irregular individual pavers give the plaza a hand-laid surface
for(let i=0;i<260;i++){const a=rnd(0,Math.PI*2),r=Math.sqrt(Math.random())*12.1,x=-2+Math.cos(a)*r,z=1+Math.sin(a)*r;const p=block(scene,mat(i%5?'#b4ad99':'#c3b9a2'),x,.61,z,rnd(.48,1.2),.12,rnd(.36,.8));p.rotation.y=rnd(-.3,.3)}
function makeHouse(x,z,w=9,d=8,wall='#d9cdb0',roof='#a7523c',turn=0){
 const g=new THREE.Group();g.position.set(x,groundY(x,z)+.1,z);g.rotation.y=turn;scene.add(g);const wallmat=mat(wall),roofmat=mat(roof),timber=mat('#654532'),trim=mat('#e7dec9');
 block(g,wallmat,0,2.25,0,w,4.5,d);
 // triangular gable ends
 for(const xx of [-w/2+.03,w/2-.03]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([xx,4.45,-d/2,xx,4.45,d/2,xx,7.1,0],3));geo.setIndex([0,1,2]);geo.computeVertexNormals();mesh(geo,new THREE.MeshStandardMaterial({color:wall,side:THREE.DoubleSide}),g)}
 // two broad pitched roof planes, terracotta edges and ridge
 const roofG=new THREE.BufferGeometry(),v=[-w/2-.65,4.6,-d/2-.65,w/2+.65,4.6,-d/2-.65,-w/2-.65,7.35,0,w/2+.65,7.35,0,-w/2-.65,4.6,d/2+.65,w/2+.65,4.6,d/2+.65];roofG.setAttribute('position',new THREE.Float32BufferAttribute(v,3));roofG.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);roofG.computeVertexNormals();mesh(roofG,new THREE.MeshStandardMaterial({color:roof,roughness:.82,side:THREE.DoubleSide}),g);
 for(let xx=-w/2+.3;xx<w/2;xx+=.5){let beam=block(g,mat(roof==='#a7523c'?'#9c4938':'#a35b3d'),xx,4.7,0,.065,.09,d+1.05);beam.rotation.x=Math.atan2(2.75,d/2+.65);}
 block(g,timber,0,4.55,d/2+.035,w+.2,.22,.2);block(g,timber,0,4.55,-d/2-.035,w+.2,.22,.2);
 // timber framing on front facade
 block(g,timber,-w*.31,2.5,d/2+.045,.18,4,.13);block(g,timber,w*.31,2.5,d/2+.045,.18,4,.13);block(g,timber,0,4.35,d/2+.05,w,.17,.13);
 // shuttered windows and warm glazed panes
 for(const xx of [-w*.25,w*.25]){block(g,trim,xx,2.85,d/2+.09,1.38,1.42,.12);block(g,mat('#6a8b83',{roughness:.25,metalness:.1}),xx,2.88,d/2+.16,.91,1.02,.08);for(const q of [-1,1])block(g,mat('#77905f'),xx+q*.69,2.88,d/2+.2,.22,1.18,.13);block(g,timber,xx,2.88,d/2+.24,.08,1.02,.05)}
 // arched door with stone lintel and knob
 block(g,mat('#49372b'),0,1.3,d/2+.1,1.25,2.6,.18);block(g,mat('#81583b'),0,1.28,d/2+.2,1.02,2.45,.08);ball(g,mat('#d7b565'),.36,1.25,d/2+.27,.055);
 // chimney
 const ch=block(g,mat('#80604b'),w*.28,6.5,-d*.2,.78,2.7,.8);block(g,mat('#aa8060'),w*.28,7.88,-d*.2,.92,.2,.9);
 // flower planters and stepping stones
 for(const side of [-1,1]){block(g,mat('#765444'),side*w*.39,.67,d/2+.65,1.15,.42,.45);for(let i=0;i<7;i++){const f=mesh(new THREE.SphereGeometry(.11,7,6),[mat('#e6ad58'),mat('#cf7880'),mat('#eee0a1')][i%3],g);f.position.set(side*w*.39+rnd(-.45,.45),.98,d/2+.5+rnd(-.15,.15))}}
 return g;
}
makeHouse(-19,-11,10,9,'#d7c8aa','#a64f3c',-.05);makeHouse(-3,-19,9,8,'#e3d6b8','#bd6845',.12);makeHouse(14,-12,10,8,'#c9b99a','#9d4937',-.12);makeHouse(-25,7,9,8,'#d9d1bc','#b76447',.08);makeHouse(20,8,11,9,'#dfd0b1','#a94e37',.14);makeHouse(-15,23,10,8,'#cbbda2','#bd6945',-.06);makeHouse(7,25,9,8,'#e0d6bf','#a9513a',.1);
// church and bell tower overlook the square
{
 const g=new THREE.Group();g.position.set(-38,groundY(-38,-13),-13);scene.add(g);block(g,mat('#d5c9ad'),0,3.8,0,10,7.6,13);block(g,mat('#b5aa92'),0,7.6,0,10.5,.4,13.5);
 for(let s of [-1,1]){const roof=mesh(new THREE.ConeGeometry(4.5,4.6,4),mat('#a54e3b'),g);roof.position.set(0,10,0);roof.rotation.y=Math.PI/4}
 block(g,mat('#d6c9ad'),0,7,6.7,3.7,14,4);const sp=mesh(new THREE.ConeGeometry(2.3,5.6,4),mat('#9e503d'),g);sp.position.set(0,16.3,6.7);sp.rotation.y=Math.PI/4;block(g,mat('#f0e2c6'),0,13.7,6.7,2.7,.24,2.7);
 for(let x of [-2.7,2.7]){const win=mesh(new THREE.CircleGeometry(.65,16),mat('#526c6e'),g);win.position.set(x,4,6.56);block(g,mat('#e7d9be'),x,4,6.64,.12,1.5,.1)}
 const bell=cyl(g,mat('#d9b866'),0,13.5,6.65,.42,.3,.8);const arch=mesh(new THREE.TorusGeometry(.78,.12,8,14,Math.PI),mat('#5f4d3a'),g);arch.position.set(0,14.4,6.7);
}
// broadleaf oaks, silver birches, and dark firs around the valley
const treeTops=[];
function makeTree(x,z,kind='oak',scale=1){const y=groundY(x,z),g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);scene.add(g);cyl(g,mat(kind==='birch'?'#ddd4b5':'#70513a'),0,2.1,0,.42,.68,4.2,9);
 if(kind==='pine'){for(let i=0;i<4;i++){const c=mesh(new THREE.ConeGeometry(2.4-i*.38,4.2,9),i%2?M.pine:mat('#3f694f'),g);c.position.set(0,4.1+i*1.75,0)}}else{for(let i=0;i<6;i++){const b=ball(g,i%3===0?M.leaf2:M.leaf,rnd(-1.3,1.3),4.4+rnd(-.1,1.8),rnd(-1.2,1.2),rnd(1.7,2.4),rnd(1.7,2.3),rnd(1.7,2.2));treeTops.push({obj:b,phase:rnd(0,6),base:b.rotation.z})}}
 if(kind==='birch')for(let i=0;i<5;i++)block(g,mat('#534b3a'),0,1.1+i*.62,.37,.45,.08,.04);return g}
for(let i=0;i<68;i++){let x,z;do{x=rnd(-145,145);z=rnd(-135,135)}while((Math.abs(x)<34&&Math.abs(z)<34)||(x>34&&x<92&&z>-68&&z<82)||(x<-38&&x>-104&&z>20&&z<86));makeTree(x,z,Math.random()<.54?'pine':Math.random()<.5?'oak':'birch',rnd(.75,1.5))}
// orchard beyond the village lane
for(let row=0;row<4;row++)for(let col=0;col<6;col++){const x=37+col*5,z=-73+row*6;makeTree(x,z,'oak',.72);for(let k=0;k<4;k++)ball(scene,mat(k%2?'#ca6543':'#e4b458'),x+rnd(-1.4,1.4),groundY(x,z)+3.7+rnd(-.2,.9),z+rnd(-1.1,1.1),.22)}
function fence(x1,z1,x2,z2,spacing=2.2){const len=Math.hypot(x2-x1,z2-z1),n=Math.ceil(len/spacing),ang=Math.atan2(z2-z1,x2-x1);for(let i=0;i<=n;i++){const t=i/n,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;block(scene,mat('#725237'),x,1,z,.2,1.65,.2).rotation.y=ang;for(let y of [.65,1.35]){const r=block(scene,mat('#a37b50'),x,y,z,.13,.14,spacing+.08);r.rotation.y=ang}}}
// a working farm, barn and windmill below the western hills
pathStrip([[-100,45],[-78,42],[-60,43],[-42,49]],3.2,mat('#9a815d'),.49);
{
 const bx=-68,bz=33,g=new THREE.Group();g.position.set(bx,groundY(bx,bz),bz);scene.add(g);block(g,mat('#876243'),0,3.8,0,16,7.6,12);block(g,mat('#a34e3a'),0,7.8,0,18,.5,14);const roofGeom=new THREE.BufferGeometry();roofGeom.setAttribute('position',new THREE.Float32BufferAttribute([-9,7.9,-7,9,7.9,-7,0,12,0,-9,7.9,7,9,7.9,7],3));roofGeom.setIndex([0,1,2,2,1,4,0,2,3,2,4,3]);roofGeom.computeVertexNormals();mesh(roofGeom,new THREE.MeshStandardMaterial({color:'#a34e3a',side:THREE.DoubleSide}),g);
 block(g,mat('#613e2c'),0,2.8,6.08,4.7,5.4,.15);block(g,mat('#a57c51'),0,2.8,6.2,4.1,5.1,.12);block(g,mat('#68452f'),0,5.4,6.29,4.3,.16,.12);for(let s of [-1,1])block(g,mat('#ddd0b5'),s*5.5,2.4,6.08,2.4,2.3,.12);for(let x of [-7.7,7.7])block(g,mat('#4b382d'),x,3.8,0,.34,7.7,.4);block(g,mat('#51483a'),-5,6.2,6.12,3,.18,.1);block(g,mat('#e1cf9f'),0,6.7,6.24,2.6,.7,.15)
}
const crops=[];const cropMat=mat('#78934d'),stemMat=mat('#7d9b4e');
for(let row=0;row<13;row++)for(let col=0;col<17;col++){const x=-101+col*2.15,z=27+row*2.35;const patch=block(scene,mat((row+col)%3?'#765a3e':'#806344'),x,.55,z,1.75,.11,1.95);patch.rotation.y=rnd(-.03,.03);
 for(let k=0;k<3;k++){const xx=x+(k-1)*.43,yy=groundY(xx,z)+.65+rnd(0,.35),stem=cyl(scene,stemMat,xx,yy,z+rnd(-.35,.35),.055,.085,1.2,5);stem.rotation.z=rnd(-.12,.12);if((row+col)%4===0)ball(scene,mat('#d8ad4c'),xx,yy+.58,z,.15,.4,.15);else for(let side of [-1,1]){const leaf=mesh(new THREE.PlaneGeometry(.53,.12),cropMat);leaf.position.set(xx+side*.17,yy,z);leaf.rotation.set(rnd(-.2,.2),rnd(0,6),side*.45);leaf.material.side=THREE.DoubleSide}crops.push({obj:stem,phase:rnd(0,6),base:stem.rotation.z,x,z})}}
for(let r=0;r<6;r++)for(let c=0;c<11;c++){const x=-96+c*2.4,z=63+r*2.5,base=groundY(x,z);cyl(scene,mat('#6a8a49'),x,base+1.55,z,.11,.16,3,7);for(let i=0;i<4;i++){const leaf=mesh(new THREE.PlaneGeometry(1.35,.18),mat('#829849',.85,{side:THREE.DoubleSide}));leaf.position.set(x+(i%2?-.3:.3),base+.85+i*.48,z);leaf.rotation.set(.35,i*1.4,(i%2?-.55:.55));crops.push({obj:leaf,phase:rnd(0,6),base:leaf.rotation.z,x,z})}ball(scene,mat('#d4bd73'),x,base+2.6,z,.13,.4,.13)}
for(let r=0;r<4;r++)for(let c=0;c<9;c++){const x=-62+c*2,z=72+r*2.2,y=groundY(x,z);cyl(scene,mat('#628247'),x,y+.8,z,.055,.08,1.6,6);for(let side of [-1,1]){const l=mesh(new THREE.PlaneGeometry(.6,.22),mat('#71914a',.85,{side:THREE.DoubleSide}));l.position.set(x+side*.25,y+.75,z);l.rotation.z=side*.45}const f=new THREE.Group();f.position.set(x,y+1.7,z);scene.add(f);ball(f,mat('#d9a83b'),0,0,0,.29);for(let k=0;k<9;k++){const a=k*Math.PI*2/9,p=ball(f,mat('#e6c155'),Math.cos(a)*.35,Math.sin(a)*.35,0,.15,.25,.1);p.rotation.z=a-Math.PI/2}ball(f,mat('#534435'),0,0,.1,.17);crops.push({obj:f,phase:rnd(0,6),base:0,x,z})}
// a red-capped windmill on the rise
let millRotor;
{
 const g=new THREE.Group();g.position.set(-45,groundY(-45,60),60);scene.add(g);const tower=mesh(new THREE.CylinderGeometry(2.2,3.8,14,8),mat('#e0d1b3'),g);tower.position.y=7;const cap=mesh(new THREE.ConeGeometry(3.2,3.6,8),mat('#a94f37'),g);cap.position.y=15.4;const hub=new THREE.Group();hub.position.set(0,11.3,3.05);g.add(hub);millRotor=hub;ball(hub,mat('#765239'),0,0,0,.6);for(let i=0;i<4;i++){const a=i*Math.PI/2,blade=block(hub,mat('#e7dec7'),0,4.2,0,.52,7.6,.18);blade.rotation.z=a;const brace=block(hub,mat('#765239'),0,2.2,0,.15,4.6,.22);brace.rotation.z=a}
}
// pasture pens and their curious residents
fence(21,34,48,34);fence(48,34,48,54);fence(48,54,21,54);fence(21,54,21,34);
const animals=[];
function makeAnimal(kind,x,z,coat='#ece5d2'){
 const g=new THREE.Group();g.position.set(x,groundY(x,z),z);scene.add(g);const fur=mat(coat),dark=mat('#413a30'),legmat=mat('#55463a');
 if(kind==='cow'){ball(g,fur,0,1.35,0,1.15,.72,.62);ball(g,fur,1.05,1.65,.02,.43,.48,.42);ball(g,mat('#6a5041'),1.4,1.64,.04,.24,.25,.27);for(let s of [-1,1]){ball(g,mat('#cfbc9d'),1.02,2.03,s*.29,.17,.22,.13);ball(g,dark,1.25,1.74,s*.21,.045,.07,.035)}for(let i=0;i<3;i++)ball(g,mat('#6c5140'),rnd(-.6,.5),1.68,rnd(-.3,.3),.25,.25,.08);for(let x0 of [-.7,.7])for(let z0 of [-.37,.37]){const l=cyl(g,legmat,x0,.48,z0,.13,.16,.96,7);l.userData.leg=true}}
 else if(kind==='sheep'){ball(g,fur,0,1.14,0,.94,.65,.58);for(let i=0;i<9;i++)ball(g,fur,rnd(-.6,.6),1.3+rnd(-.15,.38),rnd(-.35,.35),.4,.4,.4);ball(g,dark,.75,1.34,.05,.28,.3,.28);for(let s of [-1,1])ball(g,mat('#eee4d0'),.72,1.53,s*.18,.12,.15,.12);for(let x0 of [-.5,.5])for(let z0 of [-.32,.32])cyl(g,legmat,x0,.4,z0,.11,.14,.8,6)}
 else {ball(g,mat('#d3a250'),0,.38,0,.37,.31,.32);ball(g,mat('#eee1bd'),.22,.55,0,.27,.25,.28);ball(g,mat('#bf5540'),.48,.5,0,.19,.09,.13);for(let s of [-1,1]){ball(g,mat('#342d26'),.31,.64,s*.12,.035);const tail=mesh(new THREE.ConeGeometry(.15,.55,5),mat('#b94d3b'),g);tail.position.set(-.35,.67,0);tail.rotation.z=.9}for(let s of [-1,1])cyl(g,dark,s*.17,.14,.12,.035,.04,.28,5)}
 animals.push({group:g,kind,home:new THREE.Vector3(x,0,z),phase:rnd(0,8),speed:rnd(.18,.42)});return g;
}
makeAnimal('cow',28,40,'#eee8d8');makeAnimal('cow',40,49,'#eee5d3');makeAnimal('sheep',32,50,'#f1eada');makeAnimal('sheep',43,39,'#dfd5bf');makeAnimal('chicken',25,48);makeAnimal('chicken',27,51);makeAnimal('chicken',46,45);
// vintage red tractor, handcart and parked country pickup
function makeVehicle(type,x,z,color){const g=new THREE.Group();g.position.set(x,groundY(x,z),z);scene.add(g);g.userData={type,homeX:x,homeZ:z};const body=mat(color),metal=mat('#3d4139',.48,{metalness:.45}),rubber=mat('#262823',.95);
 if(type==='tractor'){
 block(g,body,0,1.12,-.1,2.5,.75,3.5);block(g,mat('#d49a48'),0,1.8,-.25,1.6,.24,1.4);block(g,body,0,2.55,-.85,1.8,1.45,.18);block(g,mat('#a7c7c1',.22,{transparent:true,opacity:.58}),0,2.6,-.75,1.48,1.08,.08);block(g,body,0,3.32,-.8,1.9,.18,.2);cyl(g,metal,0,1.55,1.68,.22,.2,.4);for(let side of [-1,1]){for(let zz of [-1.12,1.18]){const big=mesh(new THREE.TorusGeometry(zz<0?.77:.49,.2,9,18),rubber,g);big.position.set(side*1.25,zz<0?.83:.55,zz);big.rotation.y=Math.PI/2;const hub=cyl(g,mat('#b7843c'),side*1.25,zz<0?.83:.55,zz,.24,.24,.16);hub.rotation.z=Math.PI/2}block(g,body,side*1.23,1.55,-1.05,.14,1.3,1.1)}
 }else if(type==='cart'){
 block(g,mat('#795438'),0,1,0,2.6,.25,3.7);for(let s of [-1,1])block(g,mat('#966943'),s*1.25,1.65,0,.18,1.25,3.7);for(let zz of [-1.25,1.25])block(g,mat('#966943'),0,1.65,zz,2.6,1.25,.18);const pole=block(g,mat('#75533a'),0,.8,2.75,.13,.14,2.7);for(let s of [-1,1]){const w=mesh(new THREE.TorusGeometry(.48,.12,8,16),rubber,g);w.position.set(s*1.48,.7,-.5);w.rotation.y=Math.PI/2}
 }else{block(g,mat('#638071'),0,1.3,0,2.8,.85,4.5);block(g,body,0,2.1,-.8,2.6,.95,2.4);block(g,mat('#9cbdb9',.3,{transparent:true,opacity:.55}),0,2.1,.42,2.3,.73,.08);for(let side of [-1,1])for(let zz of [-1.5,1.5]){const w=mesh(new THREE.TorusGeometry(.53,.18,9,18),rubber,g);w.position.set(side*1.34,.62,zz);w.rotation.y=Math.PI/2}}
 return g;
}
const tractor=makeVehicle('tractor',-54,20,'#a34132'),cart=makeVehicle('cart',-81,23,'#926d49'),pickup=makeVehicle('pickup',-57,12,'#587467');
// villagers with painted, hand-crafted clothes and idle gestures
const villagers=[];
function makeVillager(name,x,z,shirt,skirt,hat=false){const g=new THREE.Group();g.position.set(x,groundY(x,z),z);scene.add(g);const skin=mat('#d6a77e'),cloth=mat(shirt),lower=mat(skirt),hair=mat('#49392c');
 const torso=mesh(new THREE.CylinderGeometry(.32,.43,1.12,8),cloth,g);torso.position.y=1.38;ball(g,skin,0,2.18,0,.37,.42,.34);ball(g,hair,-.02,2.4,-.07,.38,.26,.35);
 if(hat){const brim=cyl(g,mat('#624d35'),0,2.57,0,.48,.48,.13,10);cyl(g,mat('#816a45'),0,2.78,0,.31,.31,.35,9)}
 for(let s of [-1,1]){const arm=cyl(g,cloth,s*.47,1.48,0,.13,.16,.9,7);arm.rotation.z=s*.2;const hand=ball(g,skin,s*.52,1.02,0,.13);const leg=cyl(g,lower,s*.19,.48,0,.14,.17,.85,7);leg.userData.leg=true;block(g,mat('#4b382d'),s*.19,.07,.07,.29,.15,.46)}
 const scarf=block(g,mat('#b8764a'),0,1.95,.01,.58,.12,.43);scarf.rotation.z=-.1;
 villagers.push({name,group:g,home:new THREE.Vector3(x,0,z),phase:rnd(0,7),legs:g.children.filter(o=>o.userData.leg),speed:rnd(.28,.5),isElin:name==='Elin'});return g;
}
const elin=makeVillager('Elin',4,3,'#9b694c','#655040',true);
makeVillager('Tomas',-11,-2,'#78917e','#53483b',true);makeVillager('Pia',13,5,'#c27b68','#796345',false);makeVillager('Jean',-13,12,'#60798a','#4c493b',true);
// tiny flocks trace lazy circles overhead
const birds=[];
for(let f=0;f<3;f++){const flock=[];for(let i=0;i<5;i++){const g=new THREE.Group(),birdmat=mat('#394a46',.8);const body=ball(g,birdmat,0,0,0,.27,.11,.12);for(let s of [-1,1]){const wing=mesh(new THREE.ConeGeometry(.12,.7,4),birdmat,g);wing.position.set(s*.28,.08,0);wing.rotation.z=s*-.7}scene.add(g);flock.push({obj:g,offset:i*.12,phase:i*2})}birds.push({items:flock,center:new THREE.Vector3(rnd(-100,100),rnd(25,42),rnd(-80,50)),phase:rnd(0,6),speed:rnd(.12,.26)})}
// floating meadow motes and warm village lanterns
for(let i=0;i<90;i++){const d=mesh(new THREE.SphereGeometry(rnd(.025,.055),5,4),new THREE.MeshBasicMaterial({color:i%3?'#ffe9a7':'#ffffff',transparent:true,opacity:.48}));d.position.set(rnd(-35,35),rnd(.8,5),rnd(-30,36));d.userData={phase:rnd(0,8),baseY:d.position.y};}
// Player and follow camera
const player=new THREE.Group();scene.add(player);player.position.set(1,groundY(1,9),9);
const playerBody=new THREE.Group();player.add(playerBody);const pSkin=mat('#c99672'),pCoat=mat('#526d61'),pPants=mat('#4c4a3e');
const torso=mesh(new THREE.CylinderGeometry(.34,.43,1.1,9),pCoat,playerBody);torso.position.y=1.35;ball(playerBody,pSkin,0,2.05,0,.34,.39,.33);ball(playerBody,mat('#493a2d'),0,2.28,-.04,.35,.23,.34);cyl(playerBody,mat('#97764a'),0,2.45,0,.37,.37,.14,10);
for(let s of [-1,1]){cyl(playerBody,pCoat,s*.43,1.38,0,.14,.16,.83,8).rotation.z=s*.12;cyl(playerBody,pPants,s*.18,.48,0,.15,.17,.82,8);block(playerBody,mat('#46382e'),s*.18,.07,.1,.3,.15,.43)}
const keys={};let started=false,paused=false,mounted=false,harvested=0,questStage=0,toastTimer=0,walkClock=0,cameraYaw=0,joy={x:0,y:0};
function showToast(t){ui.toast.textContent=t;ui.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2500)}
function updateQuest(){if(questStage===0){ui.title.textContent='A little help for the mill';ui.text.textContent='Find Elin by the village square.';ui.count.textContent='0 / 3 steps';ui.fill.style.width='0%'}else if(questStage===1){ui.title.textContent='Gather the golden flowers';ui.text.textContent=`Collect three sunny blooms from the meadow. (${harvested}/3)`;ui.count.textContent=`${harvested} / 3 bundles`;ui.fill.style.width=`${harvested/3*66}%`}else if(questStage===2){ui.title.textContent='A little help for the mill';ui.text.textContent='Take your harvest to the old windmill.';ui.count.textContent='2 / 3 steps';ui.fill.style.width='66%'}else{ui.title.textContent='The valley says thank you';ui.text.textContent='Errand complete. Take the long way home.';ui.count.textContent='ALL DONE · ✦';ui.fill.style.width='100%'}}
function near(a,b,dist){return Math.hypot(a.x-b.x,a.z-b.z)<dist}
function interact(){const who=player.position;
 if(!mounted&&near(who,elin.position,3.8)&&questStage===0){questStage=1;updateQuest();showToast('Elin: The windmill needs a little sunshine.');return}
 if(mounted){mounted=false;player.visible=true;player.position.set(tractor.position.x+2,groundY(tractor.position.x+2,tractor.position.z),tractor.position.z);showToast('Back on your feet.');return}
 if(near(who,tractor.position,3.3)){mounted=true;player.visible=false;showToast('Tractor ready · W to drive, A / D to steer');return}
 if(questStage===1&&who.x>-67&&who.x<-43&&who.z>65&&who.z<85){harvested++;if(harvested>=3)questStage=2;updateQuest();showToast(['A golden bloom for the mill!','The field smells like summer.','Lovely. The mill is just up the hill.'][Math.min(harvested-1,2)]);return}
 if(questStage===2&&near(who,{x:-45,z:60},9)){questStage=3;updateQuest();showToast('The old sails catch the breeze. Errand complete!');return}
 if(near(who,cart.position,3)||near(who,pickup.position,3)){showToast('A sturdy old ride. Try the red tractor by the barn.');return}
 showToast('Nothing to do here just yet.');
}
function nearestPrompt(){const p=mounted?tractor.position:player.position;let prompt='';if(mounted)prompt='Hop out';else if(near(p,tractor.position,3.3))prompt='Drive the tractor';else if(questStage===0&&near(p,elin.position,3.8))prompt='Talk to Elin';else if(questStage===1&&p.x>-67&&p.x<-43&&p.z>65&&p.z<85)prompt='Gather golden flowers';else if(questStage===2&&near(p,{x:-45,z:60},9))prompt='Deliver flowers to the mill';else if(near(p,cart.position,3)||near(p,pickup.position,3))prompt='Look at vehicle';ui.interactionLabel.textContent=prompt;ui.interaction.classList.toggle('show',!!prompt)}

// Input and controls
const key = e => { keys[e.code]=e.type==='keydown'; };
addEventListener('keydown', key);
addEventListener('keyup', key);
addEventListener('blur', () => Object.keys(keys).forEach(k => keys[k]=false));

ui.play.addEventListener('click', () => {
  started=true;
  ui.welcome.classList.add('hidden');
  ui.hud.classList.add('visible');
  ui.bottom.classList.add('visible');
  showToast('Welcome to Bellflowers Valley');
});

addEventListener('keydown', e => {
  if(e.code==='KeyE' && !e.repeat && started && !paused) interact();
  if(e.code==='Escape' && started){ paused=!paused; ui.pause.classList.toggle('show',paused); ui.hud.classList.toggle('paused',paused); }
});

const minimapCtx=ui.map.getContext('2d');
function drawMap(){
  const ctx=minimapCtx,w=ui.map.width,h=ui.map.height,scale=w/310;
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#87966f';ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#668c6a';ctx.beginPath();ctx.ellipse(w*.5,h*.48,45,62,.1,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#c7b58d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(10,h*.58);ctx.lineTo(w*.45,h*.56);ctx.lineTo(w*.67,h*.42);ctx.lineTo(w*.88,h*.48);ctx.stroke();
  ctx.strokeStyle='#78a8a1';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(w*.74,-5);ctx.bezierCurveTo(w*.64,35,w*.55,75,w*.82,h+5);ctx.stroke();
  const pos=mounted?tractor.position:player.position;
  const mx=(pos.x+155)*scale,my=(155-pos.z)*scale;
  ctx.save();ctx.translate(mx,my);ctx.rotate(-cameraYaw);ctx.fillStyle='#f2dfad';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore();
}

// Desktop drag / touch camera orbit
let dragging=false,lastX=0,lastY=0;
canvas.addEventListener('pointerdown', e => { dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId); });
canvas.addEventListener('pointermove', e => { if(dragging){cameraYaw-= (e.clientX-lastX)*.004;lastX=e.clientX;lastY=e.clientY;} });
canvas.addEventListener('pointerup', () => dragging=false);
canvas.addEventListener('pointercancel', () => dragging=false);

// Optional mobile joystick created dynamically
if(matchMedia('(pointer: coarse)').matches){
  const joyEl=document.createElement('div');joyEl.id='mobile-joystick';joyEl.innerHTML='<div id="joy-knob"></div>';document.body.appendChild(joyEl);
  const action=document.createElement('button');action.id='mobile-action';action.textContent='E';document.body.appendChild(action);
  const knob=$('#joy-knob');let active=false,base={x:0,y:0};
  const reset=()=>{active=false;joy.x=0;joy.y=0;knob.style.transform='translate(-50%,-50%)'};
  joyEl.addEventListener('pointerdown',e=>{active=true;base.x=e.clientX;base.y=e.clientY;joyEl.setPointerCapture(e.pointerId)});
  joyEl.addEventListener('pointermove',e=>{if(!active)return;let dx=e.clientX-base.x,dy=e.clientY-base.y;const l=Math.hypot(dx,dy),r=38;if(l>r){dx*=r/l;dy*=r/l}knob.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;joy.x=dx/r;joy.y=-dy/r});
  joyEl.addEventListener('pointerup',reset);joyEl.addEventListener('pointercancel',reset);
  action.addEventListener('pointerdown',e=>{e.prevent.preventDefault?.();if(started&&!paused)interact()});
}

function updateLocation(pos){
  let text='OPEN COUNTRYSIDE';
  if(pos.x>-35&&pos.x<28&&pos.z>-30&&pos.z<34)text='VILLAGE SQUARE';
  else if(pos.x<-45&&pos.z>20&&pos.z<72)text='WESTERN FARM';
  else if(pos.x>35&&pos.z>-105&&pos.z<-25)text='RIVER GARDENS';
  else if(pos.z<-85)text='HIGH MEADOW';
  ui.location.lastChild.textContent=' '+text;
}

const clock=new THREE.Clock();
let elapsed=0;
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.05);elapsed+=dt;
  if(!paused){
    clouds.forEach(c=>{c.position.x+=c.userData.speed*dt;if(c.position.x>178)c.position.x=-178});
    treeTops.forEach(t=>t.obj.rotation.z=t.base+Math.sin(elapsed*.45+t.phase)*.018);
    if(millRotor)millRotor.rotation.z-=dt*.28;
    fall.material?.color.setHSL(.48,.25+Math.sin(elapsed*.8)*.04,.74);
    droplets.forEach(d=>{const u=d.userData,uPhase=(elapsed*.72+u.phase)%1;d.position.set(u.x+Math.sin(elapsed*3+d.phase)*.16,11-uPhase*10,u.z+Math.sin(uPhase*Math.PI)*2);d.visible=uPhase<.9});
    crops.forEach(c=>{c.obj.rotation.z=c.base+Math.sin(elapsed*.7+c.phase)*.018});
    animals.forEach(a=>{const t=a.phase+elapsed*a.speed,g=a.group;g.position.x=a.home.x+Math.sin(t*.7)*1.3;g.position.z=a.home.z+Math.cos(t*.5)*.9;g.rotation.y=Math.atan2(Math.cos(t*.7)*.91,-Math.sin(t*.5)*.65)});
    villagers.forEach(v=>{const t=elapsed*v.speed+v.phase;v.group.position.x=v.home.x+Math.sin(t*.24)*.55;v.group.position.z=v.home.z+Math.cos(t*.18)*.35;v.group.rotation.y=Math.atan2(Math.cos(t*.24)*.55,-Math.sin(t*.18)*.35)});
    birds.forEach(f=>{f.items.forEach((b,i)=>{const a=elapsed*f.speed+b.offset*2*Math.PI;b.obj.position.set(f.center.x+Math.cos(a+i*.12)*18+i*.9,f.center.y+Math.sin(a*2+b.phase)*2+i*.35,f.center.z+Math.sin(a+i*.12)*8)});});

    if(started){
      let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
      let right=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
      if(mounted){
        const steer=(keys.KeyA||keys.ArrowLeft?-1:0)+(keys.KeyD||keys.ArrowRight?1:0)-joy.x*.7;
        const throttle=Math.max(-.25,Math.min(1,(forward)));
        tractor.rotation.y+=steer*dt*.72*Math.sign(throttle||1);
        const speed=throttle*(keys.ShiftLeft||keys.ShiftRight?7.5:5.2);
        tractor.position.x+=Math.sin(tractor.rotation.y)*speed*dt;
        tractor.position.z+=Math.cos(tractor.rotation.y)*speed*dt;
        tractor.position.x=clamp(tractor.position.x,-145,145);tractor.position.z=clamp(tractor.position.z,-135,135);tractor.position.y=groundY(tractor.position.x,tractor.position.z);
        ui.speed.textContent=Math.round(Math.abs(speed)*7)+' KM/H';
      }else{
        const moving=forward!==0||right!==0;
        if(moving){
          const mag=Math.hypot(forward,right)||1;forward/=mag;right/=mag;
          const sprint=keys.ShiftLeft||keys.ShiftRight;
          const speed=sprint?5.4:3.15;
          const dx=(Math.sin(cameraYaw)*forward+Math.cos(cameraYaw)*right)*speed*dt;
          const dz=(Math.cos(cameraYaw)*forward-Math.sin(cameraYaw)*right)*speed*dt;
          player.position.x=clamp(player.position.x+dx,-145,145);player.position.z=clamp(player.position.z+dz,-135,135);player.position.y=groundY(player.position.x,player.position.z);
          player.rotation.y=Math.atan2(dx,dz);walkClock+=dt*(sprint?11:8);
          playerBody.children.forEach(o=>{if(o.userData.leg||o.geometry?.type==='CylinderGeometry'){} });
        } else walkClock=0;
      }
      nearestPrompt();
    }
  }

  const target=mounted?tractor.position:player.position;
  const camDistance=mounted?12:8.8;
  const behind=new THREE.Vector3(Math.sin(cameraYaw)*camDistance, mounted?7:5.2, Math.cos(cameraYaw)*camDistance);
  const desired=target.clone().add(behind);
  camera.position.lerp(desired,.08);camera.lookAt(target.x,target.y+(mounted?1.7:1.4),target.z);
  updateLocation(target);drawMap();
  renderer.render(scene,camera);
}

addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight)});

camera.position.set(12,8,18);camera.lookAt(player.position);
updateQuest();animate();


