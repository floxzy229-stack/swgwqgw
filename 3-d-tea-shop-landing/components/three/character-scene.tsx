'use client'

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'

type SceneProps = {
  placement: RefObject<HTMLDivElement | null>
  playing: boolean
  lite: boolean
  onReady: () => void
  onFail: () => void
}

// Sample the painted silhouette rather than outlining the rectangular UV cells.
function outline(material: THREE.MeshToonMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <alphatest_fragment>', `
      #ifdef USE_MAP
        vec2 stepUV = max(fwidth(vMapUv) * 0.78, vec2(0.0007));
        float edge = max(
          max(texture2D(map, vMapUv + vec2(stepUV.x, 0.)).a, texture2D(map, vMapUv - vec2(stepUV.x, 0.)).a),
          max(texture2D(map, vMapUv + vec2(0., stepUV.y)).a, texture2D(map, vMapUv - vec2(0., stepUV.y)).a)
        );
        if (edge > diffuseColor.a) {
          diffuseColor.rgb = mix(vec3(0.021, 0.072, 0.054), diffuseColor.rgb, smoothstep(0.0, 0.64, diffuseColor.a));
          diffuseColor.a = max(diffuseColor.a, edge * 0.76);
        }
      #endif
      #include <alphatest_fragment>
    `)
  }
}

function makeToonRig(source: THREE.Group) {
  const model = clone(source)
  const ramp = new THREE.DataTexture(new Uint8Array([78, 146, 208, 255]), 4, 1, THREE.RedFormat)
  ramp.magFilter = ramp.minFilter = THREE.NearestFilter
  ramp.needsUpdate = true
  const materials: THREE.Material[] = []
  const meshes: THREE.Mesh[] = []
  model.traverse((node) => {
    if (node instanceof THREE.Mesh) meshes.push(node)
  })
  const relief = meshes.some((mesh) => mesh.userData.relief)
  function toon(original: THREE.MeshStandardMaterial) {
    const material = new THREE.MeshToonMaterial({
      map: original.map,
      color: original.color,
      side: original.side,
      transparent: relief || original.transparent,
      alphaTest: relief ? .035 : original.alphaTest,
      gradientMap: ramp,
      toneMapped: false,
    })
    if (relief) outline(material)
    materials.push(material)
    return material
  }
  for (const mesh of meshes) {
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(toon) : toon(mesh.material)
    mesh.frustumCulled = false
    if (!relief) {
      const edge = mesh.clone(false)
      if (edge instanceof THREE.SkinnedMesh && mesh instanceof THREE.SkinnedMesh) edge.skeleton = mesh.skeleton
      const ink = new THREE.MeshBasicMaterial({ color: '#103e39', side: THREE.BackSide })
      ink.onBeforeCompile = (shader) => {
        shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * 0.002;')
      }
      edge.material = ink
      mesh.parent?.add(edge)
      materials.push(ink)
    }
  }
  const frame = new THREE.Group()
  frame.add(model)
  if (!relief) {
    const bounds = new THREE.Box3().setFromObject(model)
    const height = Math.max(.001, bounds.max.y - bounds.min.y)
    frame.scale.setScalar(.94 / height)
    model.position.sub(bounds.getCenter(new THREE.Vector3()))
    frame.position.y = -.03
  }
  function joint(pattern: RegExp) {
    const bone = model.getObjectByProperty('isBone', true)
    const joint = bone?.parent?.getObjectsByProperty('isBone', true).find((obj) => pattern.test(obj.name))
    return joint && { bone: joint, base: joint.rotation.clone() }
  }
  const head = joint(/head$/i)
  const torso = joint(/(torso|chest|spine2?)$/i)
  const hair = joint(/^hair$/i)
  const cup = joint(/^teacup$/i)
  return { frame, head, torso, hair, cup, dispose: () => { ramp.dispose(); materials.forEach((m) => m.dispose()) } }
}

function Lia({ placement, onReady }: Pick<SceneProps, 'placement' | 'onReady'>) {
  const { scene } = useGLTF('/models/lia.glb', '/draco/', true)
  const rig = useMemo(() => makeToonRig(scene), [scene])
  const group = useRef<THREE.Group>(null)
  const size = useThree((s) => s.size)
  const cursor = useRef(new THREE.Vector2())
  const shown = useRef(false)
  const time = useRef(0)

  useLayoutEffect(() => {
    const el = placement.current
    if (!el) return
    // Orthographic world units match CSS pixels so the fallback and rig share a frame.
    const fit = () => {
      if (!group.current) return
      const length = el.offsetWidth
      group.current.position.set(el.offsetLeft + (length - size.width) / 2, (size.height - length) / 2 - el.offsetTop, 0)
      group.current.scale.setScalar(length)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [size, placement])

  useEffect(() => {
    const track = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      cursor.current.set(THREE.MathUtils.clamp(event.clientX / innerWidth * 2 - 1, -1, 1), THREE.MathUtils.clamp(event.clientY / innerHeight * 2 - 1, -1, 1))
    }
    const reset = () => cursor.current.set(0, 0)
    window.addEventListener('pointermove', track, { passive: true })
    document.addEventListener('pointerleave', reset)
    return () => {
      window.removeEventListener('pointermove', track)
      document.removeEventListener('pointerleave', reset)
      rig.dispose()
    }
  }, [rig])

  useFrame((_, delta) => {
    const dt = Math.min(.05, delta)
    const t = time.current += dt
    const { head, torso, hair, cup, frame } = rig
    const { x, y } = cursor.current
    const breath = Math.sin(t * 1.48)
    const damp = THREE.MathUtils.damp
    frame.scale.y = frame.scale.x * (1 + breath * .005)
    if (head) {
      const rot = head.bone.rotation
      rot.y = damp(rot.y, head.base.y + x * .16, 5.2, dt)
      rot.x = damp(rot.x, head.base.x + y * .11 + breath * .014, 5, dt)
      rot.z = damp(rot.z, head.base.z - x * .036 + Math.sin(t * .76) * .012, 5, dt)
    }
    const body = torso?.bone ?? frame
    body.rotation.y = damp(body.rotation.y, (torso?.base.y ?? 0) + x * .057, 3.8, dt)
    body.rotation.x = damp(body.rotation.x, (torso?.base.x ?? 0) + y * .036, 4, dt)
    if (hair) hair.bone.rotation.z = hair.base.z + Math.sin(t * 1.82) * .025
    if (cup) cup.bone.rotation.z = cup.base.z + Math.sin(t * 1.48 + .34) * .025
    if (!shown.current && t > 0) {
      shown.current = true
      requestAnimationFrame(onReady)
    }
  })
  return <group ref={group}><primitive object={rig.frame} dispose={null} /></group>
}

function FrameLimiter({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => invalidate(), 1000 / 30)
    return () => clearInterval(timer)
  }, [active, invalidate])
  return null
}

export default function CharacterScene({ lite, playing, placement, onReady, onFail }: SceneProps) {
  return (
    <Canvas orthographic flat camera={{ position: [0, 0, 1600], zoom: 1, near: .1, far: 3500 }}
      dpr={lite ? 1 : [1, 1.75]} frameloop={playing && !lite ? 'always' : 'demand'}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', onFail, { once: true })}>
      <FrameLimiter active={lite && playing} />
      <ambientLight intensity={2.24} />
      <directionalLight intensity={.99} position={[-400, 480, 900]} />
      <Suspense fallback={null}>
        <Lia placement={placement} onReady={onReady} />
        {!lite && (
          <EffectComposer multisampling={0}>
            <Bloom luminanceThreshold={.93} luminanceSmoothing={.055} intensity={.16} mipmapBlur radius={.48} />
          </EffectComposer>
        )}
      </Suspense>
    </Canvas>
  )
}
