import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useSceneStore } from '../../store/sceneStore';

export function PostProcessing() {
  const huntPhase = useSceneStore((state) => state.huntPhase);
  const huntSuccess = useSceneStore((state) => state.huntSuccess);

  const getBloomIntensity = () => {
    switch (huntPhase) {
      case 'setup': return 0.4;
      case 'stalking': return 0.5;
      case 'chase': return 0.7;
      case 'confrontation': return 1.0;
      case 'conclusion': return huntSuccess ? 0.6 : 0.3;
      default: return 0.4;
    }
  };

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={getBloomIntensity()}
        luminanceThreshold={0.3}
        luminanceSmoothing={0.9}
        mipmapBlur
      />

      <Vignette
        offset={0.5}
        darkness={0.5}
        eskil={false}
      />
    </EffectComposer>
  );
}
