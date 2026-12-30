# Gerbil (Meriones unguiculatus) Genetics - Research Notes

> Status: RESEARCH COMPLETE. Gerbil coat color is controlled by ~7-10 well-documented
> genes. Implemented in `src/data/gerbilPhenotypeRules.js` (without `uw` and `re`).
>
> Sources: American Gerbil Society (agsgerbils.org/gerbilpedia/items/genetics),
> National Gerbil Society (gerbils.co.uk gerbil genetics), Shooting Star Gerbils.

Locus key convention (same as other small mammal maps): locus key = lowercase mutant
symbol; genotype notation = `Allele1/Allele2`. Wildtype allele = same letter capitalized.

Wild type: Golden Agouti - brown coat with black ticking, white belly, black eyes.
All dominant: `A- C- D- E- G- P-`.

## Genes found

| Locus | Mutation | Alleles | Inheritance | Notes |
|-------|----------|---------|-------------|-------|
| a | Agouti vs Non-agouti | A / a | A dominant, a recessive | A = agouti pattern + white belly; a = self-colored (belly = back color) |
| c | Albino / Color | C / c[chm] / c[h] | C dominant | c[chm] = Chinchilla Medium (colorpoint), temperature-sensitive; c[h] = Himalayan, temperature-sensitive |
| d | Dilute | D / d | D dominant, d recessive | d/d dilutes color depth (blue on black base) |
| e | Extension of Black | E / e / e[f] | E dominant | e = non-extension (more yellow); e[f] = fading (color fades with age) |
| g | Grey | G / g | G dominant, g recessive | g/g removes nearly all yellow, dilutes black to grey |
| p | Pink-Eyed Dilution | P / p | P dominant, p recessive | p/p removes black pigment from eyes (pink eyes), slightly dilutes yellow |
| sp | Spotting | Sp / + | Sp dominant, **Sp/Sp lethal** | Sp causes white spotting; Sp/Sp = 25% fewer young (semi-lethal). Non-spotted symbol = `+` |
| uw | Underwhite | Uw / uw / uw[d] | Uw dominant | uw = cream (reduces yellow, removes black); uw[d] = underwhite dense (ex-Gray) |
| re | Rexoid | Re / + | Re dominant, **Re/Re semi-lethal** | Curly whiskers/wavy fur; Re/Re = health issues, hair loss, cataracts, <18 months |

## Standard NGS color table (genotype → phenotype)

| Phenotype | Genotype |
|-----------|----------|
| Golden Agouti | A- C- D- E- G- P- |
| Grey Agouti | A- C- D- E- gg P- |
| Argente Golden | A- CC D- E- G- pp |
| Argente Cream | A- Cc[h] D- E- G- pp |
| Cream (Ivory Cream) | A- C- D- E- gg pp |
| Dark Eyed Honey | A- C- D- ee G- P- |
| Yellow Fox (Red Eyed Honey) | A- C- D- ee G- pp |
| Nutmeg | aa C- D- ee G- P- |
| Silver Nutmeg | aa C- D- ee gg P- |
| Saffron | aa C- D- ee G- pp |
| Black | aa C- D- E- G- P- |
| Pearl (Colourpoint Agouti) | A- c[chm]c[h] D- E- G- P- |
| Slate | aa C- D- E- gg P- |
| Lilac | aa CC D- E- G- pp |
| Dove | aa Cc[h] D- E- G- pp |
| Ruby Eyed White | aa C- D- E- gg pp |
| Burmese | aa c[chm]c[chm] D- E- G-(?) P- |
| Siamese | aa c[chm]c[h] D- E- G-(?) P- |
| Pink Eyed White | -- c[h]c[h] D- E- -- pp |
| Dark Tailed White / Himalayan | -- c[h]c[h] D- E- -- P- |
| Black Eyed White | -- c[chm]c[h] D- ee gg P- |

`--` = any gene symbol at that location.

## Additional combinations (AGS color table)

Not in the NGS table. The AGS writes `uw[d]` where this map uses `g`.

| Phenotype | Genotype |
|-----------|----------|
| Schimmel | -- C- D- e[f]e[f] G- P- |
| Red Eyed Schimmel | -- C- D- e[f]e[f] G- pp |
| Black Eyed White (Silver Schimmel) | -- C- D- e[f]e[f] gg P- |
| Ruby Eyed White (Red-Eyed Silver Schimmel) | -- C- D- e[f]e[f] gg pp |
| Polar Fox | A- C- D- ee gg P- |
| Red Eyed Polar Fox | A- C- D- ee gg pp |
| Red Eyed Silver Nutmeg | aa C- D- ee gg pp |
| Topaz (Argente Fawn) | A- Cc[chm] D- E- G- pp |
| Sapphire | aa Cc[chm] D- E- G- pp |
| Colorpoint Agouti | A- c[chm]c[chm] D- E- G- P- |
| (Light) Colorpoint Grey Agouti | A- c[chm]c[chm] (c[chm]c[h] = Light) D- E- gg P- |
| (Light) Colorpoint Slate | aa c[chm]c[chm] (c[chm]c[h] = Light) D- E- gg P- |
| (Light) Colorpoint Nutmeg | aa c[chm]c[chm] (c[chm]c[h] = Light) D- ee G- P- |
| Colorpoint Silver Nutmeg | aa c[chm]c[chm] D- ee gg P- |
| Black Eyed White | A- c[chm]- D- ee -- P-, or -- c[chm]- D- e[f]e[f] -- P- |
| Pink Eyed White | -- c[chm]- -- -- -- pp |
| Blue | aa C- dd E- G- P- |

## Carrier (recessive het) candidates

| Locus | Het notation | Trait carried |
|-------|-------------|---------------|
| a | A/a | Non-agouti / Black |
| d | D/d | Dilute / Blue |
| e | E/e | Non-extension |
| g | G/g | Grey |
| p | P/p | Pink-eyed dilution |

## Conflicts / notes

- `c[chm]` and `c[h]` symbols vary between sources (AGS uses bracket notation; NGS uses `c_chm`/`c_h`).
- `uw` locus appears in AGS but not NGS standard table; include as optional.
- Steel factor and Wavy mutations exist but are rare/not in USA; skip for now.
- SpSp semi-lethal: breed two spotted → 25% fewer young, survivors 2/3 spotted, 1/3 non-spotted.

## Sources

- https://www.agsgerbils.org/gerbilpedia/items/genetics
- http://gerbils.co.uk/gerbil-show-standards/gerbil-genetics/
- https://www.agsgerbils.org/gerbilpedia/items/colors
- http://shootingstargerbils.com/genetics-A.html
