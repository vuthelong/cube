import { useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { GRID_SIZE } from './grid.js'

const LIGHT = new THREE.Color('#d8d8d8')
const DARK = new THREE.Color('#8a8a8a')
const TILE = 1
const HEIGHT = 0.1

export default function CheckerboardFloor({ size = GRID_SIZE }) {
  const meshRef = useRef(null)
  const count = size * size

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    let i = 0
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        dummy.position.set(x - size / 2 + 0.5, -HEIGHT / 2, z - size / 2 + 0.5)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        mesh.setColorAt(i, (x + z) % 2 === 0 ? LIGHT : DARK)
        i++
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [size, count])

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]} receiveShadow castShadow>
      <boxGeometry args={[TILE, HEIGHT, TILE]} />
      <meshStandardMaterial />
    </instancedMesh>
  )
}
