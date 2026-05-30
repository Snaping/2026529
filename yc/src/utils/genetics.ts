import { Genotype, Trait, ExperimentResult, Offspring } from '../types';

export function generateGametes(genotype: Genotype): string[] {
  const alleles = genotype.alleles;
  
  if (alleles.length === 2 && alleles[0].length === 1 && alleles[1].length === 1) {
    const uniqueGametes = new Set<string>();
    uniqueGametes.add(alleles[0]);
    uniqueGametes.add(alleles[1]);
    return Array.from(uniqueGametes);
  }
  
  if (alleles[0].length === 2 && alleles[1].length === 2) {
    return generateDihybridGametes(alleles[0], alleles[1]);
  }
  
  return alleles;
}

function generateDihybridGametes(allele1: string, allele2: string): string[] {
  const gametes = new Set<string>();
  
  for (let i = 0; i < allele1.length; i++) {
    for (let j = 0; j < allele2.length; j++) {
      gametes.add(allele1[i] + allele2[j]);
    }
  }
  
  return Array.from(gametes);
}

export function isDominant(genotype: string, dominantAllele: string): boolean {
  return genotype.includes(dominantAllele);
}

export function getPhenotype(genotype: string, trait: Trait): string {
  if (isDominant(genotype, trait.dominantAllele)) {
    return trait.dominantTrait;
  }
  return trait.recessiveTrait;
}

export function performCross(
  parent1: Genotype,
  parent2: Genotype,
  trait: Trait
): ExperimentResult {
  const maleGametes = generateGametes(parent1);
  const femaleGametes = generateGametes(parent2);
  
  const punnettSquare: string[][] = [];
  const offspring: Offspring[] = [];
  const genotypeCount: Record<string, number> = {};
  const phenotypeCount: Record<string, number> = {};
  
  for (let i = 0; i < maleGametes.length; i++) {
    punnettSquare[i] = [];
    for (let j = 0; j < femaleGametes.length; j++) {
      const maleGamete = maleGametes[i];
      const femaleGamete = femaleGametes[j];
      
      let genotype = sortGenotype(maleGamete + femaleGamete);
      
      if (genotype.length === 4) {
        genotype = sortDihybridGenotype(maleGamete, femaleGamete);
      }
      
      punnettSquare[i][j] = genotype;
      
      if (!genotypeCount[genotype]) {
        genotypeCount[genotype] = 0;
      }
      genotypeCount[genotype]++;
      
      const phenotype = getPhenotype(genotype, trait);
      if (!phenotypeCount[phenotype]) {
        phenotypeCount[phenotype] = 0;
      }
      phenotypeCount[phenotype]++;
    }
  }
  
  const totalCells = maleGametes.length * femaleGametes.length;
  
  for (const [genotype, count] of Object.entries(genotypeCount)) {
    offspring.push({
      genotype,
      phenotype: getPhenotype(genotype, trait),
      probability: count / totalCells,
      isDominant: isDominant(genotype, trait.dominantAllele),
    });
  }
  
  return {
    punnettSquare,
    offspring,
    phenotypeRatio: simplifyRatio(phenotypeCount),
    genotypeRatio: simplifyRatio(genotypeCount),
    maleGametes,
    femaleGametes,
  };
}

function sortGenotype(genotype: string): string {
  const chars = genotype.split('');
  chars.sort((a, b) => {
    const aUpper = a.toUpperCase();
    const bUpper = b.toUpperCase();
    if (aUpper !== bUpper) {
      return aUpper.localeCompare(bUpper);
    }
    return a.localeCompare(b);
  });
  return chars.join('');
}

function sortDihybridGenotype(gamete1: string, gamete2: string): string {
  const trait1 = [gamete1[0], gamete2[0]].sort((a, b) => {
    const aUpper = a.toUpperCase();
    const bUpper = b.toUpperCase();
    if (aUpper !== bUpper) return aUpper.localeCompare(bUpper);
    return a.localeCompare(b);
  }).join('');
  
  const trait2 = [gamete1[1], gamete2[1]].sort((a, b) => {
    const aUpper = a.toUpperCase();
    const bUpper = b.toUpperCase();
    if (aUpper !== bUpper) return aUpper.localeCompare(bUpper);
    return a.localeCompare(b);
  }).join('');
  
  return trait1 + trait2;
}

function simplifyRatio(counts: Record<string, number>): Record<string, number> {
  const values = Object.values(counts);
  if (values.length === 0) return counts;
  
  const gcdValue = values.reduce(gcd);
  const result: Record<string, number> = {};
  
  for (const [key, value] of Object.entries(counts)) {
    result[key] = value / gcdValue;
  }
  
  return result;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function formatRatio(ratio: Record<string, number>): string {
  return Object.entries(ratio)
    .map(([key, value]) => `${value} ${key}`)
    .join(' : ');
}

export function getGenotypeColor(genotype: string, trait: Trait): string {
  if (isDominant(genotype, trait.dominantAllele)) {
    return trait.dominantColor;
  }
  return trait.recessiveColor;
}

export function isHomozygous(genotype: string): boolean {
  if (genotype.length === 2) {
    return genotype[0] === genotype[1];
  }
  return genotype[0] === genotype[1] && genotype[2] === genotype[3];
}

export function isHeterozygous(genotype: string): boolean {
  return !isHomozygous(genotype);
}
