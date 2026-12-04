import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { createCentralCore } from './CentralCore'
import { createObservatorySatellite } from './SatelliteFollower'
import { createFiveWorlds } from './UniverseWorlds'
import {
  buildJourneyNodeLocalPositions,
  getDestinationById,
  OVERVIEW_CAMERA,
  UNIVERSE_DESTINATIONS,
  type UniverseWorldId,
} from './universeConfig'
import { JOURNEY_MILESTONES, SKILLS } from '../data/portfolio'
import type { ObservatoryRepo } from '../data/projects'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'

interface UniverseSceneProps {
  activeWorld: UniverseWorldId
  activeSkillId: string
  repos: ObservatoryRepo[]
  activeProjectIndex: number
  activeJourneyIndex: number
  onSelectWorld: (world: UniverseWorldId) => void
  onSelectSkill: (skillId: string) => void
  onSelectProject: (index: number) => void
  onSelectJourney: (index: number) => void
}

/**
 * Interactive 3D Developer Universe Observatory powered by Three.js + GSAP camera flight.
 * Unified single RAF loop driving Central Core approach/hover reactions, all 5 interactive
 * worlds + sub-nodes, projected interactive HTML world markers, and a smooth desktop
 * cursor-following observatory satellite.
 */
export const UniverseScene: React.FC<UniverseSceneProps> = ({
  activeWorld,
  activeSkillId,
  repos,
  activeProjectIndex,
  activeJourneyIndex,
  onSelectWorld,
  onSelectSkill,
  onSelectProject,
  onSelectJourney,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasHostRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [hoveredWorld, setHoveredWorld] = useState<UniverseWorldId | null>(null)
  const [hoverCaption, setHoverCaption] = useState<string | null>(null)
  const [satelliteActive, setSatelliteActive] = useState(false)

  // Live mutable refs kept updated after commit so RAF & event handlers stay fresh
  const stateRef = useRef({
    activeWorld,
    hoveredWorld,
    activeSkillId,
    repos,
    activeProjectIndex,
    activeJourneyIndex,
  })
  useEffect(() => {
    stateRef.current = {
      activeWorld,
      hoveredWorld,
      activeSkillId,
      repos,
      activeProjectIndex,
      activeJourneyIndex,
    }
  }, [activeWorld, hoveredWorld, activeSkillId, repos, activeProjectIndex, activeJourneyIndex])

  const hoveredSubRef = useRef<{
    skillId: string | null
    projectIndex: number | null
    journeyIndex: number | null
  }>({
    skillId: null,
    projectIndex: null,
    journeyIndex: null,
  })

  const callbacksRef = useRef({
    onSelectWorld,
    onSelectSkill,
    onSelectProject,
    onSelectJourney,
  })
  useEffect(() => {
    callbacksRef.current = {
      onSelectWorld,
      onSelectSkill,
      onSelectProject,
      onSelectJourney,
    }
  }, [onSelectWorld, onSelectSkill, onSelectProject, onSelectJourney])

  const cameraFlightRef = useRef<{
    camBase: { x: number; y: number; z: number }
    targetBase: { x: number; y: number; z: number }
    invalidateFrame: () => void
  } | null>(null)

  // Build WebGL Observatory once
  useEffect(() => {
    const wrapper = wrapperRef.current
    const host = canvasHostRef.current
    if (!wrapper || !host) return

    const reduced = prefersReducedMotion()
    const mobile = isMobileViewport()
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches

    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: false,
        antialias: !mobile,
        powerPreference: 'high-performance',
      })
    } catch {
      queueMicrotask(() => setWebglUnavailable(true))
      return
    }

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x050508)
    scene.fog = new THREE.FogExp2(0x050508, 0.015)

    const width = host.clientWidth || window.innerWidth
    const height = Math.max(host.clientHeight || window.innerHeight, 1)

    const camera = new THREE.PerspectiveCamera(mobile ? 56 : 46, width / height, 0.1, 140)
    const camBase = {
      x: OVERVIEW_CAMERA.position[0],
      y: OVERVIEW_CAMERA.position[1],
      z: OVERVIEW_CAMERA.position[2],
    }
    const targetBase = {
      x: OVERVIEW_CAMERA.target[0],
      y: OVERVIEW_CAMERA.target[1],
      z: OVERVIEW_CAMERA.target[2],
    }
    camera.position.set(camBase.x, camBase.y, camBase.z)
    camera.lookAt(targetBase.x, targetBase.y, targetBase.z)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.75))
    renderer.setSize(width, height)
    host.appendChild(renderer.domElement)

    // Lighting
    const ambient = new THREE.AmbientLight(0xf2efe9, 0.36)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0xe9c49a, 1.35)
    keyLight.position.set(12, 16, 14)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x6f8695, 0.9)
    fillLight.position.set(-14, -8, -10)
    scene.add(fillLight)

    // Starfield particles
    const starCount = mobile ? 220 : 620
    const starPos = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const amberC = new THREE.Color('#d4a373')
    const boneC = new THREE.Color('#f2efe9')
    const slateC = new THREE.Color('#6f8695')

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3
      const radius = 18 + Math.random() * 44
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      starPos[i3] = radius * Math.sin(phi) * Math.cos(theta)
      starPos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.65
      starPos[i3 + 2] = radius * Math.cos(phi)

      const pick = Math.random()
      const c = pick < 0.25 ? amberC : pick < 0.55 ? slateC : boneC
      starColors[i3] = c.r
      starColors[i3 + 1] = c.g
      starColors[i3 + 2] = c.b
    }

    const starGeom = new THREE.BufferGeometry()
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const starMat = new THREE.PointsMaterial({
      size: mobile ? 0.14 : 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const stars = new THREE.Points(starGeom, starMat)
    scene.add(stars)

    // Observatory Core + Five Worlds
    const coreRig = createCentralCore(mobile)
    scene.add(coreRig.group)

    const worldsRig = createFiveWorlds(mobile)
    scene.add(worldsRig.group)

    // Cursor-following satellite (desktop fine-pointer + non-reduced-motion only)
    const satelliteRig = !mobile && !reduced && finePointer ? createObservatorySatellite() : null
    if (satelliteRig) {
      scene.add(satelliteRig.group)
      scene.add(satelliteRig.trail)
    }

    const raycastTargets = [coreRig.hitMesh, ...worldsRig.raycastTargets]
    const raycaster = new THREE.Raycaster()
    const pointerNdc = new THREE.Vector2(99, 99)
    const satOffsetNdc = new THREE.Vector2(0, 0)
    const satRaycaster = new THREE.Raycaster()
    const satTargetVec = new THREE.Vector3()
    const parallax = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const projVec = new THREE.Vector3()
    const coreProjVec = new THREE.Vector3()
    const lookVec = new THREE.Vector3()

    let hasPointerEntered = false
    let disposed = false
    let rafId = 0
    let needsSingleRender = true
    const clock = new THREE.Clock()

    const projectOverlayLabels = (w: number, h: number) => {
      const entries: Array<{ key: string; worldPos: [number, number, number] }> = [
        { key: 'overview', worldPos: [0, 2.45, 0] },
        ...UNIVERSE_DESTINATIONS.map((d) => ({
          key: d.id,
          worldPos: [d.position[0], d.position[1] + 2.6, d.position[2]] as [
            number,
            number,
            number,
          ],
        })),
      ]

      entries.forEach(({ key, worldPos }) => {
        const el = labelRefs.current[key]
        if (!el) return
        projVec.set(worldPos[0], worldPos[1], worldPos[2]).project(camera)
        const behind = projVec.z > 1
        if (behind) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          return
        }
        const sx = (projVec.x * 0.5 + 0.5) * w
        const sy = (-projVec.y * 0.5 + 0.5) * h
        const activeMatches = stateRef.current.activeWorld === key
        const hoverMatches = stateRef.current.hoveredWorld === key
        const isOverview = stateRef.current.activeWorld === 'overview'
        const visibleOpacity = isOverview || activeMatches || hoverMatches ? '1' : '0.45'
        el.style.opacity = visibleOpacity
        el.style.pointerEvents = 'auto'
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`
      })
    }

    const renderScene = () => {
      if (disposed || !renderer) return
      const w = host.clientWidth || window.innerWidth
      const h = Math.max(host.clientHeight || window.innerHeight, 1)
      const delta = reduced ? 0 : clock.getDelta()
      const elapsed = reduced ? 0 : clock.elapsedTime

      if (!reduced && !mobile) {
        parallax.x += (parallax.targetX - parallax.x) * 0.055
        parallax.y += (parallax.targetY - parallax.y) * 0.055
      }

      const {
        activeWorld: curWorld,
        hoveredWorld: curHover,
        activeSkillId: curSkill,
        repos: curRepos,
        activeProjectIndex: curProj,
        activeJourneyIndex: curJourney,
      } = stateRef.current

      const pxScale = curWorld === 'overview' ? 1.5 : 0.65
      camera.position.set(
        camBase.x + parallax.x * pxScale,
        camBase.y - parallax.y * pxScale * 0.55,
        camBase.z
      )
      lookVec.set(targetBase.x, targetBase.y, targetBase.z)
      camera.lookAt(lookVec)

      // Compute Core screen-space pointer approach proximity (0..1)
      let coreProximity = 0
      if (!reduced && hasPointerEntered && curWorld === 'overview') {
        coreProjVec.set(0, 0, 0).project(camera)
        if (coreProjVec.z < 1) {
          const dist = Math.hypot(pointerNdc.x - coreProjVec.x, pointerNdc.y - coreProjVec.y)
          coreProximity = THREE.MathUtils.clamp(1 - dist / 0.42, 0, 1)
        }
      }

      stars.rotation.y = elapsed * 0.012 + (curHover ? 0.015 : 0)
      coreRig.update(
        delta,
        elapsed,
        curWorld === 'overview',
        curHover === 'overview',
        coreProximity
      )
      worldsRig.update({
        delta,
        elapsed,
        activeWorld: curWorld,
        hoveredWorld: curHover,
        activeSkillId: curSkill,
        hoveredSkillId: hoveredSubRef.current.skillId,
        repos: curRepos,
        activeProjectIndex: curProj,
        hoveredProjectIndex: hoveredSubRef.current.projectIndex,
        activeJourneyIndex: curJourney,
        hoveredJourneyIndex: hoveredSubRef.current.journeyIndex,
      })

      if (satelliteRig && hasPointerEntered) {
        // Offset pointer slightly down-right in screen space so craft never blocks cursor/targets
        satOffsetNdc.set(
          THREE.MathUtils.clamp(pointerNdc.x + 0.065, -0.94, 0.94),
          THREE.MathUtils.clamp(pointerNdc.y - 0.06, -0.94, 0.94)
        )
        satRaycaster.setFromCamera(satOffsetNdc, camera)
        const camDist = camera.position.distanceTo(lookVec)
        const craftDepth = Math.max(4.4, Math.min(camDist * 0.64, 18.2))
        satRaycaster.ray.at(craftDepth, satTargetVec)
        satelliteRig.setTargetWorldPoint(satTargetVec)
        satelliteRig.update(delta, elapsed)
      }

      renderer.render(scene, camera)
      projectOverlayLabels(w, h)
    }

    const loop = () => {
      if (disposed) return
      if (!reduced || needsSingleRender) {
        needsSingleRender = false
        renderScene()
      }
      if (!reduced) {
        rafId = requestAnimationFrame(loop)
      }
    }

    cameraFlightRef.current = {
      camBase,
      targetBase,
      invalidateFrame: () => {
        needsSingleRender = true
        if (reduced) renderScene()
      },
    }

    // Raycast hover + click handlers
    const pickTarget = (clientX: number, clientY: number) => {
      const rect = host.getBoundingClientRect()
      pointerNdc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1
      pointerNdc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
      raycaster.setFromCamera(pointerNdc, camera)
      const hits = raycaster.intersectObjects(raycastTargets, false)
      return hits[0]?.object?.userData as
        | {
            targetType?: string
            worldId?: UniverseWorldId
            skillId?: string
            projectIndex?: number
            journeyIndex?: number
          }
        | undefined
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      hasPointerEntered = true

      if (satelliteRig) {
        satelliteRig.setVisible(true)
        setSatelliteActive((prev) => (prev ? prev : true))
      }

      parallax.targetX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      parallax.targetY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2

      const hit = pickTarget(e.clientX, e.clientY)
      if (!hit || !hit.worldId) {
        hoveredSubRef.current.skillId = null
        hoveredSubRef.current.projectIndex = null
        hoveredSubRef.current.journeyIndex = null
        setHoveredWorld((prev) => (prev === null ? prev : null))
        setHoverCaption((prev) => (prev === null ? prev : null))
        host.style.cursor = 'grab'
        return
      }

      host.style.cursor = 'pointer'
      const nextWorld = hit.worldId
      setHoveredWorld((prev) => (prev === nextWorld ? prev : nextWorld))

      hoveredSubRef.current.skillId =
        hit.targetType === 'skillNode' && hit.skillId ? hit.skillId : null
      hoveredSubRef.current.projectIndex =
        hit.targetType === 'projectSlot' && typeof hit.projectIndex === 'number'
          ? hit.projectIndex
          : null
      hoveredSubRef.current.journeyIndex =
        hit.targetType === 'journeyMilestone' && typeof hit.journeyIndex === 'number'
          ? hit.journeyIndex
          : null

      let nextCaption: string | null = null
      if (hit.targetType === 'skillNode' && hit.skillId) {
        const s = SKILLS.find((x) => x.id === hit.skillId)
        nextCaption = s ? `${s.name} • Click to inspect` : null
      } else if (hit.targetType === 'projectSlot' && typeof hit.projectIndex === 'number') {
        const repo = stateRef.current.repos[hit.projectIndex]
        nextCaption = repo
          ? `${repo.name} • ${repo.classification}`
          : `Repository 0${hit.projectIndex + 1}`
      } else if (
        hit.targetType === 'journeyMilestone' &&
        typeof hit.journeyIndex === 'number'
      ) {
        const m = JOURNEY_MILESTONES[hit.journeyIndex]
        nextCaption = m ? `${m.period} • ${m.title}` : null
      } else if (nextWorld === 'overview') {
        nextCaption = 'Debangan Core • Return to Observatory Overview'
      } else {
        const spec = getDestinationById(nextWorld)
        nextCaption = spec ? `World ${spec.index} // ${spec.label} • Enter` : null
      }
      setHoverCaption((prev) => (prev === nextCaption ? prev : nextCaption))
    }

    const onPointerLeaveWindow = () => {
      hasPointerEntered = false
      hoveredSubRef.current.skillId = null
      hoveredSubRef.current.projectIndex = null
      hoveredSubRef.current.journeyIndex = null
      setHoveredWorld(null)
      setHoverCaption(null)
      if (satelliteRig) {
        satelliteRig.setVisible(false)
        setSatelliteActive(false)
      }
    }

    let downPos = { x: 0, y: 0 }
    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY }
    }

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y)
      if (dist > 8) return
      const hit = pickTarget(e.clientX, e.clientY)
      if (!hit || !hit.worldId) return

      if (hit.targetType === 'skillNode' && hit.skillId) {
        callbacksRef.current.onSelectSkill(hit.skillId)
        callbacksRef.current.onSelectWorld('skills')
      } else if (
        hit.targetType === 'projectSlot' &&
        typeof hit.projectIndex === 'number'
      ) {
        callbacksRef.current.onSelectProject(hit.projectIndex)
        callbacksRef.current.onSelectWorld('projects')
      } else if (
        hit.targetType === 'journeyMilestone' &&
        typeof hit.journeyIndex === 'number'
      ) {
        callbacksRef.current.onSelectJourney(hit.journeyIndex)
        callbacksRef.current.onSelectWorld('journey')
      } else {
        callbacksRef.current.onSelectWorld(hit.worldId)
      }
    }

    const onResize = () => {
      if (disposed || !renderer) return
      const w = host.clientWidth || window.innerWidth
      const h = Math.max(host.clientHeight || window.innerHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      renderScene()
    }

    wrapper.addEventListener('pointermove', onPointerMove, { passive: true })
    wrapper.addEventListener('pointerleave', onPointerLeaveWindow)
    host.addEventListener('pointerdown', onPointerDown)
    host.addEventListener('pointerup', onPointerUp)
    window.addEventListener('resize', onResize)

    renderScene()
    if (!reduced) rafId = requestAnimationFrame(loop)

    return () => {
      disposed = true
      cameraFlightRef.current = null
      if (rafId) cancelAnimationFrame(rafId)
      wrapper.removeEventListener('pointermove', onPointerMove)
      wrapper.removeEventListener('pointerleave', onPointerLeaveWindow)
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('resize', onResize)

      starGeom.dispose()
      starMat.dispose()
      coreRig.dispose()
      worldsRig.dispose()
      satelliteRig?.dispose()
      renderer?.dispose()
      if (renderer && renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Smooth GSAP camera flight when selecting a destination or Journey milestone
  useEffect(() => {
    const rig = cameraFlightRef.current
    if (!rig) return

    const reduced = prefersReducedMotion()
    const mobile = isMobileViewport()
    const dest = getDestinationById(activeWorld)

    let nextCamPos = OVERVIEW_CAMERA.position
    let nextTarget = OVERVIEW_CAMERA.target

    if (dest) {
      nextCamPos = [...dest.cameraPosition]
      nextTarget = [...dest.cameraTarget]

      // When inspecting Journey orbit, smoothly track camera toward focused orbital milestone
      if (activeWorld === 'journey') {
        const locals = buildJourneyNodeLocalPositions(JOURNEY_MILESTONES.length)
        const offset = locals[activeJourneyIndex] ?? [0, 0, 0]
        nextTarget = [
          dest.position[0] + offset[0] * 0.55,
          dest.position[1] + offset[1] * 0.55,
          dest.position[2] + offset[2] * 0.55,
        ]
        nextCamPos = [
          nextTarget[0] - 3.8,
          nextTarget[1] + 1.5,
          nextTarget[2] + 6.8,
        ]
      }

      // Offset focus subtly upward on mobile so bottom drawer leaves the planet visible
      if (mobile) {
        nextTarget[1] -= 1.15
        nextCamPos[2] += 1.8
      } else {
        // Shift view subtly right so planet balances neatly left of the right InformationPanel
        nextTarget[0] += 1.1
      }
    } else if (mobile) {
      nextCamPos = [0, 8.2, 33]
      nextTarget = [0, 0.2, -1]
    }

    if (reduced) {
      rig.camBase.x = nextCamPos[0]
      rig.camBase.y = nextCamPos[1]
      rig.camBase.z = nextCamPos[2]
      rig.targetBase.x = nextTarget[0]
      rig.targetBase.y = nextTarget[1]
      rig.targetBase.z = nextTarget[2]
      rig.invalidateFrame()
      return
    }

    const dur = activeWorld === 'journey' ? 0.95 : 1.15
    const tween1 = gsap.to(rig.camBase, {
      x: nextCamPos[0],
      y: nextCamPos[1],
      z: nextCamPos[2],
      duration: dur,
      ease: 'power3.inOut',
    })
    const tween2 = gsap.to(rig.targetBase, {
      x: nextTarget[0],
      y: nextTarget[1],
      z: nextTarget[2],
      duration: dur,
      ease: 'power3.inOut',
    })

    return () => {
      tween1.kill()
      tween2.kill()
    }
  }, [activeWorld, activeJourneyIndex])

  useEffect(() => {
    cameraFlightRef.current?.invalidateFrame()
  }, [repos])

  // WebGL Unavailable Graceful Observatory Fallback
  if (webglUnavailable) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#050508] editorial-grid-bg p-6">
        <div className="max-w-2xl space-y-6 text-center">
          <p className="font-mono text-[10px] tracking-[0.24em] text-[#d4a373] uppercase">
            OBSERVATORY FALLBACK MODE
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#f2efe9]">
            Debangan&apos;s Developer Universe
          </h2>
          <p className="font-sans text-sm text-[#98938a]">
            3D WebGL is unavailable on this browser context. All five interactive worlds
            remain directly accessible below.
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            {UNIVERSE_DESTINATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectWorld(d.id)}
                className={`rounded-xl border p-4 text-left transition-colors ${
                  activeWorld === d.id
                    ? 'border-[#d4a373] bg-[#d4a373]/12 text-[#f2efe9]'
                    : 'border-white/12 bg-[#0b0b10] text-[#98938a] hover:border-white/30 hover:text-[#f2efe9]'
                }`}
              >
                <span className="block font-mono text-[10px] text-[#d4a373]">
                  WORLD {d.index}
                </span>
                <span className="mt-1 block font-display text-lg font-semibold text-[#f2efe9]">
                  {d.label}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] text-[#98938a]">
                  {d.subtitle}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div ref={wrapperRef} className="relative h-full w-full overflow-hidden bg-[#050508]">
      <div
        ref={canvasHostRef}
        data-hovered-world={hoveredWorld ?? ''}
        data-cursor-label={hoveredWorld ? (hoveredWorld === 'overview' ? 'CORE' : 'INSPECT') : undefined}
        data-satellite-active={satelliteActive ? 'true' : 'false'}
        className="h-full w-full"
        aria-label="Interactive 3D universe"
      />

      {/* Screen-Projected Clickable World Markers synchronized with 3D hover state */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <button
          ref={(el) => {
            labelRefs.current.overview = el
          }}
          type="button"
          onClick={() => onSelectWorld('overview')}
          onMouseEnter={() => setHoveredWorld('overview')}
          onMouseLeave={() => setHoveredWorld(null)}
          style={{ left: 0, top: 0 }}
          className={`pointer-events-auto absolute rounded-full border px-3 py-1 font-mono text-[9.5px] tracking-[0.18em] uppercase backdrop-blur-xs transition-[background-color,border-color,color,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
            activeWorld === 'overview' || hoveredWorld === 'overview'
              ? 'border-[#d4a373]/80 bg-[#08080c]/90 text-[#e9c49a]'
              : 'border-white/15 bg-[#08080c]/70 text-[#98938a] hover:border-[#d4a373]/60 hover:text-[#f2efe9]'
          }`}
        >
          DEBANGAN CORE
        </button>

        {UNIVERSE_DESTINATIONS.map((dest) => {
          const isCurrent = activeWorld === dest.id
          const isHov = hoveredWorld === dest.id
          return (
            <button
              key={dest.id}
              ref={(el) => {
                labelRefs.current[dest.id] = el
              }}
              type="button"
              onClick={() => onSelectWorld(dest.id)}
              onMouseEnter={() => setHoveredWorld(dest.id)}
              onMouseLeave={() => setHoveredWorld(null)}
              style={{ left: 0, top: 0 }}
              className={`pointer-events-auto absolute rounded-full border px-3 py-1 font-mono text-[9.5px] tracking-[0.16em] uppercase backdrop-blur-xs transition-[background-color,border-color,color,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                isCurrent || isHov
                  ? 'border-[#d4a373] bg-[#d4a373]/25 text-[#f2efe9]'
                  : 'border-white/15 bg-[#08080c]/75 text-[#f2efe9]/85 hover:border-[#d4a373]/70'
              }`}
            >
              <span className="text-[#d4a373] mr-1.5">{dest.index}</span>
              {dest.label}
            </button>
          )
        })}
      </div>

      {/* Live 3D Raycast Hover Tooltip */}
      {hoverCaption && (
        <div className="pointer-events-none fixed left-1/2 top-16 sm:top-20 z-30 max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate rounded-full border border-[#d4a373]/40 bg-[#08080d]/90 px-4 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#e9c49a] uppercase backdrop-blur-md">
          {hoverCaption}
        </div>
      )}
    </div>
  )
}
