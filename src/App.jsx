import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const C = {
  concrete: '#aeb4b2', concreteDark: '#606b6c', glass: '#9ec5c8',
  frame: '#202a2d', wood: '#98704e', woodLight: '#c29a70',
  floor: '#c9cbc5', floorAlt: '#bfc4c0', dark: '#182328',
  gold: '#c5a477', green: '#52745b', plant: '#42684d',
  screen: '#163c50', glow: '#36a8bc'
};

const ROOMS = [
  { id:'01', name:'Executive & Strategy', x:-7, z:-4, kind:'executive', tone:'#b68b55' },
  { id:'02', name:'AI Operations', x:0, z:-4, kind:'server', tone:'#6b9ca3' },
  { id:'03', name:'Research & Intelligence', x:7, z:-4, kind:'research', tone:'#8c83b5' },
  { id:'04', name:'Product & Engineering', x:-7, z:4, kind:'engineering', tone:'#729b7e' },
  { id:'05', name:'Creative Studio', x:0, z:4, kind:'creative', tone:'#b27c73' },
  { id:'06', name:'Community & Lounge', x:7, z:4, kind:'lounge', tone:'#9a9b78' },
];

function Mat({color, roughness=.72, metalness=.04, ...props}) {
  return <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} {...props}/>;
}
function Box({p=[0,0,0], s=[1,1,1], color='#aaa', mat={}, cast=true, receive=true, ...props}) {
  return <mesh position={p} scale={s} castShadow={cast} receiveShadow={receive} {...props}>
    <boxGeometry args={[1,1,1]}/><Mat color={color} {...mat}/>
  </mesh>;
}
function Cylinder({p=[0,0,0], r=.2, h=.2, color='#aaa', radial=20, ...props}) {
  return <mesh position={p} castShadow receiveShadow {...props}>
    <cylinderGeometry args={[r,r,h,radial]}/><Mat color={color}/>
  </mesh>;
}
function Sphere({p=[0,0,0], r=.3, color='#47704e'}) {
  return <mesh position={p} castShadow><sphereGeometry args={[r,12,10]}/><Mat color={color} roughness={.95}/></mesh>;
}
function Plant({p=[0,0,0], scale=1}) {
  return <group position={p} scale={scale}>
    <Cylinder p={[0,.22,0]} r={.28} h={.42} color="#77736a"/>
    <Cylinder p={[0,.44,0]} r={.3} h={.07} color="#3f5141"/>
    {Array.from({length:7},(_,i)=>{
      const a=i*Math.PI*2/7;
      return <group key={i} position={[Math.cos(a)*.2,.85+(i%2)*.08,Math.sin(a)*.2]}>
        <Sphere r={.22} color={i%2?'#52795a':'#3f684b'}/>
      </group>
    })}
    <Cylinder p={[0,.82,0]} r={.035} h={.72} color="#54775b"/>
  </group>;
}
function Chair({p=[0,0,0], color='#343c3e', rotation=0}) {
  return <group position={p} rotation={[0,rotation,0]}>
    <Box p={[0,.52,0]} s={[.62,.12,.58]} color={color}/>
    <Box p={[0,.88,-.22]} s={[.62,.62,.1]} color={color}/>
    <Cylinder p={[0,.25,0]} r={.055} h={.48} color="#454e50"/>
    <Box p={[0,.035,0]} s={[.58,.07,.58]} color="#343c3e"/>
    <Box p={[-.34,.47,0]} s={[.07,.22,.48]} color="#454e50"/>
    <Box p={[.34,.47,0]} s={[.07,.22,.48]} color="#454e50"/>
  </group>;
}
function Desk({p=[0,0,0], rotation=0, screen=true, width=1.65}) {
  return <group position={p} rotation={[0,rotation,0]}>
    <Box p={[0,.82,0]} s={[width,.12,.78]} color={C.wood} mat={{roughness:.55}}/>
    <Box p={[-width*.42,.39,-.25]} s={[.09,.78,.09]} color="#343d40"/>
    <Box p={[width*.42,.39,-.25]} s={[.09,.78,.09]} color="#343d40"/>
    <Box p={[-width*.42,.39,.25]} s={[.09,.78,.09]} color="#343d40"/>
    <Box p={[width*.42,.39,.25]} s={[.09,.78,.09]} color="#343d40"/>
    {screen && <>
      <Box p={[0,1.17,-.22]} s={[.76,.48,.055]} color="#141f25" mat={{metalness:.25,roughness:.3}}/>
      <Box p={[0,1.17,-.187]} s={[.67,.37,.012]} color={C.screen} mat={{emissive:'#087e9d',emissiveIntensity:.24,roughness:.25}} cast={false}/>
      <Box p={[0,.91,.2]} s={[.34,.025,.17]} color="#d5d0c5"/>
    </>}
  </group>;
}
function Person({p=[0,0,0], color='#6c7d86', scale=1}) {
  return <group position={p} scale={scale}>
    <Cylinder p={[0,.91,0]} r={.16} h={.55} color={color} radial={12}/>
    <Sphere p={[0,1.32,0]} r={.13} color="#c9a98c"/>
    <Cylinder p={[-.09,.34,0]} r={.055} h={.62} color="#333d42"/>
    <Cylinder p={[.09,.34,0]} r={.055} h={.62} color="#333d42"/>
    <Box p={[-.2,.94,0]} s={[.08,.42,.09]} color={color}/>
    <Box p={[.2,.94,0]} s={[.08,.42,.09]} color={color}/>
  </group>;
}
function ServerRack({p=[0,0,0], glow=true}) {
  return <group position={p}>
    <Box p={[0,1.22,0]} s={[.9,2.35,.85]} color="#20292d" mat={{metalness:.35,roughness:.4}}/>
    <Box p={[0,1.22,.435]} s={[.76,2.15,.025]} color="#111b20"/>
    {Array.from({length:7},(_,i)=><group key={i}>
      <Box p={[0,.38+i*.27,.46]} s={[.66,.19,.025]} color="#29383d"/>
      <Box p={[-.24,.38+i*.27,.48]} s={[.035,.035,.018]} color={glow?'#32a6c0':'#8b9a9a'} mat={{emissive:glow?'#087d9b':'#000000',emissiveIntensity:.8}} cast={false}/>
      <Box p={[.2,.38+i*.27,.48]} s={[.24,.025,.018]} color="#55717a" cast={false}/>
    </group>)}
    <Box p={[0,2.42,0]} s={[.98,.08,.92]} color="#11191d"/>
  </group>;
}
function Sofa({p=[0,0,0], rotation=0}) {
  return <group position={p} rotation={[0,rotation,0]}>
    <Box p={[0,.35,0]} s={[2.2,.45,.82]} color="#777e7b"/>
    <Box p={[0,.73,-.34]} s={[2.2,.65,.18]} color="#858c87"/>
    <Box p={[-1.02,.62,0]} s={[.18,.55,.82]} color="#858c87"/>
    <Box p={[1.02,.62,0]} s={[.18,.55,.82]} color="#858c87"/>
    <Box p={[-.48,.62,.03]} s={[.62,.16,.62]} color="#b7aa95"/>
    <Box p={[.45,.62,.03]} s={[.62,.16,.62]} color="#a69e90"/>
  </group>;
}
function MeetingTable({p=[0,0,0], count=6}) {
  return <group position={p}>
    <Box p={[0,.82,0]} s={[3.1,.14,1.45]} color={C.woodLight}/>
    {[-1.25,1.25].map(x=><Box key={x} p={[x,.4,0]} s={[.12,.8,.95]} color="#454d4e"/>)}
    {Array.from({length:count},(_,i)=>{
      const a=i/count*Math.PI*2;
      return <Chair key={i} p={[Math.cos(a)*2,.0,Math.sin(a)*1.12]} rotation={-a+Math.PI/2}/>;
    })}
  </group>;
}
function GlassWall({p, s, opacity=.22}) {
  return <group position={p}>
    <Box s={s} color="#a7c8ca" mat={{transparent:true,opacity,roughness:.12,metalness:.18,side:THREE.DoubleSide}} cast={false}/>
    {s[0]>s[2] ? Array.from({length:Math.max(2,Math.floor(s[0]/2))},(_,i)=><Box key={i} p={[-s[0]/2+(i+1)*s[0]/(Math.floor(s[0]/2)+1),0,0]} s={[.055,s[1],.09]} color="#293337"/>) : Array.from({length:Math.max(2,Math.floor(s[2]/2))},(_,i)=><Box key={i} p={[0,0,-s[2]/2+(i+1)*s[2]/(Math.floor(s[2]/2)+1)]} s={[.09,s[1],.055]} color="#293337"/>)}
    <Box p={[0,s[1]/2,0]} s={[s[0],.08,s[2]]} color="#303b3e"/>
    <Box p={[0,-s[1]/2,0]} s={[s[0],.08,s[2]]} color="#303b3e"/>
  </group>;
}
function RoomFloor({room,index}) {
  return <group>
    <Box p={[room.x,.035,room.z]} s={[6.65,.16,7.15]} color={index%2?C.floorAlt:C.floor}/>
    <Box p={[room.x,.12,room.z-3.48]} s={[6.45,.045,.06]} color={room.tone}/>
  </group>;
}
function RoomInterior({room, quality}) {
  const k=room.kind;
  if(k==='server') return <group>
    {[-1.7,-.55,.6,1.75].map((x,i)=><ServerRack key={i} p={[room.x+x,.18,room.z-1.8]} glow={quality!=='low'}/>)}
    <Desk p={[room.x,0,room.z+1.7]}/><Chair p={[room.x,0,room.z+2.7]}/>
    <Box p={[room.x,2.4,room.z+3.1]} s={[3.2,.9,.08]} color="#1d343d"/>
  </group>;
  if(k==='executive') return <group>
    <MeetingTable p={[room.x,0,room.z-.2]} count={6}/>
    <Plant p={[room.x-2.7,0,room.z+2.7]} scale={.85}/>
    <Box p={[room.x,1.5,room.z-3.1]} s={[2.8,1.15,.08]} color="#26353a"/>
    <Box p={[room.x,1.5,room.z-3.04]} s={[2.5,.85,.025]} color="#315264" cast={false}/>
    <Person p={[room.x+2.3,0,room.z+1.5]} color="#4b5961"/>
  </group>;
  if(k==='research'||k==='engineering') return <group>
    {[-1.55,1.05].map((x,i)=><group key={i}>
      <Desk p={[room.x+x,0,room.z-1.3]} width={1.9}/>
      <Chair p={[room.x+x,0,room.z-.25]} rotation={Math.PI}/>
      <Desk p={[room.x+x,0,room.z+1.35]} width={1.9}/>
      <Chair p={[room.x+x,0,room.z+2.4]} rotation={Math.PI}/>
    </group>)}
    <Plant p={[room.x-2.7,0,room.z+2.7]} scale={.72}/>
    <Person p={[room.x+2.6,0,room.z-.3]} color="#687c78"/>
  </group>;
  if(k==='creative') return <group>
    <Sofa p={[room.x-1.25,0,room.z+1.8]} rotation={Math.PI/2}/>
    <Box p={[room.x+.9,.52,room.z+1.6]} s={[1.7,1,.8]} color="#30383b"/>
    <Box p={[room.x+.9,1.05,room.z+1.6]} s={[1.55,.08,.7]} color="#b58a62"/>
    <Box p={[room.x,1.65,room.z-2.7]} s={[3.5,1.7,.08]} color="#202a30"/>
    <Box p={[room.x,1.65,room.z-2.64]} s={[3.25,1.45,.025]} color="#17465b" mat={{emissive:'#073b51',emissiveIntensity:.25}} cast={false}/>
    <Desk p={[room.x+1.8,0,room.z-.5]}/><Chair p={[room.x+1.8,0,room.z+.5]}/>
  </group>;
  return <group>
    <Sofa p={[room.x-1.2,0,room.z+1.7]}/>
    <Sofa p={[room.x+1.3,0,room.z-1.5]} rotation={Math.PI}/>
    <Box p={[room.x, .28, room.z]} s={[1.2,.12,.75]} color={C.wood}/>
    <Plant p={[room.x-2.7,0,room.z-2.6]} scale={.85}/>
    <Plant p={[room.x+2.7,0,room.z+2.6]} scale={.85}/>
    <Box p={[room.x,1.5,room.z-3.1]} s={[2.6,1.25,.08]} color="#1d3038"/>
    <Box p={[room.x,1.5,room.z-3.04]} s={[2.35,.95,.025]} color="#174a60" cast={false}/>
  </group>;
}
function Building({quality}) {
  return <group>
    <Box p={[0,-.22,0]} s={[21.2,.5,16.3]} color="#4b5555"/>
    <Box p={[0,.055,0]} s={[20.75,.12,15.85]} color="#c2c6c1"/>
    {ROOMS.map((r,i)=><group key={r.id}>
      <RoomFloor room={r} index={i}/>
      <RoomInterior room={r} quality={quality}/>
    </group>)}
    {/* Glass perimeter with structural mullions */}
    <GlassWall p={[0,1.72,-7.78]} s={[20.7,3.3,.09]}/>
    <GlassWall p={[0,1.72,7.78]} s={[20.7,3.3,.09]}/>
    <GlassWall p={[-10.28,1.72,0]} s={[.09,3.3,15.6]}/>
    <GlassWall p={[10.28,1.72,0]} s={[.09,3.3,15.6]}/>
    {/* Room dividers: glass, open at selected passages */}
    {[-3.5,3.5].map(z=><GlassWall key={z} p={[0,1.5,z]} s={[20.1,2.85,.07]}/>)}
    {[-3.5,3.5].map(x=><GlassWall key={x} p={[x,1.5,0]} s={[.07,2.85,15.1]}/>)}
    {/* central circulation spine */}
    <Box p={[0,.16,0]} s={[1.45,.05,14.7]} color="#d9d8cf" cast={false}/>
    <Box p={[0,.2,0]} s={[.035,.025,14.5]} color={C.gold} cast={false}/>
    {/* Reception / central AI hub */}
    <group position={[0,0,0]}>
      <Box p={[0,.62,0]} s={[2.8,1.05,.85]} color="#273438"/>
      <Box p={[0,1.18,-.02]} s={[2.45,.08,.72]} color={C.woodLight}/>
      <Box p={[0,.7,.44]} s={[2.25,.52,.025]} color="#1b3139"/>
      <Box p={[0,.72,.46]} s={[1.8,.23,.012]} color="#286477" cast={false}/>
    </group>
    {quality!=='low' && <>
      <Plant p={[-9.3,0,-6.8]} scale={1.2}/><Plant p={[9.3,0,-6.8]} scale={1.2}/>
      <Plant p={[-9.3,0,6.8]} scale={1.2}/><Plant p={[9.3,0,6.8]} scale={1.2}/>
    </>}
  </group>;
}
function Landscape({quality}) {
  return <group>
    <Box p={[0,-.62,0]} s={[27,.25,22]} color="#626c60"/>
    <Box p={[0,-.47,0]} s={[22.4,.12,17.5]} color="#9da49b"/>
    <Box p={[0,-.38,0]} s={[21.4,.08,16.5]} color="#d0d0c8"/>
    {quality!=='low' && Array.from({length:26},(_,i)=>{
      const x=(i%13-6)*2.05;
      const z=(Math.floor(i/13)===0?-10.2:10.2);
      return <group key={i} position={[x,0,z]}>
        <Cylinder p={[0,.65,0]} r={.18} h={1.3} color="#685744"/>
        <Sphere p={[0,1.8,0]} r={.85} color={i%2?'#345b3d':'#456d48'}/>
        <Sphere p={[.4,1.65,.18]} r={.58} color="#527a4e"/>
      </group>;
    })}
    {[-1,1].map(side=><Box key={side} p={[side*11.7,-.31,0]} s={[1.8,.12,19]} color="#a8aaa3"/>)}
  </group>;
}
function CameraRig() {
  const {camera,gl}=useThree(); const ref=useRef(null);
  useEffect(()=>{
    const c=new OrbitControls(camera,gl.domElement);
    c.target.set(0,.35,0); c.enableDamping=true; c.dampingFactor=.065;
    c.minDistance=13; c.maxDistance=39; c.minPolarAngle=.28; c.maxPolarAngle=1.32;
    c.maxAzimuthAngle=Math.PI; c.minAzimuthAngle=-Math.PI;
    c.update(); ref.current=c;
    return ()=>c.dispose();
  },[camera,gl]);
  useFrame(()=>ref.current?.update());
  return null;
}
function Scene({quality}) {
  return <>
    <color attach="background" args={['#b9c1bd']}/>
    <fog attach="fog" args={['#b9c1bd',34,65]}/>
    <ambientLight intensity={quality==='low'?.85:.58}/>
    <hemisphereLight args={['#eaf3f2','#6c766d',quality==='low'?.7:.85]}/>
    <directionalLight position={[-10,18,12]} intensity={quality==='low'?1.4:2.25} castShadow={quality!=='low'} shadow-mapSize-width={quality==='low'?512:2048} shadow-mapSize-height={quality==='low'?512:2048} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18}/>
    <pointLight position={[0,5,0]} intensity={quality==='low'?8:18} distance={18} color="#d5e6e2"/>
    <Landscape quality={quality}/>
    <Building quality={quality}/>
    <CameraRig/>
  </>;
}
export default function App(){
  const [quality,setQuality]=useState(()=>window.matchMedia('(max-width:760px)').matches?'low':'high');
  const [labels,setLabels]=useState(true);
  return <main className="app-shell">
    <header className="topbar">
      <div className="brand-lockup"><div className="brand-mark">R</div><div><div className="brand-name">RETJEH AI</div><div className="brand-sub">VIRTUAL HEADQUARTERS</div></div></div>
      <div className="top-status"><span className="live-dot"/> ARCHITECTURAL PREVIEW <span className="version">FOUNDATION 0.2</span></div>
    </header>
    <section className="hero">
      <div><div className="eyebrow">DIGITAL WORKPLACE / ARCHITECTURAL REBUILD</div><h1>A place where<br/><em>intelligence works.</em></h1>
      <p className="hero-copy">A connected, glass-walled headquarters for RETJEH AI. Explore six distinct spaces in an interactive architectural cutaway.</p></div>
      <div className="hero-stats"><div><strong>06</strong><span>PHYSICAL ROOMS</span></div><div><strong>13</strong><span>LOGICAL AREAS</span></div><div><strong>12+1</strong><span>WORK / PATROL</span></div></div>
    </section>
    <section className="workspace">
      <div className="scene-toolbar"><div className="scene-title"><span className="scene-kicker">LIVE ARCHITECTURE</span><strong>RETJEH AI Headquarters / Level 01</strong></div>
        <div className="toolbar-actions"><button className={quality==='high'?'active':''} onClick={()=>setQuality('high')}>High</button><button className={quality==='low'?'active':''} onClick={()=>setQuality('low')}>Mobile</button><button className={labels?'active':''} onClick={()=>setLabels(v=>!v)}>Labels</button></div>
      </div>
      <div className="scene-wrap">
        <Canvas dpr={quality==='low'?[1,1.2]:[1,1.6]} shadows={quality!=='low'} camera={{position:[22,25,26],fov:36,near:.1,far:120}}>
          <Suspense fallback={null}><Scene quality={quality}/></Suspense>
        </Canvas>
        {labels&&<div className="room-labels">{ROOMS.map(r=><div className="room-chip" key={r.id}><span style={{background:r.tone}}/>{r.id} / {r.name}</div>)}<div className="room-chip patrol"><span/>13 / Central AI & Security Hub</div></div>}
        <div className="scene-hint">DRAG TO ORBIT · PINCH TO ZOOM</div>
      </div>
      <div className="scene-footer"><span>PROCEDURAL 3D ARCHITECTURE</span><span>GLASS · CONCRETE · TIMBER</span><span>MODE: {quality.toUpperCase()}</span></div>
    </section>
    <section className="room-grid"><div className="section-heading"><div className="eyebrow">SPACES & FUNCTIONS</div><h2>Six spaces. One connected operation.</h2></div>
      <div className="cards">{ROOMS.map(r=><article className="room-card" key={r.id}><div className="card-top"><span>{r.id}</span><i style={{background:r.tone}}/></div><h3>{r.name}</h3><p>Dedicated work zones · connected circulation · shared support</p></article>)}</div>
    </section>
    <footer><span>RETJEH AI / INTERNAL EXPERIENCE</span><span>Foundation 0.2 · interactive architectural prototype</span></footer>
  </main>;
}
