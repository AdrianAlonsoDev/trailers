import { Composition } from "remotion";
import { Trailer, TOTAL } from "./Trailer";

// Una sola composición: 1280 × 720 a 30 fps. Se renderiza a escala 1.5 (`--scale=1.5`) para que salga a 1920 × 1080.
export const RemotionRoot = () => (
  <Composition id="Trailer" component={Trailer} durationInFrames={TOTAL} fps={30} width={1280} height={720} />
);
