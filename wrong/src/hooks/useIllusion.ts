import { useMemo } from "react";
import { Illusion, IllusionCategory } from "../illusions/types";
import { illusions, getIllusionById, getIllusionsByCategory, searchIllusions } from "../illusions/data";

export function useIllusion(id: string): Illusion | undefined {
  return useMemo(() => getIllusionById(id), [id]);
}

export function useIllusionsByCategory(category: IllusionCategory): Illusion[] {
  return useMemo(() => getIllusionsByCategory(category), [category]);
}

export function useAllIllusions(): Illusion[] {
  return illusions;
}

export function useSearchIllusions(query: string): Illusion[] {
  return useMemo(() => {
    if (!query.trim()) return illusions;
    return searchIllusions(query);
  }, [query]);
}
