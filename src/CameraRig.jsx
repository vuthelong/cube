import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const OFFSET = new THREE.Vector3(0, 4, 7)
const LERP = 0.06

export default function CameraRig({ targetRef }) {
  const desired = useRef(new THREE.Vector3())
  const lookAt = useRef(new THREE.Vector3())

  useFrame(({ camera }) => {
    const body = targetRef.current
    if (!body) return

    const t = body.translation()
    const targetPos = new THREE.Vector3(t.x, t.y, t.z)

    desired.current.copy(OFFSET).add(targetPos)
    camera.position.lerp(desired.current, LERP)

    lookAt.current.lerp(targetPos, LERP * 2)
    camera.lookAt(lookAt.current)
  })

  return null
}
