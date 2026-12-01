import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const PALETTE = {
  midnight: "#101c25", graphite: "#27343b", steel: "#667781",
  glass: "#8fc5d0", glassDark: "#31505d", concrete: "#aeb8b7",
  stone: "#d7d6ce", wood: "#9b7654", woodLight: "#c5a17b",
  cyan: "#43d7e8", blue: "#287caa", green: "#4c765b",
  leaf: "#3e7652", gold: "#c8a66e", white: "#e8eeee"
};

const AREAS = [
  { id:"01", name:"Grand Reception", x:0, z:15, w:18, d:10, color:"#c8a66e", floor:0 },
  { id:"02", name:"AI Command Center", x:0, z:3, w:18, d:12, color:"#49b9cf", floor:0 },
  { id:"03", name:"Research Laboratory", x:-14, z:1, w:10, d:15, color:"#9588c7", floor:0 },
  { id:"04", name:"Engineering Studio", x:14, z:1, w:10, d:15, color:"#77a987", floor:0 },
  { id:"05", name:"Creative & Media Studio", x:-14, z:17, w:10, d:12, color:"#c48779", floor:0 },
  { id:"06", name:"Community Lounge", x:14, z:17, w:10, d:12, color:"#a9a77b", floor:0 },
  { id:"07", name:"Executive Suite", x:-14, z:-15, w:10, d:12, color:"#c8a66e", floor:1 },
  { id:"08", name:"Strategy & Meeting", x:0, z:-15, w:18, d:12, color:"#8da8b9", floor:1 },
  { id:"09", name:"Product & Design", x:14, z:-15, w:10, d:12, color:"#9c91c8", floor:1 },
  { id:"10", name:"Learning Academy", x:-14, z:1, w:10, d:15, color:"#76a99a", floor:1 },
  { id:"11", name:"People & Culture", x:14, z:1, w:10, d:15, color:"#c58e79", floor:1 },
  { id:"12", name:"Wellness & Recreation", x:0, z:17, w:18, d:12, color:"#8ca77c", floor:1 },
];

function Standard({ color="#fff", roughness=.55, metalness=0, ...props }) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} {...props} />;
}
function Box({ position=[0,0,0], args=[1,1,1], color="#aaa", material={}, cast=true, receive=true, ...props }) {
  return <mesh position={position} castShadow={cast} receiveShadow={receive} {...props}>
    <boxGeometry args={args}/><Standard color={color} {...material}/>
  </mesh>;
}
function Cylinder({ position=[0,0,0], radius=.2, height=1, color="#aaa", radial=24, material={}, ...props }) {
  return <mesh position={position} castShadow receiveShadow {...props}>
    <cylinderGeometry args={[radius,radius,height,radial]}/><Standard color={color} {...material}/>
  </mesh>;
}
function Sphere({ position=[0,0,0], scale=1, color="#47704e" }) {
  return <mesh position={position} scale={scale} castShadow>
    <sphereGeometry args={[1,24,18]}/><Standard color={color} roughness={.9}/>
  </mesh>;
}
function RoundedPillar({ position, height=5, radius=.22, color=PALETTE.steel }) {
  return <group position={position}>
    <Cylinder position={[0,height/2,0]} radius={radius} height={height} color={color} radial={32} material={{metalness:.55,roughness:.32}}/>
    <Cylinder position={[0,.12,0]} radius={radius*1.7} height={.24} color={PALETTE.graphite}/>
    <Cylinder position={[0,height-.12,0]} radius={radius*1.7} height={.24} color={PALETTE.graphite}/>
  </group>;
}
function Tree({ position=[0,0,0], scale=1 }) {
  const leaves = ["#315f45","#477c54","#5d8d60","#3b704d"];
  return <group position={position} scale={scale}>
    <Cylinder position={[0,1.2,0]} radius={.19} height={2.4} color="#6f5742" radial={16}/>
    {Array.from({length:8},(_,i)=>{
      const a=i*Math.PI/4, h=2.5+(i%3)*.35;
      return <Sphere key={i} position={[Math.cos(a)*.65,h,Math.sin(a)*.65]} scale={[.75,.9,.75]} color={leaves[i%4]}/>;
    })}
    <Sphere position={[0,3.35,0]} scale={[1.05,1.15,1.05]} color="#477c54"/>
  </group>;
}
function Planter({ position=[0,0,0], scale=1 }) {
  return <group position={position} scale={scale}>
    <Box position={[0,.28,0]} args={[1.2,.55,1.2]} color="#515f5e" material={{roughness:.85}}/>
    <Cylinder position={[0,.58,0]} radius={.46} height={.08} color="#403c35"/>
    {Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7;
      return <group key={i} position={[Math.cos(a)*.23,.9,Math.sin(a)*.23]}>
        <Cylinder position={[0,.35,0]} radius={.035} height={.7} color="#426e4e"/>
        <Sphere position={[0,.73,0]} scale={[.18,.48,.18]} color={i%2?"#4f8059":"#376b4c"}/>
      </group>;
    })}
  </group>;
}
function Desk({ position=[0,0,0], rotation=0, wide=2.1 }) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Box position={[0,.88,0]} args={[wide,.12,.92]} color={PALETTE.woodLight} material={{roughness:.38}}/>
    {[-1,1].map((x)=>[-1,1].map((z)=><Cylinder key={`${x}-${z}`} position={[x*wide*.43,.43,z*.34]} radius={.045} height={.82} color="#59656a"/>))}
    <Box position={[0,1.3,-.23]} args={[.88,.57,.07]} color="#17242c" material={{metalness:.35,roughness:.25}}/>
    <Box position={[0,1.3,-.185]} args={[.78,.45,.012]} color="#123f53" material={{emissive:"#087e9d",emissiveIntensity:.7,roughness:.2}} cast={false}/>
    <Box position={[0,.99,.18]} args={[.38,.035,.23]} color="#d5d5ce"/>
    <Cylinder position={[0,.99,.18]} radius={.07} height={.035} color="#202a30"/>
  </group>;
}
function OfficeChair({ position=[0,0,0], rotation=0 }) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Box position={[0,.62,0]} args={[.72,.17,.68]} color="#27343b" material={{roughness:.45}}/>
    <Box position={[0,1.12,-.26]} args={[.72,.88,.13]} color="#34464f" material={{roughness:.42}}/>
    <Cylinder position={[0,.28,0]} radius={.075} height={.55} color="#77848a" material={{metalness:.7}}/>
    <Cylinder position={[0,.07,0]} radius={.28} height={.08} color="#46545b"/>
    {Array.from({length:5},(_,i)=>{
      const a=i*Math.PI*2/5;
      return <group key={i} rotation={[0,a,0]}>
        <Box position={[0,.06,.25]} args={[.07,.07,.42]} color="#65727a"/>
        <Cylinder position={[0,.035,.45]} radius={.07} height={.07} color="#1e292e"/>
      </group>;
    })}
    <Box position={[-.41,.65,0]} args={[.1,.3,.48]} color="#3b4b52"/>
    <Box position={[.41,.65,0]} args={[.1,.3,.48]} color="#3b4b52"/>
  </group>;
}
function Sofa({ position=[0,0,0], rotation=0, color="#657b82" }) {
  return <group position={position} rotation={[0,rotation,0]}>
    <Box position={[0,.35,0]} args={[2.7,.42,1.05]} color={color}/>
    <Box position={[0,.82,-.43]} args={[2.7,.72,.2]} color={color}/>
    {[-1.28,1.28].map(x=><Box key={x} position={[x,.62,0]} args={[.18,.65,1.05]} color={color}/>)}
    {[-.72,0,.72].map((x,i)=><Box key={x} position={[x,.62,.08]} args={[.76,.13,.76]} color={i===1?"#b9aa91":"#8b9b99"}/>)}
  </group>;
}
function ServerCabinet({ position=[0,0,0] }) {
  return <group position={position}>
    <Box position={[0,1.35,0]} args={[1.05,2.65,.95]} color="#1a252d" material={{metalness:.55,roughness:.32}}/>
    <Box position={[0,1.35,.49]} args={[.9,2.42,.025]} color="#0c151b"/>
    {Array.from({length:8},(_,i)=><group key={i}>
      <Box position={[0,.38+i*.28,.515]} args={[.78,.2,.025]} color="#273a44"/>
      <Box position={[-.29,.38+i*.28,.535]} args={[.055,.055,.015]} color={i%2?"#4ce0cf":"#42b9e6"} material={{emissive:"#1599bc",emissiveIntensity:1.4}} cast={false}/>
      <Box position={[.12,.38+i*.28,.535]} args={[.25,.025,.015]} color="#4b7785" cast={false}/>
    </group>)}
  </group>;
}
function Human({ position=[0,0,0], color="#627f91" }) {
  return <group position={position}>
    <Cylinder position={[0,.98,0]} radius={.2} height={.68} color={color} radial={20}/>
    <Sphere position={[0,1.48,0]} scale={[.17,.2,.17]} color="#c99e7e"/>
    <Cylinder position={[-.11,.38,0]} radius={.075} height={.72} color="#26343c"/>
    <Cylinder position={[.11,.38,0]} radius={.075} height={.72} color="#26343c"/>
    <Cylinder position={[-.27,1.02,0]} radius={.065} height={.62} color={color}/>
    <Cylinder position={[.27,1.02,0]} radius={.065} height={.62} color={color}/>
  </group>;
}
function GlassPartition({ position, width=5, height=3.2, horizontal=true }) {
  return <group position={position}>
    <Box args={horizontal?[width,height,.07]:[.07,height,width]} color={PALETTE.glass} material={{transparent:true,opacity:.19,roughness:.12,metalness:.2,side:THREE.DoubleSide}} cast={false}/>
    {Array.from({length:Math.max(2,Math.floor(width/2))},(_,i)=>{
      const offset=-width/2+(i+1)*width/(Math.floor(width/2)+1);
      return <Box key={i} position={horizontal?[offset,0,0]:[0,0,offset]} args={horizontal?[.055,height,.11]:[.11,height,.055]} color="#263941" material={{metalness:.65,roughness:.3}}/>;
    })}
    <Box position={[0,height/2,0]} args={horizontal?[width,.09,.12]:[.12,.09,width]} color="#273940"/>
    <Box position={[0,-height/2,0]} args={horizontal?[width,.09,.12]:[.12,.09,width]} color="#273940"/>
  </group>;
}
function RoomSet({ area }) {
  const {x,z,w,d,floor}=area, y=floor*5.6;
  if (area.name.includes("Server") || area.name.includes("Command")) {
    return <group position={[x,y,z]}>
      {[-3.5,-1.2,1.2,3.5].map((dx,i)=><ServerCabinet key={i} position={[dx,.1,-1.5]}/>)}
      <Desk position={[0,0,3.3]}/><OfficeChair position={[0,0,4.6]}/>
      <Box position={[0,2.6,-5]} args={[7,1.5,.12]} color="#142d39"/>
      <Box position={[0,2.6,-4.92]} args={[6.5,1.12,.025]} color="#12516a" material={{emissive:"#087e9d",emissiveIntensity:.6}} cast={false}/>
    </group>;
  }
  if (area.name.includes("Lounge") || area.name.includes("Recreation")) {
    return <group position={[x,y,z]}>
      <Sofa position={[-2,0,1]} rotation={Math.PI/2}/>
      <Sofa position={[2,0,-1]} rotation={-Math.PI/2} color="#8a8c79"/>
      <Cylinder position={[0,.42,0]} radius={.72} height={.12} color={PALETTE.woodLight}/>
      <Planter position={[-w/2+1,0,-d/2+1]}/>
      <Planter position={[w/2-1,0,d/2-1]}/>
      <Box position={[0,1.7,-d/2+1]} args={[5,2.3,.12]} color="#142c38"/>
    </group>;
  }
  if (area.name.includes("Meeting") || area.name.includes("Executive")) {
    return <group position={[x,y,z]}>
      <Box position={[0,.86,0]} args={[5,.16,2.1]} color={PALETTE.woodLight}/>
      {Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4;
        return <OfficeChair key={i} position={[Math.cos(a)*3,.0,Math.sin(a)*1.65]} rotation={-a+Math.PI/2}/>;
      })}
      <Planter position={[-w/2+1,0,d/2-1]}/>
      <Box position={[0,2.1,-d/2+1]} args={[5,2.1,.1]} color="#213c49"/>
    </group>;
  }
  return <group position={[x,y,z]}>
    {[-1,1].map((side,i)=><group key={i} position={[side*2.4,0,0]}>
      <Desk position={[0,0,-2.5]}/><OfficeChair position={[0,0,-1.1]}/>
      <Desk position={[0,0,1.1]}/><OfficeChair position={[0,0,2.5]}/>
    </group>)}
    <Planter position={[-w/2+1,0,d/2-1]}/>
    <Human position={[w/2-1,0,-d/2+2]} color={iColor(area.color)}/>
  </group>;
}
function iColor(c){ return c || "#627f91"; }

function FloorPlate({ level=0 }) {
  const y=level*5.6;
  return <group position={[0,y,0]}>
    {level===0 ? <>
      <Box position={[0,-.18,0]} args={[36,.36,38]} color="#d3d5d0" material={{roughness:.7}}/>
      <Box position={[0,-.36,0]} args={[36.5,.12,38.5]} color="#29363c"/>
    </> : <>
      {/* Upper floor wings leave a real open-to-below atrium in the middle */}
      <Box position={[-13.5,-.18,0]} args={[9,.36,38]} color="#aeb8b8"/>
      <Box position={[13.5,-.18,0]} args={[9,.36,38]} color="#aeb8b8"/>
      <Box position={[0,-.18,-13.5]} args={[18,.36,11]} color="#aeb8b8"/>
      <Box position={[0,-.18,13.5]} args={[18,.36,11]} color="#aeb8b8"/>
      <Box position={[-13.5,-.36,0]} args={[9.3,.12,38.3]} color="#29363c"/>
      <Box position={[13.5,-.36,0]} args={[9.3,.12,38.3]} color="#29363c"/>
    </>}
    {[-17.3,17.3].map(x=>[-18.2,18.2].map(z=><RoundedPillar key={`${x}-${z}`} position={[x,-.1,z]} height={5.3}/>))}
  </group>;
}
function FloorRooms({ floor }) {
  const items=AREAS.filter(a=>a.floor===floor);
  return <group>
    {items.map((a)=><group key={a.id}>
      <RoomSet area={a}/>
      <GlassPartition position={[a.x-a.w/2, floor*5.6+1.65, a.z]} width={a.d} horizontal={false}/>
      <GlassPartition position={[a.x+a.w/2, floor*5.6+1.65, a.z]} width={a.d} horizontal={false}/>
    </group>)}
  </group>;
}
function Atrium() {
  return <group>
    <Box position={[0,2.55,-3.3]} args={[.3,5.2,8]} color="#354850" material={{metalness:.65}}/>
    <Box position={[0,2.55,8]} args={[.3,5.2,8]} color="#354850" material={{metalness:.65}}/>
    <Box position={[0,5.3,2.3]} args={[18,.25,1.2]} color="#263a43"/>
    <Box position={[0,5.43,2.3]} args={[17.5,.06,.75]} color="#8ec5cd" material={{transparent:true,opacity:.35,roughness:.1}}/>
    <Cylinder position={[0,.18,2.5]} radius={2.2} height={.12} color="#4b5d5c"/>
    <Cylinder position={[0,.28,2.5]} radius={1.85} height={.08} color="#4c9aa2" material={{transparent:true,opacity:.7,roughness:.15}}/>
    <Cylinder position={[0,.95,2.5]} radius={.08} height={1.3} color="#b9dfe0"/>
    <Sphere position={[0,1.65,2.5]} scale={[.22,.42,.22]} color="#d6f7f5"/>
  </group>;
}
function Facade() {
  return <group>
    {/* Lower podium and continuous curtain wall */}
    <Box position={[0,2.65,0]} args={[36.8,.35,38.8]} color="#25343c"/>
    <Box position={[0,2.7,-18.43]} args={[36,5.1,.07]} color="#8fc5d0" material={{transparent:true,opacity:.2,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[0,2.7,18.43]} args={[36,5.1,.07]} color="#8fc5d0" material={{transparent:true,opacity:.2,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[-17.48,2.7,0]} args={[.07,5.1,37]} color="#8fc5d0" material={{transparent:true,opacity:.2,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[17.48,2.7,0]} args={[.07,5.1,37]} color="#8fc5d0" material={{transparent:true,opacity:.2,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[0,2.75,0]} args={[36.1,.13,38.1]} color="#b7c5c5"/>
    {Array.from({length:19},(_,i)=>{
      const x=-17.2+i*1.91;
      return <group key={i}>
        <RoundedPillar position={[x,0,-18.45]} height={5.4} radius={.055} color="#31434c"/>
        <RoundedPillar position={[x,0,18.45]} height={5.4} radius={.055} color="#31434c"/>
      </group>;
    })}
    {[-17.5,17.5].map(x=>Array.from({length:20},(_,i)=>{
      const z=-18+i*1.9;
      return <RoundedPillar key={`${x}-${i}`} position={[x,0,z]} height={5.4} radius={.055} color="#31434c"/>;
    }))}
    <Box position={[0,2.7,-18.42]} args={[36,.12,.12]} color="#273941"/>
    <Box position={[0,2.7,18.42]} args={[36,.12,.12]} color="#273941"/>
    <Box position={[-17.5,2.7,0]} args={[.12,.12,37]} color="#273941"/>
    <Box position={[17.5,2.7,0]} args={[.12,.12,37]} color="#273941"/>
    {/* Floating upper floor wings */}
    <Box position={[0,5.55,0]} args={[36,.35,38]} color="#34434a"/>
    <Box position={[0,8.25,-18.43]} args={[36,5.1,.07]} color="#8fc5d0" material={{transparent:true,opacity:.16,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[0,8.25,18.43]} args={[36,5.1,.07]} color="#8fc5d0" material={{transparent:true,opacity:.16,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[-17.48,8.25,0]} args={[.07,5.1,37]} color="#8fc5d0" material={{transparent:true,opacity:.16,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[17.48,8.25,0]} args={[.07,5.1,37]} color="#8fc5d0" material={{transparent:true,opacity:.16,roughness:.12,metalness:.22,side:THREE.DoubleSide}} cast={false}/>
    <Box position={[0,5.78,0]} args={[35.7,.12,37.7]} color="#b9c4c2"/>
    {Array.from({length:19},(_,i)=>{
      const x=-17.2+i*1.91;
      return <group key={i}>
        <RoundedPillar position={[x,5.7,-18.45]} height={5.4} radius={.045} color="#344952"/>
        <RoundedPillar position={[x,5.7,18.45]} height={5.4} radius={.045} color="#344952"/>
      </group>;
    })}
    {Array.from({length:8},(_,i)=><Box key={i} position={[-16+i*4.55,8.5,-18.48]} args={[3.7,1.2,.22]} color={i%2?"#183b4c":"#24586b"} material={{metalness:.45,roughness:.28}}/>)}
    <Box position={[0,11.1,0]} args={[24,.4,25]} color="#25343c"/>
    <Box position={[0,11.32,0]} args={[23.6,.12,24.6]} color="#aebdbb"/>
    {/* Roof garden */}
    {[-8,0,8].map(x=><group key={x}><Planter position={[x,11.4,-9]}/><Planter position={[x,11.4,9]}/></group>)}
    <Box position={[0,11.45,-12]} args={[12,.12,3]} color="#263b43" material={{metalness:.5}}/>
  </group>;
}
function Landscape() {
  return <group>
    <Box position={[0,-.85,0]} args={[70,.5,72]} color="#657467"/>
    <Box position={[0,-.57,0]} args={[46,.12,48]} color="#b8bcb4"/>
    <Box position={[0,-.49,0]} args={[40,.08,42]} color="#d2d2c9"/>
    {Array.from({length:28},(_,i)=>{
      const side=i%4, n=Math.floor(i/4);
      const x=side<2?(side===0?-25:25):(n%2? -22:22);
      const z=side>=2?(side===2?-25:25):(n-3)*7;
      return <Tree key={i} position={[x, -.25,z]} scale={.8+(i%3)*.15}/>;
    })}
    {/* Arrival drive and reflecting pool */}
    <Box position={[0,-.39,25]} args={[18,.08,8]} color="#59656a"/>
    <Box position={[0,-.32,25]} args={[11,.06,5]} color="#91b8bd" material={{metalness:.35,roughness:.16}}/>
    <Box position={[-14,-.38,4]} args={[3,.08,26]} color="#65706e"/>
    <Box position={[14,-.38,4]} args={[3,.08,26]} color="#65706e"/>
    <Planter position={[-20,-.25,-12]} scale={1.5}/>
    <Planter position={[20,-.25,-12]} scale={1.5}/>
  </group>;
}
function CameraRig({focus}) {
  const {camera,gl}=useThree(); const controls=useRef();
  useEffect(()=>{
    const c=new OrbitControls(camera,gl.domElement);
    c.target.set(0,3.4,0); c.enableDamping=true; c.dampingFactor=.06;
    c.minDistance=18; c.maxDistance=78; c.minPolarAngle=.18; c.maxPolarAngle=1.48;
    c.maxAzimuthAngle=Infinity; c.minAzimuthAngle=-Infinity;
    c.update(); controls.current=c;
    return ()=>c.dispose();
  },[camera,gl]);
  useEffect(()=>{
    if(!controls.current) return;
    controls.current.target.set(0,focus==="ground"?2.8:5.2,0);
    controls.current.update();
  },[focus]);
  useFrame(()=>controls.current?.update());
  return null;
}
function Scene({quality,showGround,focus}) {
  const low=quality==="mobile";
  return <>
    <color attach="background" args={["#aebdc0"]}/>
    <fog attach="fog" args={["#aebdc0",55,105]}/>
    <ambientLight intensity={low?.75:.52}/>
    <hemisphereLight args={["#e9f4f4","#5d6a61",low?.65:.9]}/>
    <directionalLight position={[-25,32,20]} intensity={low?1.5:2.1} castShadow={!low} shadow-mapSize-width={low?512:2048} shadow-mapSize-height={low?512:2048} shadow-camera-left={-35} shadow-camera-right={35} shadow-camera-top={35} shadow-camera-bottom={-35}/>
    <directionalLight position={[18,15,-18]} intensity={.65} color="#8bc8dc"/>
    <pointLight position={[0,7,0]} intensity={low?4:9} distance={28} color="#4ccde0"/>
    {showGround&&<Landscape/>}
    <FloorPlate level={0}/><FloorPlate level={1}/>
    <FloorRooms floor={0}/><FloorRooms floor={1}/>
    <Atrium/><Facade/>
    <CameraRig focus={focus}/>
  </>;
}
export default function App() {
  const [quality,setQuality]=useState(()=>window.matchMedia("(max-width:760px)").matches?"mobile":"high");
  const [showGround,setShowGround]=useState(true);
  const [focus,setFocus]=useState("whole");
  const [labels,setLabels]=useState(true);
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand-lockup"><div className="brand-mark">R</div><div><div className="brand-name">RETJEH AI</div><div className="brand-sub">FUTURE HEADQUARTERS</div></div></div>
      <div className="top-status"><span className="live-dot"/> INTERACTIVE 3D CAMPUS <span className="version">FOUNDATION 0.3</span></div>
    </header>
    <section className="hero">
      <div><div className="eyebrow">NEXT-GENERATION AI WORKPLACE</div><h1>Beyond the office.<br/><em>A living AI campus.</em></h1>
      <p className="hero-copy">A multi-level headquarters with an open atrium, connected workspaces, research labs, command operations, executive spaces and a landscaped arrival campus.</p></div>
      <div className="hero-stats"><div><strong>02</strong><span>FLOORS</span></div><div><strong>12</strong><span>FUNCTIONAL ZONES</span></div><div><strong>01</strong><span>CONNECTED CAMPUS</span></div></div>
    </section>
    <section className="workspace">
      <div className="scene-toolbar"><div className="scene-title"><span className="scene-kicker">EXPLORE THE CAMPUS</span><strong>RETJEH AI / Future Headquarters</strong></div>
        <div className="toolbar-actions">
          <button className={quality==="high"?"active":""} onClick={()=>setQuality("high")}>High</button>
          <button className={quality==="mobile"?"active":""} onClick={()=>setQuality("mobile")}>Mobile</button>
          <button className={showGround?"active":""} onClick={()=>setShowGround(v=>!v)}>Landscape</button>
          <button className={labels?"active":""} onClick={()=>setLabels(v=>!v)}>Labels</button>
        </div>
      </div>
      <div className="scene-wrap">
        <Canvas dpr={quality==="mobile"?[1,1.15]:[1,1.65]} shadows={quality==="high"} camera={{position:[39,31,43],fov:38,near:.1,far:180}}>
          <Suspense fallback={null}><Scene quality={quality} showGround={showGround} focus={focus}/></Suspense>
        </Canvas>
        {labels&&<div className="room-labels">
          {AREAS.map(a=><div className="room-chip" key={a.id}><span style={{background:a.color}}/>{a.id} / {a.name}</div>)}
        </div>}
        <div className="scene-hint">DRAG TO ORBIT · PINCH TO ZOOM · TWO FLOORS + ATRIUM</div>
      </div>
      <div className="scene-footer"><span>PROCEDURAL ARCHITECTURAL 3D</span><span>GLASS · STEEL · STONE · TIMBER</span><span>MODE: {quality.toUpperCase()}</span></div>
    </section>
    <section className="room-grid"><div className="section-heading"><div className="eyebrow">CAMPUS DIRECTORY</div><h2>One headquarters. Every part of the operation.</h2></div>
      <div className="cards">{AREAS.map(a=><article className="room-card" key={a.id}><div className="card-top"><span>{a.id} / LEVEL {a.floor+1}</span><i style={{background:a.color}}/></div><h3>{a.name}</h3><p>Dedicated space · connected circulation · shared campus infrastructure</p></article>)}</div>
    </section>
    <footer><span>RETJEH AI / VIRTUAL HEADQUARTERS</span><span>Foundation 0.3 · procedural 3D concept</span></footer>
  </main>;
}
