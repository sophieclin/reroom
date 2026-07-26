"use client";

import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Grid,
  useTexture,
} from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useRoom, type PlacedItem } from "@/lib/store";

const FLOOR_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/* ---------------------------------------------------------------- Room shell */

function PhotoWall({
  photo,
  width,
  height,
  position,
  rotationY = 0,
}: {
  photo: string;
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
}) {
  const tex = useTexture(photo);
  return (
    <mesh position={position} rotation-y={rotationY}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
    </mesh>
  );
}

function ColorWall({
  color,
  width,
  height,
  position,
  rotationY = 0,
}: {
  color: string;
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <mesh position={position} rotation-y={rotationY} receiveShadow>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Room() {
  const room = useRoom((s) => s.room);
  const { width, depth, height, floorColor, wallColor, photo } = room;

  return (
    <group>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={floorColor} roughness={0.85} />
      </mesh>

      {/* placement grid */}
      <Grid
        position={[0, 0.005, 0]}
        args={[width, depth]}
        cellSize={0.5}
        cellThickness={0.6}
        cellColor="#00000022"
        sectionSize={1}
        sectionThickness={1}
        sectionColor="#7c6f5f"
        fadeDistance={30}
        infiniteGrid={false}
      />

      {/* back wall — shows the uploaded empty-room photo when present */}
      <Suspense
        fallback={
          <ColorWall
            color={wallColor}
            width={width}
            height={height}
            position={[0, height / 2, -depth / 2]}
          />
        }
      >
        {photo ? (
          <PhotoWall
            photo={photo}
            width={width}
            height={height}
            position={[0, height / 2, -depth / 2]}
          />
        ) : (
          <ColorWall
            color={wallColor}
            width={width}
            height={height}
            position={[0, height / 2, -depth / 2]}
          />
        )}
      </Suspense>

      {/* left wall */}
      <ColorWall
        color={wallColor}
        width={depth}
        height={height}
        position={[-width / 2, height / 2, 0]}
        rotationY={Math.PI / 2}
      />
    </group>
  );
}

/* ------------------------------------------------------------- Product piece */

function ProductMesh({ item }: { item: PlacedItem }) {
  const src = item.product.image
    ? `/api/img?url=${encodeURIComponent(item.product.image)}`
    : "";
  const tex = useTexture(src);
  const selectedUid = useRoom((s) => s.selectedUid);
  const select = useRoom((s) => s.select);
  const moveItem = useRoom((s) => s.moveItem);
  const setDragging = useRoom((s) => s.setDragging);
  const room = useRoom((s) => s.room);
  const selected = selectedUid === item.uid;
  const dragging = useRef(false);

  const aspect = useMemo(() => {
    const img = tex.image as HTMLImageElement | undefined;
    if (img && img.width && img.height) return img.width / img.height;
    return 1;
  }, [tex]);

  const h = item.scale;
  const w = h * aspect;

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    select(item.uid);
    (e.target as Element)?.setPointerCapture?.(e.pointerId);
    dragging.current = true;
    setDragging(true);
  };

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    e.stopPropagation();
    const p = new THREE.Vector3();
    if (e.ray.intersectPlane(FLOOR_PLANE, p)) {
      moveItem(item.uid, [
        clamp(p.x, -room.width / 2 + 0.3, room.width / 2 - 0.3),
        0,
        clamp(p.z, -room.depth / 2 + 0.3, room.depth / 2 - 0.3),
      ]);
    }
  };

  const onUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    e.stopPropagation();
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
    dragging.current = false;
    setDragging(false);
  };

  return (
    <group
      position={[item.position[0], 0, item.position[2]]}
      rotation-y={item.rotationY}
    >
      {/* frame / selection halo */}
      <mesh position={[0, h / 2, -0.02]}>
        <planeGeometry args={[w + 0.08, h + 0.08]} />
        <meshBasicMaterial
          color={selected ? "#8b5cf6" : "#ffffff"}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* product image standee */}
      <mesh
        position={[0, h / 2, 0]}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        castShadow
      >
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={tex}
          transparent
          side={THREE.DoubleSide}
          roughness={0.9}
        />
      </mesh>

      {/* base pad */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
        <circleGeometry args={[Math.max(w, 0.4) * 0.45, 32]} />
        <meshBasicMaterial
          color={selected ? "#8b5cf6" : "#000000"}
          transparent
          opacity={selected ? 0.28 : 0.14}
        />
      </mesh>
    </group>
  );
}

function ProductItem({ item }: { item: PlacedItem }) {
  return (
    <Suspense
      fallback={
        <mesh position={[item.position[0], item.scale / 2, item.position[2]]}>
          <boxGeometry args={[0.6, item.scale, 0.05]} />
          <meshStandardMaterial color="#d6ccbe" />
        </mesh>
      }
    >
      <ProductMesh item={item} />
    </Suspense>
  );
}

/* ------------------------------------------------------------------ Snapshot */

function SnapshotBridge({
  captureRef,
}: {
  captureRef: React.MutableRefObject<(() => string | null) | null>;
}) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    captureRef.current = () => {
      try {
        return gl.domElement.toDataURL("image/png");
      } catch {
        return null;
      }
    };
  }, [gl, captureRef]);
  return null;
}

/* --------------------------------------------------------------------- Scene */

export default function PlannerCanvas({
  captureRef,
}: {
  captureRef: React.MutableRefObject<(() => string | null) | null>;
}) {
  const items = useRoom((s) => s.items);
  const isDragging = useRoom((s) => s.isDragging);
  const select = useRoom((s) => s.select);
  const room = useRoom((s) => s.room);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);
  if (!ready) return null;

  const camDist = Math.max(room.width, room.depth) * 1.25 + 2;

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      camera={{ position: [camDist, camDist * 0.75, camDist], fov: 42 }}
      onPointerMissed={() => select(null)}
    >
      <color attach="background" args={["#0e0e12"]} />
      <hemisphereLight intensity={0.55} groundColor="#3a3a3a" />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[6, 10, 6]}
        intensity={1.15}
        castShadow
        shadow-mapSize={[2048, 2048]}
      >
        <orthographicCamera
          attach="shadow-camera"
          args={[-10, 10, 10, -10, 0.1, 40]}
        />
      </directionalLight>

      <Room />

      {items.map((item) => (
        <ProductItem key={item.uid} item={item} />
      ))}

      <ContactShadows
        position={[0, 0.02, 0]}
        opacity={0.35}
        scale={Math.max(room.width, room.depth) * 1.6}
        blur={2.4}
        far={6}
      />

      <SnapshotBridge captureRef={captureRef} />

      <OrbitControls
        makeDefault
        enabled={!isDragging}
        enableDamping
        dampingFactor={0.1}
        target={[0, 1, 0]}
        minDistance={2}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2 - 0.05}
      />
    </Canvas>
  );
}
