import React, {useMemo} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {C, W, H, T, DURATION} from './theme';

// Flacon original : pièce de révolution (lathe), épaulement arrondi, goulot étroit.
function bottleGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.0, -1.0));
  pts.push(new THREE.Vector2(0.62, -1.0));
  pts.push(new THREE.Vector2(0.66, -0.96));
  pts.push(new THREE.Vector2(0.68, -0.8));
  pts.push(new THREE.Vector2(0.68, 0.2));
  // Épaulement : s'arrondit vers le goulot
  for (let i = 1; i <= 32; i++) {
    const a = (i / 32) * (Math.PI / 2);
    pts.push(new THREE.Vector2(0.68 - 0.36 * (1 - Math.cos(a)), 0.2 + 0.32 * Math.sin(a)));
  }
  pts.push(new THREE.Vector2(0.32, 0.55));
  pts.push(new THREE.Vector2(0.2, 0.6));
  pts.push(new THREE.Vector2(0.2, 0.66));
  pts.push(new THREE.Vector2(0.0, 0.66));
  return new THREE.LatheGeometry(pts, 128);
}

// Bouchon : cylindre arrondi, sur le goulot
function capGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  pts.push(new THREE.Vector2(0.0, 0.6));
  pts.push(new THREE.Vector2(0.24, 0.6));
  pts.push(new THREE.Vector2(0.26, 0.64));
  pts.push(new THREE.Vector2(0.26, 0.92));
  pts.push(new THREE.Vector2(0.24, 0.97));
  pts.push(new THREE.Vector2(0.0, 0.97));
  return new THREE.LatheGeometry(pts, 96);
}

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);

  const bottle = useMemo(() => bottleGeometry(), []);
  const cap = useMemo(() => capGeometry(), []);
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: C.amber,
        roughness: 0.05,
        metalness: 0,
        transmission: 0.55,
        thickness: 0.8,
        ior: 1.45,
        clearcoat: 1,
        transparent: true,
        opacity: 0.95,
      }),
    [],
  );
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({color: C.gold, metalness: 1, roughness: 0.2}),
    [],
  );
  const labelMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#F3E9D8', roughness: 0.6}), []);

  // Apparition du flacon par ressort
  const appear = spring({frame: frame - 50, fps, config: {damping: 18, stiffness: 110}});
  const rise = interpolate(appear, [0, 1], [-2.5, 0]);

  // Rotation lente, plus marquée sur le hero
  const spin = interpolate(frame, [T.hero, DURATION], [0, Math.PI * 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  // Caméra : push-in sur le hero, recul pour les notes, rapprochement final
  camera.position.z = interpolate(frame, [T.hero, T.features, T.end, DURATION], [6.8, 6.6, 6.4, 6.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });
  camera.lookAt(0, 0, 0);

  const groupY = interpolate(frame, [T.hero, T.features, T.end], [0.7, 0.7, 0.7], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <>
      <color attach="background" args={[C.bg]} />
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <pointLight position={[-3, 1, -2]} color={C.gold} intensity={7} />
      <pointLight position={[3, -2, -3]} color="#ffffff" intensity={2.5} />

      <group position={[0, groupY + rise, 0]} rotation={[0, spin, 0]} scale={0.95}>
        <mesh geometry={bottle} material={glassMat} />
        <mesh geometry={cap} material={goldMat} />
        {/* Étiquette : bandeau clair sur le corps */}
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.676, 0.676, 0.46, 96, 1, true, -Math.PI * 0.3, Math.PI * 0.6]} />
          <primitive object={labelMat} attach="material" />
        </mesh>
      </group>
    </>
  );
};

export const Product3D: React.FC = () => (
  <ThreeCanvas width={W} height={H} camera={{position: [0, 0, 6.8], fov: 35}}>
    <Scene />
  </ThreeCanvas>
);
