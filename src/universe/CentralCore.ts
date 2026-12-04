import * as THREE from 'three'

export interface CentralCoreRig {
  group: THREE.Group
  hitMesh: THREE.Mesh
  ringOuter: THREE.Mesh
  ringInner: THREE.Mesh
  innerPoly: THREE.Mesh
  coreLight: THREE.PointLight
  update: (
    delta: number,
    elapsed: number,
    active: boolean,
    hovered: boolean,
    proximity: number
  ) => void
  dispose: () => void
}

/**
 * Central Observatory Core representing Debangan Bera:
 * Obsidian-faceted metallic core enclosed by calibrated copper orbital rings
 * and an architectural meridian cage that physically illuminates and pulses
 * as the pointer approaches or hovers.
 */
export function createCentralCore(reducedSegments: boolean): CentralCoreRig {
  const group = new THREE.Group()
  group.name = 'central-core'

  const coreGeom = new THREE.IcosahedronGeometry(1.45, reducedSegments ? 0 : 1)
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x101017,
    metalness: 0.78,
    roughness: 0.3,
    emissive: 0xd4a373,
    emissiveIntensity: 0.16,
  })
  const innerPoly = new THREE.Mesh(coreGeom, coreMat)
  group.add(innerPoly)

  const wireGeom = new THREE.EdgesGeometry(coreGeom)
  const wireMat = new THREE.LineBasicMaterial({
    color: 0xd4a373,
    transparent: true,
    opacity: 0.44,
  })
  const wireframe = new THREE.LineSegments(wireGeom, wireMat)
  wireframe.scale.setScalar(1.12)
  group.add(wireframe)

  const ringInnerGeom = new THREE.TorusGeometry(2.35, 0.024, 12, reducedSegments ? 48 : 96)
  const ringInnerMat = new THREE.MeshBasicMaterial({
    color: 0xe9c49a,
    transparent: true,
    opacity: 0.44,
  })
  const ringInner = new THREE.Mesh(ringInnerGeom, ringInnerMat)
  ringInner.rotation.set(Math.PI * 0.35, Math.PI * 0.14, 0)
  group.add(ringInner)

  const ringOuterGeom = new THREE.TorusGeometry(3.2, 0.017, 10, reducedSegments ? 48 : 96)
  const ringOuterMat = new THREE.MeshBasicMaterial({
    color: 0x6f8695,
    transparent: true,
    opacity: 0.3,
  })
  const ringOuter = new THREE.Mesh(ringOuterGeom, ringOuterMat)
  ringOuter.rotation.set(-Math.PI * 0.3, Math.PI * 0.38, 0.2)
  group.add(ringOuter)

  // Invisible hit sphere for comfortable raycasting on Central Core
  const hitGeom = new THREE.SphereGeometry(2.55, 12, 12)
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })
  const hitMesh = new THREE.Mesh(hitGeom, hitMat)
  hitMesh.userData = { targetType: 'world', worldId: 'overview' }
  group.add(hitMesh)

  const coreLight = new THREE.PointLight(0xd4a373, 12, 24, 1.35)
  coreLight.position.set(0, 0, 0)
  group.add(coreLight)

  let responseLevel = 0
  let coreSpin = 0
  let innerRingSpin = 0
  let outerRingSpin = 0

  return {
    group,
    hitMesh,
    ringOuter,
    ringInner,
    innerPoly,
    coreLight,
    update: (delta, elapsed, active, hovered, proximity) => {
      const targetLevel = hovered
        ? 1
        : Math.max(active ? 0.28 : 0, THREE.MathUtils.clamp(proximity, 0, 1) * 0.65)
      responseLevel = THREE.MathUtils.lerp(responseLevel, targetLevel, 0.09)

      const dt = Math.min(delta, 0.05)
      coreSpin += dt * (0.14 + responseLevel * 0.28)
      innerRingSpin += dt * (0.18 + responseLevel * 0.42)
      outerRingSpin -= dt * (0.11 + responseLevel * 0.24)

      innerPoly.rotation.y = coreSpin
      wireframe.rotation.y = coreSpin
      ringInner.rotation.z = innerRingSpin
      ringOuter.rotation.z = outerRingSpin

      // Subtle scale lift + orbital ring breathing pulse on approach/hover
      const targetGroupScale = 1 + responseLevel * 0.14
      group.scale.setScalar(
        THREE.MathUtils.lerp(group.scale.x, targetGroupScale, 0.1)
      )

      const ringPulse = 1 + responseLevel * 0.06 + Math.sin(elapsed * 2.4) * 0.025 * responseLevel
      ringInner.scale.setScalar(ringPulse)
      ringOuter.scale.setScalar(1 + responseLevel * 0.045)

      coreMat.emissiveIntensity = 0.16 + responseLevel * 0.46
      coreLight.intensity = 12 + responseLevel * 15
      wireMat.opacity = 0.44 + responseLevel * 0.44
      ringInnerMat.opacity = 0.44 + responseLevel * 0.42
      ringOuterMat.opacity = 0.3 + responseLevel * 0.34
    },
    dispose: () => {
      coreGeom.dispose()
      coreMat.dispose()
      wireGeom.dispose()
      wireMat.dispose()
      ringInnerGeom.dispose()
      ringInnerMat.dispose()
      ringOuterGeom.dispose()
      ringOuterMat.dispose()
      hitGeom.dispose()
      hitMat.dispose()
    },
  }
}
