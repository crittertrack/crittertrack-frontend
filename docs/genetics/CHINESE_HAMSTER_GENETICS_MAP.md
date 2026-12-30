# Chinese Hamster (Cricetulus griseus) Genetics - Research Notes

> Status: BUILT in `src/data/chineseDwarfHamsterPhenotypeRules.js`. Chinese hamster genetics are
> sparse and several genes are debated (see "Conflicts").
>
> Choices made in the code: only Sapphire (`d`) and Dominant Spot (`ds`) are modelled, with
> Ds/Ds = Black Eyed White. Piebald and Striped are left out because sources disagree on
> whether they are separate genes.

Locus key convention (same as the other hamster maps): locus key = lowercase
mutant symbol; genotype notation = `Allele1/Allele2`.

Wild type: agouti - brownish-grey back with a black dorsal stripe, white belly, black eyes.

## Genes found

| Locus | Mutation | Inheritance | Notes |
|-------|----------|-------------|-------|
| ds | Dominant Spot | Dominant | Ds/ds = white patches with colour mainly along the dorsal stripe, blurred edges. |
| ds | Black Eyed White (BEW) | Ds/Ds | First appeared in England ~1971-82. Streifenhamsterzucht.de: Ds/Ds is lethal without a modifier (~25% of pups from Ds/ds x Ds/ds resorbed). BEW lines are thought to carry the modifier. |
| d | Sapphire (dilution) | Recessive | Blue-grey agouti. First seen 2019 (Czechia). Same gene as Russian/Campbells sapphire. |
| s | Piebald | Recessive (unconfirmed) | Sharper colour/white edges than Dominant Spot. First seen ~2007 (NL), reappeared in England 2023. May be a separate gene or linked to Ds. |
| - | Striped | See conflict 2 | White with a dorsal stripe. Norwegian source: Ds/ds + s/s. Also a separate recessive striped (s/s) that is believed extinct. |
| - | Satin | Unknown | A single case reported, not established. |

Only three colours are widely accepted: Agouti, Dominant Spot and BEW (plus Sapphire from 2019).

## Conflicts between sources

1. **Ds/Ds**: shown as BEW by most sources, but described as lethal without a modifier by one breeder.
   Norwegian site notes the genotype is "disputed".
2. **Striped**: combination of Dominant Spot + Piebald (Norwegian site) vs. its own gene
   (streifenhamsterzucht.de says newest experience points to a separate gene, not an extension of Ds).
3. **Piebald and Striped**: may not be separate genes at all; not confirmed.
4. Whether Sapphire can combine with Dominant Spot is "not yet confirmed" (Hamster Clubhouse),
   although a sapphire dominant spot photo exists on streifenhamsterzucht.de.

## Sources

- https://norgesgnagerforeni.wixsite.com/mysite/kinesisk-hamster-genetikk
- https://streifenhamsterzucht.de/about/farbschl%C3%A4ge%2C%20zeichnungen
- http://hamsterclubhouse.com/forum/viewtopic.php?t=241
- https://nac-magazine.com/2019/02/10/les-mutations-de-couleurs-du-hamster-chinois/
- PubMed 3624848 (dominant white spotting in the Chinese hamster) - page could not be read (blocked), unverified.
