import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import CubeRoller from './CubeRoller.jsx'
import IsoCamera from './IsoCamera.jsx'
import CheckerboardFloor from './CheckerboardFloor.jsx'

export default function App() {
  const cubeRef = useRef(null)

  return (
    <Canvas shadows>
      <color attach="background" args={['#1a1d24']} />
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 15, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      <CheckerboardFloor />
      <CubeRoller ref={cubeRef} />

      <IsoCamera targetRef={cubeRef} />
    </Canvas>
  )
}
