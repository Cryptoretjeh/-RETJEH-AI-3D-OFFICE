import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = {
  ink:'#17242b', navy:'#20343d', steel:'#52656d', silver:'#aebdc0', glass:'#83c8d2',
  glassBlue:'#3c7c8b', warm:'#d7c7ae', stone:'#b9b6aa', ivory:'#e8e4d9',
  wood:'#9a704c', oak:'#c39a6c', gold:'#c6a36b', cyan:'#48d5e3', green:'#517b5d',
  leaf:'#477953', carpet:'#68777a', dark:'#0b141a'
};
const zones = [
  ['01','Grand Arrival & Reception','GROUND',-11,13,'#c6a36b'],
  ['02','AI Operations Centre','GROUND',0,2,'#49bfd0'],
  ['03','Research & Robotics Lab','GROUND',-12,-10,'#8d8bc2'],
  ['04','Engineering Studio','GROUND',12,-10,'#78a98a'],
  ['05','Creative Media Studio','LEVEL 02',-12,12,'#c48a79'],
  ['06','Executive & Strategy','LEVEL 02',0,-12,'#c6a36b'],
  ['07','People & Culture','LEVEL 02',12,12,'#8ca99b'],
  ['08','Innovation Lounge','LEVEL 02',12,-1,'#a5a27b'],
];

function Rounded({args=[1,1,1],radius=.08,color='#fff',position=[0,0,0],rotation=[0,0,0],metalness=0,roughness=.5,castShadow=true,receiveShadow=true}) {
  const geo = useMemo(()=>new RoundedBoxGeometry(...args,4,radius),[args[0],args[1],args[2],radius]);
  return <mesh geometry={geo} position={position} rotation={rotation} castShadow={castShadow} receiveShadow={receiveShadow}>
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness}/>
  </mesh>;
}
function Slab({position=[0,0,0],size=[1,.3,1],color=C.stone,radius=.5}) {
  const shape=useMemo(()=>{
    const [w,d]=size; const r=Math.min(radius,w/3,d/3); const s=new THREE.Shape();
    s.moveTo(-w/2+r,-d/2); s.lineTo(w/2-r,-d/2); s.quadraticCurveTo(w/2,-d/2,w/2,-d/2+r);
    s.lineTo(w/2,d/2-r); s.quadraticCurveTo(w/2,d/2,w/2-r,d/2); s.lineTo(-w/2+r,d/2);
    s.quadraticCurveTo(-w/2,d/2,-w/2,d/2-r); s.lineTo(-w/2,-d/2+r); s.quadraticCurveTo(-w/2,-d/2,-w/2+r,-d/2); return s;
  },[size[0],size[1],radius]);
  const geo=useMemo(()=>new THREE.ExtrudeGeometry(shape,{depth:size[2],bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.07,bevelThickness:.06}),[shape,size[2]]);
  geo.computeVertexNormals();
  return <mesh geometry={geo} position={[position[0],position[1],position[2]]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow>
    <meshStandardMaterial color={color} roughness={.62}/>
  </mesh>;
}
function Column({position=[0,0,0],height=7,r=.22}) {
  return <group position={position}>
    <mesh position={[0,height/2,0]} castShadow><cylinderGeometry args={[r*.8,r,height,32]}/><meshStandardMaterial color={C.steel} metalness={.68} roughness={.28}/></mesh>
    <mesh position={[0,.12,0]}><cylinderGeometry args={[r*1.7,r*1.7,.24,32]}/><meshStandardMaterial color={C.gold} metalness={.7}/></mesh>
  </group>;
}
function CurvedFacade({radius=17,y=3.6,height=6.5,start=-Math.PI*.78,end=Math.PI*.78}) {
  const points=useMemo(()=>{const p=[];for(let i=0;i<=64;i++){const a=start+(end-start)*i/64;p.push(new THREE.Vector3(Math.cos(a)*radius,y,Math.sin(a)*radius));}return p;},[radius,y,start,end]);
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(points),[points]);
  const tube=useMemo(()=>new THREE.TubeGeometry(curve,96,.075,8,false),[curve]);
  return <group>
    <mesh geometry={tube}><meshStandardMaterial color={C.steel} metalness={.75} roughness={.25}/></mesh>
    {Array.from({length:33},(_,i)=>{const a=start+(end-start)*i/32;return <group key={i} position={[Math.cos(a)*radius,y-height/2,Math.sin(a)*radius]}>
      <Rounded position={[0,height/2,0]} args={[.075,height,.075]} radius={.025} color={C.steel} metalness={.7}/>
    </group>;})}
  </group>;
}
function Tree({position=[0,0,0],scale=1}) {
  return <group position={position} scale={scale}>
    <mesh position={[0,1.5,0]} castShadow><cylinderGeometry args={[.16,.25,3,12]}/><meshStandardMaterial color="#76553b"/></mesh>
    {[0,1,2,3,4].map((n)=><mesh key={n} position={[Math.cos(n*1.26)*.48,2.6+(n%2)*.45,Math.sin(n*1.26)*.48]} scale={[.8,.9,.8]} castShadow>
      <icosahedronGeometry args={[1,2]}/><meshStandardMaterial color={n%2?'#477b55':'#356447'} roughness={.9}/>
    </mesh>)}
  </group>;
}
function Planter({position=[0,0,0],scale=1}) {
  return <group position={position} scale={scale}>
    <Rounded position={[0,.3,0]} args={[1.25,.6,1.25]} radius={.12} color="#667477"/>
    {[0,1,2,3,4,5].map(i=><group key={i} position={[Math.cos(i*Math.PI/3)*.28,.65,Math.sin(i*Math.PI/3)*.28]}>
      <mesh position={[0,.45,0]}><cylinderGeometry args={[.025,.04,.9,8]}/><meshStandardMaterial color="#47724e"/></mesh>
      <mesh position={[0,.83,0]} scale={[.18,.42,.12]} rotation={[0,i*.6,.4]}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={i%2?'#57875d':'#3f704c'}/></mesh>
    </group>)}
  </group>;
}
function Desk({position=[0,0,0],rotation=0,scale=1}) {
  return <group position={position} rotation={[0,rotation,0]} scale={scale}>
    <Rounded position={[0,.93,0]} args={[2.25,.14,1.05]} radius={.11} color={C.oak} roughness={.38}/>
    <Rounded position={[-.86,.46,-.34]} args={[.09,.88,.09]} radius={.035} color={C.steel} metalness={.7}/>
    <Rounded position={[.86,.46,-.34]} args={[.09,.88,.09]} radius={.035} color={C.steel} metalness={.7}/>
    <Rounded position={[-.86,.46,.34]} args={[.09,.88,.09]} radius={.035} color={C.steel} metalness={.7}/>
    <Rounded position={[.86,.46,.34]} args={[.09,.88,.09]} radius={.035} color={C.steel} metalness={.7}/>
    <Rounded position={[0,1.33,-.34]} args={[.9,.56,.075]} radius={.045} color="#17252d" metalness={.25} roughness={.25}/>
    <Rounded position={[0,1.34,-.294]} args={[.81,.45,.012]} radius={.025} color="#14536a" metalness={.2} roughness={.2}/>
    <Rounded position={[0,1.02,.18]} args={[.38,.035,.25]} radius={.015} color="#d6d9d4"/>
    <Rounded position={[0,.99,.18]} args={[.26,.035,.18]} radius={.015} color="#26363d"/>
    <Rounded position={[.76,.99,.18]} args={[.2,.06,.2]} radius={.025} color="#25343a"/>
  </group>;
}
function AnimatedChair({position=[0,0,0],rotation=0,delay=0}) {
  const ref=useRef();
  useFrame(({clock})=>{if(ref.current){const t=clock.elapsedTime+delay;ref.current.position.z=position[2]+Math.sin(t*.7)*.035;ref.current.rotation.y=rotation+Math.sin(t*.38)*.025;}});
  return <group ref={ref} position={position} rotation={[0,rotation,0]}>
    <Rounded position={[0,.69,0]} args={[.76,.17,.72]} radius={.12} color="#344951"/>
    <Rounded position={[0,1.18,-.29]} args={[.75,.95,.16]} radius={.13} color="#415963"/>
    <Rounded position={[-.45,.76,-.02]} args={[.11,.32,.56]} radius={.05} color="#536970"/>
    <Rounded position={[.45,.76,-.02]} args={[.11,.32,.56]} radius={.05} color="#536970"/>
    <mesh position={[0,.36,0]}><cylinderGeometry args={[.055,.07,.58,20]}/><meshStandardMaterial color="#a7b1b2" metalness={.8}/></mesh>
    <mesh position={[0,.08,0]}><cylinderGeometry args={[.26,.26,.08,24]}/><meshStandardMaterial color="#45545a" metalness={.6}/></mesh>
    {Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5;return <group key={i} rotation={[0,a,0]}>
      <Rounded position={[0,.11,.22]} args={[.07,.07,.42]} radius={.025} color="#879497" metalness={.65}/>
      <mesh position={[0,.06,.43]}><cylinderGeometry args={[.07,.07,.08,16]}/><meshStandardMaterial color="#1c292f"/></mesh>
    </group>;})}
  </group>;
}
function Workstation({position,rotation=0,delay=0}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Desk/>
    {/* Chair is deliberately placed on the user side, facing the monitor at desk -Z. */}
    <AnimatedChair position={[0,0,1.23]} rotation={Math.PI} delay={delay}/>
    <Rounded position={[-.83,.94,-.05]} args={[.22,.12,.22]} radius={.04} color="#e6e1d5"/>
  </group>;
}
function Sofa({position,rotation=0,color='#6c8388'}) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Rounded position={[0,.36,0]} args={[2.8,.55,1.05]} radius={.2} color={color}/>
    <Rounded position={[0,.86,-.42]} args={[2.8,.78,.22]} radius={.16} color={color}/>
    {[-1.32,1.32].map(x=><Rounded key={x} position={[x,.62,0]} args={[.18,.62,1.05]} radius={.08} color={color}/>)}
    {[-.7,.7].map(x=><Rounded key={x} position={[x,.68,.12]} args={[.78,.18,.78]} radius={.1} color="#a8aaa0"/>)}
  </group>;
}
function ServerRack({position}) {
  return <group position={position}>
    <Rounded position={[0,1.4,0]} args={[1.05,2.8,1]} radius={.08} color="#202d35" metalness={.55}/>
    <Rounded position={[0,1.4,.51]} args={[.88,2.55,.025]} radius={.025} color="#0d171e"/>
    {Array.from({length:8},(_,i)=><group key={i}>
      <Rounded position={[0,.42+i*.29,.54]} args={[.76,.19,.025]} radius={.02} color="#31444d"/>
      <mesh position={[-.28,.42+i*.29,.56]}><circleGeometry args={[.025,12]}/><meshStandardMaterial color={i%2?'#49d9ce':'#4ab7e3'} emissive={i%2?'#21b7aa':'#158dbb'} emissiveIntensity={1.3}/></mesh>
    </group>)}
  </group>;
}
function ZoneFurniture({zone}) {
  const [id,name,level,x,z]=zone; const y=level==='LEVEL 02'?6.4:0.8;
  if(name.includes('Operations')) return <group position={[x,y,z]}>
    {[-4,-1.4,1.4,4].map((dx,i)=><ServerRack key={i} position={[dx,0,-2.5]}/>)}
    <Rounded position={[0,1.55,3.2]} args={[8,.16,1.2]} radius={.1} color={C.oak}/>
    {[-2.6,0,2.6].map((dx,i)=><group key={i}><Rounded position={[dx,2.3,2.7]} args={[1.25,1.25,.08]} radius={.08} color="#152e3b"/><Rounded position={[dx,2.3,2.75]} args={[1.12,1.08,.015]} radius={.04} color="#08718c"/></group>)}
    <AnimatedChair position={[0,0,4.8]} rotation={Math.PI} delay={.5}/>
  </group>;
  if(name.includes('Lounge')) return <group position={[x,y,z]}><Sofa position={[-1,0,0]} rotation={Math.PI/2}/><Sofa position={[2.2,0,-1.4]} rotation={-Math.PI/2} color="#9b927d"/><Rounded position={[.5,.5,0]} args={[1.2,.12,.8]} radius={.16} color={C.oak}/><Planter position={[-4,0,-3]}/></group>;
  if(name.includes('Arrival')) return <group position={[x,y,z]}><Rounded position={[0,1.25,0]} args={[5,.18,1.25]} radius={.25} color={C.oak}/><Rounded position={[0,2.35,-.35]} args={[3.2,1.8,.14]} radius={.08} color="#183541"/><Planter position={[-4,0,0]}/><Planter position={[4,0,0]}/><Sofa position={[0,0,3]} color="#65777b"/></group>;
  if(name.includes('Executive')||name.includes('Strategy')) return <group position={[x,y,z]}><Rounded position={[0,.9,0]} args={[5.2,.16,2.1]} radius={.22} color={C.oak}/>{Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <AnimatedChair key={i} position={[Math.cos(a)*3.2,0,Math.sin(a)*1.6]} rotation={Math.PI-a} delay={i*.2}/>})}<Planter position={[-4,0,-3]}/></group>;
  return <group position={[x,y,z]}>
    <Workstation position={[-2.5,0,-2.4]} delay={0}/><Workstation position={[2.5,0,-2.4]} delay={.6}/>
    <Workstation position={[-2.5,0,2.1]} rotation={Math.PI} delay={1.2}/><Workstation position={[2.5,0,2.1]} rotation={Math.PI} delay={1.8}/>
    <Planter position={[-4.3,0,3.5]}/>
  </group>;
}
function Architecture() {
  return <group>
    {/* broad, sculpted podium and floating upper wings */}
    <Slab position={[0,0,0]} size={[43,43,.55]} color="#c4c5bd" radius={3.4}/>
    <Slab position={[0,6,0]} size={[39,38,.48]} color="#36464d" radius={3.2}/>
    <Slab position={[0,6.25,0]} size={[38.5,37.5,.16]} color="#d4d2c7" radius={3.1}/>
    {/* central void / atrium framed by curved glass wings */}
    <Slab position={[0,12.1,-1]} size={[24,24,.45]} color="#273941" radius={4.5}/>
    <Slab position={[0,12.35,-1]} size={[23.5,23.5,.14]} color="#c6c9c1" radius={4.3}/>
    <CurvedFacade radius={20.2} y={3.4} height={6.2}/>
    <CurvedFacade radius={18.2} y={9.5} height={5.7}/>
    {Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return <Column key={i} position={[Math.cos(a)*18.7,0,Math.sin(a)*18.7]} height={6.2} r={.17}/>;})}
    {/* curved roof canopy, layered metallic fascia */}
    <mesh position={[0,13.15,0]} rotation={[-Math.PI/2,0,0]}>
      <torusGeometry args={[16.8,1.05,8,96]}/><meshStandardMaterial color="#263b43" metalness={.78} roughness={.24}/>
    </mesh>
    <mesh position={[0,13.3,0]} rotation={[-Math.PI/2,0,0]}>
      <torusGeometry args={[16.8,.16,8,96]}/><meshStandardMaterial color={C.gold} metalness={.8} roughness={.2}/>
    </mesh>
    {/* glass curtain-wall ribbons */}
    <mesh position={[0,3.35,0]}>
      <cylinderGeometry args={[18.1,18.1,5.5,96,1,true]}/><meshPhysicalMaterial color={C.glass} transparent opacity={.17} roughness={.08} metalness={.2} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0,9.4,0]}>
      <cylinderGeometry args={[17.3,17.3,5.4,96,1,true]}/><meshPhysicalMaterial color="#8fd3dd" transparent opacity={.13} roughness={.08} metalness={.2} side={THREE.DoubleSide}/>
    </mesh>
    {/* fins and bronze horizontal bands */}
    {Array.from({length:48},(_,i)=>{const a=i*Math.PI*2/48;return <group key={i} position={[Math.cos(a)*18.22,3.3,Math.sin(a)*18.22]} rotation={[0,-a,0]}>
      <Rounded position={[0,0,0]} args={[.09,6.1,.16]} radius={.025} color="#344a53" metalness={.75}/>
    </group>;})}
    <mesh position={[0,6.45,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[18.25,.16,8,96]}/><meshStandardMaterial color={C.gold} metalness={.78}/></mesh>
    <mesh position={[0,9.5,0]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[17.4,.12,8,96]}/><meshStandardMaterial color="#d2d7d2" metalness={.8}/></mesh>
    {/* entry canopy */}
    <Slab position={[0,4.4,22]} size={[16,8,.38]} color="#263a42" radius={1.5}/>
    {[-6,-3,0,3,6].map(x=><Column key={x} position={[x,0,22]} height={4.3} r={.13}/>)}
    <Rounded position={[0,2.8,18.9]} args={[10,4.5,.12]} radius={.15} color="#8dcbd2" metalness={.2}/>
    {/* atrium bridge */}
    <Slab position={[0,6.7,0]} size={[14,3.2,.22]} color="#6b7b7d" radius={.65}/>
    <Rounded position={[0,7.3,-1.5]} args={[14,.9,.08]} radius={.04} color="#86c4ca"/>
  </group>;
}
function Campus() {
  return <group>
    <Slab position={[0,-.75,0]} size={[90,90,.6]} color="#607366" radius={8}/>
    <Slab position={[0,-.39,0]} size={[56,58,.16]} color="#c4c4ba" radius={5}/>
    <Slab position={[0,-.28,28]} size={[18,13,.08]} color="#6c7778" radius={2}/>
    <Slab position={[0,-.18,28]} size={[12,8,.08]} color="#82b5bb" radius={2}/>
    {Array.from({length:24},(_,i)=>{const a=i*Math.PI/12;const r=29+(i%3)*3;return <Tree key={i} position={[Math.cos(a)*r,-.2,Math.sin(a)*r]} scale={.75+(i%3)*.13}/>;})}
    {[-22,22].map(x=><group key={x}><Planter position={[x,-.15,-14]} scale={1.5}/><Planter position={[x,-.15,15]} scale={1.5}/></group>)}
  </group>;
}
function InteriorLights() {
  return <group>
    {[-10,-5,0,5,10].map(x=>[-10,0,10].map(z=><group key={`${x}-${z}`} position={[x,5.65,z]}>
      <Rounded position={[0,0,0]} args={[2.8,.06,.18]} radius={.04} color="#f2ead7"/>
      <pointLight position={[0,-.3,0]} intensity={.45} distance={7} color="#ffe8c2"/>
    </group>))}
    <pointLight position={[0,9,0]} intensity={5} distance={25} color="#70d5e4"/>
  </group>;
}
function CameraControls(){
  const {camera,gl}=useThree();
  const ref=useRef();
  React.useEffect(()=>{
    const c=new OrbitControls(camera,gl.domElement);
    c.target.set(0,5,0); c.minDistance=22; c.maxDistance=85; c.minPolarAngle=.22; c.maxPolarAngle=1.48; c.enableDamping=true; c.dampingFactor=.06; c.update(); ref.current=c;
    return ()=>c.dispose();
  },[camera,gl]);
  useFrame(()=>ref.current?.update());
  return null;
}
function Scene({quality,showCampus}) {
  const mobile=quality==='mobile';
  return <>
    <color attach="background" args={['#9eafb1']}/>
    <fog attach="fog" args={['#9eafb1',65,125]}/>
    <ambientLight intensity={mobile?.8:.55}/>
    <hemisphereLight args={['#f1f7f4','#52615b',mobile?.6:.85]}/>
    <directionalLight position={[-30,38,24]} intensity={mobile?1.55:2.2} castShadow={!mobile} shadow-mapSize-width={mobile?512:2048} shadow-mapSize-height={mobile?512:2048} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={45} shadow-camera-bottom={-45}/>
    <directionalLight position={[25,18,-20]} intensity={.55} color="#8bcbd8"/>
    {showCampus&&<Campus/>}
    <Architecture/>
    {zones.map((z)=><ZoneFurniture key={z[0]} zone={z}/>)}
    <InteriorLights/>
    <CameraControls/>
  </>;
}
const css=`*{box-sizing:border-box}body{margin:0;background:#10191e;color:#e7ece9;font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif}.shell{max-width:1500px;margin:auto;padding:22px clamp(14px,3vw,38px) 40px}.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 0 24px;border-bottom:1px solid #ffffff20}.brand{display:flex;gap:12px;align-items:center}.mark{width:42px;height:42px;border-radius:13px;background:linear-gradient(145deg,#d5b47d,#537d82);display:grid;place-items:center;color:#102027;font-weight:900;font-size:22px}.brand b{letter-spacing:.16em;font-size:13px}.brand small{display:block;color:#8fa2a3;font-size:9px;letter-spacing:.2em;margin-top:4px}.status{font-size:10px;letter-spacing:.16em;color:#9ab0ae}.status i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#61d5b2;margin-right:8px;box-shadow:0 0 12px #61d5b2}.intro{display:flex;justify-content:space-between;align-items:end;gap:24px;padding:32px 0 24px}.eyebrow{font-size:10px;letter-spacing:.24em;color:#c6a36b;font-weight:700}.intro h1{font-size:clamp(30px,5vw,62px);line-height:.98;letter-spacing:-.055em;margin:12px 0}.intro h1 em{font-family:Georgia,serif;font-weight:400;color:#c6b18d}.intro p{max-width:590px;color:#a9b8b6;line-height:1.6;font-size:13px}.stats{display:flex;gap:25px;flex-shrink:0}.stats strong{display:block;font-size:25px}.stats span{font-size:9px;color:#8fa2a3;letter-spacing:.15em}.viewer{border:1px solid #ffffff24;border-radius:18px;overflow:hidden;background:#18262d;box-shadow:0 24px 70px #0006}.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;background:#1c2b32}.bar b{font-size:12px;letter-spacing:.04em}.bar small{display:block;color:#8ea3a5;font-size:9px;letter-spacing:.17em;margin-bottom:5px}.actions{display:flex;gap:6px;flex-wrap:wrap}.actions button{border:1px solid #ffffff26;background:#23343b;color:#b8c7c4;padding:8px 12px;border-radius:9px;font-size:10px}.actions button.active{background:#c6a36b;color:#17242b;border-color:#c6a36b}.canvas{height:min(70vh,720px);min-height:390px;position:relative;background:linear-gradient(#a7b8b9,#758b8c)}.hint{position:absolute;bottom:14px;left:16px;padding:8px 11px;background:#15252ccc;border:1px solid #ffffff22;border-radius:8px;color:#d0d9d5;font-size:9px;letter-spacing:.12em;pointer-events:none}.caption{display:flex;justify-content:space-between;gap:10px;padding:12px 16px;color:#8fa2a3;font-size:9px;letter-spacing:.13em}.directory{padding:34px 0}.directory h2{font-size:clamp(22px,3vw,34px);letter-spacing:-.04em;margin:8px 0 20px}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.card{padding:15px;border:1px solid #ffffff1c;border-radius:12px;background:linear-gradient(145deg,#1c2b31,#172329)}.card small{color:#c6a36b;font-size:9px;letter-spacing:.15em}.card h3{font-size:13px;margin:10px 0 6px}.card p{color:#8fa2a3;font-size:10px;line-height:1.5;margin:0}footer{display:flex;justify-content:space-between;border-top:1px solid #ffffff20;padding-top:18px;color:#718486;font-size:9px;letter-spacing:.12em}@media(max-width:760px){.intro{display:block}.stats{margin-top:20px}.status{display:none}.canvas{height:58vh;min-height:360px}.grid{grid-template-columns:repeat(2,1fr)}.caption{flex-wrap:wrap}.bar{align-items:flex-start;flex-direction:column}.actions button{padding:8px 10px}}`;

export default function App(){
  const [quality,setQuality]=useState(()=>window.matchMedia('(max-width={760}px)').matches?'mobile':'high');
  const [showCampus,setShowCampus]=useState(true);
  return <div className="shell"><style>{css}</style>
    <header className="top"><div className="brand"><div className="mark">R</div><div><b>RETJEH AI</b><small>FUTURE HEADQUARTERS</small></div></div><div className="status"><i/> LIVE 3D CAMPUS · FOUNDATION 0.4</div></header>
    <section className="intro"><div><div className="eyebrow">NEXT-GENERATION AI WORKPLACE</div><h1>Architecture for<br/><em>what comes next.</em></h1><p>A sculpted multi-level headquarters with a sweeping glass envelope, layered roof canopy, open central atrium, research and operations spaces, executive suites and a landscaped arrival campus.</p></div><div className="stats"><div><strong>02</strong><span>LEVELS</span></div><div><strong>08</strong><span>KEY ZONES</span></div><div><strong>360°</strong><span>VIEW</span></div></div></section>
    <section className="viewer"><div className="bar"><div><small>INTERACTIVE ARCHITECTURAL MODEL</small><b>RETJEH AI / Signature Campus</b></div><div className="actions"><button className={quality==='high'?'active':''} onClick={()=>setQuality('high')}>High Detail</button><button className={quality==='mobile'?'active':''} onClick={()=>setQuality('mobile')}>Mobile</button><button className={showCampus?'active':''} onClick={()=>setShowCampus(v=>!v)}>Campus</button></div></div>
      <div className="canvas"><Canvas dpr={quality==='mobile'?[1,1.2]:[1,1.7]} shadows={quality==='high'} camera={{position:[42,32,46],fov:37,near:.1,far:200}}><Suspense fallback={null}><Scene quality={quality} showCampus={showCampus}/></Suspense></Canvas><div className="hint">DRAG TO ORBIT · PINCH TO ZOOM · ROTATE TO EXPLORE</div></div>
      <div className="caption"><span>SCULPTED GLASS + STEEL FACADE</span><span>ANIMATED WORKSTATION SEATING</span><span>PROCEDURAL 3D · MOBILE MODE</span></div></section>
    <section className="directory"><div className="eyebrow">CAMPUS DIRECTORY</div><h2>Eight connected spaces. One living headquarters.</h2><div className="grid">{zones.map(z=><article className="card" key={z[0]}><small>{z[0]} · {z[2]}</small><h3>{z[1]}</h3><p>Dedicated workspace with connected circulation and shared campus infrastructure.</p></article>)}</div></section>
    <footer><span>RETJEH AI / VIRTUAL HEADQUARTERS</span><span>FOUNDATION 0.4 · PROCEDURAL ARCHITECTURAL 3D</span></footer>
  </div>;
}
