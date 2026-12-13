# African Soft Fur Rat / Natal Multimammate Rat (Mastomys natalensis / M. coucha) Genetics - Research Notes

> Status: RESEARCH COMPLETE. Mastomys genetics are less formalized than hamsters/gerbils,
> but breeder-consistent gene symbols exist. Captive animals are likely M. natalensis,
> M. coucha, or hybrids - sources disagree on exact species.
>
> Ready to build `src/data/mastomysPhenotypeRules.js`.
>
> Sources: Kleinsäuger sui generis (ratfrett.jimdofree.com), NAC Magazine,
> Eccentricevolution soft-furred rats.

Locus key convention: locus key = lowercase mutant symbol; genotype notation = `Allele1/Allele2`.

Wild type: dark grey-brown with ticking (banded hairs), grey-white belly, black eyes,
dark brown ears. Pups look almost black until they start eating independently.

## Genes found

| Locus | Mutation | Alleles | Inheritance | Notes |
|-------|----------|---------|-------------|-------|
| b | Cinnamon | B / b | b recessive | Lighter yellowish brown; pink ears; key distinction from wild type |
| p | Pink-Eyed Dilution / Argente | P / p | p recessive | p/p = Argente, semolina yellow, silvery-grey banding, pinkish ears |
| r | Ruby Eye Dilution | R / r | r recessive | r/r = red eyes, lighter coat; reddish-brown eyes |
| W | White spotting / Pied | W / w | W dominant | W/W = pied/checker/panda/caped; W/w = headspot/gremlin; w/w = solid |

## Colors / combinations

| Phenotype | Genotype | Notes |
|-----------|----------|-------|
| Wild / Normal | ++ | Dark grey-brown, ticking, black eyes |
| Cinnamon | b/b | Lighter yellowish brown, pink ears |
| Argente | p/p | Semolina yellow, silvery-grey banding, pinkish sand ears |
| Ruby Eye Dilution | r/r | Red eyes, lighter coat; hard to distinguish from Cinnamon without eye color |
| Silver Fawn | b/b p/p or p/p r/r | Light grey undercoat, pale pink ears |
| Platinum | B/- W/W | White body; B/B = black ears, B/b = medium grey ears |
| High White | b/b W/W | White body + white ears (not distinguishable from r/r W/W without test breeding) |
| Pink Eyed White (PEW) | p/p W/W | Pink eyes, white body |

## Markings / drawings

| Phenotype | Genotype | Notes |
|-----------|----------|-------|
| Solid | w/w | No white markings |
| Headspot / Gremlin | W/w | Head spot |
| Pied / Check / Checker / Panda / Caped | W/W | Extensive white spotting |
| White | W/W + modifiers | Completely white; dependent on modifiers |

## Carrier (recessive het) candidates

| Locus | Het notation | Trait carried |
|-------|-------------|---------------|
| b | B/b | Cinnamon |
| p | P/p | Argente / Pink-eyed dilution |
| r | R/r | Ruby eye dilution |

## Eye colors (breeder summary)

- Black, Ruby, Pink

## Coat colors (breeder summary)

- Agouti (wild), Argente, Cinnamon, White (with white ears or black/gray ears)

## Markings (breeder summary)

- Self, Piebald, Head spot / Head stripe

## Conflicts / notes

- Exact species uncertain: Mastomys natalensis vs M. coucha vs hybrids; sources disagree.
- Cinnamon vs Ruby Eye can look similar; eye color is the key distinguisher.
- b/b alone lightens coat and ears slightly.
- Argente-Cinnamon combination reported to cause "scanning" behavior (head swaying, partial blindness) - a health note, not a coat-color rule.
- White spotting modifiers exist; completely white animals require modifier genes.
- No formal dominance table for W/w vs w/w beyond what's listed; W is treated as dominant for spotting.

## Sources

- https://ratfrett.jimdofree.com/2010/08/04/farbgenetik-vielzitzenm%C3%A4use/
- https://nac-magazine.com/2018/12/22/en-images-les-mutations-de-couleurs-de-la-mastomys/
- https://eccentricevolution.weebly.com/soft-furred-rats.html
