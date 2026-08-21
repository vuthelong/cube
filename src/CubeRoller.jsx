import { useRef, useEffect, forwardRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GRID_SIZE, gridToWorld, inBounds } from './grid.js'

const H = 0.5
const DURATION = 0.2
const SPRINT_MULTIPLIER = 2
const JUMP_HEIGHT = 0.6
const JUMP_DURATION = 0.35
const INITIAL = { col: Math.floor(GRID_SIZE / 2), row: Math.floor(GRID_SIZE / 2) }

// Screen-relative diagonals (camera never rotates): W=upper-right, D=lower-right, S=lower-left, A=upper-left.
const DIRECTIONS = {
  KeyW: { dx: 0, dz: -1 },
  KeyD: { dx: 1, dz: 0 },
  KeyS: { dx: 0, dz: 1 },
  KeyA: { dx: -1, dz: 0 },
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

const CubeRoller = forwardRef(function CubeRoller(_, ref) {
  const groupRef = useRef(null)
  const gridPos = useRef({ ...INITIAL })
  const quatRef = useRef(new THREE.Quaternion())
  const held = useRef({})
  const shiftHeld = useRef(false)
  const jump = useRef({ active: false, t: 0 })

  const roll = useRef({
    active: false,
    t: 0,
    duration: DURATION,
    dir: null,
    pivot: new THREE.Vector3(),
    axis: new THREE.Vector3(),
    rel0: new THREE.Vector3(),
    startQuat: new THREE.Quaternion(),
  })

  const resetToGrid = () => {
    const { x, z } = gridToWorld(gridPos.current.col, gridPos.current.row)
    quatRef.current.identity()
    jump.current.active = false
    jump.current.t = 0
    if (groupRef.current) {
      groupRef.current.position.set(x, H, z)
      groupRef.current.quaternion.identity()
    }
  }

  const startRoll = (dir) => {
    const target = { col: gridPos.current.col + dir.dx, row: gridPos.current.row + dir.dz }
    if (!inBounds(target.col, target.row)) return

    const current = gridToWorld(gridPos.current.col, gridPos.current.row)
    const r = roll.current
    r.pivot.set(current.x + dir.dx * H, 0, current.z + dir.dz * H)
    r.axis.set(-dir.dz, 0, dir.dx).normalize()
    r.rel0.set(-dir.dx * H, H, -dir.dz * H)
    r.startQuat.copy(quatRef.current)
    r.duration = shiftHeld.current ? DURATION / SPRINT_MULTIPLIER : DURATION
    r.dir = dir
    r.t = 0
    r.active = true
  }

  useEffect(() => {
    resetToGrid()
    const onKeyDown = (e) => {
      shiftHeld.current = e.shiftKey

      if (e.code === 'KeyR') {
        roll.current.active = false
        gridPos.current = { ...INITIAL }
        resetToGrid()
        return
      }

      if (e.code === 'Space') {
        e.preventDefault()
        if (!jump.current.active) {
          jump.current.active = true
          jump.current.t = 0
        }
        return
      }

      const dir = DIRECTIONS[e.code]
      if (!dir) return
      held.current[e.code] = true
      if (!e.repeat && !roll.current.active) startRoll(dir)
    }
    const onKeyUp = (e) => {
      shiftHeld.current = e.shiftKey
      if (DIRECTIONS[e.code]) held.current[e.code] = false
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useFrame((_, delta) => {
    const r = roll.current
    const group = groupRef.current
    if (!group) return

    let x, y, z

    if (r.active) {
      r.t = Math.min(1, r.t + delta / r.duration)
      const eased = easeInOutQuad(r.t)
      const theta = -eased * (Math.PI / 2)

      const relRotated = r.rel0.clone().applyAxisAngle(r.axis, theta)
      x = r.pivot.x + relRotated.x
      y = r.pivot.y + relRotated.y
      z = r.pivot.z + relRotated.z

      const deltaQuat = new THREE.Quaternion().setFromAxisAngle(r.axis, theta)
      group.quaternion.copy(deltaQuat).multiply(r.startQuat)

      if (r.t >= 1) {
        r.active = false
        quatRef.current.identity()
        group.quaternion.identity()
        gridPos.current = { col: gridPos.current.col + r.dir.dx, row: gridPos.current.row + r.dir.dz }

        const nextCode = Object.keys(DIRECTIONS).find((code) => held.current[code])
        if (nextCode) startRoll(DIRECTIONS[nextCode])
      }
    } else {
      const world = gridToWorld(gridPos.current.col, gridPos.current.row)
      x = world.x
      y = H
      z = world.z
    }

    const j = jump.current
    let jumpY = 0
    if (j.active) {
      j.t = Math.min(1, j.t + delta / JUMP_DURATION)
      jumpY = Math.sin(j.t * Math.PI) * JUMP_HEIGHT
      if (j.t >= 1) j.active = false
    }

    group.position.set(x, y + jumpY, z)

    if (ref) ref.current = group
  })

  return (
    <group ref={groupRef}>
      <mesh castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ff5533" />
      </mesh>
    </group>
  )
})

export default CubeRoller
