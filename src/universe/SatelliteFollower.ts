import * as THREE from 'three'

export interface ObservatorySatelliteRig {
  group: THREE.Group
  trail: THREE.Line
  setTargetWorldPoint: (point: THREE.Vector3) => void
  setVisible: (visible: boolean) => void
  update: (delta: number, elapsed: number) => void
  dispose: () => void
}

const TRAIL_SEGMENTS = 20

/**
 * Compact architectural observatory satellite that smoothly glides behind the
 * pointer through 3D world space, gently casting warm copper light onto nearby objects
 * with a short, fading telemetry trail. Desktop fine-pointer only.
 */
export function createObservatorySatellite(): ObservatorySatelliteRig {
  const craftGroup = new THREE.Group()
  craftGroup.name = 'observatory-satellite'
  craftGroup.visible = false

  // Compact obsidian & copper body prism
  const bodyGeom = new THREE.OctahedronGeometry(0.18, 0)
  bodyGeom.scale(0.85, 0.65, 1.55)
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x161722,
    metalness: 0.82,
    roughness: 0.24,
    emissive: 0xd4a373,
    emissiveIntensity: 0.32,
  })
  const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat)
  craftGroup.add(bodyMesh)

  // Slender lateral stabilizer / solar fins with fine copper wireframe rim
  const wingGeom = new THREE.BoxGeometry(0.72, 0.016, 0.22)
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x202634,
    metalness: 0.65,
    roughness: 0.3,
    emissive: 0x6f8695,
    emissiveIntensity: 0.18,
  })
  const wings = new THREE.Mesh(wingGeom, wingMat)
  craftGroup.add(wings)

  const wingEdgeGeom = new THREE.EdgesGeometry(wingGeom)
  const wingEdgeMat = new THREE.LineBasicMaterial({
    color: 0xd4a373,
    transparent: true,
    opacity: 0.55,
  })
  wings.add(new THREE.LineSegments(wingEdgeGeom, wingEdgeMat))

  // Compact forward sensor beacon + short antenna
  const beaconGeom = new THREE.SphereGeometry(0.055, 10, 10)
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0xe9c49a,
  })
  const beacon = new THREE.Mesh(beaconGeom, beaconMat)
  beacon.position.set(0, 0, 0.27)
  craftGroup.add(beacon)

  const mastGeom = new THREE.CylinderGeometry(0.008, 0.012, 0.2, 6)
  const mastMat = new THREE.MeshBasicMaterial({ color: 0x98938a })
  const mast = new THREE.Mesh(mastGeom, mastMat)
  mast.position.set(0, 0.14, -0.04)
  craftGroup.add(mast)

  // Subtle warm copper point light that softly skims nearby worlds
  const craftLight = new THREE.PointLight(0xd4a373, 4.2, 8.5, 1.5)
  craftLight.position.set(0, 0, 0.15)
  craftGroup.add(craftLight)

  // Fading telemetry trail with vertex alpha-gradient baked into RGB
  const trailPositions = new Float32Array(TRAIL_SEGMENTS * 3)
  const trailColors = new Float32Array(TRAIL_SEGMENTS * 3)
  const amber = new THREE.Color(0xd4a373)

  for (let i = 0; i < TRAIL_SEGMENTS; i++) {
    const t = 1 - i / (TRAIL_SEGMENTS - 1)
    const fade = t * t * 0.48
    trailColors[i * 3] = amber.r * fade
    trailColors[i * 3 + 1] = amber.g * fade
    trailColors[i * 3 + 2] = amber.b * fade
  }

  const trailGeom = new THREE.BufferGeometry()
  trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3))
  trailGeom.setAttribute('color', new THREE.BufferAttribute(trailColors, 3))

  const trailMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const trail = new THREE.Line(trailGeom, trailMat)
  trail.frustumCulled = false
  trail.visible = false

  const targetPos = new THREE.Vector3(0, 1.5, 8)
  const prevPos = new THREE.Vector3(0, 1.5, 8)
  const velocity = new THREE.Vector3()
  const lookTarget = new THREE.Vector3()
  let initialized = false
  let active = false

  const resetTrailAt = (pos: THREE.Vector3) => {
    for (let i = 0; i < TRAIL_SEGMENTS; i++) {
      trailPositions[i * 3] = pos.x
      trailPositions[i * 3 + 1] = pos.y
      trailPositions[i * 3 + 2] = pos.z
    }
    trailGeom.attributes.position.needsUpdate = true
  }

  return {
    group: craftGroup,
    trail,
    setTargetWorldPoint: (point) => {
      targetPos.copy(point)
      if (!initialized) {
        craftGroup.position.copy(point)
        prevPos.copy(point)
        resetTrailAt(point)
        initialized = true
      }
    },
    setVisible: (visible) => {
      active = visible
      craftGroup.visible = visible
      trail.visible = visible
    },
    update: (delta, elapsed) => {
      if (!active || !initialized) return

      // Frame-rate independent damped glide toward offset cursor world point
      const dt = Math.min(delta, 0.05)
      const followRate = 1 - Math.exp(-5.6 * dt)

      prevPos.copy(craftGroup.position)
      craftGroup.position.lerp(targetPos, followRate)
      velocity.subVectors(craftGroup.position, prevPos)

      const speed = velocity.length()
      if (speed > 0.002) {
        lookTarget.copy(craftGroup.position).add(velocity)
        craftGroup.lookAt(lookTarget)
        // Restrained bank roll into turns
        craftGroup.rotateZ(THREE.MathUtils.clamp(-velocity.x * 2.2, -0.42, 0.42))
      }

      // Subtle idle micro-poise & beacon pulse
      craftGroup.position.y += Math.sin(elapsed * 2.4) * 0.0035
      const beaconPulse = 0.75 + Math.sin(elapsed * 4.2) * 0.25
      beacon.scale.setScalar(beaconPulse)
      craftLight.intensity = 3.8 + beaconPulse * 1.4

      // Shift trail ring buffer (zero allocations)
      for (let i = TRAIL_SEGMENTS - 1; i > 0; i--) {
        trailPositions[i * 3] = trailPositions[(i - 1) * 3]
        trailPositions[i * 3 + 1] = trailPositions[(i - 1) * 3 + 1]
        trailPositions[i * 3 + 2] = trailPositions[(i - 1) * 3 + 2]
      }
      trailPositions[0] = craftGroup.position.x
      trailPositions[1] = craftGroup.position.y
      trailPositions[2] = craftGroup.position.z
      trailGeom.attributes.position.needsUpdate = true
    },
    dispose: () => {
      bodyGeom.dispose()
      bodyMat.dispose()
      wingGeom.dispose()
      wingMat.dispose()
      wingEdgeGeom.dispose()
      wingEdgeMat.dispose()
      beaconGeom.dispose()
      beaconMat.dispose()
      mastGeom.dispose()
      mastMat.dispose()
      trailGeom.dispose()
      trailMat.dispose()
    },
  }
}
