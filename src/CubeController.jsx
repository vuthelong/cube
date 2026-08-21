import { useRef, useEffect, forwardRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RigidBody } from '@react-three/rapier'

const SPEED = 6

function useKeys() {
  const keys = useRef({ forward: false, back: false, left: false, right: false })

  useEffect(() => {
    const map = {
      KeyW: 'forward', ArrowUp: 'forward',
      KeyS: 'back', ArrowDown: 'back',
      KeyA: 'left', ArrowLeft: 'left',
      KeyD: 'right', ArrowRight: 'right',
    }
    const down = (e) => { const k = map[e.code]; if (k) keys.current[k] = true }
    const up = (e) => { const k = map[e.code]; if (k) keys.current[k] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  return keys
}

const CubeController = forwardRef(function CubeController(_, ref) {
  const bodyRef = useRef(null)
  const keys = useKeys()

  useFrame(() => {
    const body = bodyRef.current
    if (!body) return

    const { forward, back, left, right } = keys.current
    let x = (right ? 1 : 0) - (left ? 1 : 0)
    let z = (back ? 1 : 0) - (forward ? 1 : 0)

    if (x !== 0 || z !== 0) {
      const len = Math.hypot(x, z)
      x = (x / len) * SPEED
      z = (z / len) * SPEED
    }

    const linvel = body.linvel()
    body.setLinvel({ x, y: linvel.y, z }, true)

    if (ref) ref.current = body
  })

  return (
    <RigidBody
      ref={bodyRef}
      position={[0, 1, 0]}
      colliders="cuboid"
      enabledRotations={[false, false, false]}
    >
      <mesh castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ff5533" />
      </mesh>
    </RigidBody>
  )
})

export default CubeController
