import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { isMobileViewport, prefersReducedMotion } from '../lib/gsap'

interface HeroAmbientCanvasProps {
  className?: string
  intensity?: number
}

/**
 * Interactive Three.js 3D architectural depth field for the Hero stage:
 * - Precision faceted icosahedron wireframe & dual orbital torus arcs on desktop
 * - Dynamic copper point light & slate directional rim lighting reacting to pointer movement
 * - Restrained spatial stardust field with scroll-depth travel
 * - Graceful WebGL try/catch fallback & IntersectionObserver pause when off-screen
 */
export const HeroAmbientCanvas: React.FC<HeroAmbientCanvasProps> = ({
  className = '',
  intensity = 1,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container || prefersReducedMotion() || isMobileViewport()) return

    let frameId = 0
    let disposed = false
    let isVisible = true
    let renderer: THREE.WebGLRenderer | null = null

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      // Graceful fallback to CSS radial atmosphere when WebGL is unavailable
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.set(0, 0, 15.5)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 1))
    container.appendChild(renderer.domElement)

    // Lighting for subtle metallic rim highlights on architectural wireframe
    const ambientLight = new THREE.AmbientLight(0xf2efe9, 0.25)
    scene.add(ambientLight)

    const copperLight = new THREE.PointLight(0xd4a373, 18 * intensity, 26, 1.5)
    copperLight.position.set(4, 2, 7)
    scene.add(copperLight)

    const slateLight = new THREE.DirectionalLight(0x6f8695, 1.15 * intensity)
    slateLight.position.set(-6, -3, 4)
    scene.add(slateLight)

    // Architectural 3D Focal Rig anchored behind right Hero composition
    const sculptureGroup = new THREE.Group()
    sculptureGroup.position.set(3.4, 0.15, -1.8)
    scene.add(sculptureGroup)

    const coreGeom = new THREE.IcosahedronGeometry(2.65, 1)
    const coreEdgesGeom = new THREE.EdgesGeometry(coreGeom)
    const coreEdgeMat = new THREE.LineBasicMaterial({
      color: 0xd4a373,
      transparent: true,
      opacity: 0.22 * intensity,
    })
    const coreWireframe = new THREE.LineSegments(coreEdgesGeom, coreEdgeMat)
    sculptureGroup.add(coreWireframe)

    const coreSolidMat = new THREE.MeshStandardMaterial({
      color: 0x101018,
      roughness: 0.42,
      metalness: 0.72,
      transparent: true,
      opacity: 0.42 * intensity,
    })
    const coreMesh = new THREE.Mesh(coreGeom, coreSolidMat)
    sculptureGroup.add(coreMesh)

    // Outer calibrated orbital rings
    const ringGeom1 = new THREE.TorusGeometry(3.85, 0.012, 12, 120)
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0xd4a373,
      transparent: true,
      opacity: 0.24 * intensity,
    })
    const ringMesh1 = new THREE.Mesh(ringGeom1, ringMat1)
    ringMesh1.rotation.set(Math.PI * 0.36, Math.PI * 0.18, 0)
    sculptureGroup.add(ringMesh1)

    const ringGeom2 = new THREE.TorusGeometry(4.55, 0.008, 8, 120)
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x6f8695,
      transparent: true,
      opacity: 0.2 * intensity,
    })
    const ringMesh2 = new THREE.Mesh(ringGeom2, ringMat2)
    ringMesh2.rotation.set(-Math.PI * 0.28, Math.PI * 0.42, 0.2)
    sculptureGroup.add(ringMesh2)

    // Subtle spatial depth particles
    const count = 210
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const amber = new THREE.Color('#d4a373')
    const bone = new THREE.Color('#f2efe9')
    const slate = new THREE.Color('#6f8695')

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const radius = 3.2 + Math.random() * 13
      const theta = Math.random() * Math.PI * 2
      positions[i3] = Math.cos(theta) * radius * 1.25
      positions[i3 + 1] = (Math.random() - 0.5) * 13
      positions[i3 + 2] = (Math.random() - 0.5) * 11 - 2

      const pick = Math.random()
      const c = pick < 0.3 ? amber : pick < 0.58 ? slate : bone
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const particleGeom = new THREE.BufferGeometry()
    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    particleGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const particleMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.34 * intensity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const particles = new THREE.Points(particleGeom, particleMat)
    scene.add(particles)

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const scrollState = { progress: 0 }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onScroll = () => {
      const heroH = Math.max(container.clientHeight, 1)
      scrollState.progress = Math.min(1.5, Math.max(0, window.scrollY / heroH))
    }
    window.addEventListener('scroll', onScroll, { passive: true })

    const onResize = () => {
      if (!container || disposed || !renderer) return
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      // Pull geometry gently center-right on narrower tablet/laptop viewports
      sculptureGroup.position.x = w < 1024 ? 1.8 : 3.4
    }
    onResize()
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()

    const renderFrame = () => {
      if (disposed || !isVisible || !renderer) {
        frameId = 0
        return
      }
      const elapsed = clock.getElapsedTime()
      pointer.x += (pointer.targetX - pointer.x) * 0.045
      pointer.y += (pointer.targetY - pointer.y) * 0.045

      // Smooth pointer-tracked camera rig + subtle scroll depth travel
      camera.position.x = pointer.x * 0.75
      camera.position.y = -pointer.y * 0.45 - scrollState.progress * 0.9
      camera.position.z = 15.5 - scrollState.progress * 2.2
      camera.lookAt(0.4, -scrollState.progress * 0.4, 0)

      // Dynamic copper key light follows cursor depth gently
      copperLight.position.x = 3.5 + pointer.x * 3.8
      copperLight.position.y = 1.5 - pointer.y * 2.8

      // Measured architectural sculpture drift (never dizzying)
      sculptureGroup.rotation.y = elapsed * 0.08 + pointer.x * 0.22
      sculptureGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.08 - pointer.y * 0.16
      ringMesh1.rotation.z = elapsed * 0.06
      ringMesh2.rotation.z = -elapsed * 0.045

      particles.rotation.y = elapsed * 0.018 + pointer.x * 0.08
      particles.rotation.x = -pointer.y * 0.06

      renderer.render(scene, camera)
      frameId = requestAnimationFrame(renderFrame)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible && !frameId && !disposed) {
          clock.getDelta()
          frameId = requestAnimationFrame(renderFrame)
        }
      },
      { threshold: 0.01 }
    )
    observer.observe(container)

    frameId = requestAnimationFrame(renderFrame)

    return () => {
      disposed = true
      if (frameId) cancelAnimationFrame(frameId)
      observer.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)

      coreGeom.dispose()
      coreEdgesGeom.dispose()
      coreEdgeMat.dispose()
      coreSolidMat.dispose()
      ringGeom1.dispose()
      ringMat1.dispose()
      ringGeom2.dispose()
      ringMat2.dispose()
      particleGeom.dispose()
      particleMat.dispose()
      renderer?.dispose()
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [intensity])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    />
  )
}
