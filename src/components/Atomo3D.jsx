import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { nubeElectronica, nucleo, radioCapa, rng } from "../lib/orbitales";

const COLOR_PROTON = new THREE.Color("#ff5d5d");
const COLOR_NEUTRON = new THREE.Color("#9fb0d0");
const MOVIMIENTO_REDUCIDO =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const VEL = MOVIMIENTO_REDUCIDO ? 0.15 : 1;

/** Valor 0–1 que sigue suavemente a `activo`; sirve para fundir cada modelo. */
function useFundido(activo, rapidez = 3.2) {
  const v = useRef(activo ? 1 : 0);
  useFrame((_, dt) => {
    const objetivo = activo ? 1 : 0;
    v.current += (objetivo - v.current) * (1 - Math.exp(-dt * rapidez));
    if (Math.abs(objetivo - v.current) < 0.002) v.current = objetivo;
  });
  return v;
}

/** Geometrías y materiales del electrón, compartidos dentro de cada modelo. */
function useElectron(color = "#c9f1ff", halo = "#38bdf8") {
  const r = useMemo(
    () => ({
      geoElectron: new THREE.SphereGeometry(0.085, 16, 12),
      geoHalo: new THREE.SphereGeometry(0.16, 16, 12),
      electron: new THREE.MeshBasicMaterial({ color, transparent: true }),
      halo: new THREE.MeshBasicMaterial({ color: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      anillo: new THREE.MeshBasicMaterial({ color: "#8fa6d8", transparent: true, depthWrite: false }),
    }),
    [color, halo]
  );
  useEffect(() => () => Object.values(r).forEach((x) => x.dispose()), [r]);
  return r;
}
function opacar(r, op, anillo = 0.42) {
  r.electron.opacity = op;
  r.halo.opacity = 0.22 * op;
  r.anillo.opacity = anillo * op;
}
function Electron({ r, ...props }) {
  return (
    <group {...props}>
      <mesh geometry={r.geoElectron} material={r.electron} />
      <mesh geometry={r.geoHalo} material={r.halo} />
    </group>
  );
}

function Nucleo({ z, n, op }) {
  const ref = useRef();
  const grupo = useRef();
  const mat = useRef();
  const datos = useMemo(() => nucleo(z, n), [z, n]);
  useLayoutEffect(() => {
    const m = new THREE.Object3D();
    datos.puntos.forEach((p, i) => {
      m.position.set(p.x, p.y, p.z);
      m.updateMatrix();
      ref.current.setMatrixAt(i, m.matrix);
      ref.current.setColorAt(i, p.proton ? COLOR_PROTON : COLOR_NEUTRON);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [datos]);
  useFrame((_, dt) => {
    mat.current.opacity = op.current;
    grupo.current.visible = op.current > 0.01;
    grupo.current.rotation.y += dt * 0.25 * VEL;
    grupo.current.rotation.x += dt * 0.11 * VEL;
  });
  return (
    <group ref={grupo}>
      <instancedMesh ref={ref} args={[undefined, undefined, datos.puntos.length]} key={datos.puntos.length}>
        <sphereGeometry args={[datos.tam, 20, 14]} />
        <meshStandardMaterial ref={mat} roughness={0.4} metalness={0.05} transparent />
      </instancedMesh>
    </group>
  );
}

/** Dalton (1803): esfera maciza e indivisible. */
function Dalton({ radio, color, op }) {
  const ref = useRef();
  const mat = useRef();
  useFrame((_, dt) => {
    mat.current.opacity = op.current;
    ref.current.visible = op.current > 0.01;
    ref.current.rotation.y += dt * 0.2 * VEL;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[radio, 64, 48]} />
      <meshStandardMaterial ref={mat} color={color} roughness={0.55} metalness={0.1} transparent />
    </mesh>
  );
}

/** Thomson (1904): esfera de carga positiva con los electrones incrustados. */
function Thomson({ z, radio, op }) {
  const grupo = useRef();
  const masa = useRef();
  const r = useElectron();
  const puntos = useMemo(
    () =>
      Array.from({ length: z }, (_, i) => {
        if (z === 1) return [0, 0, 0];
        const rad = radio * 0.86 * Math.cbrt((0.5 + i * 0.8191725134) % 1);
        const cz = 1 - 2 * ((0.5 + i * 0.6710436067) % 1);
        const s = Math.sqrt(1 - cz * cz);
        const a = 2 * Math.PI * ((0.5 + i * 0.5497004779) % 1);
        return [rad * s * Math.cos(a), rad * cz, rad * s * Math.sin(a)];
      }),
    [z, radio]
  );
  useFrame((_, dt) => {
    opacar(r, op.current);
    masa.current.opacity = 0.3 * op.current;
    grupo.current.visible = op.current > 0.01;
    grupo.current.rotation.y += dt * 0.18 * VEL;
  });
  return (
    <group ref={grupo}>
      {puntos.map((p, i) => (
        <Electron key={i} r={r} position={p} />
      ))}
      <mesh renderOrder={2}>
        <sphereGeometry args={[radio, 64, 48]} />
        <meshStandardMaterial ref={masa} color="#ff8a5c" roughness={0.35} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Rutherford (1911): núcleo diminuto y electrones en órbitas de cualquier radio e inclinación. */
function Rutherford({ z, radio, op }) {
  const grupo = useRef();
  const giros = useRef([]);
  const r = useElectron();
  const orbitas = useMemo(() => {
    const azar = rng(z * 53 + 1);
    const cada = z <= 18 ? 1 : Math.ceil(z / 16); // con muchos electrones solo se dibujan algunas órbitas
    return Array.from({ length: z }, (_, i) => ({
      R: z === 1 ? 1.9 : 1.3 + (radio - 1.3) * ((i + 0.5) / z),
      rot: [azar() * Math.PI, azar() * Math.PI * 2, azar() * Math.PI],
      fase: azar() * Math.PI * 2,
      anillo: i % cada === 0,
    }));
  }, [z, radio]);
  useFrame((_, dt) => {
    opacar(r, op.current, 0.3);
    grupo.current.visible = op.current > 0.01;
    // más lento cuanto más lejos, como los planetas
    giros.current.forEach((g, i) => g && (g.rotation.y += (dt * 2.2 * VEL) / orbitas[i].R ** 1.5));
  });
  return (
    <group ref={grupo}>
      {orbitas.map((o, i) => (
        <group key={i} rotation={o.rot}>
          {o.anillo && (
            <mesh rotation-x={Math.PI / 2} material={r.anillo}>
              <torusGeometry args={[o.R, 0.01, 6, 128]} />
            </mesh>
          )}
          <group ref={(g) => (giros.current[i] = g)} rotation-y={o.fase}>
            <Electron r={r} position={[o.R, 0, 0]} />
          </group>
        </group>
      ))}
    </group>
  );
}

/** Bohr (1913): capas de energía fija. La capa externa va en amarillo. */
function Bohr({ capas, op }) {
  const grupo = useRef();
  const giros = useRef([]);
  const r = useElectron();
  const externa = useElectron("#ffe7a3", "#fbbf24");
  useFrame((_, dt) => {
    opacar(r, op.current);
    opacar(externa, op.current);
    grupo.current.visible = op.current > 0.01;
    giros.current.forEach((g, k) => g && (g.rotation.y += (dt * 0.7 * VEL) / (1 + k * 0.45)));
  });
  return (
    <group ref={grupo}>
      {capas.map((cuantos, k) => {
        const R = radioCapa(k + 1);
        const mat = k === capas.length - 1 ? externa : r;
        return (
          <group key={k}>
            <mesh rotation-x={Math.PI / 2} material={r.anillo}>
              <torusGeometry args={[R, 0.012, 6, 160]} />
            </mesh>
            <group ref={(g) => (giros.current[k] = g)} rotation-y={k * 0.7}>
              {Array.from({ length: cuantos }, (_, i) => {
                const a = (i / cuantos) * Math.PI * 2;
                return <Electron key={i} r={mat} position={[R * Math.cos(a), 0, R * Math.sin(a)]} />;
              })}
            </group>
          </group>
        );
      })}
    </group>
  );
}

const VERT = /* glsl */ `
  uniform float uMezcla;
  uniform float uTam;
  uniform float uEscala;
  uniform float uLlenado;
  attribute vec3 aAnillo;
  attribute vec3 aColor;
  attribute float aAzar;
  varying vec3 vColor;
  varying float vVisible;
  void main() {
    // Durante "ver cómo se forma", los puntos aparecen de uno en uno (y más grandes al principio).
    vVisible = step(aAzar, uLlenado);
    float realce = mix(3.0, 1.0, smoothstep(0.0, 0.2, uLlenado));
    float t = clamp(uMezcla * 1.5 - aAzar * 0.5, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec4 mv = modelViewMatrix * vec4(mix(aAnillo, position, t), 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uTam * realce * uEscala / -mv.z;
    vColor = aColor;
  }
`;
const FRAG = /* glsl */ `
  uniform float uMezcla;
  uniform float uOpacidad;
  uniform float uLlenado;
  varying vec3 vColor;
  varying float vVisible;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    float realce = mix(3.5, 1.0, smoothstep(0.0, 0.2, uLlenado));
    gl_FragColor = vec4(vColor, min(1.0, a * a * uOpacidad * realce) * vVisible * smoothstep(0.0, 0.3, uMezcla));
  }
`;

/** Cuántico (1926): nube de probabilidad; los puntos nacen de las órbitas de Bohr. */
function Nube({ config, solo, orbital, mezcla, repetir, alProgreso }) {
  const ref = useRef();
  const avance = useRef(null); // null = nube completa; 0–1 = formándose
  useEffect(() => {
    if (repetir > 0) avance.current = 0;
  }, [repetir]);
  const geo = useMemo(() => {
    const d = nubeElectronica(config, solo, orbital);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(d.pos, 3));
    g.setAttribute("aAnillo", new THREE.BufferAttribute(d.anillo, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(d.color, 3));
    g.setAttribute("aAzar", new THREE.BufferAttribute(d.azar, 1));
    return g;
  }, [config, solo, orbital]);
  useEffect(() => () => geo.dispose(), [geo]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { uMezcla: { value: 0 }, uTam: { value: 0.07 }, uEscala: { value: 500 }, uLlenado: { value: 1 }, uOpacidad: { value: 0.28 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((s, dt) => {
    if (avance.current != null) {
      avance.current = Math.min(1, avance.current + dt / (MOVIMIENTO_REDUCIDO ? 0.01 : 9));
      const fraccion = avance.current ** 3; // lento al inicio para ver caer los primeros puntos
      const total = geo.attributes.position.count;
      mat.uniforms.uLlenado.value = fraccion;
      alProgreso?.(Math.round(fraccion * total), total);
      if (avance.current >= 1) avance.current = null;
    } else mat.uniforms.uLlenado.value = 1;
    mat.uniforms.uMezcla.value = mezcla.current;
    mat.uniforms.uEscala.value = (s.size.height * s.viewport.dpr) / (2 * Math.tan((s.camera.fov * Math.PI) / 360));
    ref.current.visible = mezcla.current > 0.005;
  });
  return <points ref={ref} geometry={geo} material={mat} frustumCulled={false} renderOrder={3} />;
}

function Camara({ dist }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls);
  useEffect(() => {
    camera.position.set(0, dist * 0.52, dist * 0.86);
    camera.lookAt(0, 0, 0);
    if (controls) {
      controls.target.set(0, 0, 0);
      controls.minDistance = dist * 0.35;
      controls.maxDistance = dist * 2.2;
      controls.update();
    }
  }, [dist, camera, controls]);
  return null;
}

function Escena({ el, modo, solo, orbital, color, repetir, alProgreso }) {
  const fDalton = useFundido(modo === "dalton");
  const fThomson = useFundido(modo === "thomson");
  const fRutherford = useFundido(modo === "rutherford");
  const fBohr = useFundido(modo === "bohr");
  const fCuantico = useFundido(modo === "cuantico", 2.6);
  const fNucleo = useFundido(modo !== "dalton" && modo !== "thomson");

  const externo = radioCapa(el.capas.length);
  const aspecto = useThree((s) => s.size.width / s.size.height);
  // En lienzos angostos la cámara se aleja para que la capa externa quepa a lo ancho.
  const dist = Math.max(6.5, externo * 3.0) * Math.max(1, 1.12 / aspecto);
  return (
    <>
      <Camara dist={dist} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 8, 6]} intensity={2.2} />
      <directionalLight position={[-6, -3, -4]} intensity={0.6} color="#7dd3fc" />
      <Nucleo z={el.z} n={el.A - el.z} op={fNucleo} />
      <Dalton radio={externo * 0.72} color={color} op={fDalton} />
      <Thomson key={`t${el.z}`} z={el.z} radio={externo * 0.78} op={fThomson} />
      <Rutherford key={`r${el.z}`} z={el.z} radio={externo} op={fRutherford} />
      <Bohr key={`b${el.z}`} capas={el.capas} op={fBohr} />
      <Nube config={el.config} solo={modo === "cuantico" ? solo : null} orbital={orbital} mezcla={fCuantico} repetir={repetir} alProgreso={alProgreso} />
      <OrbitControls makeDefault enablePan={false} enableDamping autoRotate={!MOVIMIENTO_REDUCIDO} autoRotateSpeed={0.5} />
    </>
  );
}

export default function Atomo3D(props) {
  return (
    <Canvas camera={{ fov: 42, near: 0.1, far: 200, position: [0, 4, 7] }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <Escena {...props} />
    </Canvas>
  );
}
