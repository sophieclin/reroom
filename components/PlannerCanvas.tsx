"use client";

import { Canvas, ThreeEvent, useThree } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
  Grid,
  useTexture,
  useGLTF,
} from "@react-three/drei";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  const src =
    photo.startsWith("data:") || photo.startsWith("/")
      ? photo
      : `/api/img?url=${encodeURIComponent(photo)}`;
  const tex = useTexture(src);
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

function Wall({
  photo,
  color,
  width,
  height,
  position,
  rotationY = 0,
}: {
  photo: string | null;
  color: string;
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <Suspense
      fallback={
        <ColorWall
          color={color}
          width={width}
          height={height}
          position={position}
          rotationY={rotationY}
        />
      }
    >
      {photo ? (
        <PhotoWall
          photo={photo}
          width={width}
          height={height}
          position={position}
          rotationY={rotationY}
        />
      ) : (
        <ColorWall
          color={color}
          width={width}
          height={height}
          position={position}
          rotationY={rotationY}
        />
      )}
    </Suspense>
  );
}

function Room() {
  const room = useRoom((s) => s.room);
  const {
    width,
    depth,
    height,
    floorColor,
    wallColor,
    photo,
    photoLeft,
    photoRight,
  } = room;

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

      {/* back wall — center slice of the uploaded photo */}
      <Wall
        photo={photo}
        color={wallColor}
        width={width}
        height={height}
        position={[0, height / 2, -depth / 2]}
      />

      {/* left wall — left slice */}
      <Wall
        photo={photoLeft}
        color={wallColor}
        width={depth}
        height={height}
        position={[-width / 2, height / 2, 0]}
        rotationY={Math.PI / 2}
      />

      {/* right wall — right slice */}
      <Wall
        photo={photoRight}
        color={wallColor}
        width={depth}
        height={height}
        position={[width / 2, height / 2, 0]}
        rotationY={-Math.PI / 2}
      />
    </group>
  );
}

/* ------------------------------------------------------------- Product piece */

function useItemDrag(uid: string) {
  const select = useRoom((s) => s.select);
  const moveItem = useRoom((s) => s.moveItem);
  const setDragging = useRoom((s) => s.setDragging);
  const room = useRoom((s) => s.room);
  const dragging = useRef(false);

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    select(uid);
    (e.target as Element)?.setPointerCapture?.(e.pointerId);
    dragging.current = true;
    setDragging(true);
  };
  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    e.stopPropagation();
    const p = new THREE.Vector3();
    if (e.ray.intersectPlane(FLOOR_PLANE, p)) {
      moveItem(uid, [
        clamp(p.x, -room.width / 2 + 0.3, room.width / 2 - 0.3),
        0,
        clamp(p.z, -room.depth / 2 + 0.3, room.depth / 2 - 0.3),
      ]);
    }
  };
  const onPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    e.stopPropagation();
    (e.target as Element)?.releasePointerCapture?.(e.pointerId);
    dragging.current = false;
    setDragging(false);
  };
  return { onPointerDown, onPointerMove, onPointerUp };
}

function BasePad({ w, selected }: { w: number; selected: boolean }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]}>
      <circleGeometry args={[Math.max(w, 0.4) * 0.45, 32]} />
      <meshBasicMaterial
        color={selected ? "#1a73e8" : "#000000"}
        transparent
        opacity={selected ? 0.28 : 0.14}
      />
    </mesh>
  );
}

function ProductMesh({ item }: { item: PlacedItem }) {
  const src = item.product.image
    ? `/api/img?url=${encodeURIComponent(item.product.image)}`
    : "";
  const tex = useTexture(src);
  const selected = useRoom((s) => s.selectedUid === item.uid);
  const drag = useItemDrag(item.uid);

  const aspect = useMemo(() => {
    const img = tex.image as HTMLImageElement | undefined;
    if (img && img.width && img.height) return img.width / img.height;
    return 1;
  }, [tex]);

  const h = item.scale;
  const w = h * aspect;

  return (
    <group
      position={[item.position[0], 0, item.position[2]]}
      rotation={[item.rotationX ?? 0, item.rotationY, item.rotationZ ?? 0]}
    >
      <mesh position={[0, h / 2, -0.02]}>
        <planeGeometry args={[w + 0.08, h + 0.08]} />
        <meshBasicMaterial
          color={selected ? "#1a73e8" : "#ffffff"}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, h / 2, 0]} castShadow {...drag}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={tex}
          transparent
          side={THREE.DoubleSide}
          roughness={0.9}
        />
      </mesh>
      <BasePad w={w} selected={selected} />
    </group>
  );
}

function GlbModel({ item }: { item: PlacedItem }) {
  const url = item.glbUrl as string;
  // Local demo meshes (/demo/models/*.glb) load directly; remote fal.media
  // meshes go through the same-origin proxy to dodge CORS on <canvas>.
  const src = url.startsWith("/")
    ? url
    : `/api/img?url=${encodeURIComponent(url)}`;
  const { scene } = useGLTF(src);
  const selected = useRoom((s) => s.selectedUid === item.uid);
  const drag = useItemDrag(item.uid);

  const { object, scaleFactor, hit } = useMemo(() => {
    const object = scene.clone(true);
    const box = new THREE.Box3().setFromObject(object);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    object.position.set(-center.x, -box.min.y, -center.z);
    const scaleFactor = item.scale / (size.y || 1);
    const hit: [number, number, number] = [
      Math.max(size.x * scaleFactor, 0.2),
      Math.max(size.y * scaleFactor, 0.2),
      Math.max(size.z * scaleFactor, 0.2),
    ];
    return { object, scaleFactor, hit };
  }, [scene, item.scale]);

  return (
    <group
      position={[item.position[0], 0, item.position[2]]}
      rotation={[item.rotationX ?? 0, item.rotationY, item.rotationZ ?? 0]}
    >
      <group scale={scaleFactor}>
        <primitive object={object} />
      </group>
      {/* invisible drag hitbox */}
      <mesh position={[0, hit[1] / 2, 0]} {...drag}>
        <boxGeometry args={hit} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {selected && (
        <lineSegments position={[0, hit[1] / 2, 0]}>
          <edgesGeometry
            args={[new THREE.BoxGeometry(hit[0], hit[1], hit[2])]}
          />
          <lineBasicMaterial color="#1a73e8" />
        </lineSegments>
      )}
      <BasePad w={hit[0]} selected={selected} />
    </group>
  );
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function ProductItem({ item }: { item: PlacedItem }) {
  const viewMode = useRoom((s) => s.viewMode);
  // 2D shows the flat Channel3 product photo; 3D shows the real GLB mesh.
  // The GLB stays attached to the item in both modes — switching is purely a
  // render choice, so it never clears glbUrl and never triggers regeneration.
  const show3D = viewMode === "3d" && !!item.glbUrl;
  return (
    <Suspense
      fallback={
        <mesh position={[item.position[0], item.scale / 2, item.position[2]]}>
          <boxGeometry args={[0.6, item.scale, 0.05]} />
          <meshStandardMaterial color="#d6ccbe" />
        </mesh>
      }
    >
      {show3D ? (
        <ModelErrorBoundary fallback={<ProductMesh item={item} />}>
          <GlbModel item={item} />
        </ModelErrorBoundary>
      ) : (
        <ProductMesh item={item} />
      )}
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
      <color attach="background" args={["#f1f3f4"]} />
      <hemisphereLight intensity={0.9} groundColor="#c8c8c8" />
      <ambientLight intensity={0.6} />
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
