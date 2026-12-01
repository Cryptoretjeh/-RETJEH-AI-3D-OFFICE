import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const LEVELS=[
 {id:1,name:'PUBLIC & EXPERIENCE',y:0,subtitle:'Arrival, reception and visitor experience'},
 {id:2,name:'BUSINESS OPERATIONS',y:4.35,subtitle:'Teams, meetings and media production'},
 {id:3,name:'INNOVATION & LEADERSHIP',y:8.7,subtitle:'Research, recreation and leadership'}
];
const ROOMS=[
 {id:'01',floor:1,name:'Grand Reception',kind:'reception',x:-11,z:-7,desc:'Concierge, visitor check-in and welcome lounge'},
 {id:'02',floor:1,name:'Product Showroom',kind:'showroom',x:0,z:-7,desc:'Interactive product and technology displays'},
 {id:'03',floor:1,name:'Exhibition Gallery',kind:'gallery',x:11,z:-7,desc:'Projects, milestones and digital exhibitions'},
 {id:'04',floor:1,name:'Visitor Café',kind:'cafe',x:-11,z:7,desc:'Hospitality, café seating and informal meetings'},
 {id:'05',floor:1,name:'Client Meeting Suite',kind:'meeting',x:0,z:7,desc:'Private client conversations and presentations'},
 {id:'06',floor:1,name:'Security & Facilities',kind:'support',x:11,z:7,desc:'Building operations and visitor support'},
 {id:'07',floor:2,name:'Open Work Studio',kind:'work',x:-11,z:-7,desc:'Flexible workstations and collaborative desks'},
 {id:'08',floor:2,name:'Meeting Room A',kind:'meeting',x:0,z:-7,desc:'Small-group collaboration and video meetings'},
 {id:'09',floor:2,name:'Main Boardroom',kind:'board',x:11,z:-7,desc:'Executive strategy and decision-making'},
 {id:'10',floor:2,name:'Podcast & Media Studio',kind:'podcast',x:-11,z:7,desc:'Acoustic recording and production control'},
 {id:'11',floor:2,name:'Creative Office',kind:'work',x:0,z:7,desc:'Design, content and product teams'},
 {id:'12',floor:2,name:'People & Administration',kind:'admin',x:11,z:7,desc:'People operations and administration'},
 {id:'13',floor:3,name:'Gaming Lounge',kind:'gaming',x:-11,z:-7,desc:'Recreation, esports and team activities'},
 {id:'14',floor:3,name:'AI Research Lab',kind:'lab',x:0,z:-7,desc:'Prototype benches and research stations'},
 {id:'15',floor:3,name:'Infrastructure Centre',kind:'server',x:11,z:-7,desc:'Network and compute monitoring'},
 {id:'16',floor:3,name:'Executive Suite',kind:'executive',x:-11,z:7,desc:'Leadership office and private discussion'},
 {id:'17',floor:3,name:'Learning Workshop',kind:'training',x:0,z:7,desc:'Training, workshops and presentations'},
 {id:'18',floor:3,name:'Wellness Lounge',kind:'lounge',x:11,z:7,desc:'Quiet recharge and staff relaxation'}
];
const C={ink:'#17252b',navy:'#263d48',glass:'#a9d5dc',bronze:'#b58b59',stone:'#c8c5ba',warm:'#e5dfd2',wood:'#9a7251',teal:'#397e85',green:'#6f8d70',dark:'#202b30'};
function Mat({color,metalness=0,roughness=.55,transparent=false,opacity=1,transmission=0,side}){return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} transparent={transparent} opacity={opacity} side={side}/>;}
function Slab({position=[0,0,0],size=[1,.1,1],color=C.stone,radius=0.08}){return <mesh position={position} receiveShadow castShadow><boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.82}/></mesh>;}
function Glass({position,size,rotation=[0,0,0],tint='#c5e1e3'}){return <group position={position} rotation={rotation}>
 <mesh><boxGeometry args={size}/><meshPhysicalMaterial color={tint} metalness={.08} roughness={.08} transmission={.72} thickness={.12} ior={1.46} transparent opacity={.48} side={THREE.DoubleSide} depthWrite={false}/></mesh>
 <mesh position={[0,0,-size[2]*.55]}><boxGeometry args={[size[0]+.04,size[1]+.04,.035]}/><meshStandardMaterial color="#344b52" metalness={.72} roughness={.28}/></mesh>
 </group>;}
function Pillar({position,radius=.22,height=4,color='#a5a8a2'}){return <mesh position={position} castShadow receiveShadow><cylinderGeometry args={[radius*.92,radius,height,32]}/><meshStandardMaterial color={color} metalness={.48} roughness={.34}/></mesh>;}
function Plant({position=[0,0,0],scale=1}){return <group position={position} scale={scale}>
 <mesh position={[0,.28,0]} castShadow><cylinderGeometry args={[.34,.43,.56,32]}/><meshStandardMaterial color="#887c6b" roughness={.72}/></mesh>
 {Array.from({length:9},(_,i)=>{const a=i*Math.PI*2/9;return <mesh key={i} position={[Math.sin(a)*.24,.92+(i%3)*.12,Math.cos(a)*.24]} rotation={[.22*Math.cos(a),a,.2]} scale={[.2,.64,.12]} castShadow><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color={i%2?'#537c59':'#78966a'} roughness={.8}/></mesh>})}
 <mesh position={[0,1.22,0]} scale={[.18,.72,.18]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#64845f"/></mesh></group>;}
function Chair({position,rotation=0,color='#4b626b',scale=1}){return <group position={position} rotation={[0,rotation,0]} scale={scale}>
 <mesh position={[0,.58,0]} castShadow><capsuleGeometry args={[.31,.16,4,12]}/><meshStandardMaterial color={color} roughness={.72}/></mesh>
 <mesh position={[0,.94,-.25]} castShadow><boxGeometry args={[.62,.72,.12]}/><meshStandardMaterial color={color} roughness={.7}/></mesh>
 {[-.37,.37].map(x=><mesh key={x} position={[x,.58,-.02]}><capsuleGeometry args={[.045,.34,4,8]}/><meshStandardMaterial color={color}/></mesh>)}
 <mesh position={[0,.27,0]}><cylinderGeometry args={[.045,.06,.52,16]}/><meshStandardMaterial color="#879394" metalness={.75}/></mesh>
 {Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5;return <mesh key={i} position={[Math.sin(a)*.22,.06,Math.cos(a)*.22]} rotation={[0,a,0]}><boxGeometry args={[.07,.07,.48]}/><meshStandardMaterial color="#68777a" metalness={.55}/></mesh>})}
 </group>;}
function Desk({position,rotation=0,width=2.2,color=C.wood}){return <group position={position} rotation={[0,rotation,0]}>
 <mesh position={[0,.82,0]} castShadow receiveShadow><boxGeometry args={[width,.12,1.08]}/><meshStandardMaterial color={color} roughness={.42}/></mesh>
 {[-width*.42,width*.42].map(x=><mesh key={x} position={[x,.4,0]}><cylinderGeometry args={[.045,.06,.78,16]}/><meshStandardMaterial color="#59676b" metalness={.65}/></mesh>)}
 <mesh position={[0,1.35,-.36]} castShadow><boxGeometry args={[.9,.58,.075]}/><meshStandardMaterial color="#17252c" metalness={.3}/></mesh>
 <mesh position={[0,1.35,-.315]}><planeGeometry args={[.81,.48]}/><meshBasicMaterial color="#438f9b"/></mesh>
 <mesh position={[0,1.04,-.16]}><cylinderGeometry args={[.025,.025,.2,12]}/><meshStandardMaterial color="#65777a" metalness={.6}/></mesh>
 </group>;}
function Sofa({position,rotation=0,color='#728b88'}){return <group position={position} rotation={[0,rotation,0]}>
 <mesh position={[0,.43,0]} castShadow><boxGeometry args={[2.65,.55,.96]}/><meshStandardMaterial color={color} roughness={.86}/></mesh>
 <mesh position={[0,.85,-.36]} castShadow><boxGeometry args={[2.65,.78,.2]}/><meshStandardMaterial color={color} roughness={.86}/></mesh>
 {[-1.22,1.22].map(x=><mesh key={x} position={[x,.65,0]}><boxGeometry args={[.2,.55,.98]}/><meshStandardMaterial color={color}/></mesh>)}
 {[-.62,.62].map(x=><mesh key={x} position={[x,.74,.08]}><boxGeometry args={[.78,.12,.72]}/><meshStandardMaterial color="#d7cbbb" roughness={.9}/></mesh>)}
 </group>;}
function Screen({position,scale=1}){return <group position={position} scale={scale}><mesh castShadow><boxGeometry args={[2.5,1.45,.12]}/><meshStandardMaterial color="#17252b" metalness={.45}/></mesh><mesh position={[0,0,.067]}><planeGeometry args={[2.34,1.29]}/><meshBasicMaterial color="#1d6476"/></mesh><mesh position={[0,-.82,0]}><boxGeometry args={[.12,.25,.12]}/><meshStandardMaterial color="#8d9b99" metalness={.7}/></mesh></group>;}
function Rack({position}){return <group position={position}><mesh position={[0,1.3,0]} castShadow><boxGeometry args={[.86,2.6,.92]}/><meshStandardMaterial color="#202c32" metalness={.45}/></mesh>{Array.from({length:7},(_,i)=><group key={i}><mesh position={[0,.38+i*.31,.47]}><boxGeometry args={[.72,.22,.035]}/><meshStandardMaterial color="#344b53"/></mesh><mesh position={[-.25,.38+i*.31,.495]}><sphereGeometry args={[.035,8,8]}/><meshBasicMaterial color="#69c8b7"/></mesh></group>)}</group>;}
function Furnishing({room}){const k=room.kind;
 if(k==='reception')return <group><Desk position={[0,0,-2]} width={4.6} color="#6d5543"/><mesh position={[0,1.7,-2.55]}><boxGeometry args={[3.8,1.25,.12]}/><meshStandardMaterial color="#243d48"/></mesh><Sofa position={[-3,0,2.5]} rotation={Math.PI/2}/><Sofa position={[3,0,2.5]} rotation={-Math.PI/2} color="#9b8168"/><Plant position={[-4.5,0,-4.5]}/><Plant position={[4.5,0,-4.5]}/></group>;
 if(k==='showroom'||k==='gallery')return <group>{[-3.4,0,3.4].map((x,i)=><group key={i}><mesh position={[x,.68,-2]} castShadow><cylinderGeometry args={[.62,.72,1.3,32]}/><meshStandardMaterial color={i===0?'#a77c57':i===1?'#467d83':'#777b9b'} metalness={.25}/></mesh><mesh position={[x,1.9,-2.5]}><boxGeometry args={[2.2,1.8,.12]}/><meshStandardMaterial color="#253943"/></mesh><mesh position={[x,1.9,-2.42]}><planeGeometry args={[2.05,1.64]}/><meshBasicMaterial color={i===0?'#4c9aa4':i===1?'#c18a65':'#7588aa'}/></mesh></group>)}<Sofa position={[0,0,3.2]}/></group>;
 if(k==='cafe'||k==='lounge')return <group><Sofa position={[-2.5,0,-1]} rotation={Math.PI/2}/><Sofa position={[2.5,0,-1]} rotation={-Math.PI/2} color="#9a7868"/>{[-2,2].map(x=><group key={x}><mesh position={[x,.8,2]}><cylinderGeometry args={[.62,.62,.12,32]}/><meshStandardMaterial color="#a17a56"/></mesh><Chair position={[x,0,3.05]}/></group>)}<Plant position={[-4.5,0,4.5]}/></group>;
 if(k==='meeting'||k==='board')return <group><mesh position={[0,.82,0]} castShadow><boxGeometry args={[k==='board'?5.5:4.1,.14,k==='board'?2.5:2]}/><meshStandardMaterial color="#765b43" roughness={.38}/></mesh>{Array.from({length:k==='board'?10:8},(_,i)=>{const a=i*Math.PI*2/(k==='board'?10:8);return <Chair key={i} position={[Math.sin(a)*(k==='board'?3.1:2.55),0,Math.cos(a)*(k==='board'?1.75:1.4)]} rotation={Math.PI-a}/>})}<Screen position={[0,2.15,-5.1]} scale={.9}/></group>;
 if(k==='podcast')return <group><mesh position={[0,.08,0]}><boxGeometry args={[8,.12,8]}/><meshStandardMaterial color="#4d4650"/></mesh>{[-2,2].map(x=><group key={x}><Desk position={[x,0,-.7]} width={1.7} color="#493a3a"/><mesh position={[x,1.8,.15]}><capsuleGeometry args={[.1,.7,4,12]}/><meshStandardMaterial color="#252a30" metalness={.6}/></mesh></group>)}<Sofa position={[0,0,3.2]} color="#74535b"/><Screen position={[0,2,-4.8]} scale={.6}/></group>;
 if(k==='gaming')return <group>{[-3,0,3].map((x,i)=><group key={x}><Desk position={[x,0,-2.5]} width={2}/><Chair position={[x,0,-.7]}/><Screen position={[x,2,-2.9]} scale={.45}/></group>)}<Sofa position={[0,0,3.2]} color="#5b536f"/></group>;
 if(k==='server')return <group>{[-3.5,-1.2,1.2,3.5].map(x=><Rack key={x} position={[x,0,-2]}/>)}<Desk position={[0,0,3]} width={4}/><Screen position={[0,2.1,2.3]}/></group>;
 if(k==='lab'||k==='work'||k==='admin'||k==='training')return <group>{[-3.1,0,3.1].map(x=><group key={x}><Desk position={[x,0,-1.5]} width={2}/><Chair position={[x,0,.15]}/></group>)}{k==='training'&&<Screen position={[0,2,-5]}/>}<Plant position={[-4.5,0,4.5]}/></group>;
 if(k==='executive')return <group><Desk position={[0,0,-2]} width={3.5}/><Chair position={[0,0,-.5]}/><Sofa position={[-2,0,3]} rotation={Math.PI/2}/><Sofa position={[2,0,3]} rotation={-Math.PI/2}/></group>;
 return <group><Sofa position={[-2,0,0]}/><Plant position={[3.8,0,3.8]}/></group>;
}
function RoomShell({room,y}){const w=10.9,d=12.8,h=3.45,t=.16;return <group position={[room.x,y,room.z]}>
 <Slab position={[0,.04,0]} size={[w,.08,d]} color="#d9d5cb"/>
 <Slab position={[-w/2,.04+h/2,0]} size={[t,h,d]} color="#e6e1d6"/>
 <Slab position={[w/2,.04+h/2,0]} size={[t,h,d]} color="#e6e1d6"/>
 <Slab position={[0,.04+h/2,-d/2]} size={[w,h,t]} color="#ddd8cc"/>
 <Slab position={[-3.1,.04+h/2,d/2]} size={[4.7,h,t]} color="#e6e1d6"/>
 <Slab position={[3.1,.04+h/2,d/2]} size={[4.7,h,t]} color="#e6e1d6"/>
 <Glass position={[-w/2+.1,2.1,-1.8]} size={[.08,1.9,4.2]}/>
 <Glass position={[w/2-.1,2.1,-1.8]} size={[.08,1.9,4.2]}/>
 <mesh position={[0,3.2,0]}><boxGeometry args={[w,.09,d]}/><meshStandardMaterial color="#48575b" roughness={.8}/></mesh>
 <mesh position={[0,3.31,d/2-.2]}><boxGeometry args={[3.6,.18,.12]}/><meshStandardMaterial color={room.floor===1?'#b58b59':room.floor===2?'#4b8b91':'#8977a8'}/></mesh>
 </group>;}
function Person({room,index}){const root=useRef();const legA=useRef();const legB=useRef();const armA=useRef();const armB=useRef();const route=useMemo(()=>[[-3.5,-3.6],[3.5,-3.6],[3.5,3.4],[-3.5,3.4]].map(([x,z])=>new THREE.Vector3(room.x+x,LEVELS[room.floor-1].y+.04,room.z+z)),[room]);
 useFrame(({clock})=>{if(!root.current)return;const t=(clock.elapsedTime*.22+index*.17)%4,i=Math.floor(t),f=t-i,a=route[i],b=route[(i+1)%4];root.current.position.lerpVectors(a,b,f);root.current.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);const swing=Math.sin(clock.elapsedTime*5+index)*.35;if(legA.current)legA.current.rotation.x=swing;if(legB.current)legB.current.rotation.x=-swing;if(armA.current)armA.current.rotation.x=-swing*.7;if(armB.current)armB.current.rotation.x=swing*.7;});
 const skin=['#b77d5d','#e0b493','#8e634d','#c99473'][index%4],shirt=['#397c87','#7a6993','#66815f','#b27c57'][index%4];
 return <group ref={root}><mesh position={[0,1.05,0]} castShadow><capsuleGeometry args={[.23,.62,5,12]}/><meshStandardMaterial color={shirt}/></mesh><mesh position={[0,1.66,0]} castShadow><sphereGeometry args={[.21,20,16]}/><meshStandardMaterial color={skin}/></mesh>
 {[-1,1].map((s,i)=><group key={s} ref={i?armB:armA} position={[s*.27,1.3,0]}><mesh position={[0,-.23,0]}><capsuleGeometry args={[.07,.38,4,10]}/><meshStandardMaterial color={shirt}/></mesh></group>)}
 {[-1,1].map((s,i)=><group key={s} ref={i?legB:legA} position={[s*.11,.52,0]}><mesh position={[0,-.23,0]}><capsuleGeometry args={[.08,.42,4,10]}/><meshStandardMaterial color="#303b45"/></mesh></group>)}
 </group>;}
function Floor({level,visible}){return <group visible={visible}>
 <Slab position={[0,level.y-.13,0]} size={[35,.26,30]} color="#c4c3ba"/>
 {ROOMS.filter(r=>r.floor===level.id).map(r=><group key={r.id}><RoomShell room={r} y={level.y}/><group position={[r.x,level.y,r.z]}><Furnishing room={r}/></group><Person room={r} index={Number(r.id)}/></group>)}
 <Slab position={[0,level.y+.02,0]} size={[35,.06,1.5]} color="#8e9996"/>
 </group>;}
function Vehicle({position,color='#aab9b8',rotation=0}){const shape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-2.05,.28);s.quadraticCurveTo(-2.02,.55,-1.55,.62);s.lineTo(-1.05,.72);s.quadraticCurveTo(-.72,1.12,-.32,1.16);s.lineTo(.82,1.16);s.quadraticCurveTo(1.12,1.13,1.36,.77);s.lineTo(1.85,.68);s.quadraticCurveTo(2.08,.58,2.05,.3);s.lineTo(2.05,.2);s.lineTo(-2.05,.2);s.closePath();return s;},[]);
 const windowShape=useMemo(()=>{const s=new THREE.Shape();s.moveTo(-.9,.76);s.lineTo(-.25,1.08);s.lineTo(.72,1.08);s.lineTo(1.08,.76);s.closePath();return s;},[]);
 return <group position={position} rotation={[0,rotation,0]}>
 <mesh position={[0,0,-.9]} castShadow><extrudeGeometry args={[shape,{depth:1.8,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.055,bevelThickness:.055}]}/><meshStandardMaterial color={color} metalness={.58} roughness={.27}/></mesh>
 <mesh position={[0,0,-.925]}><shapeGeometry args={[windowShape]}/><meshStandardMaterial color="#243f4a" metalness={.55} roughness={.18} side={THREE.DoubleSide}/></mesh>
 <mesh position={[0,0,.925]}><shapeGeometry args={[windowShape]}/><meshStandardMaterial color="#243f4a" metalness={.55} roughness={.18} side={THREE.DoubleSide}/></mesh>
 {[[-1.25,.34], [1.25,.34],[-1.25,1.63],[1.25,1.63]].map(([x,z],i)=><mesh key={i} position={[x,.28,z]} rotation={[0,0,Math.PI/2]} castShadow><cylinderGeometry args={[.32,.32,.16,28]}/><meshStandardMaterial color="#20262a" roughness={.82}/></mesh>)}
 <mesh position={[0,.52,2.12]}><boxGeometry args={[.42,.12,.035]}/><meshBasicMaterial color="#f3e6bd"/></mesh>
 </group>;}
function Campus(){return <group>
 <mesh position={[0,-.55,0]} receiveShadow><boxGeometry args={[110,.7,100]}/><meshStandardMaterial color="#71836d" roughness={1}/></mesh>
 <mesh position={[0,-.17,0]} receiveShadow><boxGeometry args={[48,.12,42]}/><meshStandardMaterial color="#c8c5bb" roughness={.9}/></mesh>
 <mesh position={[0,-.13,30]}><boxGeometry args={[42,.14,18]}/><meshStandardMaterial color="#515e62" roughness={.95}/></mesh>
 {Array.from({length:11},(_,i)=><mesh key={i} position={[-19+i*3.8,-.045,30]}><boxGeometry args={[.045,.015,8]}/><meshBasicMaterial color="#e9e2d2"/></mesh>)}
 {[-14,-5,5,14].map((x,i)=><Vehicle key={i} position={[x,-.05,28+(i%2)*4]} color={['#aab8b7','#a96f5e','#647d91','#c0a36c'][i]}/>)}
 {Array.from({length:18},(_,i)=>{const a=i*Math.PI*2/18;return <Plant key={i} position={[Math.sin(a)*39,0,Math.cos(a)*35]} scale={1.2}/>})}
 <mesh position={[0,-.02,19]}><boxGeometry args={[14,.12,5]}/><meshStandardMaterial color="#b5a68e"/></mesh>
 </group>;}
function Building({view,floor}){const interior=view==='floor';return <group>
 {!interior&&<group>
 {[-15.15,15.15].map(z=><Glass key={z} position={[0,6.1,z]} size={[35,12.1,.12]}/>)}
 {[-17.55,17.55].map(x=><Glass key={x} position={[x,6.1,0]} size={[.12,12.1,30]}/>)}
 {[0,4.35,8.7,12.3].map(y=><Slab key={y} position={[0,y,0]} size={[36,.25,31]} color={y===12.3?'#2c3e43':'#7c8987'}/>)}
 {[0,4.35,8.7].map(y=>Array.from({length:12},(_,i)=><Pillar key={`${y}-${i}`} position={[-16+i*2.9,y+2.05,-14.6]} height={4.1} radius={.045} color="#b58b59"/>))}
 <Slab position={[0,12.75,0]} size={[39,.42,34]} color="#263a41"/>
 <Slab position={[0,13.02,0]} size={[38,.08,33]} color="#b58b59"/>
 {/* Deep roof overhangs and curved entrance canopy */}
 <mesh position={[0,4.1,18.1]} rotation={[-.08,0,0]} castShadow><cylinderGeometry args={[1,1,0.28,64,1,false,0,Math.PI]}/><meshStandardMaterial color="#b58b59" metalness={.65}/></mesh>
 {[-17,17].map(x=><Pillar key={x} position={[x,6.3,14.4]} height={12.4} radius={.18} color="#a7aaa3"/>)}
 </group>}
 {LEVELS.map(l=><Floor key={l.id} level={l} visible={!interior||l.id===floor}/>)}
 </group>;}
function Lights({quality}){const low=quality==='mobile';return <><ambientLight intensity={.75}/><hemisphereLight args={['#e8f3f4','#5c6b58',.8]}/><directionalLight position={[-25,35,22]} intensity={2.2} castShadow={!low} shadow-mapSize-width={low?512:1536} shadow-mapSize-height={low?512:1536}/><directionalLight position={[20,16,-20]} intensity={.65} color="#b4d9df"/><pointLight position={[0,11,0]} intensity={2.2} distance={38} color="#f4dfbd"/></>;}
function Camera({view,floor,resetToken}){const {camera,gl}=useThree();const ctl=useRef();useEffect(()=>{const c=new OrbitControls(camera,gl.domElement);c.enableDamping=true;c.dampingFactor=.075;c.minDistance=2.7;c.maxDistance=100;c.maxPolarAngle=Math.PI*.49;c.minPolarAngle=.12;c.enablePan=true;c.screenSpacePanning=true;c.target.set(0,5,0);c.update();ctl.current=c;return()=>c.dispose();},[camera,gl]);
 useEffect(()=>{if(!ctl.current)return;const c=ctl.current;let p,t;if(view==='campus'){p=new THREE.Vector3(43,32,48);t=new THREE.Vector3(0,4,0);}else if(view==='all'){p=new THREE.Vector3(38,29,42);t=new THREE.Vector3(0,6,0);}else{const y=LEVELS[floor-1].y;p=new THREE.Vector3(0,y+18,29);t=new THREE.Vector3(0,y+1,0);}camera.position.copy(p);c.target.copy(t);c.update();},[view,floor,resetToken,camera]);
 useEffect(()=>()=>{if(ctl.current)ctl.current.dispose();},[]);
 useFrame(()=>{if(ctl.current)ctl.current.update();});return null;}
function Scene({quality,view,floor,resetToken}){return <><color attach="background" args={['#aebfc0']}/><fog attach="fog" args={['#aebfc0',75,145]}/><Lights quality={quality}/><Campus/><Building view={view} floor={floor}/><Camera view={view} floor={floor} resetToken={resetToken}/></>;}
const css=`
:root{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#edf1ed;background:#101a20;font-synthesis:none;text-rendering:optimizeLegibility}
*{box-sizing:border-box}body{margin:0;min-width:320px;background:radial-gradient(ellipse at 50% 0,#263941 0,#101a20 55rem);color:#edf1ed}button{font:inherit}
.hq{max-width:1640px;margin:auto;padding:0 clamp(14px,4vw,54px) 34px}.head{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff20}.brand{display:flex;gap:12px;align-items:center}.mark{width:38px;height:38px;border:1px solid #c4a16d;display:grid;place-items:center;color:#d8b984;font:26px Georgia}.brand b{font-size:12px;letter-spacing:.2em}.brand small{display:block;color:#92a4a5;font-size:8px;letter-spacing:.19em;margin-top:4px}.live{font-size:8px;letter-spacing:.16em;color:#a9b8b4}.live i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#78c4a2;margin-right:8px}
.hero{display:flex;justify-content:space-between;align-items:end;gap:28px;padding:54px 0 32px}.eyebrow{font-size:9px;letter-spacing:.22em;color:#c7a878}.hero h1{font-size:clamp(38px,5.8vw,76px);line-height:.97;letter-spacing:-.055em;font-weight:500;margin:15px 0}.hero h1 em{font-family:Georgia,serif;font-weight:400;color:#d2b383}.hero p{max-width:650px;color:#aab8b5;font-size:13px;line-height:1.75}.stats{display:flex;gap:25px;padding-bottom:8px}.stats b{display:block;font:30px Georgia;color:#e0c18e}.stats span{font-size:8px;letter-spacing:.15em;color:#8b9d9c;white-space:nowrap}
.viewer{border:1px solid #ffffff24;background:#19282e;box-shadow:0 24px 75px #0006}.toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 17px;border-bottom:1px solid #ffffff18}.toolbar small{display:block;color:#93a7a5;font-size:8px;letter-spacing:.17em;margin-bottom:5px}.toolbar strong{font-size:12px;font-weight:500}.buttons,.floorbuttons{display:flex;gap:5px;flex-wrap:wrap}.buttons button,.floorbuttons button{border:1px solid #ffffff27;background:#263a41;color:#c5d1cc;padding:8px 11px;font-size:9px;cursor:pointer}.buttons button.active,.floorbuttons button.active{background:#c8a873;color:#17262c;border-color:#c8a873}.canvas{height:min(72vh,760px);min-height:430px;position:relative;background:#aebfc0}.canvas canvas{display:block;touch-action:none}.legend{position:absolute;top:14px;left:14px;display:flex;flex-direction:column;gap:5px;pointer-events:none}.legend span,.hint{background:#13252bdc;border:1px solid #ffffff25;padding:7px 9px;color:#e5ece7;font-size:8px;letter-spacing:.08em}.hint{position:absolute;right:12px;bottom:12px;pointer-events:none}.floorbar{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 15px;border-top:1px solid #ffffff18}.floorbar small{font-size:8px;letter-spacing:.14em;color:#8fa2a1}
.directory{padding:64px 0}.directory h2{font-size:clamp(26px,4vw,42px);font-weight:500;letter-spacing:-.04em;margin:12px 0 24px}.rooms{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.room{padding:17px;border:1px solid #ffffff1c;background:linear-gradient(145deg,#203139,#17252b)}.room small{font-size:8px;letter-spacing:.16em;color:#c7a878}.room h3{font-size:13px;font-weight:500;margin:10px 0 6px}.room p{font-size:10px;color:#96a8a5;line-height:1.5;margin:0}.foot{border-top:1px solid #ffffff20;padding:18px 0;color:#829392;font-size:8px;letter-spacing:.13em;display:flex;justify-content:space-between;gap:12px}
@media(max-width:760px){.hero{display:block;padding:38px 0 26px}.stats{margin-top:20px}.toolbar{align-items:flex-start;flex-direction:column}.canvas{height:580px;min-height:450px}.floorbar{align-items:flex-start;flex-direction:column}.rooms{grid-template-columns:repeat(2,1fr)}.live{display:none}}
@media(max-width:440px){.rooms{grid-template-columns:1fr}.canvas{height:540px}.buttons button,.floorbuttons button{font-size:8px;padding:7px 8px}.hero h1{font-size:43px}}
`;
export default function App(){const[quality,setQuality]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:760px)').matches?'mobile':'high');const[view,setView]=useState('campus');const[floor,setFloor]=useState(1);const[resetToken,setResetToken]=useState(0);const rooms=view==='floor'?ROOMS.filter(r=>r.floor===floor):ROOMS;return <main className="hq"><style>{css}</style>
 <header className="head"><div className="brand"><div className="mark">R</div><div><b>RETJEH AI</b><small>VIRTUAL HEADQUARTERS</small></div></div><div className="live"><i/> ARCHITECTURAL REBUILD · 01</div></header>
 <section className="hero"><div><div className="eyebrow">A REAL-WORLD INSPIRED DIGITAL CAMPUS</div><h1>Built to think.<br/><em>Designed to connect.</em></h1><p>An explorable three-level technology headquarters with a glass atrium, public experience spaces, complete work floors, media rooms, research facilities and landscaped arrival court. Drag to orbit freely, pan, and zoom into the building.</p></div><div className="stats"><div><b>03</b><span>LEVELS</span></div><div><b>18</b><span>ROOMS</span></div><div><b>360°</b><span>CAMERA</span></div></div></section>
 <section className="viewer"><div className="toolbar"><div><small>LIVE 3D CAMPUS VIEWER</small><strong>{view==='campus'?'Campus & Arrival':view==='all'?'Complete Building':'Floor '+floor+' · '+LEVELS[floor-1].name}</strong></div><div className="buttons"><button className={view==='campus'?'active':''} onClick={()=>setView('campus')}>Campus</button><button className={view==='all'?'active':''} onClick={()=>setView('all')}>Building</button><button className={view==='floor'?'active':''} onClick={()=>setView('floor')}>Interior</button><button onClick={()=>setResetToken(v=>v+1)}>Reset camera</button><button className={quality==='mobile'?'active':''} onClick={()=>setQuality('mobile')}>Mobile</button><button className={quality==='high'?'active':''} onClick={()=>setQuality('high')}>High</button></div></div>
 <div className="canvas"><Canvas dpr={quality==='mobile'?[1,1.15]:[1,1.6]} shadows={quality==='high'} camera={{position:[43,32,48],fov:40,near:.1,far:220}}><Suspense fallback={null}><Scene quality={quality} view={view} floor={floor} resetToken={resetToken}/></Suspense></Canvas><div className="legend"><span>18 FURNISHED ROOMS</span><span>GLAZED ARCHITECTURAL FACADE</span><span>FREE ORBIT · PAN · ZOOM</span></div><div className="hint">DRAG TO ORBIT · TWO-FINGER PAN / PINCH ZOOM</div></div>
 <div className="floorbar"><small>ISOLATE A FLOOR TO EXPLORE ITS INTERIOR</small><div className="floorbuttons">{LEVELS.map(l=><button key={l.id} className={view==='floor'&&floor===l.id?'active':''} onClick={()=>{setFloor(l.id);setView('floor')}}>{'0'+l.id+' · '+(l.id===1?'Public':l.id===2?'Operations':'Innovation')}</button>)}<button onClick={()=>setView('campus')}>Exterior</button></div></div></section>
 <section className="directory"><div className="eyebrow">ROOM DIRECTORY · {rooms.length} SPACES</div><h2>Every team has a place.</h2><div className="rooms">{rooms.map(r=><article className="room" key={r.id}><small>R{r.id} · FLOOR {r.floor}</small><h3>{r.name}</h3><p>{r.desc}</p></article>)}</div></section>
 <footer className="foot"><span>RETJEH AI · VIRTUAL HEADQUARTERS</span><span>REBUILD 1.0 · PROCEDURAL ARCHITECTURAL PROTOTYPE</span></footer></main>;}
