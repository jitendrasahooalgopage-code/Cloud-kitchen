import { Canvas, useFrame } from "@react-three/fiber";
import { useTexture, Sparkles } from "@react-three/drei";
import {
  useEffect,
  useState,
  useRef,
  Suspense,
  Component,
  type ReactNode,
} from "react";
import * as THREE from "three";
import type { Stage } from "./scroll";
import { assetPath } from "../asset-path";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
type Pose = [
  x: number,
  y: number,
  z: number,
  size: number,
  angle: number,
  tilt: number,
  opacity: number,
];
type Layer = {
  src: number;
  pose: (t: number, time: number) => Pose;
  stretch?: number;
};
function BurgerScene(): Layer[] {
  return [10, 11, 12, 13, 14, 13, 14, 15].map((src, i) => ({
    src,
    stretch: [1, 0.28, 0.29, 0.52, 0.63, 0.52, 0.63, 0.92][i],
    pose: (t, time) => {
      const f =
        ease((t - 0.06 - i * 0.025) / 0.22) * (1 - ease((t - 0.55) / 0.23));
      const offset = 3.5 - i;
      return [
        f * (i === 1 ? 0.65 : Math.sin(i * 3 + time) * 0.13),
        offset * (0.26 + f * 0.215) + f * 0.06 * Math.sin(time + i),
        Math.cos(i * 3) * 0.28 * f,
        3.1 - f * 1.16,
        f * (i === 2 ? 0.24 : 0.13 * Math.sin(i + time)),
        f * 0.18,
        1,
      ];
    },
  }));
}
function PizzaScene(): Layer[] {
  return [
    { src: 27, pose: (t) => [0, 0.68, -1, 6, 0, 0, ease((t - 0.38) * 9)] },
    {
      src: 16,
      pose: (t) => [0, -0.45 + t, -0.3, 3.8 - t * 1.7, t * 4, -0.7, 1],
    },
    {
      src: 28,
      pose: (t) => [
        0,
        -0.38 + t,
        -0.2,
        (3.45 - t * 1.7) * ease((t - 0.1) * 8),
        t * 5,
        -0.7,
        1,
      ],
    },
    ...shower([20, 19], 0.12, 0.55, 18),
  ];
}
function BiryaniScene(): Layer[] {
  return [
    { src: 30, pose: () => [0, -0.76, 0, 3.15, 0, 0, 1] },
    {
      src: 31,
      pose: (t) => {
        const lift = 1 - ease((t - 0.27) * 7) + ease((t - 0.5) * 6);
        return [0.38 * lift, 0.2 + 1.28 * lift, 0.42, 2.6, -0.26 * lift, 0, 1];
      },
    },
    ...shower([21, 22], 0.04, 0.49, 15),
  ];
}
function PastaScene(): Layer[] {
  return [
    { src: 18, pose: () => [0, -0.85, 0, 3.9, 0, 0, 1] },
    {
      src: 28,
      pose: (t) => [0, -0.87, 0.12, 2.55 * ease((t - 0.15) * 5), 0, -1, 1],
    },
    ...shower([23, 23, 24, 20], 0.04, 0.64, 23),
  ];
}
function DessertScene(): Layer[] {
  return [
    { src: 4, pose: (t) => [0, -1.4 + ease(t * 5), 0, 3.65, t * 0.12, 0, 1] },
    {
      src: 29,
      pose: (t) => [
        0,
        2.9 - 1.54 * ease(t * 4),
        0.45,
        2.75,
        0,
        0,
        1 - ease((t - 0.39) * 6),
      ],
    },
    ...shower([25, 26], 0.04, 0.61, 11),
  ];
}
function shower(ids: number[], start: number, end: number, n: number): Layer[] {
  return Array.from({ length: n }, (_, i) => ({
    src: ids[Math.floor((i / n) * ids.length)],
    pose: (t, time) => {
      const u = (t - start) / (end - start),
        f = ease((u - (i / n) * 0.65) * 2.6),
        a = i * 2.4 + time * 0.1;
      return [
        Math.cos(a) * (2.1 - f * (ids[0] === 20 ? 1.35 : 1.62)),
        (1 - f) * (1.75 + Math.sin(a)) +
          (ids[0] === 20 ? 0.32 * Math.sin(a) : -0.52) * f,
        0.4 + 0.4 * Math.sin(i),
        0.48 + 0.23 * Math.sin(i * 7),
        i + f * 3 + time * 0.22,
        0.4 * Math.sin(a),
        ease(u * 10) * (1 - ease((u - 1) * 5)),
      ];
    },
  }));
}
const scenes = [
  BurgerScene(),
  PizzaScene(),
  BiryaniScene(),
  PastaScene(),
  DessertScene(),
];
function Photo({
  layer,
  progress,
  final = false,
}: {
  layer: Layer;
  progress: Stage["progress"];
  final?: boolean;
}) {
  const map = useTexture(assetPath(`/${layer.src}.webp`));
  const mesh =
    useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null);
  useFrame(({ clock }) => {
    const t = progress.current % 1,
      time = clock.elapsedTime;
    const [x, y, z, w, r, tilt, opacity] = layer.pose(t, time);
    const m = mesh.current!;
    m.position.set(x, y, z);
    m.scale.set(w, w * (layer.stretch ?? 1), 1);
    m.rotation.set(tilt, 0, r);
    m.material.color.setRGB(
      1 + Math.sin(t * Math.PI) * 0.22,
      1,
      0.98 - 0.12 * Math.sin(t * Math.PI),
    );
    const reveal = ease((t - 0.61) / 0.16);
    m.material.opacity =
      opacity *
      (final
        ? (layer.src === 0 ? 1 - ease((t - 0.05) * 10) : 0) + reveal
        : (1 - reveal) * (progress.current < 1 ? ease((t - 0.045) * 10) : 1));
    if (progress.current < 4.95)
      m.material.opacity *= 1 - 0.25 * ease((t - 0.94) * 16);
    m.visible = m.material.opacity > 0.001;
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry />
      <meshBasicMaterial
        transparent
        depthWrite={false}
        toneMapped={false}
        map={map}
        onBeforeCompile={(shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <map_fragment>",
            "#include <map_fragment>\n diffuseColor.a *= smoothstep(0.0008,0.018,max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b));",
          );
        }}
      />
    </mesh>
  );
}
function FoodLighting() {
  return (
    <>
      <ambientLight intensity={1.2} />
      <pointLight position={[2, 3, 3]} color="#ff6b00" intensity={18} />
    </>
  );
}
// Stagger the garnishes in depth so camera movement reveals real parallax.
function Garnishes({ id }: { id: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    group.current!.children.forEach((child, i) => {
      const angle = i * 2.4 + time * 0.095;
      const depth = Math.sin(angle * 2 + i);
      child.position.set(
        Math.cos(angle) * 1.98,
        Math.sin(angle) * 1.87 + 0.1 * Math.sin(time + i),
        depth * 0.85,
      );
      child.rotation.set(
        0.45 + Math.sin(time * 0.8 + i) * 0.6,
        time * 0.52 + i,
        angle + time * 0.3,
      );
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} scale={i % 3 === 0 ? [0.16, 0.065, 0.022] : 1}>
          {i % 3 === 0 ? (
            <sphereGeometry args={[1, 16, 10]} />
          ) : i % 3 === 1 && id !== 4 ? (
            <torusGeometry args={[0.095, 0.025, 10, 32]} />
          ) : (
            <icosahedronGeometry args={[i % 3 === 1 ? 0.085 : 0.037, 1]} />
          )}
          <meshStandardMaterial
            color={
              i % 3 === 0 ? "#74b82c" : i % 3 === 1 ? "#f22e0d" : "#f1a346"
            }
            roughness={0.42}
          />
        </mesh>
      ))}
    </group>
  );
}
function FoodParticles() {
  return (
    <Sparkles
      count={55}
      scale={[5, 5, 2]}
      size={3}
      speed={0.6}
      color="#ff852d"
    />
  );
}

function Steam({ progress }: { progress: Stage["progress"] }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = progress.current % 1;
    group.current!.children.forEach((child, i) => {
      const u = (clock.elapsedTime * 0.35 + i * 0.173) % 1;
      child.position.set(
        0.36 * ((i % 5) - 2) + 0.14 * Math.sin(u * 6 + i),
        0.1 + u * 2,
        0.7,
      );
      child.scale.set(0.35 + u * 0.42, 1, 1);
      const material = (
        child as THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
      ).material;
      material.uniforms.opacity.value =
        Math.sin(u * Math.PI) * 0.11 * ease((t - 0.52) * 6) * ease((1 - t) * 8);
    });
  });
  return (
    <group ref={group}>
      {Array.from({ length: 10 }, (_, i) => (
        <mesh key={i}>
          <planeGeometry />
          <shaderMaterial
            transparent
            depthWrite={false}
            uniforms={{ opacity: { value: 0 } }}
            vertexShader="varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
            fragmentShader="uniform float opacity;varying vec2 v;void main(){vec2 p=v-.5;p.x+=.09*sin(7.*p.y);gl_FragColor=vec4(1.,.91,.81,opacity*(1.-smoothstep(.0,.5,length(p))));}"
          />
        </mesh>
      ))}
    </group>
  );
}
function FoodScene({
  id,
  progress,
  ready,
}: {
  id: number;
  progress: Stage["progress"];
  ready: () => void;
}) {
  const [target] = useState(() => new THREE.Vector3());
  useEffect(ready, [ready]);
  useFrame(({ camera, pointer, clock }) => {
    const t = progress.current % 1;
    const orbit = Math.sin(t * 6.28) * 1.45;
    camera.position.lerp(
      target.set(
        pointer.x * 0.85 + orbit,
        pointer.y * 0.43,
        7 - 0.6 * Math.sin(t * Math.PI),
      ),
      0.075,
    );
    camera.lookAt(0, 0.04 * Math.sin(clock.elapsedTime), 0);
  });
  return (
    <>
      <FoodLighting />
      <FoodParticles />
      <Garnishes id={id} />
      <directionalLight position={[-2, 4, 4]} intensity={2.1} />
      {id > 0 && id < 4 && <Steam progress={progress} />}
      <Photo
        progress={progress}
        final
        layer={{
          src: id,
          pose: (t, time) => [
            0,
            0.055 * Math.sin(time * 1.3),
            0,
            id === 0 ? 5 : 4.45,
            Math.sin(time * 0.66) * 0.046 + 0.14 * Math.sin(t * 6.28),
            0,
            1,
          ],
        }}
      />
      <Suspense fallback={null}>
        {scenes[id].map((layer, i) => (
          <Photo key={i} layer={layer} progress={progress} />
        ))}
      </Suspense>
    </>
  );
}
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function FoodCanvas({
  stage,
  progress,
  id,
}: Stage & { id: number }) {
  const [active, set] = useState(false),
    [loaded, show] = useState(false);
  useEffect(() => {
    if (
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !document.createElement("canvas").getContext("webgl2")
    )
      return;
    const observer = new IntersectionObserver(([entry]) =>
      set(entry.isIntersecting),
    );
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, [stage]);
  return active ? (
    <Boundary fail={() => show(false)}>
      <div className={"webgl " + (loaded ? "ready" : "")}>
        <Canvas
          dpr={[1, innerWidth < 800 ? 1 : 1.5]}
          camera={{ fov: 40, position: [0, 0, 7] }}
        >
          <Suspense fallback={null}>
            <FoodScene
              key={id}
              id={id}
              progress={progress}
              ready={() => show(true)}
            />
          </Suspense>
        </Canvas>
      </div>
    </Boundary>
  ) : null;
}
