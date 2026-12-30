// Politique de confidentialité (FR). Même structure que privacy.en.js.
export default {
    updated: 'Dernière mise à jour : 30 décembre 2026',
    sections: [
        { blocks: [
            'CritterTrack aide les propriétaires d’animaux et les éleveurs à suivre leurs animaux, leurs pedigrees et leurs registres d’élevage, le tout au même endroit.',
            'Pour que cela soit possible, nous devons conserver certaines informations vous concernant et concernant les animaux que vous ajoutez. Cette politique explique ce que nous collectons, comment nous l’utilisons et ce que les autres personnes peuvent voir.',
            'Nous pensons que vous devez garder le contrôle de vos informations. Nous ne vendons pas vos données personnelles et nous nous efforçons d’être clairs sur la manière dont CritterTrack les traite.',
        ] },
        { title: '1. Informations que nous collectons', blocks: [
            'Lorsque vous utilisez CritterTrack, certaines informations sont nécessaires pour créer votre compte et faire fonctionner les différentes fonctionnalités. La plupart de ces informations sont fournies par vous lors de la configuration de votre profil ou de l’ajout de fiches d’animaux.',
            [
                ['Informations de compte :', 'Votre adresse e-mail, votre nom personnel et votre nom d’éleveur (si renseigné).'],
                ['Informations de profil :', 'Photos de profil, informations d’éleveur, pays, ainsi que vos paramètres de confidentialité et de visibilité.'],
                ['Fiches d’animaux :', 'Les informations que vous ajoutez sur vos animaux, y compris les photos, pedigrees, génétique, portées et registres d’élevage.'],
                ['Retours et assistance :', 'Les informations que vous partagez lorsque vous signalez un problème, envoyez un retour ou nous contactez pour obtenir de l’aide.'],
                ['Informations techniques :', 'Certaines données techniques, telles que votre adresse IP, votre navigateur et les informations sur votre appareil, peuvent être traitées lorsque vous accédez à CritterTrack. Cela nous aide à maintenir la plateforme en état de marche et sécurisée.'],
            ],
        ] },
        { title: '2. Comment nous utilisons vos informations', blocks: [
            'Les informations que vous fournissez servent à faire fonctionner CritterTrack et à vous donner accès à ses fonctionnalités. Cela comprend :',
            [
                'Créer et gérer votre compte',
                'Enregistrer vos animaux, portées, pedigrees et registres d’élevage',
                'Afficher les informations que vous avez choisi de rendre publiques',
                'Envoyer des e-mails liés au compte, tels que la vérification et la réinitialisation du mot de passe',
                'Envoyer des notifications concernant vos animaux et vos enclos, si elles sont activées',
                'Vous aider lorsque vous nous contactez avec des questions ou des problèmes',
                'Corriger des bogues, améliorer les fonctionnalités existantes et en développer de nouvelles',
                'Assurer la sécurité des comptes et de la plateforme',
            ],
        ] },
        { title: '3. Informations publiques et paramètres de confidentialité', blocks: [
            'CritterTrack vous permet de partager des informations sur vous-même et sur vos animaux avec d’autres utilisateurs. Ce que les autres peuvent voir dépend des paramètres de votre profil et des options de visibilité que vous choisissez.',
            [
                ['Votre nom :', 'Vous pouvez choisir d’afficher votre nom personnel, votre nom d’éleveur, ou les deux. Au moins un nom doit être public pour utiliser certaines fonctionnalités communautaires, comme le Registre des éleveurs et la mise en vente d’animaux.'],
                ['Profils publics :', 'Votre profil peut être visible par d’autres utilisateurs selon vos paramètres de confidentialité. Les profils publics peuvent apparaître dans les fonctionnalités communautaires et dans le Registre des éleveurs.'],
                ['Fiches d’animaux :', 'Les animaux que vous choisissez d’afficher publiquement peuvent apparaître dans les recherches, les pedigrees et d’autres espaces publics de CritterTrack. Les informations liées à ces animaux, comme leur ascendance, peuvent également être visibles.'],
                ['Registre des éleveurs :', 'Si vous participez au registre, d’autres utilisateurs peuvent voir vos informations d’éleveur, votre pays et les espèces que vous avez sélectionnées.'],
                ['Animaux transférés :', 'Un animal a une seule fiche, qui suit son propriétaire. La personne qui a créé la fiche continue à voir tout ce qui est enregistré sur l’animal : ses propriétaires, sa santé, ses portées et, pour chaque vente, le prix et les coordonnées de l’acheteur qui ont été saisies. Nous vous en informons avant que vous n’acceptiez un animal. Si vous saisissez les coordonnées d’un acheteur, informez-l’en. Lorsque vous supprimez votre compte, les animaux dont la fiche a été créée par quelqu’un d’autre reviennent à cette personne.'],
                ['Animaux partagés :', "Un animal peut avoir plusieurs propriétaires. Ils voient tous la fiche entière, sauf les données d’achat et de vente des autres, ainsi que le nom et la part de chacun et les frais partagés. Si vous supprimez votre compte, l’animal et les frais partagés restent aux autres propriétaires, sans votre nom."],
                ['Contrats :', "Un contrat ajouté à un transfert ne peut être lu que par vous et l’autre personne. Il contient les noms que vous affichez dans CritterTrack, l’animal, le prix et vos accords. Si l’un de vous supprime son compte, l’autre conserve le contrat, avec ce nom."],
                ['Informations privées :', 'Votre adresse e-mail, votre mot de passe et les détails privés de votre compte ne sont pas affichés publiquement. Les informations que vous avez choisi de garder privées ne sont pas rendues disponibles intentionnellement via les fonctionnalités de profil public.'],
                ['Tiers :', 'Nous ne vendons pas vos informations personnelles à des annonceurs ou à des courtiers en données. Certaines informations sont traitées par les services externes nécessaires au fonctionnement de CritterTrack, comme expliqué à la section 10.'],
            ],
            'Vous pouvez modifier vos préférences de visibilité à tout moment dans les paramètres de votre profil.',
        ] },
        { title: '4. Stockage et sécurité des données', blocks: [
            'CritterTrack conserve les informations de votre compte et vos fiches d’animaux à l’aide de MongoDB Atlas, un service de base de données dans le cloud. Nous prenons la sécurité au sérieux et utilisons des mesures telles que des connexions chiffrées, des mots de passe hachés de manière sécurisée et une authentification pour protéger l’accès à votre compte.',
            'Même si nous faisons de notre mieux pour protéger vos informations, aucun service en ligne ne peut garantir une sécurité absolue.',
        ] },
        { title: '5. E-mails de CritterTrack', blocks: [
            'CritterTrack envoie certains e-mails pour vous aider à gérer votre compte et à rester informé. Ils comprennent :',
            [
                'La confirmation de votre adresse e-mail lors de l’inscription',
                'L’aide à la réinitialisation de votre mot de passe',
                'Des informations sur les mises à jour importantes du compte ou du service',
                'Des notifications sur l’activité liée à votre compte, vos animaux ou d’autres fonctionnalités lorsque vous avez activé les notifications par e-mail dans vos paramètres',
            ],
            'Les notifications par e-mail sont facultatives et peuvent être activées ou désactivées à tout moment dans vos paramètres de notification. Les e-mails essentiels liés au compte, tels que les réinitialisations de mot de passe et les messages de sécurité importants, ne sont pas concernés par ces préférences.',
            'Nous n’envoyons pas d’e-mails marketing ou promotionnels. Les e-mails liés au compte sont envoyés depuis noreply@crittertrack.net.',
        ] },
        { title: '6. Cookies et suivi', blocks: [
            'CritterTrack utilise le stockage local de votre navigateur pour vous maintenir connecté entre les visites. Cela vous permet de revenir sur CritterTrack sans avoir à vous reconnecter à chaque fois.',
            'Nous n’utilisons pas d’outils d’analyse tiers, de traceurs publicitaires ni de cookies de suivi pour suivre votre activité sur d’autres sites web.',
        ] },
        { title: '7. Vos données et vos droits', blocks: [
            'Vous gardez le contrôle de vos informations personnelles et de la manière dont certains détails sont partagés sur CritterTrack. Vous pouvez :',
            [
                'Consulter et mettre à jour les informations de votre compte et de votre profil',
                'Corriger les informations inexactes ou obsolètes',
                'Gérer la visibilité publique de votre profil et de vos animaux',
                'Demander une copie des données personnelles que nous détenons sur vous',
                'Demander la suppression de votre compte et de vos informations personnelles',
                'Vous opposer à certaines utilisations de vos données ou demander leur limitation',
                'Retirer votre consentement lorsque le traitement de vos informations repose sur celui-ci',
                'Demander que vos données soient transférées ailleurs, le cas échéant',
            ],
            'Bon nombre de ces options sont disponibles directement dans les paramètres de votre profil. Pour tout ce que vous ne pouvez pas gérer vous-même, vous pouvez nous contacter à l’adresse e-mail indiquée en bas de cette politique.',
            'Vous avez également le droit d’introduire une réclamation auprès d’une autorité de protection des données si vous estimez que vos informations personnelles n’ont pas été traitées correctement.',
        ] },
        { title: '8. Durée de conservation de vos données', blocks: [
            'Les informations de votre compte et vos fiches d’animaux sont en général conservées tant que votre compte reste actif. Cela vous permet de continuer à accéder à vos informations et à les gérer chaque fois que vous utilisez CritterTrack.',
            'Si vous décidez de supprimer votre compte, vos informations personnelles seront supprimées dans un délai de 30 jours. Des copies peuvent subsister dans nos sauvegardes pendant 12 mois au maximum, après quoi elles sont supprimées automatiquement. Certaines informations peuvent devoir être conservées plus longtemps lorsque la loi l’exige ou pour des raisons de sécurité légitimes.',
        ] },
        { title: '9. Confidentialité des enfants', blocks: [
            'CritterTrack est destiné aux utilisateurs âgés de 16 ans et plus. Nous ne permettons pas sciemment à des enfants de moins de 16 ans de créer un compte sans le consentement d’un parent ou tuteur légal lorsque la loi l’exige.',
            'Si vous pensez qu’un enfant a créé un compte sans l’autorisation nécessaire, veuillez nous contacter afin que nous puissions examiner la situation et prendre les mesures appropriées.',
        ] },
        { title: '10. Services que nous utilisons', blocks: [
            'CritterTrack utilise quelques services externes pour faire fonctionner le site web et l’application Android. Ils nous aident à stocker les informations, à héberger la plateforme et à envoyer des e-mails et notifications liés au compte.',
            [
                ['MongoDB Atlas :', 'Stocke les informations de compte, les fiches d’animaux, les pedigrees et les autres données que vous ajoutez à CritterTrack.'],
                ['Railway :', 'Héberge les services d’arrière-plan chargés de traiter les requêtes et de gérer les fonctionnalités de CritterTrack.'],
                ['Vercel :', 'Héberge le site web CritterTrack et le rend accessible via votre navigateur.'],
                ['Resend :', 'Assure l’envoi des e-mails de compte et des notifications par e-mail facultatives.'],
            ],
            'Ces prestataires peuvent traiter les informations nécessaires à la fourniture de leurs services. Nous les utilisons pour faire fonctionner CritterTrack, et non pour vendre vos informations personnelles ni les transmettre à des fins publicitaires.',
        ] },
        { title: '11. CritterTrack sur Android', blocks: [
            'CritterTrack est également disponible sous forme d’application Android via Google Play. L’application utilise le même compte et les mêmes serveurs que le site web, de sorte que vos fiches d’animaux, pedigrees et autres informations sont disponibles sur les deux.',
            [
                ['Autorisations de l’appareil :', 'L’application demande uniquement l’accès à Internet. Elle ne demande pas l’autorisation d’accéder à votre appareil photo, à vos contacts, à votre position ou à votre photothèque.'],
                ['Envoi de photos :', 'Lorsque vous choisissez d’envoyer une image, l’application utilise le sélecteur de fichiers ou de photos intégré à Android. Cela vous permet de sélectionner des images individuelles sans donner à CritterTrack l’accès à toute votre photothèque.'],
                ['Notifications push :', 'Si vous activez les notifications push, nous conservons les informations d’abonnement nécessaires pour les envoyer sur votre appareil. Vous pouvez gérer vos préférences de notification dans vos paramètres.'],
                ['Publicité et suivi :', 'L’application ne contient pas de publicités et n’utilise ni identifiants publicitaires, ni outils d’analyse tiers, ni SDK de suivi.'],
                ['Informations de compte :', 'L’application Android utilise les mêmes informations que celles décrites dans cette politique de confidentialité. Vous n’avez pas besoin d’un compte distinct pour l’utiliser.'],
                ['Suppression du compte :', 'Vous pouvez supprimer votre compte via les paramètres de votre profil, que vous utilisiez le site web ou l’application Android.'],
            ],
        ] },
        { title: '12. Modifications de cette politique', blocks: [
            'À mesure que CritterTrack évolue et que de nouvelles fonctionnalités sont introduites, nous pourrons être amenés à mettre à jour cette politique de confidentialité. Toute modification sera reflétée ici, avec une date mise à jour en haut de la page.',
            'Si nous apportons des changements importants qui affectent le traitement de vos informations personnelles, nous vous en informerons via CritterTrack ou par e-mail. Lorsque cela est requis, nous vous demanderons votre consentement avant d’appliquer ces changements.',
        ] },
        { title: '13. Des questions ou des préoccupations ?', blocks: [
            'Si vous avez des questions sur cette politique de confidentialité, souhaitez en savoir plus sur le traitement de vos informations ou souhaitez faire une demande liée à la vie privée, n’hésitez pas à nous contacter à l’adresse {email}.',
            'CritterTrack étant maintenu de manière indépendante, les délais de réponse peuvent varier, mais nous ferons de notre mieux pour vous aider dès que possible.',
        ] },
    ],
};
