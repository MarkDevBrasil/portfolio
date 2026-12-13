import React, { useMemo, useRef } from 'react';
import { createRoot, extend, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei/core/Line.js';
import {
  AmbientLight, BufferAttribute, BufferGeometry, DirectionalLight, ExtrudeGeometry, Group,
  LineBasicMaterial, LineSegments, MathUtils, Mesh, MeshStandardMaterial, Points,
  PointsMaterial, Shape, WebGLRenderer,
} from 'three';

extend({
  AmbientLight, BufferAttribute, BufferGeometry, DirectionalLight, ExtrudeGeometry, Group,
  LineBasicMaterial, LineSegments, Mesh, MeshStandardMaterial, Points, PointsMaterial,
});

const shield = new Shape()
  .moveTo(0, 1.08)
  .bezierCurveTo(.27, .85, .59, .73, .94, .62)
  .lineTo(.91, .1)
  .bezierCurveTo(.86, -.54, .50, -.86, 0, -1.09)
  .bezierCurveTo(-.50, -.86, -.86, -.54, -.91, .1)
  .lineTo(-.94, .62)
  .bezierCurveTo(-.59, .73, -.27, .85, 0, 1.08);

const terminal = new Shape()
  .moveTo(-.43, .24)
  .lineTo(-.18, .00)
  .lineTo(-.43, -.24)
  .lineTo(-.49, -.17)
  .lineTo(-.31, .00)
  .lineTo(-.49, .17)
  .closePath();

const underscore = new Shape()
  .moveTo(-.06, -.24).lineTo(.40, -.24).lineTo(.40, -.15).lineTo(-.06, -.15).closePath();

const backPlate = { depth: .13, bevelThickness: .045, bevelSize: .035, bevelSegments: 2, curveSegments: 10 };
const rim = { ...backPlate, depth: .16, bevelThickness: .055, bevelSize: .046 };
const frontPlate = { ...backPlate, depth: .07, bevelThickness: .022, bevelSize: .023 };
const letters = { ...frontPlate, depth: .025, bevelThickness: .009, bevelSize: .009 };
const insetPath = shield.getPoints(18).map(({ x, y }) => [x * .78, y * .78, .29]);

function makeScope(segments) {
  const arcs = [];
  const ticks = [];
  const dots = [];
  const fullTurn = Math.PI * 2;

  function arc(radius, start, end, z) {
    const points = Array.from({ length: segments + 1 }, (_, index) => {
      const angle = MathUtils.lerp(start, end, index / segments);
      return [radius * Math.cos(angle), radius * Math.sin(angle), z];
    });
    for (let index = 0; index < segments; index += 1) {
      arcs.push(...points[index], ...points[index + 1]);
    }
  }

  arc(1.43, 0, fullTurn, -.47);
  arc(1.72, 0, fullTurn, -.53);
  arc(1.92, -.24, 1.02, -.56);
  arc(1.92, 2.04, 5.19, -.56);
  arc(2.19, -.28, .54, -.6);
  arc(2.19, Math.PI - .28, Math.PI + .54, -.6);

  for (let index = 0; index < 72; index += 1) {
    const angle = index * fullTurn / 72;
    const x = Math.cos(angle);
    const y = Math.sin(angle);
    const outer = index % 6 === 0 ? 1.69 : 1.62;
    ticks.push(x * 1.57, y * 1.57, -.48, x * outer, y * outer, -.48);
  }

  for (const mirror of [-1, 1]) {
    for (const y of [-.76, -.29, .49, .94]) {
      const edgeX = 2.52 + y * .23;
      const elbow = 2.13 + y * .21;
      const insetY = y - .19;
      ticks.push(
        mirror * edgeX, insetY, -.63, mirror * elbow, insetY, -.63,
        mirror * elbow, insetY, -.63, mirror * (elbow - .19), y, -.63,
        mirror * (elbow - .19), y, -.63, mirror * (elbow - .38), y, -.63,
      );
      dots.push(mirror * edgeX, insetY, -.62);
    }
  }

  const count = segments / 2;
  for (let index = 0; index < count; index += 1) {
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    const radius = 1.25 + (index % 9) * .145;
    dots.push(radius * Math.cos(angle), radius * Math.sin(angle), -.71 + (index % 4) * .23);
  }
  return {
    arcs: new Float32Array(arcs),
    ticks: new Float32Array(ticks),
    dots: new Float32Array(dots),
  };
}

function Scope({ lowQuality }) {
  const { arcs, ticks, dots } = useMemo(() => makeScope(lowQuality ? 48 : 96), [lowQuality]);

  return (
    <>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[arcs, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#f34057" transparent opacity={.51} depthWrite={false} />
      </lineSegments>
      <lineSegments>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[ticks, 3]} /></bufferGeometry>
        <lineBasicMaterial color="#fb5368" transparent opacity={.66} depthWrite={false} />
      </lineSegments>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[dots, 3]} /></bufferGeometry>
        <pointsMaterial color="#ff7a8a" size={.024} transparent opacity={.82} depthWrite={false} />
      </points>
    </>
  );
}

function Shield() {
  return (
    <>
      <mesh scale={1.11} position={[0, 0, -.32]}>
        <extrudeGeometry args={[shield, backPlate]} />
        <meshStandardMaterial color="#180e13" emissive="#190508" metalness={.56} roughness={.39} />
      </mesh>
      <mesh position={[0, 0, -.07]}>
        <extrudeGeometry args={[shield, rim]} />
        <meshStandardMaterial color="#e32743" emissive="#b01029" emissiveIntensity={.57} metalness={.55} roughness={.27} />
      </mesh>
      <mesh scale={.90} position={[0, 0, .15]}>
        <extrudeGeometry args={[shield, frontPlate]} />
        <meshStandardMaterial color="#251418" emissive="#160407" metalness={.31} roughness={.49} />
      </mesh>
      <Line points={insetPath} color="#ce3450" lineWidth={1.05} />
      <mesh position={[0, .055, .28]}>
        <extrudeGeometry args={[terminal, letters]} />
        <meshStandardMaterial color="#ff8491" emissive="#ee2d49" emissiveIntensity={.68} metalness={.31} roughness={.31} />
      </mesh>
      <mesh position={[0, .055, .28]}>
        <extrudeGeometry args={[underscore, letters]} />
        <meshStandardMaterial color="#ff8491" emissive="#ee2d49" emissiveIntensity={.68} metalness={.31} roughness={.31} />
      </mesh>
    </>
  );
}

function Lab({ input, lowQuality, notifyFirstFrame }) {
  const object = useRef(null);
  const scope = useRef(null);
  const rendered = useRef(false);

  useFrame(({ invalidate }, delta) => {
    if (!rendered.current) {
      rendered.current = true;
      notifyFirstFrame();
    }
    if (!input.visible || document.hidden) return;

    const { x, y, scroll } = input;
    const shield = object.current;
    const response = Math.min(.04, Math.max(delta, 1 / 240));
    const pitch = .13 + y * .28 - scroll * .24;
    const yaw = -.26 + x * .48 + scroll * .38;
    const roll = -.065 + x * .095 - scroll * .09;
    const depth = -.04 + scroll * .14;
    const scopeAngle = .04 + scroll * .29 + x * .075;

    shield.rotation.x = MathUtils.damp(shield.rotation.x, pitch, 6.5, response);
    shield.rotation.y = MathUtils.damp(shield.rotation.y, yaw, 6.5, response);
    shield.rotation.z = MathUtils.damp(shield.rotation.z, roll, 6.5, response);
    shield.position.z = MathUtils.damp(shield.position.z, depth, 6.5, response);
    scope.current.rotation.z = MathUtils.damp(scope.current.rotation.z, scopeAngle, 5, response);

    const distance = Math.abs(shield.rotation.x - pitch) + Math.abs(shield.rotation.y - yaw) +
      Math.abs(shield.rotation.z - roll) + Math.abs(shield.position.z - depth) +
      Math.abs(scope.current.rotation.z - scopeAngle);
    if (distance > .002) invalidate();
  });

  return (
    <>
      <ambientLight color="#f1e9ec" intensity={.85} />
      <directionalLight color="#fff0f2" position={[-3, 4, 5]} intensity={3.05} />
      <directionalLight color="#ff465d" position={[4, 1, 2]} intensity={2.25} />
      <directionalLight color="#ff2947" position={[0, -3, -3]} intensity={2.1} />
      <group ref={scope} rotation={[.03, -.03, .04]}><Scope lowQuality={lowQuality} /></group>
      <group ref={object} rotation={[.17, -.40, -.065]} scale={1.14} position={[0, 0, -.04]}><Shield /></group>
    </>
  );
}

export async function mountScene({ host, panel, signal, scrollProgress, onSettled }) {
  const canvas = document.createElement('canvas');
  const coarsePointer = matchMedia('(pointer: coarse)').matches;
  const lowQuality = coarsePointer ||
    navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const densityLimit = coarsePointer ? 1.15 : lowQuality ? 1.25 : 1.5;
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, densityLimit);
  const attributes = { alpha: true, antialias: !coarsePointer, powerPreference: lowQuality ? 'low-power' : 'default' };
  const context = canvas.getContext('webgl2', attributes);
  if (!context) {
    onSettled();
    return;
  }

  const root = createRoot(canvas);
  const events = new AbortController();
  const input = { x: 0, y: 0, scroll: scrollProgress, visible: true };
  const eventOptions = { signal: events.signal };
  let store;
  let revealFrame;

  const invalidate = () => {
    if (input.visible && !document.hidden) store?.getState().invalidate();
  };
  const visibility = new IntersectionObserver(([entry]) => {
    input.visible = entry.isIntersecting;
    invalidate();
  });
  const size = new ResizeObserver(([{ contentRect: { width, height } }]) => {
    if (!width || !height) return;
    const state = store.getState();
    state.setSize(width, height);
    state.setDpr(pixelRatio());
    invalidate();
  });

  function dispose() {
    events.abort();
    signal.removeEventListener('abort', dispose);
    cancelAnimationFrame(revealFrame);
    size.disconnect();
    visibility.disconnect();
    delete host.dataset.ready;
    root.unmount();
    canvas.remove();
  }

  function fail() {
    dispose();
    onSettled();
  }

  signal.addEventListener('abort', dispose, { once: true });
  canvas.addEventListener('webglcontextlost', fail, eventOptions);

  try {
    await root.configure({
      gl: defaults => new WebGLRenderer({ ...defaults, ...attributes, context }),
      camera: { position: [0, 0, 6.9], fov: 38, near: .1, far: 30 },
      size: { width: host.clientWidth, height: host.clientHeight, top: 0, left: 0 },
      dpr: pixelRatio(),
      frameloop: 'demand',
    });
    if (events.signal.aborted) return;
    host.append(canvas);
    store = root.render(
      <Lab input={input} lowQuality={lowQuality} notifyFirstFrame={() => {
        revealFrame = requestAnimationFrame(() => {
          host.dataset.ready = 'true';
          onSettled();
        });
      }} />,
    );
    store.getState().invalidate();
  } catch {
    fail();
    return;
  }

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    panel.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const { left, top, width, height } = panel.getBoundingClientRect();
      input.x = (event.clientX - left) / width * 2 - 1;
      input.y = (event.clientY - top) / height * 2 - 1;
      invalidate();
    }, { ...eventOptions, passive: true });
    panel.addEventListener('pointerleave', () => {
      input.x = input.y = 0;
      invalidate();
    }, eventOptions);
  }

  document.addEventListener('visibilitychange', invalidate, eventOptions);
  visibility.observe(panel);
  size.observe(host);

  return {
    setScroll(progress) {
      if (events.signal.aborted) return;
      input.scroll = progress;
      invalidate();
    },
  };
}
