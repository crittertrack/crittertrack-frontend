import i18n from './index';

// Translations for the explanatory gene texts (locus descriptions and phenotype notes).
// The key is the exact English text used in the genetics files; variety, morph and
// colour names stay English. A text without an entry is shown in English.
const GENE_TEXT = {
  'Multiple alleles controlling base color with complex dominance. e.g. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)': [
    'Meerdere allelen die de basiskleur bepalen, met complexe dominantie. Bijv. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)',
    'Plusieurs allèles déterminent la couleur de base, avec une dominance complexe. Ex. Black (a/a), Agouti (A/-), Tan (at/-), White-Bellied Agouti/Agouti Fox (Aw/-), Brindle (Avy/-), Dom. Red (Ay/-)',
  ],
  'Recessive. Turns black pigment brown. e.g. Chocolate (b/b), Cinnamon (b/b + Agouti)': [
    'Recessief. Maakt zwart pigment bruin. Bijv. Chocolate (b/b), Cinnamon (b/b + Agouti)',
    'Récessif. Rend le pigment noir brun. Ex. Chocolate (b/b), Cinnamon (b/b + Agouti)',
  ],
  'Recessive. Dilutes pigment. e.g. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)': [
    'Recessief. Verdunt pigment. Bijv. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)',
    'Récessif. Dilue le pigment. Ex. Albino (c/c), Siamese (ch/ch), Burmese (ch/cch), Chinchilla (cch/cch)',
  ],
  'Recessive. Dilutes pigment. e.g. Blue (d/d on black), Blue Agouti (d/d on agouti)': [
    'Recessief. Verdunt pigment. Bijv. Blue (d/d op black), Blue Agouti (d/d op agouti)',
    'Récessif. Dilue le pigment. Ex. Blue (d/d sur black), Blue Agouti (d/d sur agouti)',
  ],
  'Recessive. Controls pigment expression. e.g. Recessive Red (e/e)': [
    'Recessief. Regelt de expressie van pigment. Bijv. Recessive Red (e/e)',
    'Récessif. Contrôle l\'expression du pigment. Ex. Recessive Red (e/e)',
  ],
  'Recessive. Dilutes black pigment to a blue-grey (leaden) colour, independent of the D locus.': [
    'Recessief. Verdunt zwart pigment tot een blauwgrijze (loodkleurige) tint, onafhankelijk van de D-locus.',
    'Récessif. Dilue le pigment noir en gris-bleu (plombé), indépendamment du locus D.',
  ],
  'Recessive. Dilutes pigment with pink eyes. e.g. Dove (p/p on black), Argente (p/p on agouti)': [
    'Recessief. Verdunt pigment en geeft roze ogen. Bijv. Dove (p/p op black), Argente (p/p op agouti)',
    'Récessif. Dilue le pigment et donne des yeux roses. Ex. Dove (p/p sur black), Argente (p/p sur agouti)',
  ],
  'Recessive. White spotting patterns. e.g. Pied (s/s), Hereford (s/s+), Dutch (s/s+). The + represents polygenic modifiers that affect spotting pattern specifics.': [
    'Recessief. Witte aftekening. Bijv. Pied (s/s), Hereford (s/s+), Dutch (s/s+). De + staat voor polygene modificatoren die de details van het vlekkenpatroon beïnvloeden.',
    'Récessif. Panachures blanches. Ex. Pied (s/s), Hereford (s/s+), Dutch (s/s+). Le + représente des modificateurs polygéniques qui influencent les détails du motif.',
  ],
  'Recessive. White belt of spotting across the back, often joining the belly spot to circle the body. e.g. Belted (bt/bt). Separate gene from Pied (S locus) • Adamts20, chr15. Het Bt/bt is usually solid, occasionally a belly spot.': [
    'Recessief. Witte band over de rug, die vaak aansluit op de buikvlek en zo het lichaam omcirkelt. Bijv. Belted (bt/bt). Ander gen dan Pied (S-locus) • Adamts20, chr15. Het Bt/bt is meestal egaal, soms met een buikvlek.',
    'Récessif. Ceinture blanche sur le dos, rejoignant souvent la tache ventrale pour entourer le corps. Ex. Belted (bt/bt). Gène distinct de Pied (locus S) • Adamts20, chr15. Het Bt/bt est généralement uni, avec parfois une tache ventrale.',
  ],
  'Dominant darkening modifier. Contributes to Sable when combined with Tan (at/-)': [
    'Dominante modificator die donkerder maakt. Draagt bij aan Sable in combinatie met Tan (at/-)',
    'Modificateur dominant qui assombrit. Contribue à Sable en combinaison avec Tan (at/-)',
  ],
  'Dominant. White spotting patterns. e.g. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)': [
    'Dominant. Witte aftekening. Bijv. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)',
    'Dominant. Panachures blanches. Ex. Variegated (W/-), Banded (Wsh/-), Rumpwhite (Rw/-)',
  ],
  'Dominant. White facial/body patches. e.g. Splashed (Spl/-). Tricolor = Splashed + Pied': [
    'Dominant. Witte vlekken op kop en lichaam. Bijv. Splashed (Spl/-). Tricolor = Splashed + Pied',
    'Dominant. Taches blanches sur la face et le corps. Ex. Splashed (Spl/-). Tricolor = Splashed + Pied',
  ],
  'Recessive. Intermingled white hairs. e.g. Roan (rn/rn - evenly intermingled white hairs), Merle (rn/rn - intermingled white hairs + solid patches of original color)': [
    'Recessief. Witte haren tussen de gekleurde vacht. Bijv. Roan (rn/rn - gelijkmatig gemengde witte haren), Merle (rn/rn - gemengde witte haren + egale vlekken in de oorspronkelijke kleur)',
    'Récessif. Poils blancs entremêlés. Ex. Roan (rn/rn - poils blancs répartis uniformément), Merle (rn/rn - poils blancs entremêlés + taches unies de la couleur d\'origine)',
  ],
  'Recessive. Silvering/ticking on coat. e.g. Pearl, Silvered. Not to be confused with the separate "Silver" phenotype (a/a d/d p/p).': [
    'Recessief. Zilvering/ticking in de vacht. Bijv. Pearl, Silvered. Niet te verwarren met het aparte fenotype "Silver" (a/a d/d p/p).',
    'Récessif. Argenture/ticking du pelage. Ex. Pearl, Silvered. À ne pas confondre avec le phénotype distinct « Silver » (a/a d/d p/p).',
  ],
  'Sex-linked brindle • X-linked dominant gene. Females (Mobr/mobr) express brindling due to mosaic X-inactivation; Mobr/Mobr does not occur (always lethal). Males (Mobr/Y) also express it with copper deficiency but only survive ~2 weeks, so they can never sire offspring.': [
    'Geslachtsgebonden brindle • X-gebonden dominant gen. Vrouwtjes (Mobr/mobr) tonen brindle door mozaïekvormige X-inactivatie; Mobr/Mobr komt niet voor (altijd letaal). Mannetjes (Mobr/Y) tonen het ook, met kopertekort, maar leven slechts ~2 weken en kunnen dus nooit jongen verwekken.',
    'Brindle lié au sexe • gène dominant lié à l\'X. Les femelles (Mobr/mobr) expriment le brindle par inactivation en mosaïque de l\'X ; Mobr/Mobr n\'existe pas (toujours létal). Les mâles (Mobr/Y) l\'expriment aussi, avec une carence en cuivre, mais ne survivent que ~2 semaines et ne peuvent donc jamais se reproduire.',
  ],
  'Controls base coat length. Go/Go (wildtype) is shorthaired; go is the recessive longhair mutation. e.g. Shorthair (Go/-), Longhair (go/go)': [
    'Bepaalt de basislengte van de vacht. Go/Go (wildtype) is kortharig; go is de recessieve langhaarmutatie. Bijv. Shorthair (Go/-), Longhair (go/go)',
    'Contrôle la longueur de base du pelage. Go/Go (type sauvage) est à poil court ; go est la mutation récessive poil long. Ex. Shorthair (Go/-), Longhair (go/go)',
  ],
  'Dominant. Curly coat. e.g. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)': [
    'Dominant. Gekrulde vacht. Bijv. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)',
    'Dominant. Pelage bouclé. Ex. Astrex (Re/-), Texel = Astrex + Longhair (Re/- go/go)',
  ],
  'High-sheen silky coat. Satin is recessive; only sa/sa shows the satin phenotype.': [
    'Zijdeachtige vacht met hoge glans. Satin is recessief; alleen sa/sa toont het satin-fenotype.',
    'Pelage soyeux très brillant. Satin est récessif ; seul sa/sa montre le phénotype satin.',
  ],
  'Whorls/rosettes in coat. Also called Abyssinian. Recessive; rst/rst shows rosette phenotype.': [
    'Kruinen/borstels in de vacht. Ook wel Abyssinian genoemd. Recessief; rst/rst toont het borstel-fenotype.',
    'Épis/rosettes dans le pelage. Aussi appelé Abyssinian. Récessif ; rst/rst montre le phénotype rosette.',
  ],
  'Recessive. Short fuzzy coat (fz/fz). Combined with other coat genes (e.g. Satin, Astrex) it creates unique textures.': [
    'Recessief. Korte, pluizige vacht (fz/fz). In combinatie met andere vachtgenen (bijv. Satin, Astrex) ontstaan unieke texturen.',
    'Récessif. Pelage court et duveteux (fz/fz). Combiné à d\'autres gènes de pelage (ex. Satin, Astrex), il crée des textures uniques.',
  ],
  'Causes hairlessness. Dominant gene; Nu/- removes all coat expression, overriding other coat genes.': [
    'Veroorzaakt haarloosheid. Dominant gen; Nu/- verwijdert alle vachtexpressie en overheerst andere vachtgenen.',
    'Provoque l\'absence de poils. Gène dominant ; Nu/- supprime toute expression du pelage et prime sur les autres gènes de pelage.',
  ],
  'Incomplete genotype (a/-). Actual genotype could be a/a or a/ae.': [
    'Onvolledig genotype (a/-). Het werkelijke genotype kan a/a of a/ae zijn.',
    'Génotype incomplet (a/-). Le génotype réel peut être a/a ou a/ae.',
  ],
  'Pied (with modifiers)': [
    'Pied (met modificatoren)',
    'Pied (avec modificateurs)',
  ],
  'Likely off-white to white.': [
    'Waarschijnlijk gebroken wit tot wit.',
    'Probablement blanc cassé à blanc.',
  ],
  'Likely off-white to white, depending on modifiers.': [
    'Waarschijnlijk gebroken wit tot wit, afhankelijk van modificatoren.',
    'Probablement blanc cassé à blanc, selon les modificateurs.',
  ],
  'Likely creamish to white, depending on modifiers.': [
    'Waarschijnlijk crèmeachtig tot wit, afhankelijk van modificatoren.',
    'Probablement crème à blanc, selon les modificateurs.',
  ],
  'Select A-locus (use a/a for self) for full phenotype calculation': [
    'Kies de A-locus (gebruik a/a voor self) voor een volledige fenotypeberekening',
    'Sélectionnez le locus A (a/a pour self) pour un calcul complet du phénotype',
  ],
  'This gene combination does not affect phenotype': [
    'Deze gencombinatie heeft geen invloed op het fenotype',
    'Cette combinaison de gènes n\'influence pas le phénotype',
  ],
  's+ indicates polygenic modifiers affecting the spotting pattern (e.g., Hereford, Dutch).': [
    's+ staat voor polygene modificatoren die het vlekkenpatroon beïnvloeden (bijv. Hereford, Dutch).',
    's+ indique des modificateurs polygéniques influençant le motif des taches (ex. Hereford, Dutch).',
  ],
  'Possibly lethal depending on line': [
    'Mogelijk letaal, afhankelijk van de lijn',
    'Potentiellement létal selon la lignée',
  ],
  'Leaden looks like Blue; tan belly can stay richer.': [
    'Leaden lijkt op Blue; de tan buik kan warmer van kleur blijven.',
    'Leaden ressemble à Blue ; le ventre tan peut rester plus soutenu.',
  ],
  'Leaden might mask recessive red.': [
    'Leaden kan Recessive Red verbergen.',
    'Leaden peut masquer Recessive Red.',
  ],
  'Ay, Avy and e/e can look identical so which are present can only be determined by genotype.': [
    'Ay, Avy en e/e kunnen er hetzelfde uitzien; welke aanwezig is, is alleen aan het genotype te bepalen.',
    'Ay, Avy et e/e peuvent avoir le même aspect ; seul le génotype permet de savoir lesquels sont présents.',
  ],
  'Often called sable in the hobby.': [
    'Wordt in de hobby vaak sable genoemd.',
    'Souvent appelé sable dans le milieu.',
  ],
  'Often called Brindle Sable in the hobby.': [
    'Wordt in de hobby vaak Brindle Sable genoemd.',
    'Souvent appelé Brindle Sable dans le milieu.',
  ],
  'Belly may appear tan, cream or fox due to Aw.': [
    'De buik kan door Aw tan, crème of fox lijken.',
    'Le ventre peut paraître tan, crème ou fox à cause de Aw.',
  ],
  'Recessive. pi/pi = Piebald.': [
    'Recessief. pi/pi = Piebald.',
    'Récessif. pi/pi = Piebald.',
  ],
  'Recessive. cl/cl = Clown. Cl + Cry combo = "Crypton"; Cl + Mig combo = "Mixer".': [
    'Recessief. cl/cl = Clown. Combinatie Cl + Cry = "Crypton"; combinatie Cl + Mig = "Mixer".',
    'Récessif. cl/cl = Clown. Combinaison Cl + Cry = « Crypton » ; combinaison Cl + Mig = « Mixer ».',
  ],
  'Recessive. gs/gs = Genetic Stripe.': [
    'Recessief. gs/gs = Genetic Stripe.',
    'Récessif. gs/gs = Genetic Stripe.',
  ],
  'Recessive. ax/ax = Axanthic. Real-world Axanthic has several distinct lines (VPI, TSK, Joppa, etc.); simplified here as one locus.': [
    'Recessief. ax/ax = Axanthic. In werkelijkheid heeft Axanthic meerdere aparte lijnen (VPI, TSK, Joppa, enz.); hier vereenvoudigd tot één locus.',
    'Récessif. ax/ax = Axanthic. En réalité, Axanthic compte plusieurs lignées distinctes (VPI, TSK, Joppa, etc.) ; simplifié ici en un seul locus.',
  ],
  'Recessive. hy/hy = Hypomelanistic ("Hypo"/"Ghost").': [
    'Recessief. hy/hy = Hypomelanistic ("Hypo"/"Ghost").',
    'Récessif. hy/hy = Hypomelanistic (« Hypo »/« Ghost »).',
  ],
  'Recessive. cml/cml = Caramel.': [
    'Recessief. cml/cml = Caramel.',
    'Récessif. cml/cml = Caramel.',
  ],
  'Recessive. dg/dg = Desert Ghost.': [
    'Recessief. dg/dg = Desert Ghost.',
    'Récessif. dg/dg = Desert Ghost.',
  ],
  'Recessive. sun/sun = Sunset.': [
    'Recessief. sun/sun = Sunset.',
    'Récessif. sun/sun = Sunset.',
  ],
  'Recessive. rax/rax = Red Axanthic. A distinct, non-complementary line from standard Axanthic.': [
    'Recessief. rax/rax = Red Axanthic. Een aparte, niet-complementaire lijn ten opzichte van standaard Axanthic.',
    'Récessif. rax/rax = Red Axanthic. Une lignée distincte, non complémentaire de l\'Axanthic standard.',
  ],
  'Recessive. tof/tof = Toffee.': [
    'Recessief. tof/tof = Toffee.',
    'Récessif. tof/tof = Toffee.',
  ],
  'Recessive. lav/lav = Lavender Albino. A distinct, non-complementary line from Albino/Candy.': [
    'Recessief. lav/lav = Lavender Albino. Een aparte, niet-complementaire lijn ten opzichte van Albino/Candy.',
    'Récessif. lav/lav = Lavender Albino. Une lignée distincte, non complémentaire de Albino/Candy.',
  ],
  'Recessive. ult/ult = Ultramel. A distinct hypo/albino-adjacent line.': [
    'Recessief. ult/ult = Ultramel. Een aparte, aan hypo/albino verwante lijn.',
    'Récessif. ult/ult = Ultramel. Une lignée distincte, proche de hypo/albino.',
  ],
  'Recessive. leo/leo = Leopard.': [
    'Recessief. leo/leo = Leopard.',
    'Récessif. leo/leo = Leopard.',
  ],
  'Recessive. cry/cry = Cryptic (striped neck, missing eye stripes). Cry + Cl combo = "Crypton".': [
    'Recessief. cry/cry = Cryptic (gestreepte nek, ontbrekende oogstrepen). Combinatie Cry + Cl = "Crypton".',
    'Récessif. cry/cry = Cryptic (cou rayé, bandes oculaires absentes). Combinaison Cry + Cl = « Crypton ».',
  ],
  'Recessive. mig/mig = Migraine, a distinct line from Cryptic. Mig + Cl combo = "Mixer".': [
    'Recessief. mig/mig = Migraine, een andere lijn dan Cryptic. Combinatie Mig + Cl = "Mixer".',
    'Récessif. mig/mig = Migraine, une lignée distincte de Cryptic. Combinaison Mig + Cl = « Mixer ».',
  ],
  'Recessive. vnt/vnt = Vanta (reduced pattern, darker appearance). Resembles Zebra but is genetically distinct.': [
    'Recessief. vnt/vnt = Vanta (gereduceerd patroon, donkerder uiterlijk). Lijkt op Zebra maar is genetisch anders.',
    'Récessif. vnt/vnt = Vanta (motif réduit, aspect plus sombre). Ressemble à Zebra mais est génétiquement distinct.',
  ],
  'Recessive. zbr/zbr = Zebra (reduced pattern, darker appearance). Distinct from Vanta.': [
    'Recessief. zbr/zbr = Zebra (gereduceerd patroon, donkerder uiterlijk). Anders dan Vanta.',
    'Récessif. zbr/zbr = Zebra (motif réduit, aspect plus sombre). Distinct de Vanta.',
  ],
  'Recessive. shr/shr = Sahara (a bright morph that gets better looking/brighter with age). Similar to Desert Ghost but kept as its own locus.': [
    'Recessief. shr/shr = Sahara (een heldere morph die mooier/helderder wordt met de leeftijd). Lijkt op Desert Ghost maar heeft hier een eigen locus.',
    'Récessif. shr/shr = Sahara (un morph clair qui devient plus beau/plus vif avec l\'âge). Proche de Desert Ghost mais conservé comme locus à part.',
  ],
  'Recessive. rbw/rbw = Rainbow ("a type of albino" with orange/purple tones). Modeled as its own standalone locus, separate from Albino/Candy.': [
    'Recessief. rbw/rbw = Rainbow ("een soort albino" met oranje/paarse tinten). Hier een zelfstandige locus, los van Albino/Candy.',
    'Récessif. rbw/rbw = Rainbow (« un type d\'albinos » aux tons orange/violets). Modélisé comme un locus autonome, séparé d\'Albino/Candy.',
  ],
  'Recessive. pnt/pnt = Paint (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).': [
    'Recessief. pnt/pnt = Paint (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).',
    'Récessif. pnt/pnt = Paint (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).',
  ],
  'Recessive. snt/snt = Sentinel (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).': [
    'Recessief. snt/snt = Sentinel (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).',
    'Récessif. snt/snt = Sentinel (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).',
  ],
  'Recessive. spd/spd = Speckled (dark morph, strong dorsal striping, pixelated alien heads, intense blushings).': [
    'Recessief. spd/spd = Speckled (donkere morph, sterke rugstreep, gepixelde alien heads, intense blushing).',
    'Récessif. spd/spd = Speckled (morph sombre, forte rayure dorsale, alien heads pixélisées, blushing intense).',
  ],
  'Incomplete Dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.': [
    'Onvolledig dominant. Pas/pas = Pastel, Pas/Pas = Super Pastel.',
    'Dominance incomplète. Pas/pas = Pastel, Pas/Pas = Super Pastel.',
  ],
  'Incomplete Dominant. En/en = Enchi, En/En = Super Enchi. En + Jol combo = "Enchi Jolt".': [
    'Onvolledig dominant. En/en = Enchi, En/En = Super Enchi. Combinatie En + Jol = "Enchi Jolt".',
    'Dominance incomplète. En/en = Enchi, En/En = Super Enchi. Combinaison En + Jol = « Enchi Jolt ».',
  ],
  'Incomplete Dominant. Fi/fi = Fire, Fi/Fi = Black Fire.': [
    'Onvolledig dominant. Fi/fi = Fire, Fi/Fi = Black Fire.',
    'Dominance incomplète. Fi/fi = Fire, Fi/Fi = Black Fire.',
  ],
  'Incomplete Dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Cho + Sab combo = "Saar Sable"; Bon + Cho combo = "Bongo Saar".': [
    'Onvolledig dominant. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Combinatie Cho + Sab = "Saar Sable"; combinatie Bon + Cho = "Bongo Saar".',
    'Dominance incomplète. Cho/cho = Chocolate, Cho/Cho = Super Chocolate. Combinaison Cho + Sab = « Saar Sable » ; combinaison Bon + Cho = « Bongo Saar ».',
  ],
  'Incomplete Dominant. Van/van = Vanilla, Van/Van = Super Vanilla.': [
    'Onvolledig dominant. Van/van = Vanilla, Van/Van = Super Vanilla.',
    'Dominance incomplète. Van/van = Vanilla, Van/Van = Super Vanilla.',
  ],
  'Incomplete Dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Yb + Spk combo = "Puma".': [
    'Onvolledig dominant. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Combinatie Yb + Spk = "Puma".',
    'Dominance incomplète. Yb/yb = Yellow Belly, Yb/Yb = Super Yellow Belly. Combinaison Yb + Spk = « Puma ».',
  ],
  'Incomplete Dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — visually similar to Yellow Belly but genetically distinct. Grv + Yb combo = "Highway".': [
    'Onvolledig dominant. Grv/grv = Gravel, Grv/Grv = Super Gravel — lijkt op Yellow Belly maar is genetisch anders. Combinatie Grv + Yb = "Highway".',
    'Dominance incomplète. Grv/grv = Gravel, Grv/Grv = Super Gravel — visuellement proche de Yellow Belly mais génétiquement distinct. Combinaison Grv + Yb = « Highway ».',
  ],
  'Incomplete Dominant. Spc/spc = Special, Spc/Spc = Super Special. Spc + Rus combo = "The Diamond".': [
    'Onvolledig dominant. Spc/spc = Special, Spc/Spc = Super Special. Combinatie Spc + Rus = "The Diamond".',
    'Dominance incomplète. Spc/spc = Special, Spc/Spc = Super Special. Combinaison Spc + Rus = « The Diamond ».',
  ],
  'Incomplete Dominant. Ob/ob = Orange Belly (intense flaming/blushing, related to Yellow Belly), Ob/Ob = Super Orange Belly. Ob + Rhd combo = "Ob Redhead".': [
    'Onvolledig dominant. Ob/ob = Orange Belly (intense flaming/blushing, verwant aan Yellow Belly), Ob/Ob = Super Orange Belly. Combinatie Ob + Rhd = "Ob Redhead".',
    'Dominance incomplète. Ob/ob = Orange Belly (flaming/blushing intense, apparenté à Yellow Belly), Ob/Ob = Super Orange Belly. Combinaison Ob + Rhd = « Ob Redhead ».',
  ],
  'Incomplete Dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Rus + Pha combo = "Opal Diamond"; Rus + Hon combo = "Cassandra".': [
    'Onvolledig dominant. Rus/rus = Russo, Rus/Rus = Super Russo. Combinatie Rus + Pha = "Opal Diamond"; combinatie Rus + Hon = "Cassandra".',
    'Dominance incomplète. Rus/rus = Russo, Rus/Rus = Super Russo. Combinaison Rus + Pha = « Opal Diamond » ; combinaison Rus + Hon = « Cassandra ».',
  ],
  'Incomplete Dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Spe + Yb combo = "Super Stripe".': [
    'Onvolledig dominant. Spe/spe = Specter, Spe/Spe = Super Specter. Combinatie Spe + Yb = "Super Stripe".',
    'Dominance incomplète. Spe/spe = Specter, Spe/Spe = Super Specter. Combinaison Spe + Yb = « Super Stripe ».',
  ],
  'Incomplete Dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Mys + Moj combo = "Mystic Potion".': [
    'Onvolledig dominant. Mys/mys = Mystic, Mys/Mys = Super Mystic. Combinatie Mys + Moj = "Mystic Potion".',
    'Dominance incomplète. Mys/mys = Mystic, Mys/Mys = Super Mystic. Combinaison Mys + Moj = « Mystic Potion ».',
  ],
  'Incomplete Dominant. Chn/chn = Chino, Chn/Chn = Super Chino (described as looking like a brighter Phantom).': [
    'Onvolledig dominant. Chn/chn = Chino, Chn/Chn = Super Chino (omschreven als een helderdere Phantom).',
    'Dominance incomplète. Chn/chn = Chino, Chn/Chn = Super Chino (décrit comme un Phantom plus clair).',
  ],
  'Incomplete Dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Hon + Rus combo = "Cassandra"; Hon + Pha combo = "Leche"; Hon + Moj combo = "Mohoney".': [
    'Onvolledig dominant. Hon/hon = Honey, Hon/Hon = Super Honey. Combinatie Hon + Rus = "Cassandra"; combinatie Hon + Pha = "Leche"; combinatie Hon + Moj = "Mohoney".',
    'Dominance incomplète. Hon/hon = Honey, Hon/Hon = Super Honey. Combinaison Hon + Rus = « Cassandra » ; combinaison Hon + Pha = « Leche » ; combinaison Hon + Moj = « Mohoney ».',
  ],
  'Incomplete Dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tends to dominate the look of most other morphs it\'s combined with.': [
    'Onvolledig dominant. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Overheerst meestal het uiterlijk van de morphs waarmee het wordt gecombineerd.',
    'Dominance incomplète. Bam/bam = Bamboo, Bam/Bam = Super Bamboo. Tend à dominer l\'aspect de la plupart des morphs avec lesquels il est combiné.',
  ],
  'Incomplete Dominant. Sch/sch = Scaleless Head (missing scales between the eyes, divided anal scale, reduced pattern); Sch/Sch = Scaleless (full-body scaleless).': [
    'Onvolledig dominant. Sch/sch = Scaleless Head (ontbrekende schubben tussen de ogen, gedeelde anaalschub, gereduceerd patroon); Sch/Sch = Scaleless (volledig schubloos).',
    'Dominance incomplète. Sch/sch = Scaleless Head (écailles absentes entre les yeux, écaille anale divisée, motif réduit) ; Sch/Sch = Scaleless (sans écailles sur tout le corps).',
  ],
  'Incomplete Dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.': [
    'Onvolledig dominant. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.',
    'Dominance incomplète. Spn/spn = Spotnose, Spn/Spn = Super Spotnose.',
  ],
  'Incomplete Dominant. Asp/asp = Asphalt (looks almost normal except extensive flaming), Asp/Asp = Super Asphalt.': [
    'Onvolledig dominant. Asp/asp = Asphalt (ziet er bijna normaal uit, op uitgebreide flaming na), Asp/Asp = Super Asphalt.',
    'Dominance incomplète. Asp/asp = Asphalt (aspect presque normal, hormis un flaming étendu), Asp/Asp = Super Asphalt.',
  ],
  'Incomplete Dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Jol + Lor combo = "Jolt Lori"; Jol + Raz combo = "Jolt Razor"; En + Jol combo = "Enchi Jolt".': [
    'Onvolledig dominant. Jol/jol = Jolt, Jol/Jol = Super Jolt. Combinatie Jol + Lor = "Jolt Lori"; combinatie Jol + Raz = "Jolt Razor"; combinatie En + Jol = "Enchi Jolt".',
    'Dominance incomplète. Jol/jol = Jolt, Jol/Jol = Super Jolt. Combinaison Jol + Lor = « Jolt Lori » ; combinaison Jol + Raz = « Jolt Razor » ; combinaison En + Jol = « Enchi Jolt ».',
  ],
  'Incomplete Dominant. Lor/lor = Lori (genetic black back, increased pigmentation, darker look), Lor/Lor = Super Lori. Lor + Raz combo = "Lori Razor".': [
    'Onvolledig dominant. Lor/lor = Lori (genetisch zwarte rug, meer pigmentatie, donkerder uiterlijk), Lor/Lor = Super Lori. Combinatie Lor + Raz = "Lori Razor".',
    'Dominance incomplète. Lor/lor = Lori (dos noir génétique, pigmentation accrue, aspect plus sombre), Lor/Lor = Super Lori. Combinaison Lor + Raz = « Lori Razor ».',
  ],
  'Incomplete Dominant. Raz/raz = Razor (high contrast, black background, gold/rust patterning), Raz/Raz = Super Razor.': [
    'Onvolledig dominant. Raz/raz = Razor (hoog contrast, zwarte achtergrond, goud-/roestkleurig patroon), Raz/Raz = Super Razor.',
    'Dominance incomplète. Raz/raz = Razor (contraste élevé, fond noir, motif doré/rouille), Raz/Raz = Super Razor.',
  ],
  'Incomplete Dominant. Bon/bon = Bongo (black back, slightly darker overall color, reduced alien heads), Bon/Bon = Super Bongo. Bon + Cho combo = "Bongo Saar".': [
    'Onvolledig dominant. Bon/bon = Bongo (zwarte rug, iets donkerder van kleur, gereduceerde alien heads), Bon/Bon = Super Bongo. Combinatie Bon + Cho = "Bongo Saar".',
    'Dominance incomplète. Bon/bon = Bongo (dos noir, couleur générale légèrement plus sombre, alien heads réduites), Bon/Bon = Super Bongo. Combinaison Bon + Cho = « Bongo Saar ».',
  ],
  'Incomplete Dominant. Huf/huf = Huffman (genetic black back, increased pigmentation, overall darker look), Huf/Huf = Super Huffman. Huf + Jol combo = "Huffman Jolt"; Huf + Lor combo = "Huffman Lori".': [
    'Onvolledig dominant. Huf/huf = Huffman (genetisch zwarte rug, meer pigmentatie, over het geheel donkerder), Huf/Huf = Super Huffman. Combinatie Huf + Jol = "Huffman Jolt"; combinatie Huf + Lor = "Huffman Lori".',
    'Dominance incomplète. Huf/huf = Huffman (dos noir génétique, pigmentation accrue, aspect général plus sombre), Huf/Huf = Super Huffman. Combinaison Huf + Jol = « Huffman Jolt » ; combinaison Huf + Lor = « Huffman Lori ».',
  ],
  'Incomplete Dominant. Cyp/cyp = Cypress (orange, chocolate brown tones, completely striped back), Cyp/Cyp = Super Cypress. Cyp + Cho combo = "Cypress Saar"; Cyp + Bh combo = "Black Head Cypress"; Cyp + Wke combo = "Cypress Wookie".': [
    'Onvolledig dominant. Cyp/cyp = Cypress (oranje, chocoladebruine tinten, volledig gestreepte rug), Cyp/Cyp = Super Cypress. Combinatie Cyp + Cho = "Cypress Saar"; combinatie Cyp + Bh = "Black Head Cypress"; combinatie Cyp + Wke = "Cypress Wookie".',
    'Dominance incomplète. Cyp/cyp = Cypress (orange, tons brun chocolat, dos entièrement rayé), Cyp/Cyp = Super Cypress. Combinaison Cyp + Cho = « Cypress Saar » ; combinaison Cyp + Bh = « Black Head Cypress » ; combinaison Cyp + Wke = « Cypress Wookie ».',
  ],
  'Incomplete Dominant. Gra/gra = Granite (orange behind the head, striped neck, dots behind the head), Gra/Gra = Super Granite. Gra + Wom + Les + Nov + Pas combo = "Soul Reaper".': [
    'Onvolledig dominant. Gra/gra = Granite (oranje achter de kop, gestreepte nek, stippen achter de kop), Gra/Gra = Super Granite. Combinatie Gra + Wom + Les + Nov + Pas = "Soul Reaper".',
    'Dominance incomplète. Gra/gra = Granite (orange derrière la tête, cou rayé, points derrière la tête), Gra/Gra = Super Granite. Combinaison Gra + Wom + Les + Nov + Pas = « Soul Reaper ».',
  ],
  'Incomplete Dominant. Jav/jav = Java (darker, more pigmented animals with a busy pattern), Jav/Jav = Super Java.': [
    'Onvolledig dominant. Jav/jav = Java (donkerder, sterker gepigmenteerde dieren met een druk patroon), Jav/Jav = Super Java.',
    'Dominance incomplète. Jav/jav = Java (plus sombre, animaux plus pigmentés au motif chargé), Jav/Jav = Super Java.',
  ],
  'Incomplete Dominant. Bld/bld = Blade (significantly reduced pattern, no impact on overall color), Bld/Bld = Super Blade.': [
    'Onvolledig dominant. Bld/bld = Blade (sterk gereduceerd patroon, geen invloed op de algemene kleur), Bld/Bld = Super Blade.',
    'Dominance incomplète. Bld/bld = Blade (motif fortement réduit, sans effet sur la couleur générale), Bld/Bld = Super Blade.',
  ],
  'Dominant, with a distinct Super form. Cal/cal = Calico (genetic black back, white speckling especially combined with Pastel), Cal/Cal = Super Calico.': [
    'Dominant, met een aparte Super-vorm. Cal/cal = Calico (genetisch zwarte rug, witte spikkels, vooral in combinatie met Pastel), Cal/Cal = Super Calico.',
    'Dominant, avec une forme Super distincte. Cal/cal = Calico (dos noir génétique, mouchetures blanches, surtout avec Pastel), Cal/Cal = Super Calico.',
  ],
  'Dominant, with a distinct Super form. Dst/dst = Desert, Dst/Dst = Super Desert. Genetically distinct from Desert Ghost despite the similar name.': [
    'Dominant, met een aparte Super-vorm. Dst/dst = Desert, Dst/Dst = Super Desert. Genetisch anders dan Desert Ghost, ondanks de vergelijkbare naam.',
    'Dominant, avec une forme Super distincte. Dst/dst = Desert, Dst/Dst = Super Desert. Génétiquement distinct de Desert Ghost malgré le nom similaire.',
  ],
  'Incomplete Dominant. Dsc/dsc = Disco (subtle Fire-like appearance, less bright than Fire), Dsc/Dsc = Super Disco.': [
    'Onvolledig dominant. Dsc/dsc = Disco (subtiel Fire-achtig uiterlijk, minder helder dan Fire), Dsc/Dsc = Super Disco.',
    'Dominance incomplète. Dsc/dsc = Disco (aspect subtil proche de Fire, moins vif que Fire), Dsc/Dsc = Super Disco.',
  ],
  'Incomplete Dominant. Bh/bh = Black Head (dark appearance; reduces the neurological "wobble" in severe Spider-complex combinations), Bh/Bh = Super Black Head.': [
    'Onvolledig dominant. Bh/bh = Black Head (donker uiterlijk; vermindert de neurologische "wobble" bij ernstige combinaties uit het Spider-complex), Bh/Bh = Super Black Head.',
    'Dominance incomplète. Bh/bh = Black Head (aspect sombre ; réduit le « wobble » neurologique dans les combinaisons sévères du complexe Spider), Bh/Bh = Super Black Head.',
  ],
  'Incomplete Dominant. Spk/spk = Spark (near-indistinguishable from Yellow Belly but with more flames and a yellow checkerboard belly pattern), Spk/Spk = Super Spark. Spk + Yb combo = "Puma".': [
    'Onvolledig dominant. Spk/spk = Spark (bijna niet te onderscheiden van Yellow Belly, maar met meer flames en een geel dambordpatroon op de buik), Spk/Spk = Super Spark. Combinatie Spk + Yb = "Puma".',
    'Dominance incomplète. Spk/spk = Spark (presque impossible à distinguer de Yellow Belly, mais avec plus de flammes et un motif ventral en damier jaune), Spk/Spk = Super Spark. Combinaison Spk + Yb = « Puma ».',
  ],
  'Incomplete Dominant. Jag/jag = Jaguar (bright golden tone, reduced pattern), Jag/Jag = Super Jaguar.': [
    'Onvolledig dominant. Jag/jag = Jaguar (heldere goudtint, gereduceerd patroon), Jag/Jag = Super Jaguar.',
    'Dominance incomplète. Jag/jag = Jaguar (ton doré vif, motif réduit), Jag/Jag = Super Jaguar.',
  ],
  'Dominant, with a distinct Super form ("Kalabash Reduction Gene"). Krg/krg = Krg, Krg/Krg = Super Krg.': [
    'Dominant, met een aparte Super-vorm ("Kalabash Reduction Gene"). Krg/krg = Krg, Krg/Krg = Super Krg.',
    'Dominant, avec une forme Super distincte (« Kalabash Reduction Gene »). Krg/krg = Krg, Krg/Krg = Super Krg.',
  ],
  'Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.': [
    'Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.',
    'Dominant. Ahi/ahi = Ahi, Ahi/Ahi = Super Ahi.',
  ],
  'Incomplete Dominant. Dot/dot = Dot (typical Granite-like appearance), Dot/Dot = Super Dot.': [
    'Onvolledig dominant. Dot/dot = Dot (typisch Granite-achtig uiterlijk), Dot/Dot = Super Dot.',
    'Dominance incomplète. Dot/dot = Dot (aspect typique proche de Granite), Dot/Dot = Super Dot.',
  ],
  'Dominant, with a distinct Super form. Web/web = Web (golden color, reduced pattern), Web/Web = Super Web.': [
    'Dominant, met een aparte Super-vorm. Web/web = Web (gouden kleur, gereduceerd patroon), Web/Web = Super Web.',
    'Dominant, avec une forme Super distincte. Web/web = Web (couleur dorée, motif réduit), Web/Web = Super Web.',
  ],
  'Dominant, with a distinct Super form. Acd/acd = Acid (a granite-like morph), Acd/Acd = Super Acid.': [
    'Dominant, met een aparte Super-vorm. Acd/acd = Acid (een granite-achtige morph), Acd/Acd = Super Acid.',
    'Dominant, avec une forme Super distincte. Acd/acd = Acid (un morph de type granite), Acd/Acd = Super Acid.',
  ],
  'Incomplete Dominant. Bng/bng = Bang (brighter orange, Orange-Dream-like appearance), Bng/Bng = Super Bang.': [
    'Onvolledig dominant. Bng/bng = Bang (helderder oranje, Orange Dream-achtig uiterlijk), Bng/Bng = Super Bang.',
    'Dominance incomplète. Bng/bng = Bang (orange plus vif, aspect proche d\'Orange Dream), Bng/Bng = Super Bang.',
  ],
  'Dominant, with a distinct Super form. Caf/caf = Cafe (darker animal, white flames, high contrast), Caf/Caf = Super Cafe.': [
    'Dominant, met een aparte Super-vorm. Caf/caf = Cafe (donkerder dier, witte flames, hoog contrast), Caf/Caf = Super Cafe.',
    'Dominant, avec une forme Super distincte. Caf/caf = Cafe (animal plus sombre, flammes blanches, contraste élevé), Caf/Caf = Super Cafe.',
  ],
  'Incomplete Dominant. Gob/gob = Gobi (reduced, bright morph), Gob/Gob = Super Gobi.': [
    'Onvolledig dominant. Gob/gob = Gobi (gereduceerd, heldere morph), Gob/Gob = Super Gobi.',
    'Dominance incomplète. Gob/gob = Gobi (réduit, morph vif), Gob/Gob = Super Gobi.',
  ],
  'Incomplete Dominant. Grm/grm = Grim (Granite-like, orange behind the head, striped neck, dots behind the head), Grm/Grm = Super Grim (aka "Grim Reaper").': [
    'Onvolledig dominant. Grm/grm = Grim (Granite-achtig, oranje achter de kop, gestreepte nek, stippen achter de kop), Grm/Grm = Super Grim (ook bekend als "Grim Reaper").',
    'Dominance incomplète. Grm/grm = Grim (proche de Granite, orange derrière la tête, cou rayé, points derrière la tête), Grm/Grm = Super Grim (alias « Grim Reaper »).',
  ],
  'Incomplete Dominant. Jed/jed = Jedi (striped appearance, more reduced, excessive flames), Jed/Jed = Super Jedi.': [
    'Onvolledig dominant. Jed/jed = Jedi (gestreept uiterlijk, sterker gereduceerd, overvloedige flames), Jed/Jed = Super Jedi.',
    'Dominance incomplète. Jed/jed = Jedi (aspect rayé, plus réduit, flammes abondantes), Jed/Jed = Super Jedi.',
  ],
  'Dominant, with a distinct Super form. Nov/nov = Nova (darker morph, reduced alien heads, white speckles in the flames), Nov/Nov = Super Nova.': [
    'Dominant, met een aparte Super-vorm. Nov/nov = Nova (donkerdere morph, gereduceerde alien heads, witte spikkels in de flames), Nov/Nov = Super Nova.',
    'Dominant, avec une forme Super distincte. Nov/nov = Nova (morph plus sombre, alien heads réduites, mouchetures blanches dans les flammes), Nov/Nov = Super Nova.',
  ],
  'Dominant. Bad/bad = Black Adder (genetic black back), Bad/Bad = Super Black Adder.': [
    'Dominant. Bad/bad = Black Adder (genetisch zwarte rug), Bad/Bad = Super Black Adder.',
    'Dominant. Bad/bad = Black Adder (dos noir génétique), Bad/Bad = Super Black Adder.',
  ],
  'Dominant. Bgo/bgo = Bingo (Y-shaped marking behind the head, significant tail/neck stripe, irregular body patterning), Bgo/Bgo = Super Bingo.': [
    'Dominant. Bgo/bgo = Bingo (Y-vormige tekening achter de kop, duidelijke staart-/nekstreep, onregelmatig lichaamspatroon), Bgo/Bgo = Super Bingo.',
    'Dominant. Bgo/bgo = Bingo (marque en Y derrière la tête, rayure marquée sur la queue/le cou, motif corporel irrégulier), Bgo/Bgo = Super Bingo.',
  ],
  'Dominant. Blz/blz = Blaze (a highlighter gene that makes most combos brighter), Blz/Blz = Super Blaze.': [
    'Dominant. Blz/blz = Blaze (een highlighter-gen dat de meeste combinaties helderder maakt), Blz/Blz = Super Blaze.',
    'Dominant. Blz/blz = Blaze (un gène « highlighter » qui rend la plupart des combinaisons plus vives), Blz/Blz = Super Blaze.',
  ],
  'Incomplete Dominant. Blt/blt = Blitz (broken-up alien heads that swirl around like a hurricane), Blt/Blt = Super Blitz.': [
    'Onvolledig dominant. Blt/blt = Blitz (opgebroken alien heads die rondkolken als een orkaan), Blt/Blt = Super Blitz.',
    'Dominance incomplète. Blt/blt = Blitz (alien heads morcelées qui tourbillonnent comme un ouragan), Blt/Blt = Super Blitz.',
  ],
  'Incomplete Dominant. Crm/crm = Creme (significantly reduced appearance, clean sides, striped back), Crm/Crm = Super Creme.': [
    'Onvolledig dominant. Crm/crm = Creme (sterk gereduceerd uiterlijk, schone flanken, gestreepte rug), Crm/Crm = Super Creme.',
    'Dominance incomplète. Crm/crm = Creme (aspect fortement réduit, flancs nets, dos rayé), Crm/Crm = Super Creme.',
  ],
  'Incomplete Dominant. Gnx/gnx = Genex (a highlighter gene mostly used in piebald combinations), Gnx/Gnx = Super Genex.': [
    'Onvolledig dominant. Gnx/gnx = Genex (een highlighter-gen dat vooral in Piebald-combinaties wordt gebruikt), Gnx/Gnx = Super Genex.',
    'Dominance incomplète. Gnx/gnx = Genex (un gène « highlighter » surtout utilisé dans les combinaisons Piebald), Gnx/Gnx = Super Genex.',
  ],
  'Dominant, with a distinct Super form. Nya/nya = Nyala (darker appearance, intensive flaming, dorsal stripe, faded orange color at the start of the neck), Nya/Nya = Super Nyala.': [
    'Dominant, met een aparte Super-vorm. Nya/nya = Nyala (donkerder uiterlijk, intensieve flaming, rugstreep, vervaagd oranje aan het begin van de nek), Nya/Nya = Super Nyala.',
    'Dominant, avec une forme Super distincte. Nya/nya = Nyala (aspect plus sombre, flaming intense, rayure dorsale, orange estompé à la base du cou), Nya/Nya = Super Nyala.',
  ],
  'Incomplete Dominant. Orb/orb = Orbit (granite-type morph, orange right behind the head, striped neck, dots behind the head), Orb/Orb = Super Orbit.': [
    'Onvolledig dominant. Orb/orb = Orbit (granite-achtige morph, oranje direct achter de kop, gestreepte nek, stippen achter de kop), Orb/Orb = Super Orbit.',
    'Dominance incomplète. Orb/orb = Orbit (morph de type granite, orange juste derrière la tête, cou rayé, points derrière la tête), Orb/Orb = Super Orbit.',
  ],
  'Incomplete Dominant. Pxl/pxl = Pixel (granite-type morph, orange right behind the head, striped neck, dots behind the head), Pxl/Pxl = Super Pixel.': [
    'Onvolledig dominant. Pxl/pxl = Pixel (granite-achtige morph, oranje direct achter de kop, gestreepte nek, stippen achter de kop), Pxl/Pxl = Super Pixel.',
    'Dominance incomplète. Pxl/pxl = Pixel (morph de type granite, orange juste derrière la tête, cou rayé, points derrière la tête), Pxl/Pxl = Super Pixel.',
  ],
  'Incomplete Dominant. Qke/qke = Quake (genetic black back, increased pigmentation, overall darker look), Qke/Qke = Super Quake.': [
    'Onvolledig dominant. Qke/qke = Quake (genetisch zwarte rug, meer pigmentatie, over het geheel donkerder), Qke/Qke = Super Quake.',
    'Dominance incomplète. Qke/qke = Quake (dos noir génétique, pigmentation accrue, aspect général plus sombre), Qke/Qke = Super Quake.',
  ],
  'Incomplete Dominant. Sat/sat = Satin (black back, additional spotting, overall darker appearance), Sat/Sat = Super Satin.': [
    'Onvolledig dominant. Sat/sat = Satin (zwarte rug, extra vlekken, over het geheel donkerder), Sat/Sat = Super Satin.',
    'Dominance incomplète. Sat/sat = Satin (dos noir, taches supplémentaires, aspect général plus sombre), Sat/Sat = Super Satin.',
  ],
  'Incomplete Dominant. Hur/hur = Hurricane (increased pigmentation, disturbed alien heads, swirls resembling a hurricane), Hur/Hur = Super Hurricane (aka "Hayabusa").': [
    'Onvolledig dominant. Hur/hur = Hurricane (meer pigmentatie, verstoorde alien heads, kolken die op een orkaan lijken), Hur/Hur = Super Hurricane (ook bekend als "Hayabusa").',
    'Dominance incomplète. Hur/hur = Hurricane (pigmentation accrue, alien heads perturbées, tourbillons rappelant un ouragan), Hur/Hur = Super Hurricane (alias « Hayabusa »).',
  ],
  'Incomplete Dominant. Cpr/cpr = Copper (similar in appearance to Mahogany, granite-like alien heads, darker appearance), Cpr/Cpr = Super Copper.': [
    'Onvolledig dominant. Cpr/cpr = Copper (lijkt op Mahogany, granite-achtige alien heads, donkerder uiterlijk), Cpr/Cpr = Super Copper.',
    'Dominance incomplète. Cpr/cpr = Copper (aspect proche de Mahogany, alien heads de type granite, aspect plus sombre), Cpr/Cpr = Super Copper.',
  ],
  'Incomplete Dominant. Fsn/fsn = Fusion (a highlighter gene), Fsn/Fsn = Super Fusion.': [
    'Onvolledig dominant. Fsn/fsn = Fusion (een highlighter-gen), Fsn/Fsn = Super Fusion.',
    'Dominance incomplète. Fsn/fsn = Fusion (un gène « highlighter »), Fsn/Fsn = Super Fusion.',
  ],
  'Incomplete Dominant. Ksm/ksm = Kosmos (extreme Granite-like morph, orange behind the head, striped neck, dots behind the head, extreme pigmentation in the alien heads), Ksm/Ksm = Super Kosmos.': [
    'Onvolledig dominant. Ksm/ksm = Kosmos (extreem Granite-achtige morph, oranje achter de kop, gestreepte nek, stippen achter de kop, extreme pigmentatie in de alien heads), Ksm/Ksm = Super Kosmos.',
    'Dominance incomplète. Ksm/ksm = Kosmos (morph extrême de type Granite, orange derrière la tête, cou rayé, points derrière la tête, pigmentation extrême dans les alien heads), Ksm/Ksm = Super Kosmos.',
  ],
  'Incomplete Dominant. Rpr/rpr = Reaper (granite-type morph, orange behind the head, striped neck, dots behind the head), Rpr/Rpr = Super Reaper.': [
    'Onvolledig dominant. Rpr/rpr = Reaper (granite-achtige morph, oranje achter de kop, gestreepte nek, stippen achter de kop), Rpr/Rpr = Super Reaper.',
    'Dominance incomplète. Rpr/rpr = Reaper (morph de type granite, orange derrière la tête, cou rayé, points derrière la tête), Rpr/Rpr = Super Reaper.',
  ],
  'Dominant, with a distinct Super form. Stc/stc = Static (a granite-like morph), Stc/Stc = Super Static.': [
    'Dominant, met een aparte Super-vorm. Stc/stc = Static (een granite-achtige morph), Stc/Stc = Super Static.',
    'Dominant, avec une forme Super distincte. Stc/stc = Static (un morph de type granite), Stc/Stc = Super Static.',
  ],
  'Incomplete Dominant. Trj/trj = Trojan (alien heads, intense orange color), Trj/Trj = Super Trojan.': [
    'Onvolledig dominant. Trj/trj = Trojan (alien heads, intens oranje kleur), Trj/Trj = Super Trojan.',
    'Dominance incomplète. Trj/trj = Trojan (alien heads, couleur orange intense), Trj/Trj = Super Trojan.',
  ],
  'Incomplete Dominant. Wke/wke = Wookie (dark appearance, reduced alien heads, smaller size, intense flaming), Wke/Wke = Super Wookie.': [
    'Onvolledig dominant. Wke/wke = Wookie (donker uiterlijk, gereduceerde alien heads, kleiner formaat, intense flaming), Wke/Wke = Super Wookie.',
    'Dominance incomplète. Wke/wke = Wookie (aspect sombre, alien heads réduites, taille plus petite, flaming intense), Wke/Wke = Super Wookie.',
  ],
  'Incomplete Dominant. Zwd/zwd = Zuwadi (striped neck, dots behind the head, pixilated alien heads), Zwd/Zwd = Super Zuwadi.': [
    'Onvolledig dominant. Zwd/zwd = Zuwadi (gestreepte nek, stippen achter de kop, gepixelde alien heads), Zwd/Zwd = Super Zuwadi.',
    'Dominance incomplète. Zwd/zwd = Zuwadi (cou rayé, points derrière la tête, alien heads pixélisées), Zwd/Zwd = Super Zuwadi.',
  ],
  'Incomplete Dominant. Mar/mar = Mario (golden colour, sharp flames, white lining around flames), Mar/Mar = Super Mario.': [
    'Onvolledig dominant. Mar/mar = Mario (gouden kleur, scherpe flames, witte rand om de flames), Mar/Mar = Super Mario.',
    'Dominance incomplète. Mar/mar = Mario (couleur dorée, flammes nettes, contour blanc autour des flammes), Mar/Mar = Super Mario.',
  ],
  'Incomplete Dominant. Pch/pch = Peach (more orange appearance, reduction of the alien heads), Pch/Pch = Super Peach.': [
    'Onvolledig dominant. Pch/pch = Peach (oranjer uiterlijk, reductie van de alien heads), Pch/Pch = Super Peach.',
    'Dominance incomplète. Pch/pch = Peach (aspect plus orangé, réduction des alien heads), Pch/Pch = Super Peach.',
  ],
  'Incomplete Dominant. Rvn/rvn = Raven (black back, additional spotting, overall darker appearance), Rvn/Rvn = Super Raven.': [
    'Onvolledig dominant. Rvn/rvn = Raven (zwarte rug, extra vlekken, over het geheel donkerder), Rvn/Rvn = Super Raven.',
    'Dominance incomplète. Rvn/rvn = Raven (dos noir, taches supplémentaires, aspect général plus sombre), Rvn/Rvn = Super Raven.',
  ],
  'Dominant. Sgr/sgr = Sugar (genetic black back, white speckling on the sides especially combined with Pastel), Sgr/Sgr = Super Sugar.': [
    'Dominant. Sgr/sgr = Sugar (genetisch zwarte rug, witte spikkels op de flanken, vooral in combinatie met Pastel), Sgr/Sgr = Super Sugar.',
    'Dominant. Sgr/sgr = Sugar (dos noir génétique, mouchetures blanches sur les flancs, surtout avec Pastel), Sgr/Sgr = Super Sugar.',
  ],
  'Incomplete Dominant. Vdo/vdo = Vudoo (striped neck, dots behind the head, pixilated alien heads), Vdo/Vdo = Super Vudoo.': [
    'Onvolledig dominant. Vdo/vdo = Vudoo (gestreepte nek, stippen achter de kop, gepixelde alien heads), Vdo/Vdo = Super Vudoo.',
    'Dominance incomplète. Vdo/vdo = Vudoo (cou rayé, points derrière la tête, alien heads pixélisées), Vdo/Vdo = Super Vudoo.',
  ],
  'Incomplete Dominant. Mos/mos = Mosaic (dorsal stripe, brighter appearance, alien heads outlined with dark black and white lined flames), Mos/Mos = Super Mosaic.': [
    'Onvolledig dominant. Mos/mos = Mosaic (rugstreep, helderder uiterlijk, alien heads met diepzwarte omlijning en flames met witte rand), Mos/Mos = Super Mosaic.',
    'Dominance incomplète. Mos/mos = Mosaic (rayure dorsale, aspect plus vif, alien heads cernées de noir profond et flammes bordées de blanc), Mos/Mos = Super Mosaic.',
  ],
  'Dominant, with a distinct Super form. Rgn/rgn = Red Gene (darker orange look, often pops up in Black Head combos), Rgn/Rgn = Super Red Gene.': [
    'Dominant, met een aparte Super-vorm. Rgn/rgn = Red Gene (donkerder oranje uiterlijk, duikt vaak op in Black Head-combinaties), Rgn/Rgn = Super Red Gene.',
    'Dominant, avec une forme Super distincte. Rgn/rgn = Red Gene (aspect orange plus foncé, apparaît souvent dans les combinaisons Black Head), Rgn/Rgn = Super Red Gene.',
  ],
  'Incomplete Dominant. Rhd/rhd = Redhead (high contrast, black background, gold/rust patterning, white lines around alien heads, granite-like neck pattern), Rhd/Rhd = Super Redhead.': [
    'Onvolledig dominant. Rhd/rhd = Redhead (hoog contrast, zwarte achtergrond, goud-/roestkleurig patroon, witte lijnen om de alien heads, granite-achtig nekpatroon), Rhd/Rhd = Super Redhead.',
    'Dominance incomplète. Rhd/rhd = Redhead (contraste élevé, fond noir, motif doré/rouille, lignes blanches autour des alien heads, motif du cou de type granite), Rhd/Rhd = Super Redhead.',
  ],
  'Incomplete Dominant. Stk/stk = Striker (stretched out alien heads), Stk/Stk = Super Striker.': [
    'Onvolledig dominant. Stk/stk = Striker (uitgerekte alien heads), Stk/Stk = Super Striker.',
    'Dominance incomplète. Stk/stk = Striker (alien heads étirées), Stk/Stk = Super Striker.',
  ],
  'Incomplete Dominant. Tar/tar = Taronja (reduced pattern, black back, intense orange color), Tar/Tar = Super Taronja.': [
    'Onvolledig dominant. Tar/tar = Taronja (gereduceerd patroon, zwarte rug, intens oranje kleur), Tar/Tar = Super Taronja.',
    'Dominance incomplète. Tar/tar = Taronja (motif réduit, dos noir, couleur orange intense), Tar/Tar = Super Taronja.',
  ],
  'Incomplete Dominant. Mck/mck = Mckenzie (brighter look, typical Fire headstamp), Mck/Mck = Super Mckenzie.': [
    'Onvolledig dominant. Mck/mck = Mckenzie (helderder uiterlijk, typische Fire-koptekening), Mck/Mck = Super Mckenzie.',
    'Dominance incomplète. Mck/mck = Mckenzie (aspect plus vif, marque de tête typique de Fire), Mck/Mck = Super Mckenzie.',
  ],
  'Dominant, with a distinct Super form. Stg/stg = Stranger (dark appearance, large white pixilated alien heads, dorsal stripe), Stg/Stg = Super Stranger.': [
    'Dominant, met een aparte Super-vorm. Stg/stg = Stranger (donker uiterlijk, grote, witte, gepixelde alien heads, rugstreep), Stg/Stg = Super Stranger.',
    'Dominant, avec une forme Super distincte. Stg/stg = Stranger (aspect sombre, grandes alien heads blanches pixélisées, rayure dorsale), Stg/Stg = Super Stranger.',
  ],
  'Incomplete Dominant. Nny/nny = Nanny (a granite type morph), Nny/Nny = Super Nanny.': [
    'Onvolledig dominant. Nny/nny = Nanny (een granite-achtige morph), Nny/Nny = Super Nanny.',
    'Dominance incomplète. Nny/nny = Nanny (un morph de type granite), Nny/Nny = Super Nanny.',
  ],
  'Incomplete Dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Part of a "Black Eyed Leucistic" complex, distinct from this engine\'s Blue-Eyed Leucistic BEL complex (Lesser/Mojave/Butter/Phantom/Het Daddy).': [
    'Onvolledig dominant. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Onderdeel van een "Black Eyed Leucistic"-complex, los van het Blue-Eyed Leucistic BEL-complex van deze calculator (Lesser/Mojave/Butter/Phantom/Het Daddy).',
    'Dominance incomplète. Lmb/lmb = Lemonback, Lmb/Lmb = Super Lemonback. Fait partie d\'un complexe « Black Eyed Leucistic », distinct du complexe BEL Blue-Eyed Leucistic de ce calculateur (Lesser/Mojave/Butter/Phantom/Het Daddy).',
  ],
  'Incomplete Dominant, 5th member of the BEL complex (with Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.': [
    'Onvolledig dominant, 5e lid van het BEL-complex (met Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.',
    'Dominance incomplète, 5e membre du complexe BEL (avec Lesser/Mojave/Butter/Phantom). Dad/dad = Het Daddy, Dad/Dad = Super Het Daddy.',
  ],
  'Incomplete Dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.': [
    'Onvolledig dominant. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.',
    'Dominance incomplète. Pin/pin = Pinstripe, Pin/Pin = Super Pinstripe.',
  ],
  'Incomplete Dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.': [
    'Onvolledig dominant. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.',
    'Dominance incomplète. Puz/puz = Puzzle, Puz/Puz = Super Puzzle.',
  ],
  'Incomplete Dominant. Wom/wom = Woma, Wom/Wom = Super Woma.': [
    'Onvolledig dominant. Wom/wom = Woma, Wom/Wom = Super Woma.',
    'Dominance incomplète. Wom/wom = Woma, Wom/Wom = Super Woma.',
  ],
  'Incomplete Dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Cho + Sab combo = "Saar Sable".': [
    'Onvolledig dominant. Sab/sab = Sable, Sab/Sab = Super Sable. Combinatie Cho + Sab = "Saar Sable".',
    'Dominance incomplète. Sab/sab = Sable, Sab/Sab = Super Sable. Combinaison Cho + Sab = « Saar Sable ».',
  ],
  'Incomplete Dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.': [
    'Onvolledig dominant. Od/od = Orange Dream, Od/Od = Super Orange Dream.',
    'Dominance incomplète. Od/od = Orange Dream, Od/Od = Super Orange Dream.',
  ],
  'Incomplete Dominant, homozygous lethal. Cha/cha = Champagne. Cha/Cha is not viable and excluded from combinations.': [
    'Onvolledig dominant, homozygoot letaal. Cha/cha = Champagne. Cha/Cha is niet levensvatbaar en wordt uit combinaties weggelaten.',
    'Dominance incomplète, létal à l\'état homozygote. Cha/cha = Champagne. Cha/Cha n\'est pas viable et est exclu des combinaisons.',
  ],
  'Dominant. Sp/sp = Spider; Sp/Sp shows the same phenotype (no distinct homozygous form). Associated with a neurological "wobble" condition.': [
    'Dominant. Sp/sp = Spider; Sp/Sp toont hetzelfde fenotype (geen aparte homozygote vorm). Gaat samen met een neurologische aandoening ("wobble").',
    'Dominant. Sp/sp = Spider ; Sp/Sp montre le même phénotype (pas de forme homozygote distincte). Associé à un trouble neurologique (« wobble »).',
  ],
  'Incomplete Dominant, member of the BEL complex (with Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. Combining with a different BEL member gives the shared "Blue-Eyed Leucistic" name.': [
    'Onvolledig dominant, lid van het BEL-complex (met Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. In combinatie met een ander BEL-lid ontstaat de gedeelde naam "Blue-Eyed Leucistic".',
    'Dominance incomplète, membre du complexe BEL (avec Mojave/Butter/Phantom/Het Daddy). Les/Les = Super Lesser. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ».',
  ],
  'Incomplete Dominant, member of the BEL complex (with Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. Combining with a different BEL member gives the shared "Blue-Eyed Leucistic" name. Hon + Moj combo = "Mohoney".': [
    'Onvolledig dominant, lid van het BEL-complex (met Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. In combinatie met een ander BEL-lid ontstaat de gedeelde naam "Blue-Eyed Leucistic". Combinatie Hon + Moj = "Mohoney".',
    'Dominance incomplète, membre du complexe BEL (avec Lesser/Butter/Phantom/Het Daddy). Moj/Moj = Super Mojave. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ». Combinaison Hon + Moj = « Mohoney ».',
  ],
  'Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. Combining with a different BEL member gives the shared "Blue-Eyed Leucistic" name.': [
    'Onvolledig dominant, lid van het BEL-complex (met Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. In combinatie met een ander BEL-lid ontstaat de gedeelde naam "Blue-Eyed Leucistic".',
    'Dominance incomplète, membre du complexe BEL (avec Lesser/Mojave/Phantom/Het Daddy). But/But = Super Butter. La combinaison avec un autre membre BEL donne le nom commun « Blue-Eyed Leucistic ».',
  ],
  'Incomplete Dominant, member of the BEL complex (with Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Rus + Pha combo = "Opal Diamond"; Hon + Pha combo = "Leche".': [
    'Onvolledig dominant, lid van het BEL-complex (met Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Combinatie Rus + Pha = "Opal Diamond"; combinatie Hon + Pha = "Leche".',
    'Dominance incomplète, membre du complexe BEL (avec Lesser/Mojave/Butter/Het Daddy). Pha/Pha = Super Phantom. Combinaison Rus + Pha = « Opal Diamond » ; combinaison Hon + Pha = « Leche ».',
  ],
  'True multi-allelic locus — Cinnamon and Black Pastel are different alleles of the same gene. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (neither super form).': [
    'Echte locus met meerdere allelen — Cinnamon en Black Pastel zijn verschillende allelen van hetzelfde gen. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (geen van beide is een superform).',
    'Véritable locus multi-allélique — Cinnamon et Black Pastel sont des allèles différents du même gène. Cin/Cin = Super Cinnamon, Bp/Bp = Super Black Pastel, Cin/Bp = Cinnamon Black Pastel compound (aucune des deux super formes).',
  ],
  'True multi-allelic locus — Albino and Candy are different alleles of the same recessive gene. A single copy of either allele (Alb/n or Cdy/n) is an invisible carrier, not a visible trait. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.': [
    'Echte locus met meerdere allelen — Albino en Candy zijn verschillende allelen van hetzelfde recessieve gen. Eén kopie van een van beide allelen (Alb/n of Cdy/n) maakt een onzichtbare drager, geen zichtbaar kenmerk. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.',
    'Véritable locus multi-allélique — Albino et Candy sont des allèles différents du même gène récessif. Une seule copie de l\'un ou l\'autre allèle (Alb/n ou Cdy/n) donne un porteur invisible, pas un trait visible. Alb/Alb = Albino, Cdy/Cdy = Candy, Alb/Cdy = Candino.',
  ],
  'True multi-allelic locus — Lace and GHI are different alleles of the same gene, both visible with a single copy. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.': [
    'Echte locus met meerdere allelen — Lace en GHI zijn verschillende allelen van hetzelfde gen; beide zijn al met één kopie zichtbaar. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.',
    'Véritable locus multi-allélique — Lace et GHI sont des allèles différents du même gène, tous deux visibles avec une seule copie. Lac/n = Lace, Ghi/n = GHI, Lac/Lac = Super Lace, Ghi/Ghi = Super Ghi, Ghi/Lac = Lace Ghi compound.',
  ],
  'Incomplete Dominant. Ban/ban = Banana, Ban/Ban = Super Banana.': [
    'Onvolledig dominant. Ban/ban = Banana, Ban/Ban = Super Banana.',
    'Dominance incomplète. Ban/ban = Banana, Ban/Ban = Super Banana.',
  ],
  'Incomplete Dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.': [
    'Onvolledig dominant. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.',
    'Dominance incomplète. Cg/cg = Coral Glow, Cg/Cg = Super Coral Glow.',
  ],
  'A/- = Agouti, a/a = Black.': [
    'A/- = Agouti, a/a = Black.',
    'A/- = Agouti, a/a = Black.',
  ],
  'Recessive. b/b = Chocolate (Black base) or Black Eyed Argente (Agouti base).': [
    'Recessief. b/b = Chocolate (basis Black) of Black Eyed Argente (basis Agouti).',
    'Récessif. b/b = Chocolate (base Black) ou Black Eyed Argente (base Agouti).',
  ],
  'Recessive. d/d = Blue (Black base) or Opal (Agouti base).': [
    'Recessief. d/d = Blue (basis Black) of Opal (basis Agouti).',
    'Récessif. d/d = Blue (base Black) ou Opal (base Agouti).',
  ],
  'Recessive. p/p = Dove (Black base) or Argente (Agouti base).': [
    'Recessief. p/p = Dove (basis Black) of Argente (basis Agouti).',
    'Récessif. p/p = Dove (base Black) ou Argente (base Agouti).',
  ],
  'Recessive, fully epistatic for color. c/c = Albino regardless of other color loci (still shows pattern/coat suffixes).': [
    'Recessief, volledig epistatisch voor kleur. c/c = Albino ongeacht andere kleurloci (toont nog wel achtervoegsels voor patroon/vacht).',
    'Récessif, entièrement épistatique pour la couleur. c/c = Albino quels que soient les autres locus de couleur (montre toujours les suffixes de motif/pelage).',
  ],
  'Recessive. di/di prefixes "Dilute " onto the computed color (e.g. Dilute Platinum). Does not affect Albino.': [
    'Recessief. di/di zet "Dilute" voor de berekende kleur (bijv. Dilute Platinum). Heeft geen invloed op Albino.',
    'Récessif. di/di ajoute le préfixe « Dilute » à la couleur calculée (ex. Dilute Platinum). Sans effet sur Albino.',
  ],
  'Recessive, own independent color mutation — overrides b/d/p entirely. dg/dg = Dark Grey (Black base) or Dark Grey Agouti (Agouti base).': [
    'Recessief, eigen onafhankelijke kleurmutatie — overheerst b/d/p volledig. dg/dg = Dark Grey (basis Black) of Dark Grey Agouti (basis Agouti).',
    'Récessif, mutation de couleur indépendante — prime entièrement sur b/d/p. dg/dg = Dark Grey (base Black) ou Dark Grey Agouti (base Agouti).',
  ],
  'Recessive. u/u = Umbrous (suffix).': [
    'Recessief. u/u = Umbrous (achtervoegsel).',
    'Récessif. u/u = Umbrous (suffixe).',
  ],
  'Dominant. Mo/mo or Mo/Mo = Mottled. Mo/Mo is viable (just more mottling).': [
    'Dominant. Mo/mo of Mo/Mo = Mottled. Mo/Mo is levensvatbaar (alleen meer mottling).',
    'Dominant. Mo/mo ou Mo/Mo = Mottled. Mo/Mo est viable (simplement plus de mottling).',
  ],
  'Dominant, homozygous lethal. Mi/mi = Ruby Eyed Mottled. Distinct gene from Mo — together they produce "Double (Ruby Eyed) Mottled".': [
    'Dominant, homozygoot letaal. Mi/mi = Ruby Eyed Mottled. Ander gen dan Mo — samen geven ze "Double (Ruby Eyed) Mottled".',
    'Dominant, létal à l\'état homozygote. Mi/mi = Ruby Eyed Mottled. Gène distinct de Mo — ensemble, ils donnent « Double (Ruby Eyed) Mottled ».',
  ],
  'Dominant, homozygous lethal. Si/si = Platinum, overrides A/B/D/P base color (still combines with Dilute prefix and pattern/coat suffixes).': [
    'Dominant, homozygoot letaal. Si/si = Platinum, overrides A/B/D/P base color (combineert nog wel met het voorvoegsel Dilute en achtervoegsels voor patroon/vacht).',
    'Dominant, létal à l\'état homozygote. Si/si = Platinum, overrides A/B/D/P base color (se combine toujours avec le préfixe Dilute et les suffixes de motif/pelage).',
  ],
  'Recessive coat texture. rx/rx = Rex.': [
    'Recessieve vachtstructuur. rx/rx = Rex.',
    'Texture de pelage récessive. rx/rx = Rex.',
  ],
  'Recessive coat texture. sa/sa = Satin.': [
    'Recessieve vachtstructuur. sa/sa = Satin.',
    'Texture de pelage récessive. sa/sa = Satin.',
  ],
  'Recessive coat texture. wa/wa = Wavy.': [
    'Recessieve vachtstructuur. wa/wa = Wavy.',
    'Texture de pelage récessive. wa/wa = Wavy.',
  ],
  'Ds/Ds is shown as Black Eyed White. Some breeders report it as lethal without a modifier gene, so the genotype is disputed.': [
    'Ds/Ds wordt getoond als Black Eyed White. Sommige fokkers melden dat het zonder modificatorgen letaal is, dus het genotype is omstreden.',
    'Ds/Ds est affiché comme Black Eyed White. Certains éleveurs le signalent comme létal sans gène modificateur ; le génotype est donc contesté.',
  ],
  'Sapphire combined with Dominant Spot is not yet confirmed by all sources.': [
    'Sapphire in combinatie met Dominant Spot is nog niet door alle bronnen bevestigd.',
    'Sapphire combiné à Dominant Spot n\'est pas encore confirmé par toutes les sources.',
  ],
  'Recessive. d/d = Sapphire, a blue-grey agouti. First seen 2019.': [
    'Recessief. d/d = Sapphire, een blauwgrijze agouti. Voor het eerst gezien in 2019.',
    'Récessif. d/d = Sapphire, un agouti gris-bleu. Observé pour la première fois en 2019.',
  ],
  'Dominant. Ds/ds = Dominant Spot (white patches, colour mainly along the dorsal stripe). Ds/Ds = Black Eyed White (disputed).': [
    'Dominant. Ds/ds = Dominant Spot (witte vlekken, kleur vooral langs de rugstreep). Ds/Ds = Black Eyed White (omstreden).',
    'Dominant. Ds/ds = Dominant Spot (taches blanches, couleur surtout le long de la raie dorsale). Ds/Ds = Black Eyed White (contesté).',
  ],
  'Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)': [
    'Burmese is aanwezig maar niet zichtbaar — vereist een beperkend C-allel (ch, cm of c)',
    'Burmese présent mais non visible — nécessite un allèle C restrictif (ch, cm ou c)',
  ],
  'Homozygous Burmese present but does not visually express — requires a restrictive C allele (ch, cm, or c)': [
    'Homozygoot Burmese is aanwezig maar niet zichtbaar — vereist een beperkend C-allel (ch, cm of c)',
    'Burmese homozygote présent mais non visible — nécessite un allèle C restrictif (ch, cm ou c)',
  ],
  'A/- = Agouti, a/a = Black': [
    'A/- = Agouti, a/a = Black',
    'A/- = Agouti, a/a = Black',
  ],
  'b/b = Chocolate (Black) or Chocolate Agouti': [
    'b/b = Chocolate (Black) of Chocolate Agouti',
    'b/b = Chocolate (Black) ou Chocolate Agouti',
  ],
  'Dominant, hypostatic to C-locus. Be/be or Be/Be = "Black Eyed" prefix on the base phenotype (Be + c/c = Ivory instead).': [
    'Dominant, hypostatisch ten opzichte van de C-locus. Be/be of Be/Be = voorvoegsel "Black Eyed" bij het basisfenotype (Be + c/c = in plaats daarvan Ivory).',
    'Dominant, hypostatique au locus C. Be/be ou Be/Be = préfixe « Black Eyed » sur le phénotype de base (Be + c/c = Ivory à la place).',
  ],
  'Requires restrictive C to express. Bu/bu = Burmese, Bu/Bu = Sable': [
    'Vereist een beperkend C-allel om zichtbaar te zijn. Bu/bu = Burmese, Bu/Bu = Sable',
    'Nécessite un allèle C restrictif pour s\'exprimer. Bu/bu = Burmese, Bu/Bu = Sable',
  ],
  'c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese': [
    'c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese',
    'c/c = Albino, ch/ch = Siamese, ch/c = Himalayan, cm/* = Marten, ct/* = Tonkinese',
  ],
  'd/d = Russian Blue (Black) or Russian Blue Agouti': [
    'd/d = Russian Blue (Black) of Russian Blue Agouti',
    'd/d = Russian Blue (Black) ou Russian Blue Agouti',
  ],
  'g/g = American Blue (Black) or Opal (Agouti)': [
    'g/g = American Blue (Black) of Opal (Agouti)',
    'g/g = American Blue (Black) ou Opal (Agouti)',
  ],
  'm/m = Mink (Black) or Cinnamon (Agouti). Required for Pearl/Merle to express.': [
    'm/m = Mink (Black) of Cinnamon (Agouti). Nodig om Pearl/Merle zichtbaar te maken.',
    'm/m = Mink (Black) ou Cinnamon (Agouti). Nécessaire pour que Pearl/Merle s\'exprime.',
  ],
  'Recessive, separate locus from Mink (M). mo/mo is visually identical to Mink/Cinnamon but does not complement with M — a non-carrier at M paired with mo/mo still shows Mink/Cinnamon.': [
    'Recessief, andere locus dan Mink (M). mo/mo ziet er precies zo uit als Mink/Cinnamon, maar is niet complementair met M — een niet-drager op M met mo/mo toont nog steeds Mink/Cinnamon.',
    'Récessif, locus distinct de Mink (M). mo/mo est visuellement identique à Mink/Cinnamon mais n\'est pas complémentaire de M — un non-porteur en M avec mo/mo montre quand même Mink/Cinnamon.',
  ],
  'p/p = Champagne (Black) or Amber (Agouti)': [
    'p/p = Champagne (Black) of Amber (Agouti)',
    'p/p = Champagne (Black) ou Amber (Agouti)',
  ],
  'Pe/pe appends Pearl when m/m present. Pe/Pe is lethal.': [
    'Pe/pe voegt Pearl toe als m/m aanwezig is. Pe/Pe is letaal.',
    'Pe/pe ajoute Pearl si m/m est présent. Pe/Pe est létal.',
  ],
  'r/r = Beige (Black) or Topaz (Agouti)': [
    'r/r = Beige (Black) of Topaz (Agouti)',
    'r/r = Beige (Black) ou Topaz (Agouti)',
  ],
  'Me/me appends Merle when m/m present. Me/Me appends Extreme Merle (not lethal, per AFRMA).': [
    'Me/me voegt Merle toe als m/m aanwezig is. Me/Me voegt Extreme Merle toe (niet letaal, volgens AFRMA).',
    'Me/me ajoute Merle si m/m est présent. Me/Me ajoute Extreme Merle (non létal, selon l\'AFRMA).',
  ],
  'Dominant. Dal/dal = Dalmatian. Dal/Dal is lethal.': [
    'Dominant. Dal/dal = Dalmatian. Dal/Dal is letaal.',
    'Dominant. Dal/dal = Dalmatian. Dal/Dal est létal.',
  ],
  'Dominant. Dw/dw or Dw/Dw = Downunder; combines with certain H-locus genotypes for a specific compound name.': [
    'Dominant. Dw/dw of Dw/Dw = Downunder; geeft met bepaalde H-locusgenotypen een eigen samengestelde naam.',
    'Dominant. Dw/dw ou Dw/Dw = Downunder ; se combine avec certains génotypes du locus H pour donner un nom composé spécifique.',
  ],
  'Multi-allele. H/H = Self (no marking), h/h = Hooded. Hre/Hre (Double Essex) is assumed homozygous lethal.': [
    'Meerdere allelen. H/H = Self (geen aftekening), h/h = Hooded. Hre/Hre (Double Essex) wordt als homozygoot letaal beschouwd.',
    'Allèles multiples. H/H = Self (sans marquage), h/h = Hooded. Hre/Hre (Double Essex) est supposé létal à l\'état homozygote.',
  ],
  'Recessive, separate from H-locus. hs/hs combines with the H-locus genotype to produce a specific pattern name.': [
    'Recessief, los van de H-locus. hs/hs geeft samen met het H-locusgenotype een specifieke patroonnaam.',
    'Récessif, distinct du locus H. hs/hs se combine avec le génotype du locus H pour donner un nom de motif spécifique.',
  ],
  'Dominant. Ma/ma = Marble. Ma/Ma is possibly lethal/problematic.': [
    'Dominant. Ma/ma = Marble. Ma/Ma is mogelijk letaal/problematisch.',
    'Dominant. Ma/ma = Marble. Ma/Ma est potentiellement létal/problématique.',
  ],
  'Recessive. ro/ro = Roan (progressive white hairs).': [
    'Recessief. ro/ro = Roan (steeds meer witte haren).',
    'Récessif. ro/ro = Roan (poils blancs progressifs).',
  ],
  'Recessive. sf/sf = Snowflake, simply appended to whatever marking phenotype already exists.': [
    'Recessief. sf/sf = Snowflake, wordt simpelweg toegevoegd aan de aftekening die er al is.',
    'Récessif. sf/sf = Snowflake, simplement ajouté au phénotype de marquage déjà présent.',
  ],
  'Recessive. wh/wh = Whiteside (both white flanks).': [
    'Recessief. wh/wh = Whiteside (beide flanken wit).',
    'Récessif. wh/wh = Whiteside (les deux flancs blancs).',
  ],
  'Dominant. Ws/w = White Spot. Ws/Ws is lethal.': [
    'Dominant. Ws/w = White Spot. Ws/Ws is letaal.',
    'Dominant. Ws/w = White Spot. Ws/Ws est létal.',
  ],
  'Dominant. Re/re = Rex, Re/Re = Double Rex.': [
    'Dominant. Re/re = Rex, Re/Re = Double Rex.',
    'Dominant. Re/re = Rex, Re/Re = Double Rex.',
  ],
  'Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Official genetic code unknown.': [
    'Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Officiële genetische code onbekend.',
    'Dominant. Ve/ve = Velveteen, Ve/Ve = Double Velveteen. Code génétique officiel inconnu.',
  ],
  'Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is suspected lethal in utero.': [
    'Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm is vermoedelijk letaal in de baarmoeder.',
    'Dominant. Sm/sm = Silvermane, Sm/Sm = Extreme Silvermane. Sm/Sm est soupçonné d\'être létal in utero.',
  ],
  'Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu carries a very high risk of deformities.': [
    'Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu geeft een zeer hoog risico op misvormingen.',
    'Dominant. Lu/lu = Lux, Lu/Lu = Extreme Lux. Lu/Lu comporte un risque très élevé de malformations.',
  ],
  'Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (stronger expression). Longer, softer/silkier coat.': [
    'Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (sterkere expressie). Langere, zachtere/zijdeachtigere vacht.',
    'Dominant. Sy/sy = Silky, Sy/Sy = Double Silky (expression plus forte). Pelage plus long, plus doux/soyeux.',
  ],
  'Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (distinct stronger expression). Fine, lustrous/satin-like coat.': [
    'Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (duidelijk sterkere expressie). Fijne, glanzende/satijnachtige vacht.',
    'Dominant. Sk/sk = Silk, Sk/Sk = Double Silk (expression nettement plus forte). Pelage fin, lustré/satiné.',
  ],
  'Recessive. hr/hr = Hairless (Rhino, no coat).': [
    'Recessief. hr/hr = Hairless (Rhino, geen vacht).',
    'Récessif. hr/hr = Hairless (Rhino, sans pelage).',
  ],
  'Recessive. hrl/hrl = Harley (patchy coat). Official genetic code unknown.': [
    'Recessief. hrl/hrl = Harley (onregelmatige vacht). Officiële genetische code onbekend.',
    'Récessif. hrl/hrl = Harley (pelage irrégulier). Code génétique officiel inconnu.',
  ],
  'Recessive. sa/sa = Satin (shiny coat).': [
    'Recessief. sa/sa = Satin (glanzende vacht).',
    'Récessif. sa/sa = Satin (pelage brillant).',
  ],
  'Recessive. nz/nz = Angora (long coat). New Zealand lines only.': [
    'Recessief. nz/nz = Angora (lange vacht). Alleen Nieuw-Zeelandse lijnen.',
    'Récessif. nz/nz = Angora (pelage long). Lignées néo-zélandaises uniquement.',
  ],
  'Recessive. fz/fz = Fuzz (Nude).': [
    'Recessief. fz/fz = Fuzz (Nude).',
    'Récessif. fz/fz = Fuzz (Nude).',
  ],
  'Recessive. pw/pw = Werewolf (Patchwork).': [
    'Recessief. pw/pw = Werewolf (Patchwork).',
    'Récessif. pw/pw = Werewolf (Patchwork).',
  ],
  'Recessive. du/du = Dumbo (low-set ears).': [
    'Recessief. du/du = Dumbo (laag geplaatste oren).',
    'Récessif. du/du = Dumbo (oreilles implantées bas).',
  ],
  'Recessive. dr/dr = Dwarf (small body size).': [
    'Recessief. dr/dr = Dwarf (klein lichaam).',
    'Récessif. dr/dr = Dwarf (petite taille).',
  ],
  'Dominant, tailless. Mx/mx = Manx. Mx/Mx is homozygous lethal.': [
    'Dominant, staartloos. Mx/mx = Manx. Mx/Mx is homozygoot letaal.',
    'Dominant, sans queue. Mx/mx = Manx. Mx/Mx est létal à l\'état homozygote.',
  ],
  'Some lines are white-bellied agouti (Aw) instead of agouti tan (A/at) • Aw/Aw chinchillas breed true.': [
    'Sommige lijnen zijn white-bellied agouti (Aw) in plaats van agouti tan (A/at) • Aw/Aw-chinchilla\'s fokken zuiver door.',
    'Certaines lignées sont white-bellied agouti (Aw) au lieu d\'agouti tan (A/at) • les chinchillas Aw/Aw se reproduisent fidèlement.',
  ],
  'White-bellied agouti (Aw): agouti top with a white/cream/tan belly. Unstandardized; Aw/A, Aw/at, Aw/a and Aw/ae look the same.': [
    'White-bellied agouti (Aw): agouti bovenkant met een witte/crème/tan buik. Niet gestandaardiseerd; Aw/A, Aw/at, Aw/a en Aw/ae zien er hetzelfde uit.',
    'White-bellied agouti (Aw) : dessus agouti avec un ventre blanc/crème/tan. Non standardisé ; Aw/A, Aw/at, Aw/a et Aw/ae ont le même aspect.',
  ],
  'Kit selection markers necessary': [
    'Selectie op Kit-markeringen nodig',
    'Sélection sur les marquages Kit nécessaire',
  ],
  'Blue is unconfirmed: sources disagree on whether it is a dilution (d), non-agouti (a) or umbrous-type gene. Treated here as a recessive dilution.': [
    'Blue is niet bevestigd: bronnen zijn het er niet over eens of het een verdunning (d), non-agouti (a) of umbrous-achtig gen is. Hier behandeld als recessieve verdunning.',
    'Blue n\'est pas confirmé : les sources divergent sur sa nature (dilution (d), non-agouti (a) ou gène de type umbrous). Traité ici comme une dilution récessive.',
  ],
  'Cinnamon locus symbol varies between sources (b, c, p). Pups have ruby eyes that darken with age unless combined with a spotting gene.': [
    'Het symbool van de Cinnamon-locus verschilt per bron (b, c, p). Jongen hebben robijnrode ogen die met de leeftijd donkerder worden, behalve in combinatie met een vlekkengen.',
    'Le symbole du locus Cinnamon varie selon les sources (b, c, p). Les petits ont des yeux rubis qui foncent avec l\'âge, sauf en combinaison avec un gène de panachure.',
  ],
  'Husky carriers (H/h) can already show a slightly lightened coat.': [
    'Dragers van Husky (H/h) kunnen al een iets lichtere vacht hebben.',
    'Les porteurs de Husky (H/h) peuvent déjà avoir un pelage légèrement éclairci.',
  ],
  'Dominant Spot: homozygous (Ds/Ds) is treated as lethal, but sources disagree.': [
    'Dominant Spot: homozygoot (Ds/Ds) wordt als letaal behandeld, maar bronnen zijn het hier niet over eens.',
    'Dominant Spot : l\'homozygote (Ds/Ds) est traité comme létal, mais les sources divergent.',
  ],
  'Ds/Ds is treated as lethal; sources disagree on the homozygous effect.': [
    'Ds/Ds wordt als letaal behandeld; bronnen zijn het niet eens over het homozygote effect.',
    'Ds/Ds est traité comme létal ; les sources divergent sur l\'effet homozygote.',
  ],
  'Husky + Whiteface is reported as a Dark Eared White (grey ears and hair bases).': [
    'Husky + Whiteface wordt beschreven als Dark Eared White (grijze oren en haarbasis).',
    'Husky + Whiteface est décrit comme un Dark Eared White (oreilles et base des poils grises).',
  ],
  'Platinum fades to white with age. The Platinum genotype is reported inconsistently between sources.': [
    'Platinum verbleekt met de leeftijd tot wit. Het genotype van Platinum verschilt per bron.',
    'Platinum s\'éclaircit jusqu\'au blanc avec l\'âge. Son génotype varie selon les sources.',
  ],
  'Recessive. d/d = Blue (Lilac with Cinnamon). Gene identity is unconfirmed between sources.': [
    'Recessief. d/d = Blue (Lilac met Cinnamon). De identiteit van het gen is niet bevestigd; bronnen verschillen.',
    'Récessif. d/d = Blue (Lilac avec Cinnamon). L\'identité du gène n\'est pas confirmée d\'une source à l\'autre.',
  ],
  'Recessive. b/b = Cinnamon, a lighter creamy agouti. Pups have ruby eyes that darken with age.': [
    'Recessief. b/b = Cinnamon, een lichtere, crèmeachtige agouti. Jongen hebben robijnrode ogen die met de leeftijd donkerder worden.',
    'Récessif. b/b = Cinnamon, un agouti plus clair et crémeux. Les petits ont des yeux rubis qui foncent avec l\'âge.',
  ],
  'Recessive whiteface. h/h = Husky (pale face, lightened back). H/h is already slightly lightened.': [
    'Recessieve whiteface. h/h = Husky (bleek gezicht, lichtere rug). H/h is al iets lichter.',
    'Whiteface récessif. h/h = Husky (face pâle, dos éclairci). H/h est déjà légèrement éclairci.',
  ],
  'Dominant, homozygous lethal. Wf/wf = pale face with barely lightened back. Combines with Husky or Pied into whites.': [
    'Dominant, homozygoot letaal. Wf/wf = bleek gezicht met een nauwelijks lichtere rug. Geeft wit in combinatie met Husky of Pied.',
    'Dominant, létal à l\'état homozygote. Wf/wf = face pâle avec un dos à peine éclairci. Donne des blancs en combinaison avec Husky ou Pied.',
  ],
  'Recessive. s/s = irregular colour patches with sharp edges.': [
    'Recessief. s/s = onregelmatige kleurvlekken met scherpe randen.',
    'Récessif. s/s = taches de couleur irrégulières aux bords nets.',
  ],
  'Dominant, patches with blurry edges. Ds/Ds is treated as lethal (sources disagree). Ds/ds with s/s = Snowbear.': [
    'Dominant, vlekken met vage randen. Ds/Ds wordt als letaal behandeld (bronnen zijn het niet eens). Ds/ds met s/s = Snowbear.',
    'Dominant, taches aux bords flous. Ds/Ds est traité comme létal (les sources divergent). Ds/ds avec s/s = Snowbear.',
  ],
  'Recessive. d/d = Sapphire (Agouti base) or Russian Blue (Black base).': [
    'Recessief. d/d = Sapphire (basis Agouti) of Russian Blue (basis Black).',
    'Récessif. d/d = Sapphire (base Agouti) ou Russian Blue (base Black).',
  ],
  'Recessive. p/p = Yellow Agouti (Agouti base) or Dove (Black base).': [
    'Recessief. p/p = Yellow Agouti (basis Agouti) of Dove (basis Black).',
    'Récessif. p/p = Yellow Agouti (base Agouti) ou Dove (base Black).',
  ],
  'Recessive. m/m = Brown (Agouti base) or Chocolate (Black base).': [
    'Recessief. m/m = Brown (basis Agouti) of Chocolate (basis Black).',
    'Récessif. m/m = Brown (base Agouti) ou Chocolate (base Black).',
  ],
  'Dominant. Ma/ma or Ma/Ma overrides the base color entirely with its own named series (Mandarin, Camel, Pink Eyed Mandarin, etc.), regardless of A/a.': [
    'Dominant. Ma/ma of Ma/Ma vervangt de basiskleur volledig door een eigen reeks namen (Mandarin, Camel, Pink Eyed Mandarin, enz.), ongeacht A/a.',
    'Dominant. Ma/ma ou Ma/Ma remplace entièrement la couleur de base par sa propre série de noms (Mandarin, Camel, Pink Eyed Mandarin, etc.), quel que soit A/a.',
  ],
  'Dominant. Pe/pe or Pe/Pe = " Pearl" suffix onto the base color.': [
    'Dominant. Pe/pe of Pe/Pe = achtervoegsel "Pearl" bij de basiskleur.',
    'Dominant. Pe/pe ou Pe/Pe = suffixe « Pearl » ajouté à la couleur de base.',
  ],
  'Dominant. Me/me or Me/Me = " Merle" suffix onto the base color.': [
    'Dominant. Me/me of Me/Me = achtervoegsel "Merle" bij de basiskleur.',
    'Dominant. Me/me ou Me/Me = suffixe « Merle » ajouté à la couleur de base.',
  ],
  'Dominant, dosage-independent. U/u or U/U = " Umbrous" suffix.': [
    'Dominant, onafhankelijk van de dosis. U/u of U/U = achtervoegsel "Umbrous".',
    'Dominant, indépendant du dosage. U/u ou U/U = suffixe « Umbrous ».',
  ],
  'Dominant, homozygous lethal, hybrid/shared gene with Campbells. Mi/mi = " Ruby Eyed Mottled" suffix.': [
    'Dominant, homozygoot letaal, hybride/gedeeld gen met Campbell-dwerghamsters. Mi/mi = achtervoegsel "Ruby Eyed Mottled".',
    'Dominant, létal à l\'état homozygote, gène hybride/partagé avec le hamster de Campbell. Mi/mi = suffixe « Ruby Eyed Mottled ».',
  ],
  'Recessive. s/s = " Pied" suffix.': [
    'Recessief. s/s = achtervoegsel "Pied".',
    'Récessif. s/s = suffixe « Pied ».',
  ],
  'Incomplete dominant, homozygous lethal, hybrid/shared gene with Syrian Hamster. Wh/wh = " Imperial" suffix.': [
    'Onvolledig dominant, homozygoot letaal, hybride/gedeeld gen met de Syrische hamster. Wh/wh = achtervoegsel "Imperial".',
    'Dominance incomplète, létal à l\'état homozygote, gène hybride/partagé avec le hamster syrien. Wh/wh = suffixe « Imperial ».',
  ],
  'Super Satin (Sa/Sa) carries a high risk of health complications.': [
    'Super Satin (Sa/Sa) geeft een hoog risico op gezondheidsproblemen.',
    'Super Satin (Sa/Sa) comporte un risque élevé de complications de santé.',
  ],
  'A/- = (Golden) Agouti, a/a = Black': [
    'A/- = (Golden) Agouti, a/a = Black',
    'A/- = (Golden) Agouti, a/a = Black',
  ],
  'Recessive. b/b = Rust (Agouti) or Chocolate (Black).': [
    'Recessief. b/b = Rust (Agouti) of Chocolate (Black).',
    'Récessif. b/b = Rust (Agouti) ou Chocolate (Black).',
  ],
  'Recessive, epistatic. cd/cd = Dark-Eared White regardless of base (Red Eyed White with p/p).': [
    'Recessief, epistatisch. cd/cd = Dark-Eared White ongeacht de basis (Red Eyed White met p/p).',
    'Récessif, épistatique. cd/cd = Dark-Eared White quelle que soit la base (Red Eyed White avec p/p).',
  ],
  'Recessive. ce/ce = Extreme Dilute Black (Black) or Extreme Dilute Golden (Agouti).': [
    'Recessief. ce/ce = Extreme Dilute Black (Black) of Extreme Dilute Golden (Agouti).',
    'Récessif. ce/ce = Extreme Dilute Black (Black) ou Extreme Dilute Golden (Agouti).',
  ],
  'Recessive. d/d = Blue (Black) or Golden Dilute (Agouti).': [
    'Recessief. d/d = Blue (Black) of Golden Dilute (Agouti).',
    'Récessif. d/d = Blue (Black) ou Golden Dilute (Agouti).',
  ],
  'Recessive. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).': [
    'Recessief. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).',
    'Récessif. dg/dg = Dingy Black (Black), Dark Grey (Agouti), Ivory (Black Eyed Cream).',
  ],
  'Recessive, epistatic. e/e = Black Eyed Cream regardless of A-locus base.': [
    'Recessief, epistatisch. e/e = Black Eyed Cream ongeacht de basis op de A-locus.',
    'Récessif, épistatique. e/e = Black Eyed Cream quelle que soit la base du locus A.',
  ],
  'Recessive. p/p = Cinnamon (Agouti) or Dove (Black).': [
    'Recessief. p/p = Cinnamon (Agouti) of Dove (Black).',
    'Récessif. p/p = Cinnamon (Agouti) ou Dove (Black).',
  ],
  'Incomplete Dominant. Sg/sg = Silver Grey (Agouti, dosage-independent) or Dingy Black (Black). Sg/Sg = Silver Black (Black) — dosage matters on Black/Cream bases only.': [
    'Onvolledig dominant. Sg/sg = Silver Grey (Agouti, onafhankelijk van de dosis) of Dingy Black (Black). Sg/Sg = Silver Black (Black) — de dosis maakt alleen uit bij de bases Black/Cream.',
    'Dominance incomplète. Sg/sg = Silver Grey (Agouti, indépendant du dosage) ou Dingy Black (Black). Sg/Sg = Silver Black (Black) — le dosage ne compte que sur les bases Black/Cream.',
  ],
  'Incomplete Dominant, homozygous lethal. Lg/lg = Light Grey (Agouti) or Dingy Black (Black).': [
    'Onvolledig dominant, homozygoot letaal. Lg/lg = Light Grey (Agouti) of Dingy Black (Black).',
    'Dominance incomplète, létal à l\'état homozygote. Lg/lg = Light Grey (Agouti) ou Dingy Black (Black).',
  ],
  'Dominant. U/u = U/U = Umbrous (same name regardless of dosage) — Mahogany (Black) or Golden Umbrous (Agouti).': [
    'Dominant. U/u = U/U = Umbrous (zelfde naam ongeacht de dosis) — Mahogany (Black) of Golden Umbrous (Agouti).',
    'Dominant. U/u = U/U = Umbrous (même nom quel que soit le dosage) — Mahogany (Black) ou Golden Umbrous (Agouti).',
  ],
  'Dominant. Ba/ba = Ba/Ba = Banded (same name regardless of dosage). Folds into Tricolor with To/to.': [
    'Dominant. Ba/ba = Ba/Ba = Banded (zelfde naam ongeacht de dosis). Wordt Tricolor in combinatie met To/to.',
    'Dominant. Ba/ba = Ba/Ba = Banded (même nom quel que soit le dosage). Devient Tricolor avec To/to.',
  ],
  'Incomplete Dominant, homozygous lethal in utero. Ds/ds = Dominant Spot. Folds into Tricolor with To/to.': [
    'Onvolledig dominant, homozygoot letaal in de baarmoeder. Ds/ds = Dominant Spot. Wordt Tricolor in combinatie met To/to.',
    'Dominance incomplète, létal in utero à l\'état homozygote. Ds/ds = Dominant Spot. Devient Tricolor avec To/to.',
  ],
  'Incomplete Dominant, homozygous lethal. Wh/wh = Roan (on e/e base) or White Bellied (on other bases).': [
    'Onvolledig dominant, homozygoot letaal. Wh/wh = Roan (op basis e/e) of White Bellied (op andere bases).',
    'Dominance incomplète, létal à l\'état homozygote. Wh/wh = Roan (sur base e/e) ou White Bellied (sur les autres bases).',
  ],
  'Recessive. s/s = Pied. Folds into Tricolor with To/to.': [
    'Recessief. s/s = Pied. Wordt Tricolor in combinatie met To/to.',
    'Récessif. s/s = Pied. Devient Tricolor avec To/to.',
  ],
  'Recessive. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled with To/to).': [
    'Recessief. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled met To/to).',
    'Récessif. rd/rd = Recessive Dappled (Tortoiseshell Recessive Dappled avec To/to).',
  ],
  'Recessive. hr/hr = Hairless.': [
    'Recessief. hr/hr = Hairless.',
    'Récessif. hr/hr = Hairless.',
  ],
  'Recessive. l/l = Longhair. l/l + rx/rx = Longhair Rex.': [
    'Recessief. l/l = Longhair. l/l + rx/rx = Longhair Rex.',
    'Récessif. l/l = Longhair. l/l + rx/rx = Longhair Rex.',
  ],
  'Recessive. rx/rx = Rex. l/l + rx/rx = Longhair Rex.': [
    'Recessief. rx/rx = Rex. l/l + rx/rx = Longhair Rex.',
    'Récessif. rx/rx = Rex. l/l + rx/rx = Longhair Rex.',
  ],
  'Incomplete Dominant, not lethal but homozygote is high-risk. Sa/sa = Satin. Sa/Sa = Super Satin (high risk of complications).': [
    'Onvolledig dominant, niet letaal, maar homozygoot is risicovol. Sa/sa = Satin. Sa/Sa = Super Satin (hoog risico op complicaties).',
    'Dominance incomplète, non létal mais l\'homozygote est à haut risque. Sa/sa = Satin. Sa/Sa = Super Satin (risque élevé de complications).',
  ],
  'Sex-linked (X-linked) Dominant. Males (To/Y) and homozygous females (To/To) share the "solid" name; heterozygous females (To/to) show a "Tortoiseshell" variant.': [
    'Geslachtsgebonden (X-gebonden) dominant. Mannetjes (To/Y) en homozygote vrouwtjes (To/To) delen de "egale" naam; heterozygote vrouwtjes (To/to) tonen een "Tortoiseshell"-variant.',
    'Dominant lié au sexe (lié à l\'X). Les mâles (To/Y) et les femelles homozygotes (To/To) partagent le nom « uni » ; les femelles hétérozygotes (To/to) montrent une variante « Tortoiseshell ».',
  ],
  'A/- = Agouti (ticked coat, white belly), a/a = self-coloured, e.g. Black.': [
    'A/- = Agouti (getickte vacht, witte buik), a/a = egaal gekleurd, bijv. Black.',
    'A/- = Agouti (pelage tiqueté, ventre blanc), a/a = couleur unie, ex. Black.',
  ],
  'Multiple alleles: C (full colour) > chm (colorpoint) > chh (Himalayan). chm/chm on Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.': [
    'Meerdere allelen: C (volle kleur) > chm (colorpoint) > chh (Himalayan). chm/chm op Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.',
    'Plusieurs allèles : C (pleine couleur) > chm (colorpoint) > chh (Himalayan). chm/chm sur Black = Burmese, chm/chh = Siamese, chh/chh = Dark Tailed White.',
  ],
  'Recessive. d/d lightens the colour; on Black it gives Blue.': [
    'Recessief. d/d maakt de kleur lichter; op Black geeft het Blue.',
    'Récessif. d/d éclaircit la couleur ; sur Black, cela donne Blue.',
  ],
  'Multiple alleles: E > e > ef. e/e = less black and more yellow (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, which fades with age.': [
    'Meerdere allelen: E > e > ef. e/e = minder zwart en meer geel (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, dat met de leeftijd vervaagt.',
    'Plusieurs allèles : E > e > ef. e/e = moins de noir et plus de jaune (Nutmeg, Dark Eyed Honey), ef/ef = Schimmel, qui s\'éclaircit avec l\'âge.',
  ],
  'Recessive. g/g removes nearly all yellow (Grey Agouti, Slate). The AGS calls this gene underwhite dense (uw[d]).': [
    'Recessief. g/g haalt bijna al het geel weg (Grey Agouti, Slate). De AGS noemt dit gen underwhite dense (uw[d]).',
    'Récessif. g/g supprime presque tout le jaune (Grey Agouti, Slate). L\'AGS appelle ce gène underwhite dense (uw[d]).',
  ],
  'Recessive. p/p = pink or ruby eyes and a lighter coat, e.g. Argente Golden or Lilac.': [
    'Recessief. p/p = roze of robijnrode ogen en een lichtere vacht, bijv. Argente Golden of Lilac.',
    'Récessif. p/p = yeux roses ou rubis et pelage plus clair, ex. Argente Golden ou Lilac.',
  ],
  'Dominant, homozygous lethal. Sp/ns = Spotted, ns/ns = no spotting.': [
    'Dominant, homozygoot letaal. Sp/ns = Spotted, ns/ns = geen vlekken.',
    'Dominant, létal à l\'état homozygote. Sp/ns = Spotted, ns/ns = sans taches.',
  ],
  'With one chm or chh allele this colour is usually paler; the AGS puts "Light" in front of the name.': [
    'Met één chm- of chh-allel is deze kleur meestal bleker; de AGS zet dan "Light" voor de naam.',
    'Avec un allèle chm ou chh, cette couleur est généralement plus pâle ; l\'AGS ajoute alors « Light » devant le nom.',
  ],
  'The AGS calls this combination Light Colorpoint Silver Nutmeg.': [
    'De AGS noemt deze combinatie Light Colorpoint Silver Nutmeg.',
    'L\'AGS appelle cette combinaison Light Colorpoint Silver Nutmeg.',
  ],
  'The AGS calls this combination Silver Schimmel.': [
    'De AGS noemt deze combinatie Silver Schimmel.',
    'L\'AGS appelle cette combinaison Silver Schimmel.',
  ],
  'The AGS calls this combination Red-Eyed Silver Schimmel.': [
    'De AGS noemt deze combinatie Red-Eyed Silver Schimmel.',
    'L\'AGS appelle cette combinaison Red-Eyed Silver Schimmel.',
  ],
  'The AGS calls this spotted combination Champagne.': [
    'De AGS noemt deze gevlekte combinatie Champagne.',
    'L\'AGS appelle cette combinaison tachetée Champagne.',
  ],
  'The AGS calls this spotted combination Honey Cream.': [
    'De AGS noemt deze gevlekte combinatie Honey Cream.',
    'L\'AGS appelle cette combinaison tachetée Honey Cream.',
  ],
  'The AGS calls this spotted combination Strawberry Cream.': [
    'De AGS noemt deze gevlekte combinatie Strawberry Cream.',
    'L\'AGS appelle cette combinaison tachetée Strawberry Cream.',
  ],
  'Schimmel gerbils are born coloured; the colour fades with age.': [
    'Schimmel-gerbils worden gekleurd geboren; de kleur vervaagt met de leeftijd.',
    'Les gerbilles Schimmel naissent colorées ; la couleur s\'éclaircit avec l\'âge.',
  ],
  'There is no generally accepted name for the dilute (d/d) version of this colour.': [
    'Er is geen algemeen aanvaarde naam voor de verdunde (d/d) versie van deze kleur.',
    'Il n\'existe pas de nom généralement accepté pour la version diluée (d/d) de cette couleur.',
  ],
  'Avoid pairing two spotted gerbils: Sp/Sp pups die before birth.': [
    'Koppel liever geen twee gevlekte gerbils: Sp/Sp-jongen sterven voor de geboorte.',
    'Évitez d\'accoupler deux gerbilles tachetées : les petits Sp/Sp meurent avant la naissance.',
  ],
  'Recessive. b/b = Cinnamon, a lighter yellowish brown with pink ears.': [
    'Recessief. b/b = Cinnamon, een lichter geelachtig bruin met roze oren.',
    'Récessif. b/b = Cinnamon, un brun jaunâtre plus clair avec des oreilles roses.',
  ],
  'Recessive. p/p = Argente, a sandy yellow coat with pink eyes. With b/b or r/r = Silver Fawn.': [
    'Recessief. p/p = Argente, een zandgele vacht met roze ogen. Met b/b of r/r = Silver Fawn.',
    'Récessif. p/p = Argente, un pelage jaune sable avec des yeux roses. Avec b/b ou r/r = Silver Fawn.',
  ],
  'Recessive. r/r = red eyes and a lighter coat.': [
    'Recessief. r/r = rode ogen en een lichtere vacht.',
    'Récessif. r/r = yeux rouges et pelage plus clair.',
  ],
  'Dominant. W/w = Headspot, W/W = Pied, sometimes completely white.': [
    'Dominant. W/w = Headspot, W/W = Pied, soms helemaal wit.',
    'Dominant. W/w = Headspot, W/W = Pied, parfois entièrement blanc.',
  ],
  'Ruby Eye Dilution and Cinnamon look alike; the red eyes show the difference.': [
    'Ruby Eye Dilution en Cinnamon lijken op elkaar; aan de rode ogen zie je het verschil.',
    'Ruby Eye Dilution et Cinnamon se ressemblent ; les yeux rouges permettent de les distinguer.',
  ],
  'This combination has no official name yet.': [
    'Deze combinatie heeft nog geen officiële naam.',
    'Cette combinaison n\'a pas encore de nom officiel.',
  ],
  'Health: "scanning" (swaying the head) and partial blindness have been reported in animals with both Cinnamon and Argente.': [
    'Gezondheid: bij dieren met zowel Cinnamon als Argente zijn "scanning" (zwaaien met de kop) en gedeeltelijke blindheid gemeld.',
    'Santé : du « scanning » (balancement de la tête) et une cécité partielle ont été signalés chez des animaux à la fois Cinnamon et Argente.',
  ],
  'Cinnamon carriers (B/b) can already have a slightly lighter coat and ears.': [
    'Dragers van Cinnamon (B/b) kunnen al een iets lichtere vacht en oren hebben.',
    'Les porteurs de Cinnamon (B/b) peuvent déjà avoir un pelage et des oreilles légèrement plus clairs.',
  ],
  'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Platinum.': [
    'W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet Platinum.',
    'W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s\'appelle Platinum.',
  ],
  'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called High White.': [
    'W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet High White.',
    'W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s\'appelle High White.',
  ],
  'W/W ranges from pied to completely white, which the genotype cannot predict. A completely white animal is called Pink Eyed White.': [
    'W/W loopt van bont tot helemaal wit; dat is niet uit het genotype af te leiden. Een helemaal wit dier heet Pink Eyed White.',
    'W/W va du panaché au blanc complet, ce que le génotype ne permet pas de prédire. Un animal entièrement blanc s\'appelle Pink Eyed White.',
  ],
};

const LANGUAGE_INDEX = { nl: 0, fr: 1 };

export const translateGeneText = (text) => {
  const index = LANGUAGE_INDEX[(i18n.language || 'en').slice(0, 2)];
  if (index === undefined || typeof text !== 'string') return text;
  return GENE_TEXT[text]?.[index] ?? text;
};

// The lethal labels are translated, so recognise them in every app language.
export const isLethalLabel = (label) => /LETHA|LÉTAL/.test(label || '');
