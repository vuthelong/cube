import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics, RigidBody } from '@react-three/rapier'
import CubeController from './CubeController.jsx'
import CameraRig from './CameraRig.jsx'

function Ground() {
  return (
    <RigidBody type="fixed" colliders="cuboid" position={[0, -0.5, 0]}>
      <mesh receiveShadow>
        <boxGeometry args={[200, 1, 200]} />
        <meshStandardMaterial color="#3a3f4b" />
      </mesh>
    </RigidBody>
  )
}

export default function App() {
  const cubeBodyRef = useRef(null)

  return (
    <Canvas shadows camera={{ fov: 60, position: [0, 4, 7] }}>
      <color attach="background" args={['#1a1d24']} />
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 15, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <Physics gravity={[0, -20, 0]}>
        <Ground />
        <CubeController ref={cubeBodyRef} />
      </Physics>

      <CameraRig targetRef={cubeBodyRef} />
    </Canvas>
  )
}
