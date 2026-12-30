// Privacy Policy content. Blocks: string = paragraph, array = bullet list whose items are a
// string or ['Bold label:', 'text']. '{email}' becomes the contact mailto link.
export default {
    updated: 'Last updated: December 30, 2026',
    sections: [
        { blocks: [
            'CritterTrack helps animal owners and breeders keep track of their animals, pedigrees, and breeding records, all in one place.',
            'To make this possible, we need to store some information about you and the animals you add. This policy explains what we collect, how we use it, and what other people can see.',
            "We believe you should have control over your own information. We don't sell your personal data, and we aim to be clear about how CritterTrack handles it.",
        ] },
        { title: '1. Information We Collect', blocks: [
            'When you use CritterTrack, certain information is needed to create your account and make the different features work. Most of this information is provided by you when setting up your profile or adding animal records.',
            [
                ['Account Information:', 'Your email address, personal name, and breeder name (if provided).'],
                ['Profile Information:', 'Profile pictures, breeder details, country, and your chosen privacy and visibility settings.'],
                ['Animal Records:', 'Information you add about your animals, including photos, pedigrees, genetics, litters, and breeding records.'],
                ['Feedback and Support:', 'Information you share when reporting a problem, submitting feedback, or contacting us for help.'],
                ['Technical Information:', 'Certain technical details, such as your IP address, browser, and device information, may be processed when you access CritterTrack. This helps us keep the platform working and secure.'],
            ],
        ] },
        { title: '2. How We Use Your Information', blocks: [
            'The information you provide is used to make CritterTrack work and to give you access to its features. This includes:',
            [
                'Creating and managing your account',
                'Saving your animals, litters, pedigrees, and breeding records',
                "Displaying information you've chosen to make public",
                'Sending account-related emails, such as verification and password resets',
                'Sending notifications about your animals and enclosures, if enabled',
                'Helping you when you contact us with questions or problems',
                'Fixing bugs, improving existing features, and developing new ones',
                'Keeping accounts and the platform secure',
            ],
        ] },
        { title: '3. Public Information and Privacy Settings', blocks: [
            'CritterTrack allows you to share information about yourself and your animals with other users. What others can see depends on your profile settings and the visibility options you choose.',
            [
                ['Your Name:', 'You can choose whether to display your personal name, breeder name, or both. At least one name must be public to use certain community features, such as the Breeders Registry and offering animals for sale.'],
                ['Public Profiles:', 'Your profile may be visible to other users depending on your privacy settings. Public profiles can appear in community features and the Breeders Registry.'],
                ['Animal Records:', 'Animals you choose to display publicly may appear in searches, pedigrees, and other public areas of CritterTrack. Information connected to these animals, such as their ancestry, may also be visible.'],
                ['Breeders Registry:', "If you participate in the registry, other users may see your breeder information, country, and the species you've selected."],
                ['Transferred Animals:', 'An animal has one profile, which moves along with its owner. The person who made the profile keeps seeing everything recorded about the animal: its owners, health, litters, and for every sale the price and the buyer details that were entered. Before you accept an animal, we tell you this. If you enter details of a buyer, please let the buyer know. When you delete your account, animals whose profile was made by someone else go back to that person.'],
                ['Shared Animals:', "An animal can have several owners. They all see the whole profile, except each other’s purchase and sale details, and they see each other’s name, share and the shared costs. If you delete your account, the animal and the shared costs stay with the other owners, without your name."],
                ['Contracts:', "A contract you add to a transfer can only be read by you and the other person. It contains the names you both show in CritterTrack, the animal, the price and your agreements. If one of you deletes their account, the other keeps the contract, including that name."],
                ['Private Information:', "Your email address, password, and private account details are not displayed publicly. Information you've chosen to keep private is not intentionally made available through public profile features."],
                ['Third Parties:', 'We do not sell your personal information to advertisers or data brokers. Some information is processed by the external services needed to operate CritterTrack, as explained in section 10.'],
            ],
            'You can change your visibility preferences through your profile settings whenever you want.',
        ] },
        { title: '4. Data Storage and Security', blocks: [
            'CritterTrack stores your account information and animal records using MongoDB Atlas, a cloud-based database service. We take security seriously and use measures such as encrypted connections, securely hashed passwords, and authentication to protect access to your account.',
            'While we do our best to keep your information safe, no online service can guarantee complete security.',
        ] },
        { title: '5. Emails from CritterTrack', blocks: [
            'CritterTrack sends certain emails to help you manage your account and stay informed. These include:',
            [
                'Confirming your email address when you register',
                'Helping you reset your password',
                'Informing you about important account or service updates',
                "Sending notifications about activity related to your account, animals, or other features when you've enabled email notifications in your settings",
            ],
            'Email notifications are optional and can be enabled or disabled at any time through your notification settings. Essential account emails, such as password resets and important security messages, are not affected by these preferences.',
            "We don't send marketing or promotional emails. Account-related emails are sent from noreply@crittertrack.net.",
        ] },
        { title: '6. Cookies and Tracking', blocks: [
            "CritterTrack uses your browser's local storage to keep you logged in between visits. This allows you to return to CritterTrack without having to sign in every time.",
            "We don't use third-party analytics, advertising trackers, or tracking cookies to follow your activity across other websites.",
        ] },
        { title: '7. Your Data and Your Rights', blocks: [
            'You have control over your personal information and how certain details are shared on CritterTrack. You can:',
            [
                'View and update your account and profile information',
                'Correct information that is inaccurate or outdated',
                'Manage the public visibility of your profile and animals',
                'Request a copy of the personal data we hold about you',
                'Request deletion of your account and personal information',
                'Object to or request restrictions on certain uses of your data',
                'Withdraw consent where your information is processed based on consent',
                'Request that your data be transferred elsewhere, where applicable',
            ],
            'Many of these options are available directly through your profile settings. For anything you cannot manage yourself, you can contact us using the email address at the bottom of this policy.',
            'You also have the right to raise a complaint with a data protection authority if you believe your personal information has not been handled correctly.',
        ] },
        { title: '8. How Long We Keep Your Data', blocks: [
            'Your account information and animal records are generally kept for as long as your account remains active. This allows you to continue accessing and managing your information whenever you use CritterTrack.',
            'If you decide to delete your account, your personal information will be deleted within 30 days. Copies in our backups can remain for up to 12 months, after which they are deleted automatically. Some information may need to be kept longer where required by law or for legitimate security reasons.',
        ] },
        { title: "9. Children's Privacy", blocks: [
            'CritterTrack is intended for users aged 16 and older. We do not knowingly allow children under 16 to create accounts without the consent of a parent or legal guardian where such consent is required by law.',
            'If you believe a child has created an account without the necessary permission, please contact us so we can review the situation and take appropriate action.',
        ] },
        { title: '10. Services We Use', blocks: [
            'CritterTrack uses a few external services to keep the website and Android app running. These help us store information, host the platform, and send account-related emails and notifications.',
            [
                ['MongoDB Atlas:', 'Stores account information, animal records, pedigrees, and other data you add to CritterTrack.'],
                ['Railway:', "Hosts the backend services responsible for handling requests and managing CritterTrack's features."],
                ['Vercel:', 'Hosts the CritterTrack website and makes it accessible through your browser.'],
                ['Resend:', 'Handles the delivery of account emails and optional email notifications.'],
            ],
            'These providers may process information needed to deliver their services. We use them to operate CritterTrack, not to sell your personal information or provide it for advertising purposes.',
        ] },
        { title: '11. CritterTrack on Android', blocks: [
            'CritterTrack is also available as an Android app through Google Play. The app uses the same account and servers as the website, so your animal records, pedigrees, and other information are available on both.',
            [
                ['Device Permissions:', 'The app only requests internet access. It does not request permission to access your camera, contacts, location, or photo library.'],
                ['Photo Uploads:', "When you choose to upload an image, the app uses Android's built-in file or photo picker. This lets you select individual images without giving CritterTrack access to your entire photo library."],
                ['Push Notifications:', 'If you enable push notifications, we store the subscription information needed to send them to your device. You can manage your notification preferences through your settings.'],
                ['Advertising and Tracking:', 'The app does not contain advertisements or use advertising identifiers, third-party analytics, or tracking SDKs.'],
                ['Account Information:', "The Android app uses the same information described in this privacy policy. You don't need a separate account to use it."],
                ['Account Deletion:', "You can delete your account through your profile settings, whether you're using the website or Android app."],
            ],
        ] },
        { title: '12. Changes to This Policy', blocks: [
            'As CritterTrack grows and new features are introduced, we may occasionally need to update this privacy policy. Any changes will be reflected here, along with an updated date at the top of the page.',
            "If we make important changes that affect how your personal information is handled, we'll let you know through CritterTrack or by email. Where required, we'll ask for your consent before making those changes.",
        ] },
        { title: '13. Questions or Concerns?', blocks: [
            'If you have questions about this privacy policy, want to know more about how your information is handled, or would like to make a privacy-related request, feel free to contact us at {email}.',
            "As CritterTrack is maintained independently, response times may vary, but we'll do our best to help whenever possible.",
        ] },
    ],
};
