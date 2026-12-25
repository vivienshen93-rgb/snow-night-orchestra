(() => {
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let renderer;
try {renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}
catch(e){document.querySelector('#fallback').style.display='grid';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
document.querySelector('#stage').appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x10283e);scene.fog=new T.FogExp2(0x10283e,.019);
const camera=new T.PerspectiveCamera(43,innerWidth/innerHeight,.1,110);
let follow=false,panelHeight=180;
function fitProjection(){camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=follow?0:-Math.min(.24,panelHeight/innerHeight);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
fitProjection();
let seed=43291;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function mat(c,metal=0,rough=.65,em=0,intensity=0){return new T.MeshStandardMaterial({color:c,metalness:metal,roughness:rough,emissive:em,emissiveIntensity:intensity,side:T.DoubleSide})}
const snow=mat(0xc8ddeb,.04,.84), ice=mat(0x397992,.55,.24), gold=mat(0xe9b65e,.68,.24), bright=mat(0xffdc8a,.35,.27,0xffa82e,1.7), green=mat(0x07533e,.12,.66), tips=mat(0x168264,.12,.58), dark=mat(0x182437), ivory=mat(0xffe4b0), eye=mat(0xfff0d2), pupil=mat(0x172033,.18,.25), red=mat(0xb83142,.32,.36), wood=mat(0x8c4026,.15,.42), amber=mat(0xd98139,.2,.37), teal=mat(0x1f8885,.22,.39), clay=mat(0x64a0ac,.1,.6);
function mesh(g,m,p=scene,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o}
const sphereG=new T.SphereGeometry(1,16,12);
function ball(p,m,x,y,z,a,b=a,c=a){let o=mesh(sphereG,m,p,x,y,z);o.scale.set(a,b,c);return o}
function box(p,m,x,y,z,a,b,c){return mesh(new T.BoxGeometry(a,b,c),m,p,x,y,z)}
function cyl(p,m,x,y,z,top,bot,h,n=32){return mesh(new T.CylinderGeometry(top,bot,h,n),m,p,x,y,z)}
function ring(p,m,x,y,z,r,t){let o=mesh(new T.TorusGeometry(r,t,8,64),m,p,x,y,z);o.rotation.x=Math.PI/2;return o}
function rod(p,m,a,b,r=.045){let v=V(...b).sub(V(...a)),o=mesh(new T.CylinderGeometry(r,r,v.length(),10),m,p,...V(...a).addScaledVector(v,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function curve(p,m,pts,r=.045){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),32,r,8,false),m,p)}
function group(p=scene){let g=new T.Group();p.add(g);return g}
function star(p,x,y,z,r,m){let s=new T.Shape();for(let i=0;i<10;i++){let a=Math.PI/2+i*Math.PI/5,b=i%2?r*.43:r;let X=Math.cos(a)*b,Y=Math.sin(a)*b;i?s.lineTo(X,Y):s.moveTo(X,Y)}s.closePath();return mesh(new T.ExtrudeGeometry(s,{depth:r*.2,bevelEnabled:true,bevelSize:r*.035,bevelThickness:r*.035,bevelSegments:2}),m,p,x,y,z)}
// Soft luminous discs use a generated radial texture.
let cv=document.createElement('canvas');cv.width=cv.height=128;let ctx=cv.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,'rgba(255,255,255,.7)');gr.addColorStop(.5,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);let glowTex=new T.CanvasTexture(cv);
function glow(p,x,y,z,color,size,opacity=.7){let o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));p.add(o);o.position.set(x,y,z);o.scale.set(size,size,1);return o}
scene.add(new T.HemisphereLight(0xd2e8ff,0x7492b5,2.25));
let moon=new T.DirectionalLight(0xc4deff,2.4);moon.position.set(-8,17,-6);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:1,far:55});moon.shadow.camera.updateProjectionMatrix();moon.shadow.bias=-.0005;scene.add(moon);
let warm=new T.PointLight(0xffbd66,50,17,2);warm.position.set(0,3,0);scene.add(warm);
let sky=new T.Mesh(new T.SphereGeometry(85,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{low:{value:new T.Color(0x20354e)},high:{value:new T.Color(0x040b20)}},
 vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.0)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.0);}',
 fragmentShader:'varying vec3 wp; uniform vec3 low; uniform vec3 high; void main(){float h=normalize(wp-cameraPosition).y; gl_FragColor=vec4(mix(low,high,smoothstep(-0.08,0.56,h)),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'
}));sky.renderOrder=-10;scene.add(sky);
let mc=document.createElement('canvas');mc.width=mc.height=256;let mx=mc.getContext('2d');mx.fillStyle='#ffeac0';mx.fillRect(0,0,256,256);
for(let i=0;i<65;i++){let x=rnd()*256,y=rnd()*256,r=2+rnd()*19;mx.fillStyle='rgba(165,143,111,'+(.025+rnd()*.09)+')';mx.beginPath();mx.arc(x,y,r,0,Math.PI*2);mx.fill()}
let moonMap=new T.CanvasTexture(mc);moonMap.colorSpace=T.SRGBColorSpace;
ball(scene,new T.MeshBasicMaterial({map:moonMap,fog:false}),15,10,-39,2.2);
glow(scene,15,10,-39,0xffe6a5,11,.55);
// Snowfield and the circular illuminated stage.
cyl(scene,snow,0,-.275,0,75,75,.55,96);
let stage=group();cyl(stage,ice,0,.12,0,3.48,3.65,.35,80);cyl(stage,gold,0,.32,0,3.38,3.48,.12,80);cyl(stage,snow,0,.44,0,3.32,3.36,.16,80);
ring(stage,bright,0,.36,0,3.42,.035);ring(stage,gold,0,.535,0,3.05,.025);
for(let i=0;i<56;i++){let a=i*Math.PI*2/56;ball(stage,i%4?gold:bright,3.49*Math.cos(a),.19,3.49*Math.sin(a),.035,.065,.035)}
for(let i=0;i<110;i++){let a=rnd()*6.283,r=16+rnd()*44;ball(scene,snow,Math.cos(a)*r,-.25,Math.sin(a)*r,1.8+rnd()*5,.25+rnd()*1.8,2+rnd()*4)}
// Distant firs and mountain silhouettes.
let forest=[];
for(let i=0;i<100;i++){let a=rnd()*Math.PI*2,r=20+rnd()*27;forest.push([Math.cos(a)*r,Math.sin(a)*r,1.6+rnd()*4.3])}
function instances(geo,material,transforms){let o=new T.InstancedMesh(geo,material,transforms.length),d=new T.Object3D();transforms.forEach(([x,y,z,sx,sy,sz,ang=0],i)=>{d.position.set(x,y,z);d.scale.set(sx,sy,sz);d.rotation.y=ang;d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
let evergreen=[],caps=[],trunks=[];
for(let [x,z,h] of forest){trunks.push([x,.35,z,.12,.7,.12]);for(let j=0;j<3;j++){let y=h*(.32+j*.22),r=h*(.29-j*.065);evergreen.push([x,y,z,r,h*.48,r]);caps.push([x,y+h*.095,z,r*.70,h*.31,r*.70])}}
instances(new T.ConeGeometry(1,1,9),green,evergreen);instances(new T.ConeGeometry(1,1,9),snow,caps);instances(new T.CylinderGeometry(1,1,1,8),wood,trunks);
let mountainMat=mat(0x7595ac,.02,.95);
for(let i=0;i<32;i++){let a=i*6.283/32,r=48+rnd()*9,x=r*Math.cos(a),z=r*Math.sin(a),h=5+rnd()*8;
 let g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;
 for(let j=0;j<p.count;j++){let X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),n=1+.16*Math.sin(X*19+Z*13+Y*7);p.setXYZ(j,X*n,Y*n,Z*n)}g.computeVertexNormals();
 let o=mesh(g,mountainMat,scene,x,-h*.24,z);o.scale.set(7+rnd()*6,h*.75,7+rnd()*5);o.rotation.y=rnd()*6;
}
// Warm lanterns mark the edge of the courtyard.
for(let i=0;i<9;i++){let a=Math.PI+i*Math.PI/8,x=4.45*Math.cos(a),z=4.45*Math.sin(a),g=group();g.position.set(x,0,z);
 cyl(g,ice,0,.08,0,.22,.29,.14,16);cyl(g,gold,0,.38,0,.035,.055,.6,12);
 cyl(g,gold,0,.68,0,.23,.16,.09,8);cyl(g,bright,0,.88,0,.145,.145,.32,8);
 cyl(g,gold,0,1.08,0,.07,.24,.17,8);ball(g,gold,0,1.19,0,.06);
 for(let j=0;j<4;j++){let b=j*Math.PI/2;rod(g,gold,[.15*Math.cos(b),.72,.15*Math.sin(b)],[.15*Math.cos(b),1.04,.15*Math.sin(b)],.015)}
 glow(g,0,.88,0,0xffb64e,1.1,.58)
}
// The tree has a faceted evergreen core and ascending luminous silk ribbons.
let tree=group();cyl(tree,wood,0,.83,0,.23,.34,.65);
for(let j=0;j<9;j++){let y=1.23+j*.68,r=2.32*(1-j/10);let o=cyl(tree,j%2?green:tips,0,y+.57,0,.015,r,1.55,18);o.rotation.y=j*.39}
for(let i=0;i<600;i++){let h=rnd()*6.4,y=1.04+h,r=2.28*(1-h/7.15)*( .89+rnd()*.12),a=rnd()*6.283;let o=ball(tree,i%13===0?gold:tips,Math.cos(a)*r,y,Math.sin(a)*r,.032+rnd()*.055,.045+rnd()*.10,.032+rnd()*.055)}
let ribbonParts=[];
function makeRibbon(phase,turns,width,material){let pos=[],idx=[],N=600;for(let i=0;i<=N;i++){let t=i/N,y=.75+t*7.05,r=2.65*(1-t)+.04,a=phase+t*Math.PI*2*turns;for(let k of [-1,1]){let yy=y+k*width*(1-.55*t)/2;pos.push(r*Math.cos(a),yy,r*Math.sin(a))}if(i<N){let v=i*2;idx.push(v,v+1,v+2,v+1,v+3,v+2)}}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();let o=mesh(g,material,tree);ribbonParts.push(g);return o}
let ribbonMat=mat(0xffd37e,.46,.2,0xffa329,2.5);
makeRibbon(0,5.3,.28,ribbonMat);makeRibbon(Math.PI,5.3,.075,bright);
let bulbs=[];
for(let i=0;i<140;i++){let t=i/140,a=t*6.283*5.3,r=2.65*(1-t)+.045,x=r*Math.cos(a),y=.76+t*7.05,z=r*Math.sin(a);ball(tree,bright,x,y,z,.05);if(i%2===0){let s=glow(tree,x,y,z,0xffac40,.85,.8);bulbs.push(s)}}
// Small sprays break up the fir's silhouette.
let needles=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),tips,180),dummy=new T.Object3D();
for(let i=0;i<180;i++){let tier=Math.floor(i/20),a=i*2.39996,y=1.22+tier*.68+rnd()*.25,r=2.22*(1-tier/10);dummy.position.set(r*Math.cos(a),y,r*Math.sin(a));dummy.rotation.set(0,-a,0);dummy.scale.set(.42*(1-tier*.055),.13,.22);dummy.updateMatrix();needles.setMatrixAt(i,dummy.matrix)}tree.add(needles);needles.castShadow=true;
for(let i=0;i<44;i++){let t=.08+rnd()*.80,a=rnd()*6.283,r=2.35*(1-t)+.08,x=r*Math.cos(a),y=1.05+t*6.65,z=r*Math.sin(a);ball(tree,i%3===0?red:gold,x,y,z,.095+rnd()*.05);cyl(tree,gold,x,y+.13,z,.04,.04,.05,10)}
let topper=group(tree);topper.position.y=7.97;star(topper,0,0,0,.53,mat(0xffc75a,.55,.23,0xffa621,1.1));glow(topper,0,0,0,0xffbd48,2.7,.85);
// Instrument actors. All are built in local coordinates, facing +Z.
const defs=[
 {id:'cello',name:'大提琴',en:'CELLO',color:'#efb665',x:-5.9,z:1.6},
 {id:'piano',name:'钢琴',en:'PIANO',color:'#b9dbef',x:5.7,z:1.2},
 {id:'guzheng',name:'古筝',en:'GUZHENG',color:'#e5b47e',x:-4.8,z:5.5},
 {id:'ruan',name:'中阮',en:'Z H O N G R U A N',color:'#e5a86b',x:-1.8,z:6.7},
 {id:'ocarina',name:'陶笛',en:'O CARINA',color:'#83d6da',x:1.2,z:6.9},
 {id:'hulusi',name:'葫芦丝',en:'HULUSI',color:'#e4d188',x:4,z:6.2},
 {id:'drum',name:'鼓',en:'DRUM',color:'#f09387',x:6.7,z:4.7}
];
function face(p,x,y,z,s=1){let f=group(p);f.position.set(x,y,z);f.scale.setScalar(s);for(let k of [-1,1]){ball(f,eye,k*.18,.09,0,.13,.17,.075);ball(f,pupil,k*.18+.025,.085,.067,.058,.095,.035);ball(f,eye,k*.18+.04,.13,.092,.021);ball(f,red,k*.32,-.09,.01,.075,.035,.025);rod(f,dark,[k*.09,.29,0],[k*.27,.32,0],.022)}ball(f,gold,0,-.035,.065,.061,.075,.075);curve(f,dark,[[-.13,-.14,.035],[0,-.22,.07],[.13,-.14,.035]],.025)}
// Preserve each original pose, including the reclined ocarina. Extend
// the upper end of the original curved leg into the shell in body space.
const sockets=[[.2,.83,0],[.43,1.24,.12],[.39,1.12,0],[.19,.94,0],[.18,1.01,0],[.15,.84,-.07],[.26,1.02,0]];
function limbs(p,spread,hip,i){for(let k of [-1,1]){let x=k*spread;const [w,y,z]=sockets[i];curve(p,gold,[[k*w,y,z],[k*.25,hip,0],[x,.38,.03],[x+k*.06,.13,.12]],.065);ball(p,dark,x+k*.09,.105,.20,.18,.10,.28);curve(p,gold,[[k*.19,1.15,0],[k*(spread+.06),1.18,0],[k*(spread+.40),.98,.04],[k*(spread+.53),1.28,.12]],.055);ball(p,ivory,k*(spread+.53),1.29,.12,.13,.15,.12)}}
function celloBody(p){let s=new T.Shape();s.moveTo(0,.65);s.bezierCurveTo(-.57,.58,-.64,1.0,-.36,1.25);s.bezierCurveTo(-.19,1.42,-.47,1.57,-.42,1.85);s.bezierCurveTo(-.36,2.14,-.13,2.12,0,2.12);s.bezierCurveTo(.13,2.12,.36,2.14,.42,1.85);s.bezierCurveTo(.47,1.57,.19,1.42,.36,1.25);s.bezierCurveTo(.64,1,.57,.58,0,.65);return mesh(new T.ExtrudeGeometry(s,{depth:.24,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:3}),amber,p,0,0,-.13)}
function grand(p){let s=new T.Shape();s.moveTo(-.95,-.55);s.lineTo(.9,-.55);s.lineTo(.9,-.1);s.bezierCurveTo(.7,.1,.22,.0,.15,.5);s.bezierCurveTo(.0,.95,-.6,.88,-.95,.75);s.closePath();let o=mesh(new T.ExtrudeGeometry(s,{depth:.28,bevelEnabled:true,bevelSize:.04,bevelThickness:.035}),dark,p,0,1.15,0);o.rotation.x=-Math.PI/2;return o}
let actors=[],drumStick=null;
defs.forEach((d,i)=>{
 let root=group();root.position.set(d.x,0,d.z);root.rotation.y=Math.atan2(-d.x,14-d.z)*.38;let body=group(root);
 let shadow=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x264458,transparent:true,opacity:.26,depthWrite:false}),root,0,.006,0);shadow.rotation.x=-Math.PI/2;shadow.scale.set(1,.63,1);shadow.castShadow=false;
 if(i===0||i===2){cyl(root,wood,0,.23,-.21,.31,.36,.4,20);ball(root,red,0,.46,-.21,.39,.10,.34);ring(root,gold,0,.42,-.21,.32,.025)}
 if(i===4){ball(root,teal,-.78,.14,-.04,.77,.14,.35);ring(root,gold,-.78,.16,-.04,.26,.015)}
 if(i===0){limbs(body,.38,.72,i);celloBody(body);box(body,wood,0,2.37,0,.13,.7,.16);box(body,dark,0,2.15,.16,.105,.55,.045);ball(body,wood,0,2.77,0,.12,.15,.12);for(let k of [-1,1])rod(body,gold,[k*.08,2.61,0],[k*.22,2.61,0],.035);face(body,0,1.66,.19,.74);for(let k of [-1,1])curve(body,dark,[[k*.29,1.42,.19],[k*.23,1.24,.20],[k*.31,1.08,.19]],.025);rod(body,gold,[-.67,1.02,.26],[.68,1.65,.26],.024)}
 if(i===1){limbs(body,.72,.58,i);grand(body);box(body,ivory,0,1.19,.64,1.75,.13,.34);for(let n=0;n<15;n++){let x=-.82+n*.117;box(body,eye,x,1.27,.69,.107,.055,.28);if(![2,6].includes(n%7))box(body,pupil,x+.052,1.32,.60,.055,.08,.18)}for(let x of [-.72,.65])for(let z of [-.4,.35])rod(body,gold,[x,.15,z],[x,1.13,z],.065);let lid=box(body,dark,-.14,1.63,-.08,1.55,.075,1.15);lid.rotation.z=.22;face(body,-.18,1.69,.51,.78)}
 if(i===2){limbs(body,.7,.62,i);let g=group(body);g.position.y=1.12;g.rotation.x=.26;box(g,wood,0,0,0,2.05,.22,.65);box(g,amber,0,.12,0,1.95,.06,.61);for(let n=0;n<14;n++){let z=-.26+n*.04;rod(g,gold,[-.92,.17,z],[.92,.17,z],.009);let x=-.54+n*.07;box(g,ivory,x,.18,z,.035,.1,.025)}face(body,0,.98,.36,.66)}
 if(i===3){limbs(body,.43,.65,i);let o=cyl(body,amber,0,1.27,0,.54,.54,.23,40);o.rotation.x=Math.PI/2;let r=mesh(new T.TorusGeometry(.49,.033,8,48),gold,body,0,1.27,.13);box(body,wood,0,2.03,0,.15,.92,.16);box(body,dark,0,2.5,0,.21,.22,.16);for(let k of [-1,1])for(let y of [2.45,2.57])ball(body,gold,k*.15,y,0,.065);face(body,0,1.34,.17,.8)}
 if(i===4){limbs(body,.43,.62,i);let o=ball(body,clay,0,1.27,0,.52,.45,.31);let mouth=ball(body,clay,0,1.57,-.08,.19,.29,.17);for(let n=0;n<5;n++)ball(body,dark,-.35+n*.17,1.00,.24,.052,.05,.025);face(body,0,1.40,.27,.68)}
 if(i===5){limbs(body,.36,.6,i);ball(body,amber,0,1.66,0,.24,.35,.23);ball(body,amber,0,1.95,0,.16,.20,.16);cyl(body,gold,0,2.16,0,.07,.08,.18,12);for(let k=-1;k<=1;k++){let x=k*.15;rod(body,wood,[x,.73,-.07],[x,1.65,-.07],.055);ring(body,gold,x,.76,-.07,.055,.018)}face(body,0,1.66,.19,.48)}
 if(i===6){limbs(body,.46,.59,i);let o=cyl(body,red,0,1.22,0,.52,.52,.64,40);cyl(body,ivory,0,1.56,0,.53,.53,.075,40);ring(body,gold,0,.9,0,.51,.045);ring(body,gold,0,1.55,0,.52,.045);for(let n=0;n<14;n++){let a=n*6.283/14,b=a+6.283/14;rod(body,gold,[.51*Math.cos(a),.92,.51*Math.sin(a)],[.51*Math.cos(b),1.53,.51*Math.sin(b)],.018)}face(body,0,1.24,.49,.7);drumStick=group(body);drumStick.position.set(-.6,1.2,.2);rod(drumStick,wood,[0,0,0],[-.27,.46,.02],.035);ball(drumStick,ivory,-.27,.46,.02,.09)}
 root.traverse(o=>{if(o.isMesh)o.userData.actor=i});actors.push({root,body,shadow,def:d});
});
// Batch the static ornament spheres to keep interaction responsive.
scene.updateMatrixWorld(true);
let batches=new Map(),old=[];
scene.traverse(o=>{if(o.isMesh&&o.geometry===sphereG&&o.userData.actor===undefined){if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o.matrixWorld.clone());old.push(o)}});
// Tiny decorations need far fewer triangles than the foreground characters.
const beadGeometry=new T.SphereGeometry(1,8,6);
for(let [material,matrices] of batches){let o=new T.InstancedMesh(material===snow||matrices.length<30?sphereG:beadGeometry,material,matrices.length);matrices.forEach((m,i)=>o.setMatrixAt(i,m));o.castShadow=true;o.receiveShadow=true;scene.add(o)}
old.forEach(o=>o.removeFromParent());
// Snowfall and sparkling sky.
let N=2600, snowGeo=new T.BufferGeometry(), sp=new Float32Array(N*3), speed=new Float32Array(N);
for(let i=0;i<N;i++){sp[i*3]=(rnd()-.5)*38;sp[i*3+1]=rnd()*16;sp[i*3+2]=(rnd()-.5)*38;speed[i]=.45+rnd()*.95}
snowGeo.setAttribute('position',new T.BufferAttribute(sp,3));
let flakes=new T.Points(snowGeo,new T.PointsMaterial({color:0xe9f7ff,size:.095,map:glowTex,transparent:true,opacity:.95,depthWrite:false,sizeAttenuation:true}));scene.add(flakes);
let skyG=new T.BufferGeometry(),sk=[];for(let i=0;i<900;i++){let a=rnd()*6.283,r=46+rnd()*22;sk.push(Math.cos(a)*r,6+rnd()*29,Math.sin(a)*r)}skyG.setAttribute('position',new T.Float32BufferAttribute(sk,3));scene.add(new T.Points(skyG,new T.PointsMaterial({color:0xd4e5f1,size:.12,transparent:true,opacity:.75,fog:false})));
// A walkable snowman replaces the ground marker.
let visitor=group(),snowman=group(visitor),snowWhite=mat(0xeaf5ff,.02,.78),coal=mat(0x253347),scarf=mat(0xc63b49),carrot=mat(0xf18b32);
let contact=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x27485d,transparent:true,opacity:.23,depthWrite:false}),visitor,0,.009,0);
contact.rotation.x=-Math.PI/2;contact.scale.set(.56,.39,1);contact.castShadow=false;
ball(snowman,snowWhite,0,.48,0,.43,.44,.41);
ball(snowman,snowWhite,0,.99,0,.32,.33,.31);
let head=group(snowman);head.position.y=1.39;
ball(head,snowWhite,0,0,0,.29,.28,.28);
let eyes=[];for(let k of [-1,1])eyes.push(ball(head,coal,k*.105,.065,.248,.041,.055,.034));
let nose=mesh(new T.ConeGeometry(.069,.24,16),carrot,head,0,-.025,.36);nose.rotation.x=Math.PI/2;
let smile=group(head);for(let j=0;j<5;j++){let x=(j-2)*.048;ball(smile,coal,x,-.10-Math.cos((j-2)*.58)*.035,.248-Math.abs(j-2)*.009,.017)}
let surprised=ball(head,coal,0,-.13,.25,.072,.085,.027);surprised.visible=false;
cyl(head,coal,0,.225,0,.33,.33,.055,32);cyl(head,coal,0,.38,0,.205,.23,.29,32);
ring(head,scarf,0,.285,0,.22,.036);ring(snowman,scarf,0,1.19,0,.28,.075);
let scarfTail=box(snowman,scarf,.20,1.04,-.22,.17,.41,.06);scarfTail.rotation.z=-.3;
for(let y of [.36,.58,.85,1.03])ball(snowman,coal,0,y,y<.7?.405:.304,.035);
let arms=[],feet=[];
for(let k of [-1,1]){
 let arm=group(snowman);arm.position.set(k*.27,1.03,0);
 rod(arm,wood,[0,0,0],[k*.32,-.12,.03],.039);
 rod(arm,wood,[k*.32,-.12,.03],[k*.43,.02,.04],.028);
 rod(arm,wood,[k*.29,-.11,.03],[k*.42,-.15,.04],.022);
 ball(arm,scarf,k*.40,-.02,.04,.075,.085,.07);arms.push(arm);
 let foot=group(visitor);foot.position.set(k*.19,.16,0);
 ball(foot,coal,0,0,.06,.15,.13,.24);feet.push(foot)
}
let reactionUntil=0,walkPhase=0,visitorMoving=false;
let puffGeo=new T.BufferGeometry(),puffPos=new Float32Array(18*3),puffVel=[];
for(let i=0;i<18;i++)puffVel.push(V());
puffGeo.setAttribute('position',new T.BufferAttribute(puffPos,3));
let puff=new T.Points(puffGeo,new T.PointsMaterial({color:0xeaf6ff,size:.10,transparent:true,opacity:.9,depthWrite:false}));scene.add(puff);puff.visible=false;
// Cache the stationary scenery's shadow map. Characters have moving
// contact shadows already, so keep them out of the cached depth pass.
for(const root of [visitor,...actors.map(a=>a.root)]){
 root.traverse(o=>{o.castShadow=false});
}
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
function snowReact(){
 reactionUntil=performance.now()+850;let p=visitor.position;
 for(let i=0;i<18;i++){puffPos.set([p.x, .7+rnd()*.35,p.z],i*3);puffVel[i].set((rnd()-.5)*2,rnd()*1.4+.3,(rnd()-.5)*2)}
 puff.visible=true;puffGeo.attributes.position.needsUpdate=true
}
visitor.scale.setScalar(1.12);visitor.position.set(2.6,0,8.55);visitor.rotation.y=Math.PI+.17;
/* AUDIO_TRANSPORT */
// Orbit, zoom and picking.
let target=V(0,2.7,1.7),yaw=.08,pitch=.29,dist=22.5,drag=null,mouse=new T.Vector2(),ray=new T.Raycaster(),keys=new Set(),moved=false;
const viewButton=document.querySelector('#view'), fold=document.querySelector('#fold'),screenButton=document.querySelector('#screen');
const panel=document.querySelector('.bottom');
function foldPanel(closed){
 document.body.classList.toggle('compact',closed);
 fold.setAttribute('aria-expanded',String(!closed));
 fold.textContent=closed?'♬  乐器席  ⌃':'收起  ⌄';
}
fold.onclick=()=>foldPanel(!document.body.classList.contains('compact'));
new ResizeObserver(()=>{
 panelHeight=panel.offsetHeight+20;
 document.body.style.setProperty('--panel',panel.offsetHeight+'px');
 fitProjection();
}).observe(panel);
if(!document.fullscreenEnabled)screenButton.hidden=true;
if(matchMedia('(max-height: 500px) and (pointer: coarse)').matches)foldPanel(true);
screenButton.onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch{toast('浏览器未允许全屏，可按 F11')}
};
document.addEventListener('fullscreenchange',()=>{
 screenButton.textContent=document.fullscreenElement?'退出全屏':'全屏';
 if(document.fullscreenElement)foldPanel(true);
});
let wasExpanded=false;
let heading=0,tilt=.24,range=3.5;
function setView(enabled){
 if(follow&&!enabled&&wasExpanded&&!document.fullscreenElement)foldPanel(false);
 follow=enabled;
 if(follow){
  wasExpanded=!document.body.classList.contains("compact");
  heading=visitor.rotation.y-Math.PI;
  tilt=.24;range=3.5;
  foldPanel(true);
 }
 viewButton.textContent=follow?'全景视角':'雪人视角';
 camera.near=.1;camera.fov=follow?58:43;
 fitProjection();
}
viewButton.onclick=()=>setView(!follow);
function updateCamera(){
 if(!follow){
  const r=dist*Math.max(1,(camera.aspect<.75?.95:1.1)/camera.aspect,panelHeight<90?1:Math.min(1.5,720/innerHeight));
  camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*r,target.y+Math.sin(pitch)*r,target.z+Math.cos(yaw)*Math.cos(pitch)*r);
  camera.lookAt(target);
  return;
 }
 // Offset both ends to keep the snowman left of the sightline.
 const back=V(Math.sin(heading),0,Math.cos(heading)),right=V(back.z,0,-back.x);
 const aim=visitor.position.clone().addScaledVector(right,Math.min(.95,camera.aspect*.67));
 aim.y=1.04;
 const viewRange=range*Math.max(1,.62/camera.aspect);
 camera.position.copy(aim).addScaledVector(back,viewRange);
 camera.position.y+=viewRange*Math.tan(tilt);
 camera.lookAt(aim);
 // Clip foreground objects behind the player when the camera backs into them.
 const floorDepth=camera.position.y/(Math.sin(tilt)+Math.cos(tilt)*Math.tan(camera.fov*Math.PI/360));
 const near=Math.max(.1,Math.min(floorDepth-.04,viewRange/Math.cos(tilt)-1.35));
 if(camera.near!==near){camera.near=near;fitProjection()}
}
function reset(){setView(false);actors.forEach(a=>a.touching=false);target.set(0,2.7,1.7);yaw=.08;pitch=.29;dist=22.5;visitor.position.set(2.6,0,8.55);visitor.rotation.y=Math.PI+.17;visitor.visible=true;reactionUntil=0;puff.visible=false;keys.clear()}
document.querySelector('#reset').onclick=()=>{reset();toast('视角已复位')};
document.querySelector('#info').onclick=()=>{keys.clear();document.querySelector('#about').showModal()};
document.querySelector('#closeInfo').onclick=()=>document.querySelector('#about').close();
let snowOn=true;document.querySelector('#snow').onclick=()=>{snowOn=!snowOn;flakes.visible=snowOn;document.querySelector('#snow').textContent=snowOn?'❄ 飘雪':'❄ 停雪'};
function pick(x,y){mouse.set(x/innerWidth*2-1,-y/innerHeight*2+1);ray.setFromCamera(mouse,camera);let found=ray.intersectObjects(actors.map(a=>a.root),true);return found.length?found[0].object.userData.actor:undefined}
let el=renderer.domElement;
const touches=new Map();
function pinchDistance(){
 const [a,b]=touches.values();
 return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
}
function zoomBy(factor){
 if(follow)range=T.MathUtils.clamp(range*factor,2.65,6);
 else dist=T.MathUtils.clamp(dist*factor,10,38);
}
el.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'){
  touches.set(e.pointerId,e);
  el.setPointerCapture(e.pointerId);
  if(touches.size>1){drag=null;moved=true;return}
 }
 document.activeElement.blur();drag={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY};moved=false;el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{
 if(touches.has(e.pointerId)){
  const previous=touches.size===2?pinchDistance():0;
  touches.set(e.pointerId,e);
  if(previous){zoomBy(previous/Math.max(1,pinchDistance()));return}
  if(!drag)return;
 }
 if(drag){let dx=e.clientX-drag.px,dy=e.clientY-drag.py;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)moved=true;if(moved&&follow){heading-=dx*.006;tilt=Math.max(.04,Math.min(.82,tilt+dy*.005))}else if(moved){yaw-=dx*.006;pitch=Math.max(.09,Math.min(1.28,pitch+dy*.005))}drag.px=e.clientX;drag.py=e.clientY}else{el.style.cursor=pick(e.clientX,e.clientY)!==undefined?'pointer':'grab'}});
el.addEventListener('pointerup',e=>{touches.delete(e.pointerId);if(drag&&!moved){let i=pick(e.clientX,e.clientY);if(i!==undefined)toggleInstrument(i)}drag=null});
el.addEventListener('pointercancel',e=>{touches.delete(e.pointerId);drag=null});
el.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.001))},{passive:false});
window.addEventListener('keydown',e=>{if(document.querySelector('#about').open)return;if(e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.key.toLowerCase();
 const shortcut={v:viewButton,h:fold,f:screenButton,r:document.querySelector('#reset')}[k];
 if(shortcut){if(!e.repeat)shortcut.click();return}
 if(e.target.tagName==='SELECT'&&k.startsWith('arrow'))return;
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();keys.add(k);visitor.visible=true}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('.pad button').forEach(b=>{let k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);visitor.visible=true};b.onpointerup=b.onpointercancel=()=>keys.delete(k)});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;fitProjection();renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight)});
let clock=new T.Clock(),elapsed=0,startTime=performance.now();
// Rounded footprints in each instrument's local XZ plane. Movement per
// frame is capped at .136, well below the snowman's collision radius.
const footprints=[[.53,.32],[1,.84],[1.05,.46],[.55,.27],[1,.34,-.76],[.42,.24],[.55,.55]];
function resolveContacts(reverse,now){
 const p=visitor.position,radius=.56;
 for(let pass=0;pass<4;pass++){
  if(p.length()<4.05)p.setLength(4.05);
  actors.forEach((actor,i)=>{
   const {root}=actor,[w,d,offset=0]=footprints[i];
   const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
   const x=p.x-root.position.x,z=p.z-root.position.z;
   const u=c*x-s*z-offset,v=s*x+c*z;
   const dx=u-T.MathUtils.clamp(u,-w,w),dz=v-T.MathUtils.clamp(v,-d,d);
   const distance=Math.hypot(dx,dz);
   if(distance>radius+.1)actor.touching=false;
   if(distance>=radius)return;
   const push=radius-distance;
   p.x+=push*(c*dx+s*dz)/distance;
   p.z+=push*(c*dz-s*dx)/distance;
   if(!actor.touching&&now-lastHit[i]>850){
    lastHit[i]=now;
    hitInstrument(i,reverse);
    snowReact();
   }
   actor.touching=true;
  });
 }
}
function frame(){
 requestAnimationFrame(frame);let dt=Math.min(clock.getDelta(),.04);elapsed+=dt;let now=performance.now();
 let reveal=Math.min(1,(now-startTime)/3800);for(let g of ribbonParts)g.setDrawRange(0,Math.floor(600*reveal)*6);
 if(reveal===1&&!topper.userData.lit){
  renderer.shadowMap.needsUpdate=true;
  topper.userData.lit=true;
 }
 topper.visible=reveal>.93;bulbs.forEach((b,i)=>b.material.opacity=(.43+.16*Math.sin(elapsed*2+i))*Math.min(1,reveal*1.7));
 const status=document.querySelector('#status'),label=reveal<1?'光带点亮中':running?(full?'全曲合奏中':'四小节声部播放中'):'雪夜庭院';
 if(status.textContent!==label)status.textContent=label;
 if(snowOn){for(let i=0;i<N;i++){sp[i*3]+=(Math.sin(elapsed*.8+i)*.15+.10)*dt;sp[i*3+1]-=speed[i]*dt;if(sp[i*3+1]<-.2)sp[i*3+1]=15.5;if(sp[i*3]>19)sp[i*3]=-19}snowGeo.attributes.position.needsUpdate=true}
 let f=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0),side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0);
 visitorMoving=!!(f||side);
 if(follow)visitor.rotation.y=heading+Math.PI;
 if(visitorMoving){
  const angle=follow?heading:yaw;
  let v=V(Math.cos(angle)*side-Math.sin(angle)*f,0,-Math.sin(angle)*side-Math.cos(angle)*f).normalize();
  if(!follow)visitor.rotation.y=Math.atan2(v.x,v.z);
  visitor.position.addScaledVector(v,dt*3.4);visitor.position.x=Math.max(-13,Math.min(13,visitor.position.x));visitor.position.z=Math.max(-12,Math.min(13,visitor.position.z));}
 resolveContacts(f<0,now);
 let startled=now<reactionUntil,react=startled?Math.max(0,1-(reactionUntil-now)/850):0;
 let kick=startled?Math.sin(Math.PI*react):0;
 walkPhase+=dt*(visitorMoving?12:2);
 let step=visitorMoving?Math.sin(walkPhase):0;
 snowman.position.y=.025*Math.abs(step)+kick*.15;
 snowman.rotation.z=.045*step+kick*.47*Math.cos(react*4);
 head.rotation.z=kick*.18;head.rotation.x=-kick*.22;
 eyes.forEach(o=>o.scale.y=.055*(1+kick*.65));
 smile.visible=!startled;surprised.visible=startled;
 arms.forEach((a,i)=>{let k=i?1:-1;a.rotation.z=k*(kick*1.1+step*.16)});
 feet.forEach((f,i)=>{f.position.z=(i?1:-1)*step*.13;f.position.y=.13+Math.max(0,(i?1:-1)*step)*.09});
 scarfTail.rotation.z=-.3+step*.13+kick*.45;
 if(puff.visible){if(!startled)puff.visible=false;else{for(let i=0;i<18;i++){puffPos[i*3]+=puffVel[i].x*dt;puffPos[i*3+1]+=puffVel[i].y*dt;puffPos[i*3+2]+=puffVel[i].z*dt;puffVel[i].y-=2.5*dt}puffGeo.attributes.position.needsUpdate=true;puff.material.opacity=.9*(1-react)}}
 actors.forEach((a,i)=>{
  let striking=now<pulseUntil[i],voice=voices.get(i);
  let playing=!!(running&&ac&&voice&&ac.currentTime>=origin+voice.start*BAR&&ac.currentTime<origin+voice.end*BAR);
  // Keep the performer moving through rests while its part is enabled.
  let beat=playing?(ac.currentTime-origin)/BEAT:0,groove=beat*Math.PI;
  let bob=playing?.065*Math.abs(Math.sin(groove)):0;
  a.body.position.y=(i===4?.28:0)+.018*Math.sin(elapsed*1.6+i)+bob+(striking?.035*Math.abs(Math.sin(elapsed*15)):0);
  a.body.rotation.z=(i===4?1.25:0)+(playing?.105*Math.sin(groove+i*.65):.012*Math.sin(elapsed*1.5+i))+(striking?.025*Math.sin(elapsed*13+i):0);
  if(i===6&&drumStick)drumStick.rotation.z=playing?-.55*Math.pow(Math.max(0,Math.sin(beat*2*Math.PI)),2):0;
  if(!striking&&cards.children[i].classList.contains('hit'))cards.children[i].classList.remove('hit');
 });
 updateCamera();
 renderer.render(scene,camera);
}
frame();
})();
