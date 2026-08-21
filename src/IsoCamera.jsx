import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import * as THREE from 'three'

const OFFSET = new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(20)
const DAMPING = 6 // higher = snappier, lower = floatier — like Cinemachine's Damping

export default function IsoCamera({ targetRef }) {
  const camRef = useRef(null)
  const lookAt = useRef(new THREE.Vector3())
  const initialized = useRef(false)

  useFrame((_, delta) => {
    const cam = camRef.current
    const target = targetRef.current
    if (!cam || !target) return

    const targetPos = target.position

    if (!initialized.current) {
      lookAt.current.copy(targetPos)
      initialized.current = true
    }

    const smoothing = 1 - Math.exp(-DAMPING * delta)
    lookAt.current.lerp(targetPos, smoothing)

    cam.position.set(
      lookAt.current.x + OFFSET.x,
      lookAt.current.y + OFFSET.y,
      lookAt.current.z + OFFSET.z
    )
    cam.lookAt(lookAt.current)
  })

  return <OrthographicCamera ref={camRef} makeDefault zoom={40} near={0.1} far={200} />
}
