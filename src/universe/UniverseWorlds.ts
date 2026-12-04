import * as THREE from 'three'
import {
  buildJourneyNodeLocalPositions,
  buildSkillConstellationNodes,
  UNIVERSE_DESTINATIONS,
  type UniverseWorldId,
} from './universeConfig'
import { JOURNEY_MILESTONES } from '../data/portfolio'
import type { ObservatoryRepo } from '../data/projects'

const MAX_PROJECT_MONOLITHS = 6

export interface InteractiveObjectRecord {
  mesh: THREE.Object3D
  worldId: Exclude<UniverseWorldId, 'overview'>
}

export interface UniverseWorldsUpdateState {
  delta: number
  elapsed: number
  activeWorld: UniverseWorldId
  hoveredWorld: UniverseWorldId | null
  activeSkillId: string
  hoveredSkillId: string | null
  repos: ObservatoryRepo[]
  activeProjectIndex: number
  hoveredProjectIndex: number | null
  activeJourneyIndex: number
  hoveredJourneyIndex: number | null
}

export interface UniverseWorldsRig {
  group: THREE.Group
  worldAnchors: Map<Exclude<UniverseWorldId, 'overview'>, THREE.Group>
  raycastTargets: THREE.Object3D[]
  skillNodeMeshes: Map<string, THREE.Mesh>
  projectSlotMeshes: THREE.Mesh[]
  journeyMarkerMeshes: Map<string, THREE.Mesh>
  update: (state: UniverseWorldsUpdateState) => void
  dispose: () => void
}

/**
 * Constructs all five distinct interactive destinations:
 * 01 About, 02 Skills Constellation, 03 Project Monoliths, 04 Journey Orbit, 05 Contact Gateway.
 * Each destination features smooth eased brightness, scale, ring, and sub-node hover states.
 */
export function createFiveWorlds(reducedDetail: boolean): UniverseWorldsRig {
  const group = new THREE.Group()
  group.name = 'five-worlds'

  const worldAnchors = new Map<Exclude<UniverseWorldId, 'overview'>, THREE.Group>()
  const raycastTargets: THREE.Object3D[] = []
  const skillNodeMeshes = new Map<string, THREE.Mesh>()
  const projectSlotMeshes: THREE.Mesh[] = []
  const projectEdgeMats: THREE.LineBasicMaterial[] = []
  const journeyMarkerMeshes = new Map<string, THREE.Mesh>()
  const disposables: Array<{ dispose: () => void }> = []

  const seg = reducedDetail ? 16 : 32
  const worldHitGeom = new THREE.SphereGeometry(3.25, 12, 12)
  disposables.push(worldHitGeom)
  const hitMat = new THREE.MeshBasicMaterial({ visible: false })
  disposables.push(hitMat)

  // Shared orbital tether ring connecting all destinations loosely in observatory space
  const trackGeom = new THREE.TorusGeometry(13.8, 0.018, 8, reducedDetail ? 64 : 140)
  const trackMat = new THREE.MeshBasicMaterial({
    color: 0x6f8695,
    transparent: true,
    opacity: 0.16,
  })
  const orbitalTrack = new THREE.Mesh(trackGeom, trackMat)
  orbitalTrack.rotation.x = Math.PI * 0.48
  group.add(orbitalTrack)
  disposables.push(trackGeom, trackMat)

  // --- WORLD 01: ABOUT ---
  const aboutSpec = UNIVERSE_DESTINATIONS[0]
  const aboutGroup = new THREE.Group()
  aboutGroup.position.set(...aboutSpec.position)

  const aboutPlanetGeom = new THREE.SphereGeometry(1.65, seg, seg)
  const aboutPlanetMat = new THREE.MeshStandardMaterial({
    color: 0x16141a,
    metalness: 0.45,
    roughness: 0.4,
    emissive: aboutSpec.accentHex,
    emissiveIntensity: 0.16,
  })
  const aboutPlanet = new THREE.Mesh(aboutPlanetGeom, aboutPlanetMat)
  aboutGroup.add(aboutPlanet)

  const aboutAtmosGeom = new THREE.SphereGeometry(1.94, seg, seg)
  const aboutAtmosMat = new THREE.MeshBasicMaterial({
    color: aboutSpec.accentHex,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  })
  const aboutAtmos = new THREE.Mesh(aboutAtmosGeom, aboutAtmosMat)
  aboutGroup.add(aboutAtmos)

  const aboutRingGeom = new THREE.TorusGeometry(2.5, 0.026, 10, reducedDetail ? 36 : 72)
  const aboutRingMat = new THREE.MeshBasicMaterial({
    color: aboutSpec.accentHex,
    transparent: true,
    opacity: 0.44,
  })
  const aboutRing = new THREE.Mesh(aboutRingGeom, aboutRingMat)
  aboutRing.rotation.set(Math.PI * 0.4, 0.35, 0)
  aboutGroup.add(aboutRing)

  const aboutHit = new THREE.Mesh(worldHitGeom, hitMat)
  aboutHit.userData = { targetType: 'world', worldId: 'about' }
  aboutGroup.add(aboutHit)

  group.add(aboutGroup)
  worldAnchors.set('about', aboutGroup)
  raycastTargets.push(aboutHit)
  disposables.push(
    aboutPlanetGeom,
    aboutPlanetMat,
    aboutAtmosGeom,
    aboutAtmosMat,
    aboutRingGeom,
    aboutRingMat
  )

  // --- WORLD 02: SKILLS CONSTELLATION (13 real technology nodes) ---
  const skillsSpec = UNIVERSE_DESTINATIONS[1]
  const skillsGroup = new THREE.Group()
  skillsGroup.position.set(...skillsSpec.position)

  const skillHubGeom = new THREE.OctahedronGeometry(0.68, 0)
  const skillHubMat = new THREE.MeshStandardMaterial({
    color: 0x18161f,
    metalness: 0.72,
    roughness: 0.28,
    emissive: skillsSpec.accentHex,
    emissiveIntensity: 0.25,
  })
  const skillHub = new THREE.Mesh(skillHubGeom, skillHubMat)
  skillsGroup.add(skillHub)

  const skillHaloGeom = new THREE.TorusGeometry(2.85, 0.017, 8, reducedDetail ? 40 : 80)
  const skillHaloMat = new THREE.MeshBasicMaterial({
    color: skillsSpec.accentHex,
    transparent: true,
    opacity: 0.22,
  })
  const skillHalo = new THREE.Mesh(skillHaloGeom, skillHaloMat)
  skillHalo.rotation.set(Math.PI * 0.42, -0.3, 0)
  skillsGroup.add(skillHalo)

  const skillNodes = buildSkillConstellationNodes()
  const filamentPositions: number[] = []
  const nodeSphereGeom = new THREE.SphereGeometry(0.24, 14, 14)
  disposables.push(skillHubGeom, skillHubMat, skillHaloGeom, skillHaloMat, nodeSphereGeom)

  skillNodes.forEach(({ skill, localPosition }) => {
    filamentPositions.push(0, 0, 0, ...localPosition)
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xf2efe9,
      metalness: 0.42,
      roughness: 0.32,
      emissive: skillsSpec.accentHex,
      emissiveIntensity: 0.24,
    })
    const nodeMesh = new THREE.Mesh(nodeSphereGeom, nodeMat)
    nodeMesh.position.set(...localPosition)
    nodeMesh.userData = { targetType: 'skillNode', worldId: 'skills', skillId: skill.id }
    skillsGroup.add(nodeMesh)
    skillNodeMeshes.set(skill.id, nodeMesh)
    raycastTargets.push(nodeMesh)
    disposables.push(nodeMat)
  })

  const filamentGeom = new THREE.BufferGeometry()
  filamentGeom.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(filamentPositions, 3)
  )
  const filamentMat = new THREE.LineBasicMaterial({
    color: 0xd4a373,
    transparent: true,
    opacity: 0.3,
  })
  const filaments = new THREE.LineSegments(filamentGeom, filamentMat)
  skillsGroup.add(filaments)

  const skillsHit = new THREE.Mesh(worldHitGeom, hitMat)
  skillsHit.userData = { targetType: 'world', worldId: 'skills' }
  skillsGroup.add(skillsHit)

  group.add(skillsGroup)
  worldAnchors.set('skills', skillsGroup)
  raycastTargets.push(skillsHit)
  disposables.push(filamentGeom, filamentMat)

  // --- WORLD 03: BUILD OBSERVATORY (Dynamic monolith pool synced with live/fallback GitHub repos) ---
  const projectsSpec = UNIVERSE_DESTINATIONS[2]
  const projectsGroup = new THREE.Group()
  projectsGroup.position.set(...projectsSpec.position)

  const projPlatformGeom = new THREE.TorusGeometry(2.65, 0.024, 8, reducedDetail ? 36 : 72)
  const projPlatformMat = new THREE.MeshBasicMaterial({
    color: projectsSpec.accentHex,
    transparent: true,
    opacity: 0.35,
  })
  const projPlatform = new THREE.Mesh(projPlatformGeom, projPlatformMat)
  projPlatform.rotation.x = Math.PI * 0.5
  projPlatform.position.y = -0.85
  projectsGroup.add(projPlatform)
  disposables.push(projPlatformGeom, projPlatformMat)

  for (let idx = 0; idx < MAX_PROJECT_MONOLITHS; idx++) {
    const isLead = idx === 0
    const boxGeom = isLead
      ? new THREE.BoxGeometry(1.15, 1.75, 0.42)
      : new THREE.BoxGeometry(0.85, 1.25, 0.34)
    const boxMat = new THREE.MeshStandardMaterial({
      color: 0x12131b,
      metalness: 0.65,
      roughness: 0.3,
      emissive: projectsSpec.accentHex,
      emissiveIntensity: 0.16,
    })
    const mesh = new THREE.Mesh(boxGeom, boxMat)
    mesh.userData = {
      targetType: 'projectSlot',
      worldId: 'projects',
      projectIndex: idx,
    }

    const edgeGeom = new THREE.EdgesGeometry(boxGeom)
    const edgeMat = new THREE.LineBasicMaterial({
      color: isLead ? 0xd4a373 : 0x8da1ad,
      transparent: true,
      opacity: 0.58,
    })
    projectEdgeMats.push(edgeMat)
    mesh.add(new THREE.LineSegments(edgeGeom, edgeMat))

    projectsGroup.add(mesh)
    projectSlotMeshes.push(mesh)
    raycastTargets.push(mesh)
    disposables.push(boxGeom, boxMat, edgeGeom, edgeMat)
  }

  const projectsHit = new THREE.Mesh(worldHitGeom, hitMat)
  projectsHit.userData = { targetType: 'world', worldId: 'projects' }
  projectsGroup.add(projectsHit)

  group.add(projectsGroup)
  worldAnchors.set('projects', projectsGroup)
  raycastTargets.push(projectsHit)

  // --- WORLD 04: JOURNEY ORBIT (5 orbital timeline milestones) ---
  const journeySpec = UNIVERSE_DESTINATIONS[3]
  const journeyGroup = new THREE.Group()
  journeyGroup.position.set(...journeySpec.position)

  const milestonePositions = buildJourneyNodeLocalPositions(JOURNEY_MILESTONES.length)
  const curve = new THREE.CatmullRomCurve3(
    milestonePositions.map((p) => new THREE.Vector3(...p))
  )
  const arcGeom = new THREE.TubeGeometry(curve, reducedDetail ? 24 : 48, 0.026, 8, false)
  const arcMat = new THREE.MeshBasicMaterial({
    color: journeySpec.accentHex,
    transparent: true,
    opacity: 0.52,
  })
  const journeyArc = new THREE.Mesh(arcGeom, arcMat)
  journeyGroup.add(journeyArc)

  const milestoneSphereGeom = new THREE.SphereGeometry(0.32, 16, 16)
  disposables.push(arcGeom, arcMat, milestoneSphereGeom)

  JOURNEY_MILESTONES.forEach((milestone, idx) => {
    const mMat = new THREE.MeshStandardMaterial({
      color: 0xf2efe9,
      metalness: 0.5,
      roughness: 0.28,
      emissive: journeySpec.accentHex,
      emissiveIntensity: idx === 0 ? 0.55 : 0.18,
    })
    const mesh = new THREE.Mesh(milestoneSphereGeom, mMat)
    mesh.position.set(...milestonePositions[idx])
    mesh.userData = {
      targetType: 'journeyMilestone',
      worldId: 'journey',
      journeyIndex: idx,
    }
    journeyGroup.add(mesh)
    journeyMarkerMeshes.set(milestone.id, mesh)
    raycastTargets.push(mesh)
    disposables.push(mMat)
  })

  const journeyHit = new THREE.Mesh(worldHitGeom, hitMat)
  journeyHit.userData = { targetType: 'world', worldId: 'journey' }
  journeyGroup.add(journeyHit)

  group.add(journeyGroup)
  worldAnchors.set('journey', journeyGroup)
  raycastTargets.push(journeyHit)

  // --- WORLD 05: CONTACT GATEWAY ---
  const contactSpec = UNIVERSE_DESTINATIONS[4]
  const contactGroup = new THREE.Group()
  contactGroup.position.set(...contactSpec.position)

  const portalOuterGeom = new THREE.TorusGeometry(2.15, 0.065, 12, reducedDetail ? 40 : 84)
  const portalOuterMat = new THREE.MeshStandardMaterial({
    color: 0x181a24,
    metalness: 0.82,
    roughness: 0.24,
    emissive: 0xd4a373,
    emissiveIntensity: 0.28,
  })
  const portalOuter = new THREE.Mesh(portalOuterGeom, portalOuterMat)
  contactGroup.add(portalOuter)

  const portalInnerGeom = new THREE.TorusGeometry(1.55, 0.034, 10, reducedDetail ? 36 : 72)
  const portalInnerMat = new THREE.MeshBasicMaterial({
    color: contactSpec.accentHex,
    transparent: true,
    opacity: 0.62,
  })
  const portalInner = new THREE.Mesh(portalInnerGeom, portalInnerMat)
  contactGroup.add(portalInner)

  const portalDiscGeom = new THREE.CircleGeometry(1.48, seg)
  const portalDiscMat = new THREE.MeshBasicMaterial({
    color: 0x0d1018,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  })
  const portalDisc = new THREE.Mesh(portalDiscGeom, portalDiscMat)
  contactGroup.add(portalDisc)

  const contactHit = new THREE.Mesh(worldHitGeom, hitMat)
  contactHit.userData = { targetType: 'world', worldId: 'contact' }
  contactGroup.add(contactHit)

  group.add(contactGroup)
  worldAnchors.set('contact', contactGroup)
  raycastTargets.push(contactHit)
  disposables.push(
    portalOuterGeom,
    portalOuterMat,
    portalInnerGeom,
    portalInnerMat,
    portalDiscGeom,
    portalDiscMat
  )

  // Smooth interpolation state & phase accumulators (zero GC overhead)
  const mix = {
    about: 0,
    skills: 0,
    projects: 0,
    journey: 0,
    contact: 0,
  }
  const phase = {
    aboutSpin: 0,
    aboutRingSpin: 0,
    skillsHaloSpin: 0,
    portalSpin: 0,
  }

  return {
    group,
    worldAnchors,
    raycastTargets,
    skillNodeMeshes,
    projectSlotMeshes,
    journeyMarkerMeshes,
    update: ({
      delta,
      elapsed,
      activeWorld,
      hoveredWorld,
      activeSkillId,
      hoveredSkillId,
      repos,
      activeProjectIndex,
      hoveredProjectIndex,
      activeJourneyIndex,
      hoveredJourneyIndex,
    }) => {
      const dt = Math.min(delta, 0.05)
      const isAnyPlanetHovered =
        hoveredWorld !== null && hoveredWorld !== 'overview'

      const getWorldMixTarget = (id: Exclude<UniverseWorldId, 'overview'>) => {
        if (hoveredWorld === id) return 1
        if (activeWorld === id) return 0.72
        return isAnyPlanetHovered ? -0.18 : 0
      }

      mix.about = THREE.MathUtils.lerp(mix.about, getWorldMixTarget('about'), 0.09)
      mix.skills = THREE.MathUtils.lerp(mix.skills, getWorldMixTarget('skills'), 0.09)
      mix.projects = THREE.MathUtils.lerp(mix.projects, getWorldMixTarget('projects'), 0.09)
      mix.journey = THREE.MathUtils.lerp(mix.journey, getWorldMixTarget('journey'), 0.09)
      mix.contact = THREE.MathUtils.lerp(mix.contact, getWorldMixTarget('contact'), 0.09)

      // World 01: About
      const aPos = Math.max(0, mix.about)
      phase.aboutSpin += dt * (0.18 + aPos * 0.25)
      phase.aboutRingSpin += dt * (0.14 + aPos * 0.36)
      aboutPlanet.rotation.y = phase.aboutSpin
      aboutAtmos.rotation.y = -phase.aboutSpin * 0.55
      aboutRing.rotation.z = phase.aboutRingSpin
      aboutRing.scale.setScalar(1 + aPos * 0.1)
      aboutGroup.scale.setScalar(1 + mix.about * 0.14)
      aboutPlanetMat.emissiveIntensity = 0.16 + aPos * 0.44
      aboutAtmosMat.opacity = Math.max(0.07, 0.12 + mix.about * 0.24)
      aboutRingMat.opacity = Math.max(0.26, 0.44 + mix.about * 0.44)

      // World 02: Skills Constellation
      const sPos = Math.max(0, mix.skills)
      phase.skillsHaloSpin -= dt * (0.12 + sPos * 0.3)
      skillHub.rotation.y = elapsed * 0.25 + sPos * 0.6
      skillHalo.rotation.z = phase.skillsHaloSpin
      skillHalo.scale.setScalar(1 + sPos * 0.08)
      skillsGroup.rotation.y = Math.sin(elapsed * 0.14) * 0.16
      skillsGroup.scale.setScalar(1 + mix.skills * 0.12)
      skillHubMat.emissiveIntensity = 0.24 + sPos * 0.5
      skillHaloMat.opacity = Math.max(0.14, 0.22 + mix.skills * 0.42)
      filamentMat.opacity = Math.max(0.18, 0.3 + mix.skills * 0.38)

      skillNodeMeshes.forEach((mesh, id) => {
        const isNodeHovered = id === hoveredSkillId
        const isFocus = id === activeSkillId
        const targetScale = isNodeHovered ? 1.72 : isFocus ? 1.48 : 1 + sPos * 0.12
        mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.14))
        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = isNodeHovered ? 1.1 : isFocus ? 0.85 : 0.22 + sPos * 0.22
      })

      // World 03: Build Observatory Monoliths synced with real GitHub/local repos
      const pPos = Math.max(0, mix.projects)
      projectsGroup.scale.setScalar(1 + mix.projects * 0.11)
      projPlatformMat.opacity = Math.max(0.2, 0.35 + mix.projects * 0.42)
      projPlatform.scale.setScalar(1 + pPos * 0.08)

      const visibleRepoCount = Math.min(repos.length, MAX_PROJECT_MONOLITHS)
      const hasFeaturedLead = visibleRepoCount > 0 && repos[0].isFeatured

      projectSlotMeshes.forEach((mesh, idx) => {
        if (idx >= visibleRepoCount) {
          mesh.visible = false
          return
        }
        mesh.visible = true
        const repo = repos[idx]
        const isMonolithHovered = idx === hoveredProjectIndex
        const isSel = idx === activeProjectIndex && activeWorld === 'projects'
        const isFeatured = repo.isFeatured

        // Arrange monoliths cleanly for 1, 2, 3+ repositories
        let targetX = 0
        let targetZ = 0
        let targetRotY = 0
        if (visibleRepoCount === 1) {
          targetX = 0
          targetZ = 0
        } else if (hasFeaturedLead) {
          if (idx === 0) {
            targetX = 0
            targetZ = 0
          } else {
            const subCount = visibleRepoCount - 1
            const angle = ((idx - 1) / subCount) * Math.PI * 2 + 0.45
            const rad = 1.95
            targetX = Math.cos(angle) * rad
            targetZ = Math.sin(angle) * rad * 0.85
            targetRotY = -angle * 0.45
          }
        } else {
          const angle = (idx / visibleRepoCount) * Math.PI * 2 + 0.4
          const rad = visibleRepoCount === 2 ? 1.45 : 1.85
          targetX = Math.cos(angle) * rad
          targetZ = Math.sin(angle) * rad * 0.85
          targetRotY = -angle * 0.45
        }

        const lift = isMonolithHovered ? 0.22 : isSel ? 0.12 : pPos * 0.08
        const baseY = isFeatured ? 0.15 : -0.1
        const targetY = baseY + lift + Math.sin(elapsed * 0.85 + idx) * 0.08

        mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, targetX, 0.12)
        mesh.position.z = THREE.MathUtils.lerp(mesh.position.z, targetZ, 0.12)
        mesh.position.y += (targetY - mesh.position.y) * 0.1
        mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, targetRotY, 0.12)

        const targetScale = isMonolithHovered ? 1.24 : isSel ? 1.15 : 1
        mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.12))

        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.emissive.setHex(isFeatured ? 0xd4a373 : projectsSpec.accentHex)
        mat.emissiveIntensity = isMonolithHovered
          ? 0.72
          : isSel
            ? 0.52
            : (isFeatured ? 0.28 : 0.14) + pPos * 0.18
        const edgeMat = projectEdgeMats[idx]
        if (edgeMat) {
          edgeMat.color.setHex(isFeatured ? 0xd4a373 : 0x8da1ad)
          edgeMat.opacity = isMonolithHovered ? 0.98 : Math.max(0.35, 0.58 + mix.projects * 0.35)
        }
      })

      // World 04: Journey Orbit
      const jPos = Math.max(0, mix.journey)
      journeyGroup.scale.setScalar(1 + mix.journey * 0.11)
      arcMat.opacity = Math.max(0.3, 0.52 + mix.journey * 0.4)
      JOURNEY_MILESTONES.forEach((milestone, idx) => {
        const mesh = journeyMarkerMeshes.get(milestone.id)
        if (!mesh) return
        const isMarkerHovered = idx === hoveredJourneyIndex
        const isSel = idx === activeJourneyIndex
        const targetScale = isMarkerHovered ? 1.58 : isSel ? 1.4 : 1 + jPos * 0.14
        mesh.scale.setScalar(THREE.MathUtils.lerp(mesh.scale.x, targetScale, 0.13))
        const mat = mesh.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = isMarkerHovered ? 1.15 : isSel ? 0.9 : 0.2 + jPos * 0.2
      })

      // World 05: Contact Gateway
      const cPos = Math.max(0, mix.contact)
      phase.portalSpin += dt * (0.14 + cPos * 0.32)
      portalOuter.rotation.z = phase.portalSpin
      portalInner.rotation.z = -phase.portalSpin * 1.55
      contactGroup.scale.setScalar(1 + mix.contact * 0.14)
      portalInner.scale.setScalar(1 + cPos * 0.08)
      portalOuterMat.emissiveIntensity = 0.26 + cPos * 0.56
      portalInnerMat.opacity = Math.max(0.35, 0.62 + mix.contact * 0.36)
      portalDiscMat.opacity = 0.72 + cPos * 0.16
    },
    dispose: () => {
      disposables.forEach((d) => d.dispose())
    },
  }
}
