// Symptom guide for mice, rats, hamsters and guinea pigs. It says when to call a vet and what an owner can
// do until then; never add medicines or doses. Medical facts and numbers come from the listed sources.
// Translations are in translations/nl.js and fr.js, keyed by the English sentence.

export const HEALTH_GUIDE_SOURCES = {
  mou: {
    label: "Merck Veterinary Manual: mice",
    url: "https://www.merckvetmanual.com/all-other-pets/mice/diseases-and-disorders-of-mice"
  },
  rat2: {
    label: "Merck Veterinary Manual: rats, disorders",
    url: "https://www.merckvetmanual.com/all-other-pets/rats/disorders-and-diseases-of-rats"
  },
  rat5: {
    label: "Merck Veterinary Manual: rats, health care",
    url: "https://www.merckvetmanual.com/all-other-pets/rats/routine-health-care-of-rats"
  },
  miceRats: {
    label: "Merck Veterinary Manual: mice and rats as pets",
    url: "https://www.merckvetmanual.com/exotic-and-laboratory-animals/rodents/mice-and-rats-as-pets"
  },
  ham: {
    label: "Merck Veterinary Manual: hamsters",
    url: "https://www.merckvetmanual.com/all-other-pets/hamsters/disorders-and-diseases-of-hamsters"
  },
  gp: {
    label: "Merck Veterinary Manual: guinea pigs",
    url: "https://www.merckvetmanual.com/all-other-pets/guinea-pigs/disorders-and-diseases-of-guinea-pigs"
  },
  gpPro: {
    label: "Merck Veterinary Manual: guinea pigs, noninfectious diseases",
    url: "https://www.merckvetmanual.com/exotic-and-laboratory-animals/guinea-pigs/noninfectious-diseases-of-guinea-pigs"
  },
  rspcaRat: {
    label: "RSPCA Australia: rats",
    url: "https://kb.rspca.org.au/knowledge-base/what-are-common-health-problems-in-rats/"
  },
  rspcaHeat: {
    label: "RSPCA Australia: guinea pigs and heat",
    url: "https://kb.rspca.org.au/knowledge-base/will-my-guinea-pigs-be-affected-by-heat/"
  },
  hamPetmd: {
    label: "PetMD: wet tail in hamsters",
    url: "https://www.petmd.com/exotic/condition/wet-tail-in-hamsters"
  },
  torpor: {
    label: "Woodgreen: hamsters and torpor",
    url: "https://woodgreen.org.uk/pet-advice/hamster/do-hamsters-hibernate-and-what-is-torpor/"
  },
  vcaGp: {
    label: "VCA Animal Hospitals: guinea pigs",
    url: "https://vcahospitals.com/know-your-pet/guinea-pigs-problems"
  },
  vcaRod: {
    label: "VCA Animal Hospitals: rodents",
    url: "https://vcahospitals.com/blairstown/know-your-pet/health-problems-in-rodents"
  },
  gpStasis: {
    label: "VetHelpDirect: gut stasis in guinea pigs",
    url: "https://vethelpdirect.com/?p=23767"
  },
  gpDys: {
    label: "University of Missouri: difficult birth in guinea pigs",
    url: "https://cvm.missouri.edu/diseases-of-research-animals-dora/guinea-pigs/dystocia"
  }
};

export const HEALTH_GUIDE_ARTICLES = [
  {
    id: "health-emergency",
    topicId: "health-guide",
    title: "Is this an emergency?",
    description: "The signs for which you call a vet straight away, for every species in this guide.",
    searchTerms: [
      "emergency",
      "spoed",
      "urgence",
      "nood",
      "dying",
      "stervend"
    ],
    steps: [],
    guide: {
      urgent: [
        "Trouble breathing: gasping, or breathing fast and heavily.",
        "The animal is limp, does not react, or cannot stand up.",
        "A seizure, or sudden paralysis.",
        "A guinea pig that has stopped eating or no longer passes droppings.",
        "A hamster with a wet, dirty bottom or watery diarrhoea.",
        "A birth in which she strains but no young is coming.",
        "Tissue that sticks out of the bottom, or an eye that bulges out.",
        "Overheating, heavy bleeding, or an animal that cannot pass urine."
      ],
      signs: [
        "Small rodents hide it when they are ill. By the time you notice something, it can already be serious.",
        "Early signs: less interest in food or treats, losing weight, sitting hunched, a rough or fluffed-up coat, being quieter than normal."
      ],
      actions: [
        "Call first. Say which species it is, how old it is, what you see and since when.",
        "Take the animal in a small, closed carrier with a soft cloth, away from draughts and direct sun.",
        "Keep the animal quiet and handle it as little as possible.",
        "Do not give medicines yourself, also not leftovers from another animal. Some antibiotics are deadly for hamsters and guinea pigs."
      ],
      vet: [
        "Are you unsure? Call anyway. The vet can judge over the phone how quickly you need to come.",
        "Find out now which practice near you treats small rodents, and where you can go in the evening and at the weekend."
      ],
      species: {},
      sources: [
        "gp",
        "ham",
        "rat5",
        "hamPetmd",
        "rspcaHeat",
        "vcaGp"
      ]
    }
  },
  {
    id: "health-breathing",
    topicId: "health-guide",
    title: "Sneezing or trouble breathing",
    description: "Sneezing, sniffling, rattling or clicking sounds, and fast or heavy breathing.",
    searchTerms: [
      "sneeze",
      "sneezing",
      "niezen",
      "éternuer",
      "cough",
      "hoesten",
      "respiratory",
      "luchtweg",
      "mycoplasma",
      "snuffles",
      "piepen"
    ],
    steps: [],
    guide: {
      urgent: [
        "The animal gasps for air, or you see its sides move strongly with each breath.",
        "It has trouble breathing and does not eat or hardly moves."
      ],
      signs: [
        "Sneezing, sniffling, or discharge from the nose or eyes.",
        "A rattling, clicking or chattering sound when breathing.",
        "Less active, eating less, losing weight."
      ],
      actions: [
        "Keep a sick animal apart from the others and wash your hands after touching it.",
        "Remove soiled bedding every day and keep the room free of smoke, sprays and dust.",
        "Use paper bedding instead of untreated wood chips, which can irritate the airways.",
        "Do not give medicines yourself, also not leftovers from another animal. Some antibiotics are deadly for hamsters and guinea pigs."
      ],
      vet: [
        "Make an appointment as soon as the sneezing keeps coming back, or when there is a sound with the breathing or discharge from the nose.",
        "Are several animals sneezing? Mention that, because the cause is often contagious."
      ],
      species: {
        mouse: "Airway infections are common. An infection with mycoplasma cannot be cured completely, but a vet can treat the complaints.",
        rat: "Long-lasting airway disease is the most common health problem in rats. Many rats can still live with it for a good while with treatment.",
        hamster: "Wheezing or trouble breathing: see a vet promptly.",
        guineaPig: "Go to the vet immediately. Pneumonia is a leading cause of death, especially in young guinea pigs."
      },
      sources: [
        "mou",
        "rat5",
        "rspcaRat",
        "ham",
        "gp",
        "miceRats"
      ]
    }
  },
  {
    id: "health-not-eating",
    topicId: "health-guide",
    title: "Not eating, drooling or losing weight",
    description: "Often a problem with the teeth, but it can also be a sign of almost any other illness.",
    searchTerms: [
      "teeth",
      "tanden",
      "dents",
      "tooth",
      "drool",
      "kwijlen",
      "weight loss",
      "afvallen",
      "stasis",
      "eten"
    ],
    steps: [],
    guide: {
      urgent: [
        "A guinea pig that does not eat, or has no droppings. The gut can stop working, and that is life-threatening.",
        "A swollen, hard belly.",
        "Any small rodent that eats nothing and is quiet or limp."
      ],
      signs: [
        "It goes to the food but does not eat, or drops it.",
        "A wet chin or drooling.",
        "Front teeth that are too long or crooked.",
        "Weight loss and fewer or smaller droppings."
      ],
      actions: [
        "Check that the water bottle works and that there is fresh food.",
        "Offer food the animal knows and likes. Give a guinea pig fresh hay.",
        "Weigh the animal every day and write it down, together with what it eats.",
        "Do not cut the teeth yourself. That can hurt the animal."
      ],
      vet: [
        "Make an appointment the same day if the animal eats clearly less than normal.",
        "Teeth that have been too long before often need to be checked and shortened regularly."
      ],
      species: {
        mouse: "Front teeth that are too long are one of the most common problems in mice.",
        rat: "Front teeth that are too long can wound the mouth and even grow into the nose.",
        guineaPig: "Guinea pigs must get vitamin C from their food every day and need plenty of hay to wear down their teeth. A rough coat, limping and swollen joints can point to too little vitamin C."
      },
      sources: [
        "gpStasis",
        "gp",
        "gpPro",
        "rat5",
        "miceRats"
      ]
    }
  },
  {
    id: "health-diarrhoea",
    topicId: "health-guide",
    title: "Diarrhoea or a wet bottom",
    description: "Soft or watery droppings, and wet or matted fur around the tail.",
    searchTerms: [
      "diarrhea",
      "diarree",
      "diarrhée",
      "wet tail",
      "natte staart",
      "droppings",
      "keutels",
      "worms",
      "wormen",
      "prolapse"
    ],
    steps: [],
    guide: {
      urgent: [
        "A hamster with diarrhoea or a wet tail. This can become fatal quickly; a vet needs to see it within 24 hours.",
        "A guinea pig with diarrhoea.",
        "Diarrhoea in an animal that is quiet, cold or no longer eats, or that is still very young.",
        "Pink or red tissue that sticks out of the bottom."
      ],
      signs: [
        "Soft, watery or smelly droppings.",
        "Wet, dirty fur around the tail and belly.",
        "A hunched posture, a bloated or painful belly, eating less."
      ],
      actions: [
        "Call the vet before you try anything yourself: a small animal dries out quickly.",
        "Make sure there is always fresh water within reach.",
        "Keep the food the same unless the vet says otherwise, and clean the cage every day.",
        "Keep a sick animal apart from the others and wash your hands after touching it.",
        "Do not give medicines yourself, also not leftovers from another animal. Some antibiotics are deadly for hamsters and guinea pigs."
      ],
      vet: [
        "Mice and rats with diarrhoea also need to see a vet, the same day if they are quiet or eat less.",
        "Take fresh droppings with you in a clean, closed container.",
        "Diarrhoea after antibiotics? Contact the vet immediately."
      ],
      species: {
        mouse: "Worms can also be the cause.",
        rat: "Diarrhoea with a swollen belly can be salmonella. People can catch that too.",
        hamster: "Animals between 3 and 10 weeks old have the highest risk of wet tail. Keep new hamsters apart for at least 30 days.",
        guineaPig: "The wrong food and infections are the most common causes. Some guinea pigs get worse very quickly."
      },
      sources: [
        "hamPetmd",
        "ham",
        "vcaRod",
        "gp",
        "vcaGp",
        "mou",
        "rat2"
      ]
    }
  },
  {
    id: "health-itch",
    topicId: "health-guide",
    title: "Itching, bald patches or scabs",
    description: "Often mites, lice, fungus, or cage mates that nibble on the coat.",
    searchTerms: [
      "itch",
      "jeuk",
      "démangeaison",
      "mites",
      "mijten",
      "acariens",
      "hair loss",
      "kaal",
      "haaruitval",
      "lice",
      "luizen",
      "ringworm",
      "schimmel",
      "teigne",
      "barbering",
      "scabs",
      "korstjes"
    ],
    steps: [],
    guide: {
      urgent: [
        "Itching so bad that the animal scratches itself open or has seizures.",
        "Large open or infected wounds, or an animal that also eats less."
      ],
      signs: [
        "A lot of scratching, scabs, dandruff or thin fur.",
        "Bald patches with scales or crusts, often on the head: this can be ringworm, a fungus.",
        "Short, neatly nibbled fur or whiskers without scabs: usually done by a cage mate."
      ],
      actions: [
        "Look at all animals in the same cage, also those without complaints.",
        "Wear gloves and wash your hands until you know what it is. People can catch ringworm.",
        "Clean the cage and replace the bedding and nest material.",
        "Do not use flea products for cats or dogs, unless the vet prescribes it."
      ],
      vet: [
        "Make an appointment for itching, scabs or bald patches. The vet can see which cause it is, and each cause needs a different treatment.",
        "Is it nibbling by a cage mate? Take the one that does it out of the group, or give more space and things to do."
      ],
      species: {
        mouse: "Mites cause severe itching. Fur mites and lice of mice do not live on people.",
        rat: "Untreated mites can weaken a rat severely and even be fatal.",
        hamster: "Mites are common, especially in older males.",
        guineaPig: "Mites give intense itching with crusts and hair loss, and can even cause seizures."
      },
      sources: [
        "mou",
        "rat5",
        "rspcaRat",
        "ham",
        "vcaGp",
        "vcaRod"
      ]
    }
  },
  {
    id: "health-lump",
    topicId: "health-guide",
    title: "A lump or swelling",
    description: "It can be an abscess, a cyst or a tumour. From the outside you usually cannot tell the difference.",
    searchTerms: [
      "lump",
      "bump",
      "bult",
      "knobbel",
      "bosse",
      "tumor",
      "tumeur",
      "abscess",
      "abces",
      "abcès",
      "swelling",
      "zwelling"
    ],
    steps: [],
    guide: {
      urgent: [
        "The lump bleeds, is open or smells.",
        "The animal can no longer eat, walk or breathe properly because of it."
      ],
      signs: [
        "A lump under the skin, for example on the belly, under the armpit or at the neck.",
        "A warm or painful swelling, often after a bite: this can be an abscess, a pocket of pus."
      ],
      actions: [
        "Write down where the lump is and how big it is, and take a photo next to a ruler.",
        "Do not squeeze it and do not prick it open."
      ],
      vet: [
        "Have every lump looked at as soon as possible. A small lump is easier to remove than a large one."
      ],
      species: {
        mouse: "Tumours under the skin are nearly always malignant in mice.",
        rat: "Tumours of the milk glands are common. Most are not malignant, but they can double in size within two weeks. So do not wait.",
        hamster: "Many growths are benign. Abscesses are often on the head, after a bite or a fight.",
        guineaPig: "Tumours are more common after the age of 5. A swelling on the jaw can come from a tooth."
      },
      sources: [
        "miceRats",
        "mou",
        "rat2",
        "rspcaRat",
        "ham",
        "gp",
        "vcaGp"
      ]
    }
  },
  {
    id: "health-wounds",
    topicId: "health-guide",
    title: "Wounds and fights",
    description: "Bites and scratches from cage mates, and what to do about the fighting itself.",
    searchTerms: [
      "fight",
      "vechten",
      "gevecht",
      "bagarre",
      "bite",
      "beet",
      "morsure",
      "wound",
      "wond",
      "plaie",
      "blood",
      "bloed"
    ],
    steps: [],
    guide: {
      urgent: [
        "Bleeding that does not stop while you press on it with a clean cloth.",
        "A deep wound, or a wound to the eye, belly or genitals.",
        "A tail or toe that turns black or cold."
      ],
      signs: [
        "Scabs on the back, the tail, the face or around the genitals.",
        "Chasing, squeaking and one animal that stays away from the others or the food."
      ],
      actions: [
        "Separate the animals that fight straight away.",
        "Rinse a small wound with lukewarm water and use clean paper bedding.",
        "Look every day whether the wound gets thick, red, warm or smelly."
      ],
      vet: [
        "Have bite wounds checked by a vet: they look small, but often become infected."
      ],
      species: {
        mouse: "Males can fight very fiercely. Animals that have really wounded each other are better kept apart for good.",
        rat: "Males that do not know each other often fight when you put them together.",
        hamster: "Separate hamsters that fight. Bites often turn into an abscess."
      },
      sources: [
        "mou",
        "ham",
        "miceRats",
        "vcaRod"
      ]
    }
  },
  {
    id: "health-eyes",
    topicId: "health-guide",
    title: "Eye problems and red tears",
    description: "A closed, wet, crusted or bulging eye, or red-brown marks around the eyes and nose.",
    searchTerms: [
      "eye",
      "oog",
      "ogen",
      "œil",
      "yeux",
      "red tears",
      "rode tranen",
      "porphyrin",
      "porfyrine",
      "discharge"
    ],
    steps: [],
    guide: {
      urgent: [
        "An eye that bulges out of its socket.",
        "A wound to the eye, or an eye that suddenly turns cloudy."
      ],
      signs: [
        "Squinting, rubbing, tears, crusts or redness.",
        "Red-brown crusts around the eyes or nose. In rats this looks like blood, but usually it is a pigment from a gland behind the eye."
      ],
      actions: [
        "Gently soften crusts with a clean cloth and lukewarm water.",
        "Check for dusty bedding or sharp hay in the cage.",
        "Do not use eye drops for people or left over from another animal."
      ],
      vet: [
        "Make an appointment as soon as possible if an eye is closed, wet or crusted."
      ],
      species: {
        rat: "Red tears are a sign of stress or illness, often of the airways. Go to the vet promptly.",
        hamster: "An inflamed eye can come from dust, an injury or an infection.",
        guineaPig: "An eye infection often goes together with an airway infection. So also listen to the breathing."
      },
      sources: [
        "rat5",
        "rspcaRat",
        "ham",
        "mou",
        "gp"
      ]
    }
  },
  {
    id: "health-head-tilt",
    topicId: "health-guide",
    title: "Crooked head, paralysis or seizures",
    description: "Problems with balance or movement. They can come from the ear, the brain or the nerves.",
    searchTerms: [
      "head tilt",
      "scheve kop",
      "tête penchée",
      "paralysis",
      "verlamming",
      "paralysie",
      "seizure",
      "toeval",
      "epilepsie",
      "convulsion",
      "balance",
      "evenwicht",
      "ear",
      "oor",
      "stroke",
      "beroerte"
    ],
    steps: [],
    guide: {
      urgent: [
        "A seizure: the animal cramps, shakes and does not react.",
        "Sudden paralysis, or an animal that rolls over and cannot stand up."
      ],
      signs: [
        "The head is held at an angle, or the animal walks in circles or falls over.",
        "Weak or dragging front or back legs."
      ],
      actions: [
        "Put the animal in a low cage without ladders and floors, with soft bedding.",
        "Put food and water close by and check that the animal can reach it.",
        "During a seizure: do not hold the animal, remove hard objects, and film it if you can."
      ],
      vet: [
        "Go to the vet the same day for a crooked head. An ear infection is treatable, but the sooner you start, the better."
      ],
      species: {
        rat: "A crooked head is usually an inner ear infection. In older rats a tumour in the brain or a stroke is also possible. Slowly getting weaker hind legs are also seen in old rats.",
        hamster: "Weakness or paralysis can also come from too little vitamin E in the food.",
        guineaPig: "Tilting the head, circling or rolling often comes from an ear infection. Severe mites can cause seizures."
      },
      sources: [
        "rat5",
        "rspcaRat",
        "rat2",
        "ham",
        "gp",
        "vcaRod"
      ]
    }
  },
  {
    id: "health-heat",
    topicId: "health-guide",
    title: "Too hot: heatstroke",
    description: "Small rodents cannot get rid of heat well. Heatstroke can be fatal quickly.",
    searchTerms: [
      "heat",
      "heatstroke",
      "hitte",
      "warm",
      "oververhit",
      "chaleur",
      "summer",
      "zomer",
      "été"
    ],
    steps: [],
    guide: {
      urgent: [
        "Drooling, fast shallow breathing, being weak, or no longer wanting to move in warm weather.",
        "Pale gums, cramps or not reacting."
      ],
      signs: [
        "Lying stretched out, being restless or, on the contrary, very quiet.",
        "Panting or drooling."
      ],
      actions: [
        "Put the animal in a cool, shady place straight away.",
        "Moisten the coat with cool water or a cool, wet towel. Do not use ice or ice-cold water, and do not put the animal under water.",
        "Go to the vet immediately and cool it on the way. Do not lose time at home."
      ],
      vet: [
        "Always have the animal checked, also when it seems to recover.",
        "To prevent it: shade, fresh air, always water, and a frozen water bottle wrapped in a towel to lie against."
      ],
      species: {
        mouse: "Preferably keep mice at 18 to 26 °C. If it is hot and there is no water, they can die within a few hours. Check the bottle every day.",
        rat: "Preferably keep rats at 18 to 26 °C.",
        guineaPig: "Guinea pigs feel best at 18 to 23 °C. Problems can start from 24 °C, and above 28 °C the risk is high."
      },
      sources: [
        "rspcaHeat",
        "vcaRod",
        "miceRats"
      ]
    }
  },
  {
    id: "health-cold-hamster",
    topicId: "health-guide",
    title: "A cold hamster that does not wake up",
    description: "A hamster that gets too cold can sink into a kind of deep sleep, called torpor. This is dangerous, but the animal can still be alive.",
    searchTerms: [
      "torpor",
      "winterslaap",
      "hibernate",
      "hibernation",
      "cold",
      "koud",
      "froid",
      "stiff",
      "stijf"
    ],
    steps: [],
    guide: {
      urgent: [
        "The hamster is cold, limp and does not react to touch or sound. Warm it gently and call the vet."
      ],
      signs: [
        "Before that: sleeping more, being drowsy, shivering or trembling.",
        "Curled up in a ball, with very slow and shallow breathing. Look closely for a while before you think the animal has died."
      ],
      actions: [
        "Take the hamster to a warm room and hold it against your body.",
        "Warm it slowly. A lukewarm water bottle wrapped in a towel is fine, but it must never be hot.",
        "Do not put food or water in its mouth while it is not properly awake."
      ],
      vet: [
        "Have the hamster checked as soon as possible, also when it has woken up.",
        "To prevent it: keep the room at 18 to 21 °C all year round, without draughts."
      ],
      species: {},
      sources: [
        "torpor"
      ]
    }
  },
  {
    id: "health-urine",
    topicId: "health-guide",
    title: "Problems with peeing or blood in the urine",
    description: "Best known in guinea pigs, which often get bladder stones. Any small rodent can have it.",
    searchTerms: [
      "urine",
      "plassen",
      "pee",
      "blood in urine",
      "bloed",
      "bladder",
      "blaas",
      "vessie",
      "stones",
      "stenen",
      "calculs"
    ],
    steps: [],
    guide: {
      urgent: [
        "The animal strains but hardly any urine comes, or none at all. The way out may be blocked, and that is life-threatening."
      ],
      signs: [
        "Red or pink urine, or blood in the bedding.",
        "Squeaking or sitting hunched when peeing, or peeing small amounts often.",
        "Drinking and peeing much more than normal: this can point to the kidneys."
      ],
      actions: [
        "Put the animal on white paper, so you can see the colour and amount of the urine. Take a photo.",
        "Make sure there is always plenty of fresh water."
      ],
      vet: [
        "Have an animal with blood in the urine or pain when peeing checked straight away, the same day."
      ],
      species: {
        hamster: "Weight loss, a lot of thirst and a wetter cage can point to the kidneys.",
        guineaPig: "Bladder stones are common and often come back. Males have the highest risk of a blockage. In a female, blood can also come from the womb."
      },
      sources: [
        "vcaGp",
        "gpPro",
        "ham"
      ]
    }
  },
  {
    id: "health-feet",
    topicId: "health-guide",
    title: "Sore feet or limping",
    description: "Swollen, red or wounded feet, nails that are too long, or a leg the animal does not use.",
    searchTerms: [
      "feet",
      "foot",
      "poot",
      "poten",
      "patte",
      "limping",
      "mank",
      "kreupel",
      "boiter",
      "bumblefoot",
      "nails",
      "nagels",
      "broken",
      "gebroken",
      "ringtail"
    ],
    steps: [],
    guide: {
      urgent: [
        "A leg that is at a strange angle, hangs loose or bleeds.",
        "Thread or fluff wrapped tightly around a leg or toe, or a toe that turns dark."
      ],
      signs: [
        "Red, bald or thick spots under the feet, sometimes with a scab or wound.",
        "Limping, moving less or not wanting to stand on a leg."
      ],
      actions: [
        "Use a solid floor with soft, dry bedding instead of wire, and clean it more often.",
        "Remove fluffy nest material with long threads. It can get wrapped around legs.",
        "Keep an animal that limps in a low cage."
      ],
      vet: [
        "Have wounds under the feet and limping checked. An infection can go deep and be very painful."
      ],
      species: {
        mouse: "In very dry air, narrow rings can form on the tail and the feet swell. Keep the humidity between 30 and 70%.",
        hamster: "A wheel and floors with a solid surface are safer than wire.",
        guineaPig: "Wounds under the feet are common, especially in animals that are too heavy or live on a wire or dirty floor. Limping can also come from too little vitamin C."
      },
      sources: [
        "gpPro",
        "vcaGp",
        "ham",
        "mou",
        "vcaRod"
      ]
    }
  },
  {
    id: "health-birth",
    topicId: "health-guide",
    title: "A difficult birth",
    description: "How to see that a birth is not going well, and what you should and should not do.",
    searchTerms: [
      "birth",
      "bevalling",
      "geboorte",
      "mise bas",
      "dystocia",
      "labour",
      "labor",
      "pregnant",
      "drachtig",
      "zwanger",
      "gestante",
      "litter",
      "nest",
      "mastitis"
    ],
    steps: [],
    guide: {
      urgent: [
        "She strains but no young is coming, or a young is stuck.",
        "A lot of blood, or green-brown discharge without a young.",
        "She becomes weak, cold or stops reacting."
      ],
      signs: [
        "Restless, hunched, with long-lasting contractions that have no result.",
        "The due date has passed and she looks ill or eats less."
      ],
      actions: [
        "Leave her alone as much as possible and watch from a distance. Disturbing her causes stress.",
        "Write down when the straining started and when each young was born.",
        "Never pull on a young yourself."
      ],
      vet: [
        "If you doubt whether the birth is going well, call straight away. Waiting is dangerous for mother and young.",
        "After the birth: red, hard or painful teats, or a mother that is ill or does not eat, also need a vet the same day."
      ],
      species: {
        mouse: "Mice are normally pregnant for 19 to 21 days.",
        rat: "Rats are normally pregnant for 21 to 23 days.",
        hamster: "A mother that is stressed or touched too much can leave or eat her young. Inflamed milk glands usually appear 7 to 10 days after the birth.",
        guineaPig: "Normally a young comes every 3 to 7 minutes and it is over within about half an hour. The risk is highest when a female has her first litter after the age of 6 months, because the pelvis no longer widens well. A caesarean is risky for the mother."
      },
      sources: [
        "gpDys",
        "gp",
        "ham",
        "miceRats"
      ]
    }
  },
  {
    id: "health-prevention",
    topicId: "health-guide",
    title: "Preventing illness: daily care and hygiene",
    description: "What you can check yourself, how to keep new and sick animals apart, and what people can catch.",
    searchTerms: [
      "prevention",
      "voorkomen",
      "prévention",
      "care",
      "verzorging",
      "quarantine",
      "quarantaine",
      "hygiene",
      "hygiène",
      "zoonosis",
      "zoönose",
      "contagious",
      "besmettelijk"
    ],
    steps: [],
    guide: {
      urgent: [],
      signs: [
        "Every day: does every animal eat, drink and move as normal? Is the water bottle working?",
        "Every week: weigh, and look at the teeth, eyes, nose, coat, feet and bottom. Feel for lumps."
      ],
      actions: [
        "Keep new animals apart for at least 30 days, preferably in another room, and care for them last.",
        "Keep a sick animal apart from the others and wash your hands after touching it.",
        "Give fresh water every day and food that suits the species. Remove wet and dirty bedding.",
        "Write down weights and complaints in the animal’s Health tab. You then see sooner that something is wrong."
      ],
      vet: [
        "Have your animals checked once a year, also when they seem healthy.",
        "Some diseases can pass to people, such as ringworm, salmonella and rat-bite fever. Do you become ill after a bite or contact with a sick animal? Call your doctor and mention your animals.",
        "Pregnant people and people with a weak immune system are better off not caring for sick rodents themselves."
      ],
      species: {},
      sources: [
        "mou",
        "rat5",
        "ham",
        "hamPetmd",
        "gp",
        "miceRats"
      ]
    }
  }
];
