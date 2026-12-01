import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const ROOMS = [
  { id: '01', name: 'Executive & Strategy', x: -5.8, z: -2.9, tone: '#b68b55' },
  { id: '02', name: 'AI Operations', x: 0, z: -2.9, tone: '#6b9ca3' },
  { id: '03', name: 'Research & Intelligence', x: 5.8, z: -2.9, tone: '#8c83b5' },
  { id: '04', name: 'Product & Engineering', x: -5.8, z: 2.9, tone: '#729b7e' },
  { id: '05', name: 'Creative Studio', x: 0, z: 2.9, tone: '#b27c73' },
  { id: '06', name: 'Community & Lounge', x: 5.8, z: 2.9, tone: '#9a9b78' },
];

function OrbitRig() {
  const { camera, gl } = useThree();
  const controls = useRef(null);
  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.target.set(0, 0.3, 0);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.06;
    orbit.minDistance = 10;
    orbit.maxDistance = 34;
    orbit.maxPolarAngle = Math.PI * 0.48;
    orbit.minPolarAngle = 0.18;
    orbit.update();
    controls.current = orbit;
    return () => orbit.dispose();
  }, [camera, gl]);
  useFrame(() => controls.current?.update());
  return null;
}

function Box({ position, size, color, material = {}, castShadow = true, receiveShadow = true, ...props }) {
  return (
    <mesh position={position} scale={size} castShadow={castShadow} receiveShadow={receiveShadow} {...props}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} roughness={0.72} metalness={0.08} {...material} />
    </mesh>
  );
}

function Desk({ position, accent = '#b68b55', index = 0 }) {
  return (
    <group position={position}>
      <Box position={[0, 0.88, 0]} size={[1.65, 0.12, 0.82]} color="#343d43" />
      <Box position={[-0.68, 0.43, -0.28]} size={[0.08, 0.86, 0.08]} color="#68747a" />
      <Box position={[0.68, 0.43, -0.28]} size={[0.08, 0.86, 0.08]} color="#68747a" />
      <Box position={[-0.68, 0.43, 0.28]} size={[0.08, 0.86, 0.08]} color="#68747a" />
      <Box position={[0.68, 0.43, 0.28]} size={[0.08, 0.86, 0.08]} color="#68747a" />
      <Box position={[0, 1.36, -0.22]} size={[0.78, 0.48, 0.055]} color="#17242b" material={{ metalness: 0.25, roughness: 0.35 }} />
      <Box position={[0, 1.36, -0.184]} size={[0.68, 0.36, 0.012]} color={accent} material={{ emissive: accent, emissiveIntensity: 0.22, roughness: 0.3 }} castShadow={false} />
      <Box position={[0, 1.12, 0.22]} size={[0.32, 0.035, 0.2]} color="#b8b9b2" />
      <group position={[0, 0, 0.92]}>
        <Box position={[0, 0.58, 0]} size={[0.52, 0.12, 0.5]} color="#202b31" />
        <Box position={[0, 0.92, -0.2]} size={[0.48, 0.58, 0.09]} color="#35434a" />
        <Box position={[0, 0.28, 0]} size={[0.09, 0.55, 0.09]} color="#59666c" />
        <Box position={[0, 0.04, 0]} size={[0.62, 0.07, 0.62]} color="#59666c" />
      </group>
    </group>
  );
}

function Room({ room, index, quality }) {
  const deskPositions = [[room.x - 1.35, 0, room.z - 0.35], [room.x + 1.35, 0, room.z - 0.35]];
  return (
    <group>
      <Box position={[room.x, -0.13, room.z]} size={[5.45, 0.22, 5.35]} color={index % 2 ? '#d8d9d3' : '#cfd2ce'} />
      {/* Glass perimeter partitions; deliberately kept low-opacity for an open architectural cutaway. */}
      <Box position={[room.x, 1.48, room.z - 2.63]} size={[5.35, 2.95, 0.055]} color="#a9c4c8" material={{ transparent: true, opacity: 0.2, roughness: 0.18, metalness: 0.12 }} />
      <Box position={[room.x - 2.68, 1.48, room.z]} size={[0.055, 2.95, 5.25]} color="#a9c4c8" material={{ transparent: true, opacity: 0.16, roughness: 0.18 }} />
      <Box position={[room.x + 2.68, 1.48, room.z]} size={[0.055, 2.95, 5.25]} color="#a9c4c8" material={{ transparent: true, opacity: 0.16, roughness: 0.18 }} />
      <Box position={[room.x, 2.98, room.z]} size={[5.4, 0.08, 5.3]} color="#59666b" material={{ transparent: true, opacity: 0.12 }} castShadow={false} />
      <Box position={[room.x, 0.035, room.z - 2.47]} size={[4.9, 0.06, 0.08]} color={room.tone} />
      {deskPositions.map((p, i) => <Desk key={`${room.id}-${i}`} position={p} accent={room.tone} index={i} />)}
      <Box position={[room.x, 0.48, room.z + 1.78]} size={[1.45, 0.9, 0.55]} color="#7e8987" />
      <Box position={[room.x, 0.96, room.z + 1.78]} size={[1.5, 0.08, 0.6]} color="#b9b8ad" />
      {quality !== 'low' && (
        <>
          <Box position={[room.x - 2.15, 0.52, room.z + 1.95]} size={[0.38, 1.0, 0.38]} color="#536d5a" />
          <mesh position={[room.x - 2.15, 1.18, room.z + 1.95]} castShadow>
            <sphereGeometry args={[0.48, 12, 10]} />
            <meshStandardMaterial color="#54745e" roughness={0.95} />
          </mesh>
        </>
      )}
    </group>
  );
}

function PatrolHub() {
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.05, 40]} />
        <meshStandardMaterial color="#b68b55" roughness={0.8} />
      </mesh>
      <Box position={[0, 0.62, 0]} size={[0.95, 1.2, 0.7]} color="#26343a" />
      <Box position={[0, 1.32, -0.37]} size={[0.72, 0.48, 0.035]} color="#18252b" />
      <Box position={[0, 1.32, -0.345]} size={[0.62, 0.37, 0.012]} color="#7faeb0" material={{ emissive: '#4e9295', emissiveIntensity: 0.35 }} castShadow={false} />
    </group>
  );
}

function Building({ quality }) {
  const floor = useMemo(() => new THREE.PlaneGeometry(19.1, 12.1), []);
  return (
    <group>
      <mesh geometry={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, 0]} receiveShadow>
        <meshStandardMaterial color="#202b30" roughness={0.9} />
      </mesh>
      <Box position={[0, -0.46, 0]} size={[19.4, 0.35, 12.4]} color="#10191e" />
      {ROOMS.map((room, i) => <Room key={room.id} room={room} index={i} quality={quality} />)}
      <PatrolHub />
      {/* Outer architectural frame */}
      <Box position={[0, 0.2, -6.12]} size={[19.5, 0.42, 0.18]} color="#26353b" />
      <Box position={[0, 0.2, 6.12]} size={[19.5, 0.42, 0.18]} color="#26353b" />
      <Box position={[-9.72, 0.2, 0]} size={[0.18, 0.42, 12.4]} color="#26353b" />
      <Box position={[9.72, 0.2, 0]} size={[0.18, 0.42, 12.4]} color="#26353b" />
    </group>
  );
}

function Scene({ quality }) {
  return (
    <>
      <color attach="background" args={['#111b20']} />
      <fog attach="fog" args={['#111b20', 24, 48]} />
      <ambientLight intensity={quality === 'low' ? 1.05 : 0.72} />
      <hemisphereLight args={['#dce8e6', '#37433f', 0.65]} />
      <directionalLight position={[8, 16, 10]} intensity={quality === 'low' ? 1.25 : 2.0} castShadow={quality !== 'low'} shadow-mapSize-width={quality === 'low' ? 512 : 1024} shadow-mapSize-height={quality === 'low' ? 512 : 1024} />
      <pointLight position={[-7, 5, -3]} intensity={22} distance={15} color="#d5b17d" />
      <pointLight position={[7, 5, 3]} intensity={18} distance={14} color="#8bb6bd" />
      <Building quality={quality} />
      <gridHelper args={[36, 36, '#425159', '#26343a']} position={[0, -0.29, 0]} />
      <OrbitRig />
    </>
  );
}

export default function App() {
  const [quality, setQuality] = useState(() => window.matchMedia('(max-width: 760px)').matches ? 'low' : 'high');
  const [activeView, setActiveView] = useState('overview');
  const [showLabels, setShowLabels] = useState(true);
  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">R</div>
          <div><div className="brand-name">RETJEH AI</div><div className="brand-sub">VIRTUAL HEADQUARTERS</div></div>
        </div>
        <div className="top-status"><span className="live-dot" /> ENVIRONMENT PREVIEW <span className="version">FOUNDATION 0.1</span></div>
      </header>
      <section className="hero">
        <div>
          <div className="eyebrow">DIGITAL WORKPLACE / CONCEPT BUILD</div>
          <h1>A place where<br /><em>intelligence works.</em></h1>
          <p className="hero-copy">An interactive architectural foundation for the RETJEH AI headquarters. Explore the six physical rooms and thirteen logical work areas.</p>
        </div>
        <div className="hero-stats">
          <div><strong>06</strong><span>PHYSICAL ROOMS</span></div>
          <div><strong>13</strong><span>LOGICAL AREAS</span></div>
          <div><strong>12+1</strong><span>SEATS / PATROL</span></div>
        </div>
      </section>
      <section className="workspace">
        <div className="scene-toolbar">
          <div className="scene-title"><span className="scene-kicker">LIVE SCENE</span><strong>Headquarters / Level 01</strong></div>
          <div className="toolbar-actions">
            <button className={quality === 'high' ? 'active' : ''} onClick={() => setQuality('high')}>High</button>
            <button className={quality === 'low' ? 'active' : ''} onClick={() => setQuality('low')}>Mobile</button>
            <button className={showLabels ? 'active' : ''} onClick={() => setShowLabels(v => !v)}>Labels</button>
          </div>
        </div>
        <div className="scene-wrap">
          <Canvas dpr={quality === 'low' ? [1, 1.25] : [1, 1.75]} shadows={quality !== 'low'} camera={{ position: [18, 17, 22], fov: 38, near: 0.1, far: 100 }}>
            <Suspense fallback={null}><Scene quality={quality} /></Suspense>
          </Canvas>
          {showLabels && <div className="room-labels">
            {ROOMS.map(room => <div className="room-chip" key={room.id}><span style={{ background: room.tone }} />{room.id} / {room.name}</div>)}
            <div className="room-chip patrol"><span />13 / Security & Patrol Hub</div>
          </div>}
          <div className="scene-hint">DRAG TO ORBIT · PINCH / SCROLL TO ZOOM</div>
        </div>
        <div className="scene-footer"><span>PROCEDURAL ARCHITECTURE</span><span>REAL-TIME 3D · WEBGL</span><span>PERFORMANCE MODE: {quality.toUpperCase()}</span></div>
      </section>
      <section className="room-grid">
        <div className="section-heading"><div className="eyebrow">SPACES & FUNCTIONS</div><h2>Six rooms. One connected operation.</h2></div>
        <div className="cards">
          {ROOMS.map((room, i) => <article className="room-card" key={room.id}><div className="card-top"><span>{room.id}</span><i style={{ background: room.tone }} /></div><h3>{room.name}</h3><p>Two dedicated workstations · shared support zone</p></article>)}
        </div>
      </section>
      <footer><span>RETJEH AI / INTERNAL EXPERIENCE</span><span>Prototype foundation · not production-ready</span></footer>
    </main>
  );
}