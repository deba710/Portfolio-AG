import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { isMobileViewport, prefersReducedMotion } from '../lib/gsap'

interface HeroAmbientCanvasProps {
  className?: string
  intensity?: number
}

/**
 * Restrained Three.js volumetric particle & vortex-drift field.
 * Adds spatial depth behind typography without overpowering readability.
 * Automatically skips rendering under reduced motion or small mobile viewports.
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

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      52,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    )
    camera.position.z = 16

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(container.clientWidth, container.clientHeight)
    container.appendChild(renderer.domElement)

    const count = 420
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const speeds = new Float32Array(count)

    const amber = new THREE.Color('#d4a373')
    const bone = new THREE.Color('#f2efe9')
    const slate = new THREE.Color('#6f8695')

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const radius = 2 + Math.random() * 14
      const theta = Math.random() * Math.PI * 2
      positions[i3] = Math.cos(theta) * radius * 1.2
      positions[i3 + 1] = (Math.random() - 0.5) * 14
      positions[i3 + 2] = (Math.random() - 0.5) * 10
      speeds[i] = 0.15 + Math.random() * 0.45

      const pick = Math.random()
      const c = pick < 0.28 ? amber : pick < 0.55 ? slate : bone
      colors[i3] = c.r
      colors[i3 + 1] = c.g
      colors[i3 + 2] = c.b
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.48 * intensity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 1.4
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 1.0
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const onResize = () => {
      if (!container || disposed) return
      const w = container.clientWidth
      const h = Math.max(container.clientHeight, 1)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    const clock = new THREE.Clock()
    const animate = () => {
      if (disposed) return
      const elapsed = clock.getElapsedTime()
      pointer.x += (pointer.targetX - pointer.x) * 0.04
      pointer.y += (pointer.targetY - pointer.y) * 0.04

      points.rotation.y = elapsed * 0.025 + pointer.x * 0.14
      points.rotation.x = Math.sin(elapsed * 0.15) * 0.04 - pointer.y * 0.12
      points.rotation.z = elapsed * 0.012

      renderer.render(scene, camera)
      frameId = requestAnimationFrame(animate)
    }

    frameId = requestAnimationFrame(animate)

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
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
