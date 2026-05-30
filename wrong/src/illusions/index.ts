import { IllusionRenderer } from "./types";
import { rotatingSnakes } from "./renderers/rotatingSnakes";
import { peripheralDrift } from "./renderers/peripheralDrift";
import { spinningDancer } from "./renderers/spinningDancer";
import { mullerLyer } from "./renderers/mullerLyer";
import { ebbinghaus } from "./renderers/ebbinghaus";
import { poggendorff } from "./renderers/poggendorff";
import { zollner } from "./renderers/zollner";
import { cafeWall } from "./renderers/cafeWall";
import { checkerShadow } from "./renderers/checkerShadow";
import { colorAssimilation } from "./renderers/colorAssimilation";
import { hermannGrid } from "./renderers/hermannGrid";
import { simultaneousContrast } from "./renderers/simultaneousContrast";
import { impossibleTriangle } from "./renderers/impossibleTriangle";
import { penroseStairs } from "./renderers/penroseStairs";
import { rubinsVase } from "./renderers/rubinsVase";
import { duckRabbit } from "./renderers/duckRabbit";

export const rendererMap: Record<string, IllusionRenderer> = {
  "rotating-snakes": rotatingSnakes,
  "peripheral-drift": peripheralDrift,
  "spinning-dancer": spinningDancer,
  "muller-lyer": mullerLyer,
  "ebbinghaus": ebbinghaus,
  "poggendorff": poggendorff,
  "zollner": zollner,
  "cafe-wall": cafeWall,
  "checker-shadow": checkerShadow,
  "color-assimilation": colorAssimilation,
  "hermann-grid": hermannGrid,
  "simultaneous-contrast": simultaneousContrast,
  "impossible-triangle": impossibleTriangle,
  "penrose-stairs": penroseStairs,
  "rubins-vase": rubinsVase,
  "duck-rabbit": duckRabbit,
};

export function getRenderer(id: string): IllusionRenderer | undefined {
  return rendererMap[id];
}
