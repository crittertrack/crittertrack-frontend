# Roborovski Dwarf Hamster (Phodopus roborovskii) Genetics - Research Notes

> Status: BUILT in `src/data/roborovskiDwarfHamsterPhenotypeRules.js`. Roborovski genetics are
> young and sources disagree (see "Conflicts"), so results that depend on an unconfirmed gene
> carry a note in the app.
>
> Choices made in the code: blue = `d/d`, cinnamon = `b/b`, Wf/Wf lethal, Ds/Ds treated as lethal.

Locus key convention (same as the other hamster maps): locus key = lowercase
mutant symbol; genotype notation = `Allele1/Allele2`.

Wild type: warm sandy-brown agouti with slight ticking, slate-grey base, white belly/feet,
white spot over each eye ("eyebrows") and around the whiskers, black eyes. No eel stripe.

## Genes found

| Locus | Mutation | Inheritance | Notes |
|-------|----------|-------------|-------|
| b (see conflict 2) | Cinnamon | Recessive | Appeared 2008/09 in Czechia. Lighter, creamy agouti. Pups have ruby eyes that darken with age to look black. Ruby eyes are kept only when combined with a pied/spotting gene. |
| a / d / umbrous (see conflict 1) | Blue | Recessive | Appeared ~2017 (first as pied). Dark blue-grey. Self (unpatterned) blue loses the white eyebrows but keeps a white belly. Blue-to-blue breeding reported healthy (no known lethality). |
| h | Husky (recessive whiteface) | Recessive | Pale face, back lightened (cinnamon-like). H/h het is already slightly lightened. Colored areas grey out with age. |
| wf | Whiteface (dominant) | Dominant, **Wf/Wf presumed lethal** | Pale face, back barely lightened. |
| s | Pied / Mottled (recessive spotting) | Recessive | Irregular patches over head and body, sharp edges between colour and white. |
| ds | Dominant spot | Dominant | Same pattern as pied but blurry edges. Ds/Ds is not documented by most sources (Finnish standard lists it; a Dutch source treats Ds/Ds s/s as pure white). |

## Named combinations reported

| Name | Genotype | Source |
|------|----------|--------|
| Platinum | H/h + Wf/wf (source text; probably h/h + Wf/wf - verify) | Kraeh 2020 citing Buckland 2009 |
| Snowbear (white with head spot) | Ds/ds + s/s | Kraeh; DHF lists Ds/ds S/s as "White Headspot" |
| Black Eyed White (BEW) | h/h Wf/wf (dark-eared white), Ds/Ds s/s, or s/s Wf/wf (pure white) | Kraeh / de Vries / Buckland |
| Lilac | Blue + Cinnamon | Braak |
| Chocolate | a/a b/b | Kraeh 2020 |
| Cinnamon + any spotting | keeps red eyes | Braak, de Vries |

## Conflicts between sources

1. **What blue is.** Kraeh (DE): non-agouti `a/a`. Russian breeder table (SZS): dilution `d/d`.
   Braak (NL, dwerghamster.nl) and Doric (UK): probably an umbrous-type or modifier-like
   recessive, because self blues still show agouti ticking and a white belly - not true non-agouti.
2. **Cinnamon symbol.** NHC: `b/b` (brown locus). de Vries: `c/c`. Nordic clubs: `p/p`.
   Braak: it is NOT brown (eyes are dark red, not brown) and probably NOT pink-eye dilution.
3. **Husky/whiteface/platinum/BEW** combinations are documented inconsistently (see Platinum above).
4. **Ds/Ds** effect is unknown (lethal vs. white).

## Sources

- https://ratfrett.jimdofree.com/2020/01/14/farbvarianten-des-roborowski-zwerghamsters/
- https://www.dwerghamster.nl/roborovski/kleuren_en_mutaties/index.php
- https://dorichamstery.wordpress.com/2018/08/14/new-genes-the-black-roborovski/
- https://dorichamstery.wordpress.com/2020/10/23/new-genes-red-eyed-roborovski/
- https://planetazverey.ru/tablitsa-genov-okraski-homyakov-roborovskogo/ (loci A, B, D, Ds, H, S, Wh)
