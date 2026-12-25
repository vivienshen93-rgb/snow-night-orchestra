const fs=require('fs'),assert=require('node:assert/strict'),T=require('../vendor/three.cjs');
const code=fs.readFileSync(__dirname+'/../scene.js','utf8');
const part=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)));
const visitor=new T.Object3D(),actors=[],lastHit=Array(7).fill(-Infinity);
let hits=0;
const {resolveContacts,defs,footprints}=new Function('T','visitor','actors','lastHit','hitInstrument','snowReact',
 part('const defs=','function face')+part('const footprints=','function frame()')+
 'return {resolveContacts,defs,footprints}')(T,visitor,actors,lastHit,()=>hits++,()=>{});
for(const {x,z} of defs){
 const root=new T.Object3D();
 root.position.set(x,0,z);
 root.rotation.y=Math.atan2(-x,14-z)*.38;
 actors.push({root});
}
let now=0;
actors.forEach(({root},i)=>{
 for(const sign of [-1,1]){
  const axis=new T.Vector3(0,0,sign).applyQuaternion(root.quaternion);
  const separation=footprints[i][1]+.56;
  visitor.position.copy(root.position).addScaledVector(axis,separation+.15);
  resolveContacts(false,now+=1000); const before=hits;
  for(let frame=0;frame<180;frame++){
   visitor.position.addScaledVector(axis,-.136);
   resolveContacts(false,now+=40);
   assert.ok(visitor.position.clone().sub(root.position).dot(axis)>=separation-1e-6,defs[i].id);
  }
  assert.equal(hits-before,1,defs[i].id);
 }
 console.log(defs[i].id,'OK');
});

