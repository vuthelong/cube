import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrthographicCamera } from '@react-three/drei'
import * as THREE from 'three'

const OFFSET = new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(20)
const LOOK_LERP = 0.15

export default function IsoCamera({ targetRef }) {
  const camRef = useRef(null)
  const lookAt = useRef(new THREE.Vector3())

  useFrame(() => {
    const cam = camRef.current
    const target = targetRef.current
    if (!cam || !target) return

    const targetPos = target.position
    lookAt.current.lerp(targetPos, LOOK_LERP)
    cam.position.set(
      lookAt.current.x + OFFSET.x,
      lookAt.current.y + OFFSET.y,
      lookAt.current.z + OFFSET.z
    )
    cam.lookAt(lookAt.current)
  })

  return <OrthographicCamera ref={camRef} makeDefault zoom={40} near={0.1} far={200} />
}
