import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as THREE from 'three';

const COLORS = {
  concrete:'#b9b8ae', floor:'#d8d4c8', wall:'#e7e2d7', wallDark:'#59666b', glass:'#6bb6c7',
  wood:'#a87950', oak:'#c69a6c', brass:'#c9a45f', navy:'#243b50', ink:'#17252e',
  teal:'#3d8f91', coral:'#d47e69', violet:'#8175a9', green:'#62866a', yellow:'#d7b65e',
  carpet:'#65757b', light:'#f5e8ce', dark:'#101a22'
};
const LEVELS = [
  {id:1,name:'PUBLIC & EXPERIENCE',subtitle:'Arrival, reception and visitor spaces',y:0,color:'#d2a66d'},
  {id:2,name:'BUSINESS OPERATIONS',subtitle:'Workspaces, meetings and media production',y:4.5,color:'#61b9c4'},
  {id:3,name:'INNOVATION & CREATIVE',subtitle:'Technology, gaming and leadership',y:9,color:'#9b8ac7'}
];
const ROOMS = [
  {id:'R01',floor:1,name:'Grand Reception',kind:'reception',x:-12,z:-8,accent:'#c89e62',desc:'Main entrance, concierge and visitor check-in'},
  {id:'R02',floor:1,name:'Showroom',kind:'showroom',x:0,z:-8,accent:'#63aeb8',desc:'Product and technology demonstration space'},
  {id:'R03',floor:1,name:'Exhibition Gallery',kind:'gallery',x:12,z:-8,accent:'#c27f71',desc:'Interactive displays and project showcase'},
  {id:'R04',floor:1,name:'Visitor Lounge & Cafe',kind:'lounge',x:-12,z:8,accent:'#7d9d7c',desc:'Relaxed seating, refreshments and visitor waiting'},
  {id:'R05',floor:1,name:'Client Meeting Suite',kind:'meeting',x:0,z:8,accent:'#7e91b7',desc:'Private meetings and presentations'},
  {id:'R06',floor:1,name:'Security & Facilities',kind:'support',x:12,z:8,accent:'#8a999b',desc:'Building control, security and facilities support'},
  {id:'R07',floor:2,name:'Open Work Studio',kind:'work',x:-12,z:-8,accent:'#5a9d91',desc:'Daily team desks and collaborative work'},
  {id:'R08',floor:2,name:'Meeting Room A',kind:'meeting',x:0,z:-8,accent:'#7396bd',desc:'Small team meetings and video calls'},
  {id:'R09',floor:2,name:'Main Boardroom',kind:'board',x:12,z:-8,accent:'#c59c62',desc:'Leadership meetings and strategy sessions'},
  {id:'R10',floor:2,name:'Podcast Studio',kind:'podcast',x:-12,z:8,accent:'#c77d70',desc:'Acoustic recording, microphones and control desk'},
  {id:'R11',floor:2,name:'Creative Office',kind:'work',x:0,z:8,accent:'#8c80b3',desc:'Design, content and product teams'},
  {id:'R12',floor:2,name:'People & Administration',kind:'admin',x:12,z:8,accent:'#71977c',desc:'People operations and administration'},
  {id:'R13',floor:3,name:'Gaming Lounge',kind:'gaming',x:-12,z:-8,accent:'#9b79c2',desc:'Gaming, esports and recreation'},
  {id:'R14',floor:3,name:'AI Research Lab',kind:'lab',x:0,z:-8,accent:'#5aa8b5',desc:'Research benches and prototype work'},
  {id:'R15',floor:3,name:'Server & Operations',kind:'server',x:12,z:-8,accent:'#5b8995',desc:'Infrastructure monitoring and server equipment'},
  {id:'R16',floor:3,name:'Executive Office',kind:'executive',x:-12,z:8,accent:'#c7a66e',desc:'Private leadership office and discussion area'},
  {id:'R17',floor:3,name:'Training & Workshop',kind:'training',x:0,z:8,accent:'#77a28b',desc:'Learning, workshops and internal presentations'},
  {id:'R18',floor:3,name:'Staff Relaxation',kind:'lounge',x:12,z:8,accent:'#c77e70',desc:'Quiet lounge and recharge area'}
];

function Box({p=[0,0,0],s=[1,1,1],c='#fff',r=0,metal=0,rough=.65,cast=true}) {
  return <mesh position={p} scale={s} rotation={[0,r,0]} castShadow={cast} receiveShadow>
    <boxGeometry args={[1,1,1]}/><meshStandardMaterial color={c} metalness={metal} roughness={rough}/>
  </mesh>;
}
function Cylinder({p=[0,0,0],r=.3,h=1,c='#fff',metal=0}) {
  return <mesh position={p} castShadow receiveShadow><cylinderGeometry args={[r,r,h,20]}/><meshStandardMaterial color={c} metalness={metal} roughness={.48}/></mesh>;
}
function FloorTile({y=0,c=COLORS.floor}) {
  return <group position={[0,y,0]}>
    <Box p={[0,-.12,0]} s={[36,.24,31.5]} c={c}/>
    {Array.from({length:9},(_,i)=><Box key={'x'+i} p={[-17.5+i*4.35,.006,0]} s={[.018,.012,27.8]} c="#b9b8ae" cast={false}/>)}
    {Array.from({length:7},(_,i)=><Box key={'z'+i} p={[0,.007,-15+i*5]} s={[35.8,.012,.018]} c="#b9b8ae" cast={false}/>)}
  </group>;
}
function WindowPanel({p,s}) {
  return <group position={p}>
    <Box s={s} c="#75bdca" metal={.15} rough={.2}/>
    <Box s={[s[0]+.08,s[1]+.12,.1]} p={[0,0,-.08]} c="#344b55" metal={.7}/>
    <Box s={[.07,s[1]+.1,.14]} c="#d0b17b" metal={.6}/>
  </group>;
}
function FacadeGlass({p,s}) {
  return <mesh position={p}>
    <boxGeometry args={s}/>
    <meshPhysicalMaterial color="#73bdca" transparent opacity={.2} roughness={.12} metalness={.18} side={THREE.DoubleSide} depthWrite={false}/>
  </mesh>;
}
function RoomShell({room,y}) {
  const {x,z}=room; const w=11.75,d=13.7,h=3.55,t=.2;
  return <group position={[x,y,z]}>
    <Box p={[0,.04,0]} s={[w,.08,d]} c={room.floorColor||'#d9d6ce'}/>
    {/* Side and rear walls. Front wall is split to leave a real doorway. */}
    <Box p={[-w/2,.04+h/2,0]} s={[t,h,d]} c={COLORS.wall}/>
    <Box p={[w/2,.04+h/2,0]} s={[t,h,d]} c={COLORS.wall}/>
    <Box p={[0,.04+h/2,-d/2]} s={[w,h,t]} c={COLORS.wall}/>
    <Box p={[0,.04+h/2,room.z>0?d/2:-d/2]} s={[w,h,t]} c={COLORS.wall}/>
    <Box p={[-(w/2-1.45)/2,.04+h/2,room.z>0?-d/2:d/2]} s={[w/2-1.45,h,t]} c={COLORS.wall}/>
    <Box p={[(w/2-1.45)/2,.04+h/2,room.z>0?-d/2:d/2]} s={[w/2-1.45,h,t]} c={COLORS.wall}/>
    {/* Door frame opens toward the shared central corridor. */}
    <Box p={[0,1.62,room.z>0?-d/2:d/2]} s={[.12,3.24,.13]} c={COLORS.brass} metal={.55}/>
    <Box p={[-1.28,1.5,room.z>0?-d/2-.02:d/2-.02]} s={[.12,3,.16]} c={COLORS.brass} metal={.55}/>
    <Box p={[1.28,1.5,room.z>0?-d/2-.02:d/2-.02]} s={[.12,3,.16]} c={COLORS.brass} metal={.55}/>
    <Box p={[0,3.35,0]} s={[w,.18,d]} c="#59656a"/>
    <WindowPanel p={[-w/2+.13,2.15,-1.7]} s={[.08,1.65,4.2]}/>
    <WindowPanel p={[w/2-.13,2.15,-1.7]} s={[.08,1.65,4.2]}/>
    <Box p={[0,.12,d/2-.12]} s={[2.3,.08,.32]} c={COLORS.brass} metal={.45}/>
    <Box p={[0,3.82,d/2-.16]} s={[4,.35,.12]} c={room.accent}/>
  </group>;
}
function Chair({p=[0,0,0],rot=0,color='#465c69',scale=1}) {
  return <group position={p} rotation={[0,rot,0]} scale={scale}>
    <Box p={[0,.53,0]} s={[.72,.15,.68]} c={color}/><Box p={[0,.98,-.27]} s={[.7,.82,.14]} c={color}/>
    <Box p={[-.4,.62,-.02]} s={[.09,.3,.52]} c={color}/><Box p={[.4,.62,-.02]} s={[.09,.3,.52]} c={color}/>
    <Cylinder p={[0,.28,0]} r={.055} h={.5} c="#9aa7a9" metal={.75}/>
    {Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5;return <Box key={i} p={[Math.sin(a)*.22,.08,Math.cos(a)*.22]} s={[.07,.07,.46]} c="#68777d" r={a}/>})}
  </group>;
}
function Desk({p=[0,0,0],rot=0,color=COLORS.wood,wide=2.2}) {
  return <group position={p} rotation={[0,rot,0]}>
    <Box p={[0,.82,0]} s={[wide,.13,1.05]} c={color}/>
    {[-wide*.42,wide*.42].map(x=><Box key={x} p={[x,.4,0]} s={[.09,.78,.82]} c="#56666a" metal={.45}/>)}
    <Box p={[0,1.35,-.35]} s={[.92,.58,.09]} c="#1c2b35"/>
    <Box p={[0,1.36,-.29]} s={[.82,.46,.018]} c="#23839a"/>
    <Box p={[0,.98,.2]} s={[.5,.035,.27]} c="#222c31"/>
    <Box p={[.72,.94,.18]} s={[.22,.06,.2]} c="#27323a"/>
  </group>;
}
function Sofa({p=[0,0,0],rot=0,color='#718b8b',scale=1}) {
  return <group position={p} rotation={[0,rot,0]} scale={scale}>
    <Box p={[0,.42,0]} s={[2.65,.55,.98]} c={color}/><Box p={[0,.87,-.39]} s={[2.65,.78,.2]} c={color}/>
    {[-1.25,1.25].map(x=><Box key={x} p={[x,.66,0]} s={[.18,.55,.98]} c={color}/>)}
    {[-.65,.65].map(x=><Box key={x} p={[x,.72,.12]} s={[.75,.12,.7]} c="#d5c8b2"/>)}
  </group>;
}
function Screen({p=[0,0,0],w=2,h=1.2}) {
  return <group position={p}><Box s={[w,h,.12]} c="#17242c"/><Box p={[0,0,.07]} s={[w-.12,h-.12,.018]} c="#16748a"/><Box p={[0,-h/2-.12,0]} s={[.12,.22,.12]} c="#59686b"/></group>;
}
function Plant({p=[0,0,0],scale=1}) {
  return <group position={p} scale={scale}><Cylinder p={[0,.25,0]} r={.42} h={.5} c="#7d7770"/>{Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7;return <mesh key={i} position={[Math.sin(a)*.22,.85+(i%3)*.13,Math.cos(a)*.22]} scale={[.28,.5,.16]} rotation={[0,a,.25]}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={i%2?'#4e8058':'#719b69'}/></mesh>})}</group>;
}
function Rack({p=[0,0,0]}) {
  return <group position={p}><Box p={[0,1.35,0]} s={[.9,2.7,.95]} c="#25333b"/><Box p={[0,1.35,.49]} s={[.78,2.5,.025]} c="#0d1921"/>{Array.from({length:8},(_,i)=><group key={i}><Box p={[0,.36+i*.29,.52]} s={[.7,.18,.025]} c="#344a53"/><Box p={[-.25,.36+i*.29,.54]} s={[.045,.045,.015]} c="#55d8d0"/></group>)}</group>;
}
function Mic({p=[0,0,0]}) {
  return <group position={p}><Cylinder p={[0,.62,0]} r={.035} h={1.15} c="#303d44" metal={.7}/><Box p={[0,1.18,-.1]} s={[.12,.16,.38]} c="#252c33" r={-.25}/><Box p={[0,.08,0]} s={[.42,.08,.32]} c="#303d44"/></group>;
}
function FurnishRoom({room}) {
  const k=room.kind;
  if(k==='reception') return <group>
    <Desk p={[0,0,-1.5]} wide={4.8} color="#8d6246"/><Box p={[0,1.65,-1.9]} s={[3.2,1.25,.12]} c="#243f51"/><Box p={[0,1.66,-1.82]} s={[2.7,.82,.02]} c="#3e9ba6"/><Sofa p={[-3.1,0,2.8]} rot={Math.PI/2}/><Sofa p={[3.1,0,2.8]} rot={-Math.PI/2} color="#a58a70"/><Plant p={[-4.6,0,-4.5]}/><Plant p={[4.6,0,-4.5]}/><Box p={[0,.05,4.9]} s={[7,.08,.5]} c={COLORS.brass}/>
  </group>;
  if(k==='showroom'||k==='gallery') return <group>
    {[-3.5,0,3.5].map((x,i)=><group key={i}><Box p={[x,.08,-1.3]} s={[2.5,.16,2.1]} c="#7a8586"/><Box p={[x,1.3,-2.1]} s={[2.3,2.3,.12]} c={i===0?'#2d7c8d':i===1?'#a96e5c':'#6d789f'}/><Box p={[x,1.3,-2.02]} s={[2.05,2.05,.025]} c={i===0?'#64c3ca':i===1?'#db9c75':'#9badd1'}/><Box p={[x,.45,-1.3]} s={[.3,.65,.3]} c={COLORS.brass}/></group>)}
    <Sofa p={[0,0,3.5]} color="#667c83"/><Plant p={[-4.8,0,4.8]}/>
  </group>;
  if(k==='lounge') return <group><Sofa p={[-2.4,0,-1.6]} rot={Math.PI/2}/><Sofa p={[2.4,0,-1.6]} rot={-Math.PI/2} color="#9a786a"/><Box p={[0,.45,0]} s={[1.6,.12,1.2]} c={COLORS.oak}/><Box p={[0,.55,-4.3]} s={[4,.12,1]} c="#657c7a"/><Plant p={[-4.7,0,4.6]}/><Plant p={[4.7,0,4.6]}/></group>;
  if(k==='meeting'||k==='board') return <group><Box p={[0,.83,0]} s={k==='board'?[5.6,.16,2.6]:[4.2,.16,2.1]} c="#8d684c"/>{Array.from({length:k==='board'?10:8},(_,i)=>{const a=i*Math.PI*2/(k==='board'?10:8);return <Chair key={i} p={[Math.sin(a)*(k==='board'?3.4:2.7),0,Math.cos(a)*(k==='board'?1.85:1.45)]} rot={Math.PI-a} color="#4d6470"/>})}<Screen p={[0,2.1,-5.2]} w={3.3} h={1.7}/><Plant p={[-4.8,0,4.8]}/></group>;
  if(k==='podcast') return <group><Box p={[0,.06,0]} s={[7,.12,7]} c="#514a55"/>{[-2,2].map(x=><Desk key={x} p={[x,0,-.8]} wide={1.7} color="#493b3b"/>)}<Mic p={[-2,0,.8]}/><Mic p={[2,0,.8]}/><Sofa p={[0,0,3.2]} color="#6e4f56"/><Box p={[0,2.4,-5.2]} s={[7,2.1,.18]} c="#302c38"/><Box p={[0,2.4,-5.08]} s={[6.7,1.8,.025]} c="#5c3d51"/><Screen p={[0,1.9,-4.9]} w={1.4} h={.8}/></group>;
  if(k==='gaming') return <group><Box p={[0,.05,0]} s={[7,.12,7]} c="#454258"/>{[-3,0,3].map((x,i)=><group key={x}><Desk p={[x,0,-2.5]} wide={2.1} color="#34384e"/><Box p={[x,1.55,-2.85]} s={[1.3,.72,.08]} c={i===1?'#9a66d4':'#3b8ca8'}/><Chair p={[x,0,-.8]} color="#6b5d8c"/></group>)}<Sofa p={[0,0,3.3]} color="#5c536f"/><Box p={[0,1.8,-5.1]} s={[5,1.7,.12]} c="#1a202b"/></group>;
  if(k==='server') return <group>{[-3.7,-1.25,1.25,3.7].map(x=><Rack key={x} p={[x,0,-2.4]}/>)}<Desk p={[0,0,3]} wide={5}/><Screen p={[0,2,2.4]} w={4.3} h={1.4}/></group>;
  if(k==='lab') return <group>{[-3,0,3].map(x=><group key={x}><Box p={[x,.85,-1.8]} s={[2.2,.12,2.3]} c="#aebfc0"/><Box p={[x,1.55,-2.2]} s={[1.2,1.1,.08]} c="#263b4a"/><Box p={[x,1.56,-2.14]} s={[1.02,.9,.02]} c="#3d9baa"/><Chair p={[x,0,.1]}/></group>)}<Plant p={[-4.7,0,4.5]}/></group>;
  if(k==='executive') return <group><Desk p={[0,0,-2.1]} wide={3.6}/><Chair p={[0,0,-.55]} rot={Math.PI}/><Sofa p={[-2.2,0,3]} rot={Math.PI/2}/><Sofa p={[2.2,0,3]} rot={-Math.PI/2} color="#927b65"/><Box p={[0,.45,2.8]} s={[1.5,.12,1]}/><Plant p={[-4.6,0,-4.5]}/></group>;
  if(k==='training') return <group>{[-2.5,0,2.5].map(x=><group key={x}><Desk p={[x,0,2]} wide={1.8}/><Chair p={[x,0,3.3]}/></group>)}<Screen p={[0,2,-5.1]} w={4.5} h={2}/><Box p={[0,.82,-2]} s={[4,.14,.9]} c="#98734f"/></group>;
  if(k==='admin') return <group>{[-2.8,0,2.8].map((x,i)=><WorkDesk key={i} x={x}/>)}<Plant p={[-4.5,0,4.4]}/></group>;
  return <group>{[-2.5,2.5].map((x,i)=><WorkDesk key={i} x={x}/>)}<Plant p={[-4.5,0,4.4]}/></group>;
}
function WorkDesk({x}) { return <group><Desk p={[x,0,-1.5]} wide={2}/><Chair p={[x,0,.2]} rot={Math.PI}/></group>; }

function Person({room,index=0}) {
  const root=useRef(); const leftArm=useRef(); const rightArm=useRef(); const leftLeg=useRef(); const rightLeg=useRef();
  const colors=['#d18b68','#8d6b54','#e0b28d','#ad765c'];
  const shirt=['#397f91','#9b6b9a','#64865e','#bd765d','#405b80'];
  const route=useMemo(()=>{
    const a=[[-3.8,-3.5],[3.5,-3.5],[3.5,3.2],[-3.5,3.2]];
    const offset=(index%3)*.32;
    return a.map(([x,z])=>new THREE.Vector3(room.x+x+offset,LEVELS[room.floor-1].y+.05,room.z+z-offset));
  },[room,index]);
  useFrame(({clock},delta)=>{
    if(!root.current)return;
    const t=(clock.elapsedTime*.34+index*.19)%route.length; const seg=Math.floor(t); const f=t-seg;
    const a=route[seg],b=route[(seg+1)%route.length];
    root.current.position.lerpVectors(a,b,f);
    const dx=b.x-a.x,dz=b.z-a.z; root.current.rotation.y=Math.atan2(dx,dz);
    const moving=Math.sin(clock.elapsedTime*7+index) ;
    if(leftArm.current)leftArm.current.rotation.x=moving*.34;
    if(rightArm.current)rightArm.current.rotation.x=-moving*.34;
    if(leftLeg.current)leftLeg.current.rotation.x=-moving*.27;
    if(rightLeg.current)rightLeg.current.rotation.x=moving*.27;
  });
  return <group ref={root}>
    <mesh position={[0,1.08,0]} castShadow><capsuleGeometry args={[.24,.62,5,10]}/><meshStandardMaterial color={shirt[index%shirt.length]} roughness={.8}/></mesh>
    <mesh position={[0,1.67,0]} castShadow><sphereGeometry args={[.22,18,16]}/><meshStandardMaterial color={colors[index%colors.length]} roughness={.85}/></mesh>
    <mesh position={[0,1.7,.19]}><sphereGeometry args={[.035,10,8]}/><meshStandardMaterial color="#25201d"/></mesh>
    <group ref={leftArm} position={[-.29,1.34,0]}><mesh position={[0,-.24,0]} castShadow><capsuleGeometry args={[.075,.4,4,8]}/><meshStandardMaterial color={shirt[index%shirt.length]}/></mesh></group>
    <group ref={rightArm} position={[.29,1.34,0]}><mesh position={[0,-.24,0]} castShadow><capsuleGeometry args={[.075,.4,4,8]}/><meshStandardMaterial color={shirt[index%shirt.length]}/></mesh></group>
    <group ref={leftLeg} position={[-.12,.52,0]}><mesh position={[0,-.25,0]} castShadow><capsuleGeometry args={[.085,.43,4,8]}/><meshStandardMaterial color="#303b49"/></mesh></group>
    <group ref={rightLeg} position={[.12,.52,0]}><mesh position={[0,-.25,0]} castShadow><capsuleGeometry args={[.085,.43,4,8]}/><meshStandardMaterial color="#303b49"/></mesh></group>
  </group>;
}
function Room({room}) {
  const y=LEVELS[room.floor-1].y;
  return <group><RoomShell room={room} y={y}/><group position={[room.x,y,room.z]}><FurnishRoom room={room}/></group><Person room={room} index={ROOMS.indexOf(room)%4}/></group>;
}
function FloorLevel({level,visible}) {
  return <group visible={visible}><FloorTile y={level.y}/>{ROOMS.filter(r=>r.floor===level.id).map(room=><Room key={room.id} room={room}/>)}
    <group position={[0,level.y,0]}><Box p={[0,.035,0]} s={[36,.07,2.25]} c="#aeb7b2"/><Box p={[0,.08,-.98]} s={[36,.025,.07]} c={COLORS.brass}/><Box p={[0,.08,.98]} s={[36,.025,.07]} c={COLORS.brass}/></group>
  </group>;
}
function BuildingExterior({interiorOnly=false}) {
  return <group>
    {!interiorOnly&&<>
      <Box p={[0,4.32,0]} s={[37,.35,31.5]} c="#56656a"/>
      <Box p={[0,8.82,0]} s={[37,.35,31.5]} c="#56656a"/>
    </>}
    {!interiorOnly&&<>
      {[0,4.5,9].map(y=><group key={y}>
        <FacadeGlass p={[0,y+1.9,-15.25]} s={[36,3.8,.12]}/>
        <FacadeGlass p={[0,y+1.9,15.25]} s={[36,3.8,.12]}/>
        <FacadeGlass p={[-18,y+1.9,0]} s={[.12,3.8,30.5]}/>
        <FacadeGlass p={[18,y+1.9,0]} s={[.12,3.8,30.5]}/>
        {Array.from({length:11},(_,i)=><group key={'m'+i}><Box p={[-16.5+i*3.3,y+1.9,-15.3]} s={[.07,3.8,.15]} c="#344b55" metal={.65}/><Box p={[-16.5+i*3.3,y+1.9,15.3]} s={[.07,3.8,.15]} c="#344b55" metal={.65}/></group>)}
        {Array.from({length:12},(_,i)=><Box key={i} p={[-16.5+i*3,y+1.9,14.13]} s={[.08,3.3,.1]} c="#c4a36c" metal={.55}/>)}
      </group>)}
      <Box p={[0,13.15,0]} s={[39,.42,31]} c="#293b43"/>
      <Box p={[0,13.38,0]} s={[38,.08,30]} c="#c6a36b" metal={.6}/>
      <Box p={[0,1.9,14.35]} s={[8,3.7,.1]} c="#8ac5cf"/>
    </>}
    {!interiorOnly&&[-17.7,17.7].map(x=>[-13.7,13.7].map(z=><group key={`${x}-${z}`}><mesh position={[x,6.8,z]}><cylinderGeometry args={[.22,.32,13.6,18]}/><meshStandardMaterial color="#8c9a9a" metalness={.65}/></mesh></group>))}
  </group>;
}
function Car({p=[0,0,0],color='#a6b8bc'}) {
  return <group position={p}><Box p={[0,.55,0]} s={[2.2,.65,4.2]} c={color} r={0}/><Box p={[0,1.02,-.2]} s={[1.65,.65,2.15]} c="#6d9eaa"/><Box p={[-1.12,.38,-1.3]} s={[.16,.48,.75]} c="#151d22"/><Box p={[1.12,.38,-1.3]} s={[.16,.48,.75]} c="#151d22"/><Box p={[-1.12,.38,1.3]} s={[.16,.48,.75]} c="#151d22"/><Box p={[1.12,.38,1.3]} s={[.16,.48,.75]} c="#151d22"/><Box p={[0,.58,2.12]} s={[1.4,.18,.05]} c="#f5df9b"/></group>;
}
function Campus() {
  return <group>
    <Box p={[0,-.65,0]} s={[100,.6,90]} c="#627c68"/>
    <Box p={[0,-.32,0]} s={[50,.12,42]} c="#c7c5bb"/>
    {/* Parking lot, marked bays and vehicle spaces */}
    <Box p={[0,-.22,31]} s={[42,.12,19]} c="#59656a"/>
    {Array.from({length:11},(_,i)=><Box key={i} p={[-19+i*3.8,-.14,31]} s={[.055,.025,8.5]} c="#e9e4d2"/>)}
    {[-14,-5,5,14].map((x,i)=><Car key={i} p={[x,-.08,29+(i%2)*4]} color={['#a7b9bc','#bd7c67','#6e829f','#d0b66f'][i]}/>)}
    <Box p={[0,-.12,20]} s={[13,.18,7]} c="#b4b0a4"/>
    <Box p={[0,-.02,20]} s={[9,.12,4]} c="#6aa9b1"/>
    {Array.from({length:20},(_,i)=>{const a=i*Math.PI*2/20;const r=38;return <Plant key={i} p={[Math.sin(a)*r,-.12,Math.cos(a)*r]} scale={1.1}/>})}
    <Box p={[0,-.05,11]} s={[14,.12,5]} c="#b4a68f"/>
    <Box p={[0,.35,17.2]} s={[17,.38,6.2]} c="#314953"/>
    <Box p={[0,.13,21]} s={[12,.12,2.2]} c="#d2c5ae"/>
    <Box p={[0,.08,23.2]} s={[10,.1,1.8]} c="#b5aa98"/>
  </group>;
}
function Lighting({quality}) {
  const mobile=quality==='mobile';
  return <><ambientLight intensity={mobile?.95:.72}/><hemisphereLight args={['#eaf5ff','#536453',mobile?.6:.9]}/><directionalLight position={[-25,40,24]} intensity={mobile?1.4:2.1} castShadow={!mobile} shadow-mapSize-width={mobile?512:1536} shadow-mapSize-height={mobile?512:1536}/><directionalLight position={[22,18,-25]} intensity={.65} color="#8bcbd5"/><pointLight position={[0,14,0]} intensity={2.4} distance={50} color="#d9e8ff"/></>;
}
function CameraRig({view,floor}) {
  const {camera,gl}=useThree(); const controls=useRef(); const target=useRef(new THREE.Vector3(0,4,0)); const desired=useRef(new THREE.Vector3(43,32,48));
  React.useEffect(()=>{
    const c=new OrbitControls(camera,gl.domElement); c.enableDamping=true;c.dampingFactor=.075;c.minDistance=10;c.maxDistance=100;c.maxPolarAngle=Math.PI*.49;c.target.copy(target.current);c.update();controls.current=c;
    return ()=>c.dispose();
  },[camera,gl]);
  React.useEffect(()=>{
    if(view==='campus'){desired.current.set(48,38,54);target.current.set(0,4,2);}
    else if(view==='all'){desired.current.set(44,34,48);target.current.set(0,6,0);}
    else {const y=LEVELS[floor-1].y;desired.current.set(0,y+25,34);target.current.set(0,y+1,0);}
  },[view,floor]);
  useFrame((_,delta)=>{camera.position.lerp(desired.current,1-Math.pow(.001,delta));if(controls.current){controls.current.target.lerp(target.current,1-Math.pow(.001,delta));controls.current.update();}});
  return null;
}
function Scene({quality,view,floor}) {
  const floorMode=view==='floor';
  return <>
    <color attach="background" args={['#aabdc0']}/><fog attach="fog" args={['#aabdc0',80,145]}/><Lighting quality={quality}/>
    <Campus/>
    <BuildingExterior interiorOnly={floorMode}/>
    {LEVELS.map(level=><FloorLevel key={level.id} level={level} visible={!floorMode||level.id===floor}/>)}
    <CameraRig view={view} floor={floor}/>
  </>;
}

const styles=`*{box-sizing:border-box}body{margin:0;background:#101820;color:#edf0eb;font-family:Inter,system-ui,sans-serif}button{font:inherit}.hq{max-width:1600px;margin:auto;padding:20px clamp(14px,3vw,38px) 36px}.head{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff20;padding:10px 0 20px}.brand{display:flex;align-items:center;gap:12px}.brand-mark{width:42px;height:42px;border-radius:12px;background:linear-gradient(140deg,#e0bd7c,#468f9b);display:grid;place-items:center;color:#14232b;font-weight:900;font-size:22px}.brand strong{letter-spacing:.18em;font-size:13px}.brand small{display:block;color:#92a6a7;font-size:9px;letter-spacing:.18em;margin-top:4px}.live{font-size:9px;letter-spacing:.16em;color:#a8b9b5}.live i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#6bdbad;margin-right:8px}.hero{display:flex;justify-content:space-between;align-items:end;gap:24px;padding:32px 0 24px}.eyebrow{font-size:9px;letter-spacing:.23em;color:#d0ad72;font-weight:700}.hero h1{font-size:clamp(32px,5vw,60px);line-height:.98;letter-spacing:-.055em;margin:12px 0}.hero h1 em{font-family:Georgia,serif;color:#d2b17c;font-weight:400}.hero p{max-width:650px;color:#aab9b7;font-size:13px;line-height:1.7}.stats{display:flex;gap:22px}.stats b{display:block;font-size:24px}.stats span{font-size:8px;letter-spacing:.15em;color:#8da09f}.viewer{border:1px solid #ffffff26;border-radius:16px;overflow:hidden;background:#1b2a31;box-shadow:0 25px 70px #0006}.toolbar{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:14px 16px;border-bottom:1px solid #ffffff18}.toolbar small{display:block;color:#91a6a6;font-size:8px;letter-spacing:.16em;margin-bottom:5px}.toolbar strong{font-size:12px}.controls{display:flex;gap:6px;flex-wrap:wrap}.controls button{border:1px solid #ffffff27;background:#24363e;color:#c3d0cc;padding:8px 11px;border-radius:8px;font-size:9px;cursor:pointer}.controls button.active{background:#c9a66c;color:#17252c;border-color:#c9a66c}.canvas{height:min(70vh,720px);min-height:420px;position:relative;background:#aabdc0}.canvas canvas{display:block;touch-action:none}.legend{position:absolute;left:14px;top:14px;display:flex;flex-direction:column;gap:5px;pointer-events:none}.legend span{font-size:8px;letter-spacing:.08em;padding:7px 9px;background:#15252bdc;border:1px solid #ffffff24;border-radius:5px;color:#e4ebe7}.hint{position:absolute;right:12px;bottom:12px;padding:8px 10px;background:#15252bdc;border-radius:6px;color:#d7e0dc;font-size:8px;pointer-events:none}.floorbar{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-top:1px solid #ffffff18;background:#17262d}.floorbar small{color:#8da3a2;font-size:8px;letter-spacing:.14em}.floorbuttons{display:flex;gap:5px;flex-wrap:wrap}.floorbuttons button{padding:7px 10px;background:#23363d;color:#b9c7c3;border:1px solid #ffffff20;border-radius:7px;font-size:9px}.floorbuttons button.active{background:#d1ae73;color:#19272d}.directory{padding:52px 0}.directory h2{font-size:clamp(24px,4vw,40px);margin:10px 0 24px;letter-spacing:-.04em}.roomgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.roomcard{background:linear-gradient(145deg,#1d2d34,#17232a);border:1px solid #ffffff1c;border-radius:10px;padding:15px}.roomcard small{font-size:8px;letter-spacing:.16em;color:#d0ad72}.roomcard h3{font-size:13px;margin:9px 0 5px}.roomcard p{font-size:10px;color:#91a3a3;line-height:1.5;margin:0}.foot{border-top:1px solid #ffffff20;padding:18px 0;color:#7d9090;font-size:8px;letter-spacing:.14em;display:flex;justify-content:space-between;gap:12px}@media(max-width:760px){.hero{display:block}.stats{margin-top:18px}.toolbar{align-items:flex-start;flex-direction:column}.canvas{height:570px;min-height:440px}.roomgrid{grid-template-columns:repeat(2,1fr)}.floorbar{align-items:flex-start;flex-direction:column}.live{display:none}}@media(max-width:430px){.roomgrid{grid-template-columns:1fr}.canvas{height:540px}.controls button{padding:7px 8px;font-size:8px}.floorbuttons button{font-size:8px;padding:7px 8px}}`;

export default function App(){
  const [quality,setQuality]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width: 760px)').matches?'mobile':'high');
  const [view,setView]=useState('campus');
  const [floor,setFloor]=useState(1);
  const shownRooms=view==='floor'?ROOMS.filter(r=>r.floor===floor):ROOMS;
  return <main className="hq"><style>{styles}</style>
    <header className="head"><div className="brand"><div className="brand-mark">R</div><div><strong>RETJEH AI</strong><small>VIRTUAL HEADQUARTERS</small></div></div><div className="live"><i/> LIVE CAMPUS · 3D SIMULATION</div></header>
    <section className="hero"><div><div className="eyebrow">A COMPLETE DIGITAL WORKPLACE</div><h1>One HQ.<br/><em>Many ways to work.</em></h1><p>Explore a multi-floor headquarters with dedicated public spaces, real office rooms, meeting suites, media production, gaming, research and staff facilities. Switch floors to inspect the interior without upper levels blocking the view.</p></div><div className="stats"><div><b>03</b><span>FLOORS</span></div><div><b>18</b><span>ROOMS</span></div><div><b>360°</b><span>EXPLORE</span></div></div></section>
    <section className="viewer"><div className="toolbar"><div><small>INTERACTIVE 3D BUILDING MODEL</small><strong>{view==='campus'?'Campus & Exterior':view==='all'?'Full Building Overview':`Floor ${floor} · ${LEVELS[floor-1].name}`}</strong></div><div className="controls"><button className={view==='campus'?'active':''} onClick={()=>setView('campus')}>Campus</button><button className={view==='all'?'active':''} onClick={()=>setView('all')}>All Floors</button><button className={view==='floor'?'active':''} onClick={()=>setView('floor')}>Interior View</button><button className={quality==='mobile'?'active':''} onClick={()=>setQuality('mobile')}>Mobile</button><button className={quality==='high'?'active':''} onClick={()=>setQuality('high')}>High Detail</button></div></div>
      <div className="canvas"><Canvas dpr={quality==='mobile'?[1,1.15]:[1,1.65]} shadows={quality==='high'} camera={{position:[48,38,54],fov:39,near:.1,far:220}}><Suspense fallback={null}><Scene quality={quality} view={view} floor={floor}/></Suspense></Canvas><div className="legend"><span>18 DEDICATED ROOMS</span><span>ANIMATED 3D PEOPLE</span><span>FLOOR-BY-FLOOR CAMERA</span></div><div className="hint">DRAG TO ROTATE · PINCH TO ZOOM · TAP FLOOR BUTTONS</div></div>
      <div className="floorbar"><small>SELECT FLOOR TO ISOLATE THE INTERIOR</small><div className="floorbuttons"><button className={view==='floor'&&floor===1?'active':''} onClick={()=>{setFloor(1);setView('floor')}}>01 · Public</button><button className={view==='floor'&&floor===2?'active':''} onClick={()=>{setFloor(2);setView('floor')}}>02 · Operations</button><button className={view==='floor'&&floor===3?'active':''} onClick={()=>{setFloor(3);setView('floor')}}>03 · Innovation</button><button className={view==='campus'?'active':''} onClick={()=>setView('campus')}>Exterior</button></div></div>
    </section>
    <section className="directory"><div className="eyebrow">ROOM DIRECTORY · {shownRooms.length} SPACES</div><h2>Every team has a place.</h2><div className="roomgrid">{shownRooms.map(room=><article className="roomcard" key={room.id}><small>{room.id} · FLOOR {room.floor}</small><h3>{room.name}</h3><p>{room.desc}</p></article>)}</div></section>
    <footer className="foot"><span>RETJEH AI · VIRTUAL HEADQUARTERS</span><span>PROCEDURAL 3D PROTOTYPE · FOUNDATION 0.5</span></footer>
  </main>;
}
