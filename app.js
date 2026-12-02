const STORAGE_KEYS = {
  saved: "emploi-cam.saved.v1",
  applied: "emploi-cam.applied.v1",
  profile: "emploi-cam.profile.v1",
  studentVerification: "emploi-cam.student-verification.v1",
  companyProfile: "emploi-cam.company-profile.v1",
  companyJobs: "emploi-cam.company-jobs.v1",
  positions: "emploi-cam.positions.v1",
  notifications: "emploi-cam.notifications.v1",
  settings: "emploi-cam.settings.v1",
  companyRequests: "emploi-cam.company-requests.v1",
};

const ACCOUNT_STATE_KEYS = [
  STORAGE_KEYS.saved,
  STORAGE_KEYS.applied,
  STORAGE_KEYS.profile,
  STORAGE_KEYS.studentVerification,
  STORAGE_KEYS.companyProfile,
  STORAGE_KEYS.companyJobs,
  STORAGE_KEYS.positions,
  STORAGE_KEYS.notifications,
  STORAGE_KEYS.companyRequests,
];

let appState = null;
let remoteSyncTimer = 0;

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

const demoJobs = [
  { id: "stage-dev-web", title: "Stagiaire développeur·se web", company: "Kola Digital", initials: "KD", logo: "sage", city: "Douala", kind: "stage", category: "Technologie", tags: ["Développement", "HTML / CSS"], duration: "3 mois", addedHoursAgo: 2, expiresInDays: 11, positionsTotal: 3, positionsRemaining: 2, salary: "Indemnité à discuter", verified: false, description: "Participez à la réalisation de projets web pour des entreprises locales. Vous travaillerez avec une équipe produit et découvrirez les étapes complètes de la création d'une application.", responsibilities: ["Intégrer des pages web accessibles et adaptées aux mobiles.", "Collaborer avec l'équipe sur des fonctionnalités existantes.", "Documenter les changements réalisés."], requirements: "Étudiant·e en informatique ou domaine similaire. Notions de HTML, CSS et JavaScript. Un portfolio de projets est apprécié." },
  { id: "assistant-marketing", title: "Assistant·e marketing digital", company: "Mboa Créatif", initials: "MC", logo: "lilac", city: "Yaoundé", kind: "stage", category: "Marketing", tags: ["Communication", "Réseaux sociaux"], duration: "4 mois", addedHoursAgo: 8, expiresInDays: 8, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Contribuez à la communication numérique de projets locaux et à la création de contenus pour différents canaux.", responsibilities: ["Préparer un calendrier éditorial.", "Participer à la création et à la planification de contenus.", "Suivre les indicateurs de campagne."], requirements: "Formation en communication, marketing ou domaine connexe. Bonne expression écrite et intérêt pour les médias numériques." },
  { id: "comptable-junior", title: "Comptable junior", company: "Naya Conseil", initials: "NC", logo: "peach", city: "Douala", kind: "emploi", category: "Finance", tags: ["Comptabilité", "Excel"], duration: "CDI", addedHoursAgo: 16, expiresInDays: 17, positionsTotal: 2, positionsRemaining: 1, salary: "Selon le profil", verified: false, description: "Rejoignez une équipe de conseil pour participer au suivi des opérations comptables de plusieurs petites entreprises.", responsibilities: ["Préparer les écritures et pièces comptables.", "Participer au rapprochement de comptes.", "Contribuer à la préparation des rapports périodiques."], requirements: "Formation en comptabilité ou gestion. Maîtrise des tableurs et sens de la confidentialité." },
  { id: "alternance-design", title: "Designer graphique en alternance", company: "Studio Baobab", initials: "SB", logo: "blue", city: "À distance", kind: "alternance", category: "Design", tags: ["Design", "Figma"], duration: "12 mois", addedHoursAgo: 29, expiresInDays: 22, positionsTotal: 1, positionsRemaining: 1, salary: "À préciser", verified: false, description: "Participez à la conception de supports graphiques et de parcours numériques en lien avec une équipe créative.", responsibilities: ["Réaliser des maquettes d'interface.", "Préparer des supports de communication.", "Présenter et intégrer les retours de l'équipe."], requirements: "Formation en design graphique ou design numérique. Portfolio demandé. Connaissance d'un outil de maquettage appréciée." },
  { id: "stage-ressources-humaines", title: "Stage en ressources humaines", company: "Élan Services", initials: "ES", logo: "yellow", city: "Yaoundé", kind: "stage", category: "Ressources humaines", tags: ["RH", "Recrutement"], duration: "3 mois", addedHoursAgo: 34, expiresInDays: 13, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Découvrez les activités quotidiennes d'une équipe de ressources humaines dans un environnement de services.", responsibilities: ["Organiser les dossiers de recrutement.", "Aider à planifier les entretiens.", "Mettre à jour des documents internes."], requirements: "Étudiant·e en gestion, ressources humaines ou administration. Discrétion et bonne organisation." },
  { id: "charge-clientele", title: "Chargé·e de clientèle", company: "Tandem Solutions", initials: "TS", logo: "pink", city: "Bafoussam", kind: "emploi", category: "Commerce", tags: ["Relation client", "Vente"], duration: "CDI", addedHoursAgo: 47, expiresInDays: 19, positionsTotal: 3, positionsRemaining: 3, salary: "Selon le profil", verified: false, description: "Accompagnez les clients dans la découverte de services et veillez à la qualité de leurs échanges avec l'entreprise.", responsibilities: ["Répondre aux demandes des clients.", "Présenter les services de l'entreprise.", "Assurer le suivi des dossiers."], requirements: "Formation en commerce ou expérience en relation client. Aisance à l'oral et sens de l'écoute." },
  { id: "stage-data", title: "Assistant·e données et reporting", company: "Atlas Initiative", initials: "AI", logo: "teal", city: "Douala", kind: "stage", category: "Technologie", tags: ["Excel", "Analyse"], duration: "3 mois", addedHoursAgo: 53, expiresInDays: 9, positionsTotal: 1, positionsRemaining: 1, salary: "Indemnité à discuter", verified: false, description: "Contribuez à l'organisation des données et à la production de synthèses utiles au suivi des activités.", responsibilities: ["Vérifier et mettre en forme des données.", "Aider à réaliser des tableaux de suivi.", "Préparer des synthèses périodiques."], requirements: "Étudiant·e en informatique, statistiques, économie ou gestion. Bonne pratique des tableurs." },
  { id: "alternance-commercial", title: "Assistant·e commercial·e", company: "Kivu Commerce", initials: "KC", logo: "slate", city: "Yaoundé", kind: "alternance", category: "Commerce", tags: ["Vente", "Communication"], duration: "6 mois", addedHoursAgo: 67, expiresInDays: 26, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Alternez les apprentissages en entreprise avec des activités de soutien aux équipes commerciales.", responsibilities: ["Préparer des supports commerciaux.", "Mettre à jour le suivi des prospects.", "Participer à des activités de communication."], requirements: "Formation commerciale en cours. Curiosité, organisation et bonne communication." },
  { id: "dev-frontend", title: "Développeur·se front-end junior", company: "Pixel Nsi", initials: "PN", logo: "green", city: "À distance", kind: "emploi", category: "Technologie", tags: ["JavaScript", "React"], duration: "CDI", addedHoursAgo: 76, expiresInDays: 15, positionsTotal: 2, positionsRemaining: 1, salary: "Selon le profil", verified: false, description: "Participez à l'évolution d'interfaces web au sein d'une petite équipe technique distribuée.", responsibilities: ["Développer des composants d'interface.", "Corriger les anomalies signalées.", "Participer aux revues de code."], requirements: "Projets concrets en JavaScript. Connaissances de React appréciées. Capacité à travailler en équipe à distance." },
{ id: "stage-bamenda", title: "Stagiaire en communication", company: "Grassland Media", initials: "GM", logo: "blue", city: "Bamenda", kind: "stage", category: "Communication", tags: ["Rédaction", "Médias"], duration: "3 mois", addedHoursAgo: 12, expiresInDays: 14, positionsTotal: 1, positionsRemaining: 1, salary: "Indemnité à discuter", verified: false, description: "Participez à la préparation de contenus et au suivi des communications d'une équipe locale.", responsibilities: ["Rédiger de courts contenus.", "Préparer un calendrier de publications."], requirements: "Études en communication ou journalisme. Bonne expression écrite." },
{ id: "emploi-bafoussam", title: "Assistant·e comptable", company: "Noun Gestion", initials: "NG", logo: "peach", city: "Bafoussam", kind: "emploi", category: "Finance", tags: ["Comptabilité", "Excel"], duration: "CDI", addedHoursAgo: 19, expiresInDays: 18, positionsTotal: 1, positionsRemaining: 1, salary: "Selon le profil", verified: false, description: "Appuyez l'équipe dans la tenue des opérations comptables et le suivi des dossiers clients.", responsibilities: ["Saisir et classer les pièces.", "Préparer des tableaux de suivi."], requirements: "Formation en comptabilité ou gestion. Maîtrise des tableurs." },
{ id: "stage-bertoua", title: "Stagiaire en gestion de projet", company: "Lom & Partenaires", initials: "LP", logo: "yellow", city: "Bertoua", kind: "stage", category: "Gestion", tags: ["Organisation", "Suivi"], duration: "4 mois", addedHoursAgo: 22, expiresInDays: 16, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Contribuez à la coordination et au suivi d'activités au sein d'une équipe de projet.", responsibilities: ["Mettre à jour des plannings.", "Préparer des comptes rendus."], requirements: "Étudiant·e en gestion, administration ou domaine connexe." },
{ id: "emploi-buea", title: "Assistant·e support informatique", company: "Mount Fako Tech", initials: "MF", logo: "teal", city: "Buea", kind: "emploi", category: "Technologie", tags: ["Informatique", "Support"], duration: "CDD", addedHoursAgo: 28, expiresInDays: 20, positionsTotal: 1, positionsRemaining: 1, salary: "Selon le profil", verified: false, description: "Aidez les utilisateurs et participez à la maintenance des outils numériques de l'équipe.", responsibilities: ["Répondre aux demandes de support.", "Documenter les solutions apportées."], requirements: "Formation en informatique et bonnes capacités de communication." },
{ id: "stage-dschang", title: "Assistant·e recherche agricole", company: "Terroir Innovation", initials: "TI", logo: "green", city: "Dschang", kind: "stage", category: "Agriculture", tags: ["Recherche", "Collecte de données"], duration: "3 mois", addedHoursAgo: 31, expiresInDays: 12, positionsTotal: 1, positionsRemaining: 1, salary: "Indemnité à discuter", verified: false, description: "Participez à la collecte et à l'organisation de données pour des projets agricoles locaux.", responsibilities: ["Collecter des informations sur le terrain.", "Organiser les données recueillies."], requirements: "Étudiant·e en agronomie, sciences ou statistiques." },
{ id: "emploi-ebolowa", title: "Chargé·e de clientèle junior", company: "Mvila Services", initials: "MS", logo: "pink", city: "Ebolowa", kind: "emploi", category: "Commerce", tags: ["Relation client", "Accueil"], duration: "CDI", addedHoursAgo: 36, expiresInDays: 21, positionsTotal: 1, positionsRemaining: 1, salary: "À préciser", verified: false, description: "Accueillez les clients et accompagnez-les dans leurs demandes de services.", responsibilities: ["Renseigner les clients.", "Assurer le suivi des demandes."], requirements: "Formation commerciale ou administrative. Sens de l'écoute." },
{ id: "stage-garoua", title: "Stagiaire en logistique", company: "Bénoué Transit", initials: "BT", logo: "slate", city: "Garoua", kind: "stage", category: "Logistique", tags: ["Stocks", "Organisation"], duration: "3 mois", addedHoursAgo: 40, expiresInDays: 15, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Découvrez la gestion des stocks et le suivi des opérations logistiques.", responsibilities: ["Mettre à jour les registres de stock.", "Aider à planifier les livraisons."], requirements: "Étudiant·e en logistique, transport ou gestion." },
{ id: "stage-kribi", title: "Assistant·e accueil touristique", company: "Océan Écotourisme", initials: "OE", logo: "teal", city: "Kribi", kind: "stage", category: "Tourisme", tags: ["Accueil", "Tourisme"], duration: "4 mois", addedHoursAgo: 45, expiresInDays: 17, positionsTotal: 1, positionsRemaining: 1, salary: "Indemnité à discuter", verified: false, description: "Contribuez à l'accueil des visiteurs et à la préparation d'activités touristiques.", responsibilities: ["Informer les visiteurs.", "Aider à organiser les activités."], requirements: "Formation en tourisme, hôtellerie ou communication." },
{ id: "emploi-limbe", title: "Assistant·e opérations portuaires", company: "Littoral Logistique", initials: "LL", logo: "blue", city: "Limbe", kind: "emploi", category: "Logistique", tags: ["Opérations", "Coordination"], duration: "CDD", addedHoursAgo: 51, expiresInDays: 19, positionsTotal: 1, positionsRemaining: 1, salary: "Selon le profil", verified: false, description: "Appuyez la coordination quotidienne des activités et la mise à jour des dossiers opérationnels.", responsibilities: ["Suivre les dossiers d'opération.", "Coordonner les échanges avec les équipes."], requirements: "Formation en logistique ou gestion. Rigueur et organisation." },
{ id: "stage-maroua", title: "Stagiaire en développement communautaire", company: "Sahel Actions", initials: "SA", logo: "yellow", city: "Maroua", kind: "stage", category: "Développement", tags: ["Terrain", "Enquête"], duration: "3 mois", addedHoursAgo: 58, expiresInDays: 13, positionsTotal: 2, positionsRemaining: 2, salary: "À préciser", verified: false, description: "Participez au suivi d'activités communautaires et à la collecte de retours de terrain.", responsibilities: ["Appuyer les activités terrain.", "Compiler les retours des participants."], requirements: "Étudiant·e en sciences sociales, développement ou domaine connexe." },
{ id: "emploi-ngaoundere", title: "Assistant·e administratif·ve", company: "Vina Conseil", initials: "VC", logo: "lilac", city: "Ngaoundéré", kind: "emploi", category: "Administration", tags: ["Bureautique", "Organisation"], duration: "CDD", addedHoursAgo: 63, expiresInDays: 22, positionsTotal: 1, positionsRemaining: 1, salary: "À préciser", verified: false, description: "Assurez le suivi administratif et contribuez à la bonne organisation du bureau.", responsibilities: ["Classer les documents.", "Planifier les rendez-vous."], requirements: "Formation en secrétariat, gestion ou administration." },
].map((job) => ({
  ...job,
  isDemo: true,
  addedAt: new Date(now - job.addedHoursAgo * 60 * 60 * 1000).toISOString(),
  expiresAt: new Date(now + job.expiresInDays * day).toISOString(),
  companyDescription: `${job.company} est une entreprise fictive utilisée pour illustrer l'interface d'Emploi Cam. Son identité n'a pas été vérifiée.`,
  contactEmail: "",
  contactPhone: "",
  supportPhone: "",
  address: "",
}));

const viewTitles = {
  all: ["Des opportunités pour vous", "Des offres choisies pour votre prochain défi."],
  stage: ["Les stages à découvrir", "Un premier pas concret vers votre avenir professionnel."],
  emploi: ["Les emplois à découvrir", "Trouvez un poste qui correspond à vos ambitions."],
  alternance: ["L'alternance, autrement", "Apprenez un métier tout en gagnant de l'expérience."],
  saved: ["Vos offres enregistrées", "Gardez vos opportunités préférées à portée de main."],
  applied: ["Vos candidatures", "Suivez ici les offres pour lesquelles vous vous êtes positionné·e."],
};

const demoStudents = [
  { id: "demo-student-a", name: "Amina N.", city: "Douala", role: "Étudiante en informatique", roleEn: "Computer science student", skills: "Développement web, JavaScript, bases de données", skillsEn: "Web development, JavaScript, databases" },
  { id: "demo-student-b", name: "Junior T.", city: "Yaoundé", role: "Étudiant en marketing digital", roleEn: "Digital marketing student", skills: "Communication, réseaux sociaux, création de contenu", skillsEn: "Communications, social media, content creation" },
  { id: "demo-student-c", name: "Grâce M.", city: "Bafoussam", role: "Étudiante en comptabilité", roleEn: "Accounting student", skills: "Comptabilité, Excel, gestion financière", skillsEn: "Accounting, Excel, financial management" },
];

const translations = {
  fr: {
    settings: "Paramètres", language: "Langue", theme: "Thème", themeSystem: "Selon l'appareil", themeLight: "Clair", themeDark: "Sombre", themeGray: "Gris",
    student: "Étudiant", employer: "Entreprise", login: "Connexion", discover: "Découvrir", forYou: "Pour vous", internships: "Stages", jobs: "Emplois",
    logout: "Déconnexion",
    workStudy: "Alternance", mySpace: "Mon espace", saved: "Enregistrés", myApplications: "Mes candidatures", dashboard: "Tableau de bord", myOffers: "Mes offres", home: "Accueil", allOffers: "Toutes mes propositions",
    topSearchPlaceholder: "Métier, compétence ou entreprise", candidateEyebrow: "LA RENCONTRE QUI CHANGE TOUT", candidateTitle: "Votre prochain chapitre<br />commence <span>ici.</span>",
    candidateIntro: "Les bonnes opportunités n'attendent pas. Trouvez celle qui vous ressemble.", heroSearchPlaceholder: "Ex. développeur, marketing, comptabilité...", search: "Rechercher", popular: "Populaires :",
    recentlyUpdated: "MIS À JOUR RÉCEMMENT", jobsForYou: "Des opportunités pour vous", jobsDescription: "Des offres choisies pour votre prochain défi.", verifiedOnly: "Offres publiées après vérification",
    all: "Tout voir", allCities: "Toutes les villes", allDomains: "Tous les domaines",
    filterByDomain: "Filtrer par domaine", sortListings: "Trier les offres",
    sortNewest: "Plus récentes", sortClosing: "Fin prochaine",
    wholeCountry: "Tout le pays", noJobs: "Aucune opportunité pour l'instant", tryOtherSearch: "Essayez un autre mot-clé ou élargissez votre recherche.", viewAllJobs: "Voir toutes les offres",
    jobDemoNotice: "Vous explorez une maquette interactive. Les offres affichées sont fictives et les actions restent dans votre navigateur.",
    recruiterSpace: "ESPACE RECRUTEUR", employerTitle: "Les bons talents commencent par la <span>confiance.</span>",
    employerIntro: "Vérifiez votre entreprise pour publier des offres consultables par les étudiants.", configureCompany: "Configurer mon entreprise",
    beforePublishing: "AVANT LA PUBLICATION", verifyCompany: "Faites vérifier votre entreprise", verificationDescription: "Un e-mail professionnel, un site web et des coordonnées permettent à notre équipe de vérifier l'entreprise avant toute publication.",
    startVerification: "Démarrer la vérification", offersRecorded: "Propositions enregistrées", pendingReview: "EN VÉRIFICATION", awaitingApproval: "En attente d'approbation",
    positionsFilled: "POSTES POURVUS", reportedByEmployer: "Déclarés par l'entreprise", recruitmentTracking: "SUIVI DU RECRUTEMENT", proposeJob: "Proposer une offre",
    emptyCompanyOffers: "Vos propositions et leurs statuts apparaîtront ici.",
    profileIntroTitle: "Présentez-vous en quelques mots.", profileIntro: "Complétez votre profil pour personnaliser votre expérience et préparer un CV local.",
    displayName: "Nom affiché", city: "Ville", chooseCity: "Choisir une ville", other: "Autre", specialty: "Spécialité ou domaine", skills: "Compétences",
    school: "Établissement", schoolPlaceholder: "Université ou école", profileEmail: "Adresse e-mail", profilePhone: "Téléphone",
    profileSummary: "Présentation", profileSummaryPlaceholder: "Présentez brièvement votre objectif professionnel.",
    profileExperience: "Projets et expérience", profileExperiencePlaceholder: "Stages, projets scolaires, réalisations…",
    rolePlaceholder: "Ex. Étudiant en informatique", skillsPlaceholder: "Ex. Développement web, communication, Excel", verifyStudent: "Vérifier mon statut étudiant",
    profileStorageNotice: "Le profil et le CV restent sur cet appareil. Votre e-mail et votre téléphone ne sont pas affichés dans le répertoire public; aucun CV n'est téléversé.", saveProfile: "Enregistrer mon profil",
    previewCv: "Prévisualiser mon CV", studentCv: "CV ÉTUDIANT", cvPreviewTitle: "Aperçu de votre CV", cvPrivacyNote: "Aperçu local uniquement : rien n’est envoyé. Utilisez l’impression du navigateur pour enregistrer un PDF.", printCv: "Imprimer / Enregistrer en PDF", close: "Fermer",
    cvAbout: "À propos", cvEducation: "Formation", cvExperience: "Projets et expérience",
    cvMissingProfile: "Ajoutez votre nom et votre spécialité pour créer l'aperçu du CV.", cvPrintError: "L'impression du CV n'a pas pu démarrer.",
    recruitingEmployers: "ENTREPRISES QUI RECRUTENT", recruitingEmployersTitle: "Découvrez les employeurs",
    recruitingEmployersDescription: "Choisissez une entreprise pour voir ses opportunités disponibles.",
    recruitersDemoNotice: "Les entreprises et offres affichées dans cette maquette sont fictives et ne sont pas vérifiées.",
    sampleCompany: "Exemple", unverifiedCompany: "Non vérifiée",
    requestHistory: "Demandes enregistrées", requestHistoryTo: "Demande pour",
    studentShop: "Boutique étudiants", publicProfiles: "PROFILS PUBLICS", studentShopDescription: "Découvrez les profils qui ont choisi d'être visibles et contactez les talents adaptés à vos besoins.",
    searchStudents: "Rechercher un profil", searchStudentsPlaceholder: "Compétence, domaine ou ville…", noPublicProfiles: "Aucun profil public trouvé", tryAnotherSearch: "Essayez une autre recherche.",
    shopDemoNotice: "Les profils exemples sont fictifs. Les demandes restent enregistrées uniquement sur cet appareil et ne sont pas envoyées aux étudiants.",
    profileVisibility: "Visibilité du profil", privateProfile: "Privé — visible uniquement par vous", publicProfile: "Public — visible dans la boutique employeur",
    visibilityHint: "Votre profil est privé par défaut. Vous pouvez changer ce choix à tout moment.", recruitmentRequest: "DEMANDE DE RECRUTEMENT", contactStudent: "Contacter ce profil",
    opportunityType: "Type de besoin", job: "Emploi", internship: "Stage", requestMessage: "Message", requestMessagePlaceholder: "Présentez brièvement votre besoin…",
    requestDemoNotice: "Maquette : la demande sera conservée localement et ne sera pas transmise à l'étudiant.", sendRequest: "Enregistrer la demande",
    demoProfile: "Profil exemple", requestSent: "Demande enregistrée", requestStudent: "Faire une demande", publicLabel: "Public", privateLabel: "Privé",
    profileNameFallback: "Profil étudiant", noProfileSkills: "Compétences non précisées", requestSaved: "Demande enregistrée sur cet appareil ; elle n'a pas été envoyée.",
    missingProfile: "Renseignez au moins votre nom et votre spécialité avant de rendre votre profil public.", requestRequired: "Choisissez un type de besoin et saisissez un message.",
    employerNav: "Navigation entreprise", mobileHome: "Accueil", mobileOffers: "Mes offres", mobileStudents: "Étudiants", mobileVerify: "Vérification", mobilePublish: "Publier",
  },
  en: {
    settings: "Settings", language: "Language", theme: "Theme", themeSystem: "Use device setting", themeLight: "Light", themeDark: "Dark", themeGray: "Gray",
    student: "Student", employer: "Employer", login: "Sign in", discover: "Discover", forYou: "For you", internships: "Internships", jobs: "Jobs",
    logout: "Sign out",
    workStudy: "Work-study", mySpace: "My space", saved: "Saved", myApplications: "My applications", dashboard: "Dashboard", myOffers: "My jobs", home: "Home", allOffers: "All my listings",
    topSearchPlaceholder: "Job, skill, or company", candidateEyebrow: "THE CONNECTION THAT CHANGES EVERYTHING", candidateTitle: "Your next chapter<br />starts <span>here.</span>",
    candidateIntro: "Great opportunities don't wait. Find the one that's right for you.", heroSearchPlaceholder: "e.g. developer, marketing, accounting...", search: "Search", popular: "Popular:",
    recentlyUpdated: "RECENTLY UPDATED", jobsForYou: "Opportunities for you", jobsDescription: "Hand-picked listings for your next challenge.", verifiedOnly: "Listings published after review",
    all: "View all", allCities: "All cities", allDomains: "All fields",
    filterByDomain: "Filter by field", sortListings: "Sort listings",
    sortNewest: "Newest first", sortClosing: "Closing soon",
    wholeCountry: "All locations", noJobs: "No opportunities right now", tryOtherSearch: "Try a different keyword or broaden your search.", viewAllJobs: "View all listings",
    jobDemoNotice: "You are exploring an interactive demo. Listings are fictional and actions stay in your browser.",
    recruiterSpace: "EMPLOYER WORKSPACE", employerTitle: "Great talent starts with <span>trust.</span>",
    employerIntro: "Verify your company to publish listings students can browse.", configureCompany: "Set up my company",
    beforePublishing: "BEFORE YOU PUBLISH", verifyCompany: "Verify your company", verificationDescription: "A business email, website, and contact details help our team verify your company before publication.",
    startVerification: "Start verification", offersRecorded: "Listings recorded", pendingReview: "UNDER REVIEW", awaitingApproval: "Awaiting approval",
    positionsFilled: "POSITIONS FILLED", reportedByEmployer: "Reported by the employer", recruitmentTracking: "RECRUITMENT TRACKING", proposeJob: "Post a listing",
    emptyCompanyOffers: "Your listings and their statuses will appear here.",
    profileIntroTitle: "Introduce yourself.", profileIntro: "Complete your profile to personalize your experience and prepare a local CV.",
    displayName: "Display name", city: "City", chooseCity: "Choose a city", other: "Other", specialty: "Specialization or field", skills: "Skills",
    school: "School", schoolPlaceholder: "University or school", profileEmail: "Email address", profilePhone: "Phone",
    profileSummary: "Profile", profileSummaryPlaceholder: "Briefly describe your career goal.",
    profileExperience: "Projects and experience", profileExperiencePlaceholder: "Internships, school projects, achievements…",
    rolePlaceholder: "e.g. Computer science student", skillsPlaceholder: "e.g. Web development, communications, Excel", verifyStudent: "Verify my student status",
    profileStorageNotice: "Your profile and CV stay on this device. Your email and phone are not shown in the public directory; no CV is uploaded.", saveProfile: "Save my profile",
    previewCv: "Preview my CV", studentCv: "STUDENT CV", cvPreviewTitle: "CV preview", cvPrivacyNote: "This preview stays on your device; nothing is sent. Use your browser's print option to save a PDF.", printCv: "Print / Save as PDF", close: "Close",
    cvAbout: "About", cvEducation: "Education", cvExperience: "Projects and experience",
    cvMissingProfile: "Add your name and specialization to create a CV preview.", cvPrintError: "Could not start printing the CV.",
    recruitingEmployers: "HIRING EMPLOYERS", recruitingEmployersTitle: "Discover employers",
    recruitingEmployersDescription: "Choose a company to browse its available opportunities.",
    recruitersDemoNotice: "Companies and listings shown in this demo are fictional and unverified.",
    sampleCompany: "Sample", unverifiedCompany: "Unverified",
    requestHistory: "Saved requests", requestHistoryTo: "Request for",
    studentShop: "Student directory", publicProfiles: "PUBLIC PROFILES", studentShopDescription: "Browse profiles that students chose to make public and contact talent that matches your needs.",
    searchStudents: "Search profiles", searchStudentsPlaceholder: "Skill, field, or city…", noPublicProfiles: "No public profiles found", tryAnotherSearch: "Try a different search.",
    shopDemoNotice: "Sample profiles are fictional. Requests are stored only on this device and are not sent to students.",
    profileVisibility: "Profile visibility", privateProfile: "Private — visible only to you", publicProfile: "Public — visible in the employer directory",
    visibilityHint: "Your profile is private by default. You can change this at any time.", recruitmentRequest: "RECRUITMENT REQUEST", contactStudent: "Contact this profile",
    opportunityType: "Opportunity type", job: "Job", internship: "Internship", requestMessage: "Message", requestMessagePlaceholder: "Briefly describe your hiring need…",
    requestDemoNotice: "Demo: the request will be saved locally and will not be sent to the student.", sendRequest: "Save request",
    demoProfile: "Sample profile", requestSent: "Request saved", requestStudent: "Send a request", publicLabel: "Public", privateLabel: "Private",
    profileNameFallback: "Student profile", noProfileSkills: "Skills not specified", requestSaved: "Request saved on this device; it was not sent.",
    missingProfile: "Add at least your name and specialization before making your profile public.", requestRequired: "Choose an opportunity type and enter a message.",
    employerNav: "Employer navigation", mobileHome: "Home", mobileOffers: "My jobs", mobileStudents: "Students", mobileVerify: "Verification", mobilePublish: "Post",
  },
};

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return fallback;
    return JSON.parse(stored) ?? fallback;
  } catch (error) {
    console.warn(`Impossible de lire la donnée locale "${key}".`, error);
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    const accountScoped = appState?.authUser && ACCOUNT_STATE_KEYS.includes(key);
    const storageKey = accountScoped ? `${key}.${appState.authUser.id}` : key;
    localStorage.setItem(storageKey, JSON.stringify(value));
    if (accountScoped && appState.remoteDataReady) scheduleAccountStateSync(key, value);
    return true;
  } catch (error) {
    console.error(`Impossible d'enregistrer la donnée locale "${key}".`, error);
    showToast("Enregistrement impossible. Vérifiez le stockage de votre navigateur.");
    return false;
  }
}

localStorage.removeItem("emploi-cam.demo-session.v1");

const state = {
  mode: new URLSearchParams(location.search).get("espace") === "entreprise" ? "employer" : "candidate",
  authPage: new URLSearchParams(location.search).get("vue") === "connexion",
  view: "all",
  employerView: "dashboard",
  kind: "all",
  category: "all",
  sort: "recent",
  query: "",
  location: "all",
  saved: readStorage(STORAGE_KEYS.saved, []),
  applied: readStorage(STORAGE_KEYS.applied, []),
  profile: readStorage(STORAGE_KEYS.profile, {}),
  studentVerification: readStorage(STORAGE_KEYS.studentVerification, { status: "unverified" }),
  companyProfile: readStorage(STORAGE_KEYS.companyProfile, { status: "unverified" }),
  companyJobs: readStorage(STORAGE_KEYS.companyJobs, []),
  positions: readStorage(STORAGE_KEYS.positions, {}),
  notifications: readStorage(STORAGE_KEYS.notifications, { candidate: [], employer: [] }),
  settings: readStorage(STORAGE_KEYS.settings, { language: "fr", theme: "system" }),
  companyRequests: readStorage(STORAGE_KEYS.companyRequests, []),
  sessionRole: null,
  studentAuthUser: null,
  authUser: null,
  remoteDataReady: false,
  remoteSyncPending: false,
  remoteSyncPromise: Promise.resolve(),
  accountData: {},
  expectedAuthRole: null,
  publicStudentProfiles: [],
  publicCompanyJobs: [],
  authLoadPromise: null,
  supabaseClient: null,
  supabaseClientPromise: null,
  activeJobId: null,
  hireJobId: null,
};
appState = state;

const jobList = document.querySelector("#job-listings");
const emptyState = document.querySelector("#empty-state");
const toast = document.querySelector("#toast");
let toastTimer;
let countdownTimer;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function currentLanguage() {
  return state.settings.language === "en" ? "en" : "fr";
}

function text(key) {
  return translations[currentLanguage()][key] ?? translations.fr[key] ?? key;
}

function localizedViewTitle(view) {
  if (currentLanguage() === "en") {
    return {
      all: "Opportunities for you",
      stage: "Internships to explore",
      emploi: "Jobs to explore",
      alternance: "Work-study opportunities",
      saved: "Your saved listings",
      applied: "Your applications",
    }[view] ?? "Opportunities for you";
  }
  return viewTitles[view]?.[0] ?? viewTitles.all[0];
}

function applicationPageTitle() {
  if (state.authPage) {
    return state.mode === "employer" ? "Se connecter — Emploi Cam Entreprise" : "Se connecter — Emploi Cam Étudiant";
  }
  if (state.mode === "employer") {
    return currentLanguage() === "en"
      ? "Emploi Cam Employer — Recruiter workspace"
      : "Emploi Cam Entreprise — Espace recruteur";
  }
  if (state.view !== "all") return `${localizedViewTitle(state.view)} — Emploi Cam`;
  return currentLanguage() === "en"
    ? "Emploi Cam Student — Opportunities in Cameroon"
    : "Emploi Cam Étudiant — Opportunités au Cameroun";
}

function applySettings() {
  const language = currentLanguage();
  document.documentElement.lang = language;
  const preference = ["light", "dark", "gray"].includes(state.settings.theme) ? state.settings.theme : "system";
  document.body.dataset.theme = preference === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : preference;
  document.querySelector("#language-setting").value = language;
  document.querySelector("#theme-setting").value = preference;
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const translated = text(element.dataset.i18n);
    const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    if (textNode) textNode.textContent = ` ${translated} `;
    else element.textContent = translated;
  });
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    element.innerHTML = text(element.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = text(element.dataset.i18nPlaceholder);
  });
  document.querySelector('nav.employer-mobile-nav').setAttribute("aria-label", text("employerNav"));
  document.querySelector(".settings-trigger").setAttribute("aria-label", text("settings"));
  document.title = applicationPageTitle();
  renderJobs();
  document.querySelector("#section-title [data-i18n='jobsForYou']").textContent = localizedViewTitle(state.view);
  document.querySelector("#employer-offers-title").textContent = state.employerView === "offers" ? text("allOffers") : text("myOffers");
  refreshVerificationText();
  renderStudentProfiles();
}

function publicStudents() {
  const ownProfile = state.profile.visibility === "public" && state.profile.name?.trim() && state.profile.role?.trim()
    ? [{
      id: "local-student-profile",
      name: state.profile.name.trim(),
      city: state.profile.city?.trim() || (currentLanguage() === "en" ? "Not specified" : "Non précisée"),
      role: state.profile.role.trim(),
      skills: state.profile.skills?.trim() || text("noProfileSkills"),
      isDemo: false,
    }]
    : [];
  return [
    ...demoStudents.map((student) => ({ ...student, isDemo: true })),
    ...state.publicStudentProfiles,
    ...ownProfile,
  ];
}

function renderStudentProfiles() {
  const list = document.querySelector("#student-profile-list");
  if (!list) return;
  const query = document.querySelector("#student-search").value.trim().toLocaleLowerCase(currentLanguage());
  const profiles = publicStudents().filter((student) => !query
    || [student.name, student.city, studentRole(student), studentSkills(student)].join(" ").toLocaleLowerCase(currentLanguage()).includes(query));
  list.innerHTML = profiles.map((student) => {
    const requested = state.companyRequests.some((request) => request.candidateId === student.id);
    return `<article class="student-profile-card">
      <div class="student-profile-heading"><span class="student-profile-avatar" aria-hidden="true">${escapeHTML(student.name.slice(0, 1).toLocaleUpperCase(currentLanguage()))}</span><div><h3>${escapeHTML(student.name || text("profileNameFallback"))}</h3><span>${escapeHTML(student.city)}</span></div></div>
      <span class="student-profile-badge">${student.isDemo ? text("demoProfile") : text("publicLabel")}</span>
      <p class="student-profile-role">${escapeHTML(studentRole(student))}</p>
      <p class="student-profile-skills">${escapeHTML(studentSkills(student) || text("noProfileSkills"))}</p>
      <button class="button ${requested ? "button-outline" : "button-dark"} button-full" type="button" data-request-student="${escapeHTML(student.id)}"${requested ? " disabled" : ""}>${requested ? text("requestSent") : text("requestStudent")}</button>
    </article>`;
  }).join("");
  document.querySelector("#student-empty-state").hidden = profiles.length > 0;
  const requestHistory = document.querySelector("#student-request-history");
  requestHistory.hidden = state.companyRequests.length === 0;
  document.querySelector("#student-request-list").innerHTML = state.companyRequests.map((request) => `
    <article class="student-request-row">
      <div><strong>${text("requestHistoryTo")} ${escapeHTML(request.candidateName || text("profileNameFallback"))}</strong><span>${escapeHTML(request.companyName || text("employer"))} · ${escapeHTML(kindLabel(request.kind))}</span></div>
      <time datetime="${escapeHTML(request.createdAt)}">${escapeHTML(formatDate(request.createdAt, { dateStyle: "medium" }))}</time>
      <p>${escapeHTML(request.message)}</p>
    </article>`).join("");
}

function refreshVerificationText() {
  const english = currentLanguage() === "en";
  const studentStatus = state.studentVerification.status;
  document.querySelector("#student-verification-status").textContent = studentStatus === "pending_review"
    ? (english ? "Awaiting review by an administrator." : "En attente de vérification par un agent.")
    : studentStatus === "verified"
      ? (english ? "Student status verified." : "Statut vérifié.")
      : (english ? "Unverified account: real applications will remain unavailable." : "Compte non vérifié : les candidatures réelles resteront bloquées.");
  document.querySelector(".verification-link").textContent = studentStatus === "pending_review"
    ? (english ? "View pending request ↗" : "Voir ma demande en attente ↗")
    : (english ? "Verify my student status ↗" : "Vérifier mon statut étudiant ↗");

  const companyStatus = state.companyProfile.status ?? "unverified";
  document.querySelector("#company-verification-summary").textContent = companyStatus === "pending_review"
    ? (english ? "Verification request pending." : "Demande en attente de vérification.")
    : companyStatus === "verified"
      ? (english ? "Company verified." : "Entreprise vérifiée.")
      : (english ? "Complete before publishing." : "À compléter avant la publication.");
  document.querySelector("#company-verification-detail").textContent = companyStatus === "pending_review"
    ? (english ? "Your request is awaiting a human review. Verification is not yet confirmed." : "Votre demande est en attente d'un contrôle humain. La vérification n'est pas encore confirmée.")
    : companyStatus === "verified"
      ? (english ? "Company verified by an authorized reviewer." : "Entreprise vérifiée par un agent habilité.")
      : (english ? "Complete your profile and submit supporting documents for review." : "Complétez le profil et soumettez les justificatifs au service de vérification.");
}

function studentRole(student) {
  return currentLanguage() === "en" && student.roleEn ? student.roleEn : student.role;
}

function studentSkills(student) {
  return currentLanguage() === "en" && student.skillsEn ? student.skillsEn : student.skills;
}

function updateSettings(key, value) {
  const updated = { ...state.settings, [key]: value };
  if (!writeStorage(STORAGE_KEYS.settings, updated)) return;
  state.settings = updated;
  applySettings();
}

function allCandidateJobs() {
  return [...demoJobs, ...state.publicCompanyJobs];
}

function companyJobs() {
  return state.companyJobs;
}

function kindLabel(kind) {
  if (currentLanguage() === "en") return { stage: "Internship", emploi: "Job", alternance: "Work-study" }[kind] ?? "Listing";
  return { stage: "Stage", emploi: "Emploi", alternance: "Alternance" }[kind] ?? "Offre";
}

function jobPositionState(job) {
  const saved = state.positions[job.id];
  return {
    total: Math.max(0, Number(saved?.total ?? job.positionsTotal ?? 1)),
    remaining: Math.max(0, Number(saved?.remaining ?? job.positionsRemaining ?? job.positionsTotal ?? 1)),
  };
}

function formatDate(value, options = { dateStyle: "long" }) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return currentLanguage() === "en" ? "Date to be confirmed" : "Date à confirmer";
  return new Intl.DateTimeFormat(currentLanguage() === "en" ? "en-GB" : "fr-FR", { timeZone: "Africa/Douala", ...options }).format(date);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function countdownText(value) {
  const remaining = new Date(value).getTime() - Date.now();
  if (!Number.isFinite(remaining) || remaining <= 0) return currentLanguage() === "en" ? "Listing expired" : "Offre expirée";
  const seconds = Math.floor(remaining / 1000);
  const daysLeft = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (currentLanguage() === "en") {
    if (daysLeft > 0) return `Expires in ${daysLeft} d ${hours} h ${minutes} min ${secs} sec`;
    if (hours > 0) return `Expires in ${hours} h ${minutes} min ${secs} sec`;
    return `Expires in ${minutes} min ${String(secs).padStart(2, "0")} sec`;
  }
  if (daysLeft > 0) return `Expire dans ${daysLeft} j ${hours} h ${minutes} min ${secs} s`;
  if (hours > 0) return `Expire dans ${hours} h ${minutes} min ${secs} s`;
  return `Expire dans ${minutes} min ${String(secs).padStart(2, "0")} s`;
}

function bookmarkIcon() {
  return '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4V4.8Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/></svg>';
}

function jobCard(job) {
  const isSaved = state.saved.includes(job.id);
  const isApplied = state.applied.some((application) => application.id === job.id);
  const positions = jobPositionState(job);
  const expired = new Date(job.expiresAt).getTime() <= Date.now();
  const companyLabel = currentLanguage() === "en"
    ? (job.isDemo ? "Sample — identity unverified" : job.verified ? "Verified employer" : "Awaiting verification")
    : (job.isDemo ? "Exemple — identité non vérifiée" : job.verified ? "Entreprise vérifiée" : "En attente de vérification");
  const saveLabel = currentLanguage() === "en" ? (isSaved ? "Remove from saved" : "Save listing") : (isSaved ? "Retirer des favoris" : "Ajouter aux favoris");
  const actionLabel = isApplied
    ? (currentLanguage() === "en" ? "Application saved ✓" : "Candidature enregistrée ✓")
    : (currentLanguage() === "en" ? "View listing →" : "Consulter l'offre →");
  return `
    <article class="job-card" data-job-card="${escapeHTML(job.id)}">
      <div class="job-card-top">
        <span class="company-logo logo-${escapeHTML(job.logo ?? "sage")}" aria-hidden="true">${escapeHTML(job.initials ?? "EC")}</span>
        <div class="job-heading">
          <button class="job-title-link" type="button" data-open-offer="${escapeHTML(job.id)}"><span class="job-title" title="${escapeHTML(job.title)}">${escapeHTML(job.title)}</span></button>
          <span class="company-name">${escapeHTML(job.company)} · ${companyLabel}</span>
        </div>
        <button class="bookmark-button${isSaved ? " is-saved" : ""}" type="button" data-save="${escapeHTML(job.id)}" aria-label="${escapeHTML(saveLabel)}" aria-pressed="${isSaved}">${bookmarkIcon()}</button>
      </div>
      <div class="job-meta">
        <span><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M16 8.3c0 4.2-6 9-6 9s-6-4.8-6-9a6 6 0 1 1 12 0Z" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="8" r="2" stroke="currentColor" stroke-width="1.5"/></svg>${escapeHTML(job.city)}</span>
        <span><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M10 6v4l2.5 1.5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/></svg>${escapeHTML(job.duration ?? kindLabel(job.kind))}</span>
      </div>
      <div class="job-tags"><span class="job-tag kind-${escapeHTML(job.kind)}">${escapeHTML(kindLabel(job.kind))}</span><span class="job-tag">${escapeHTML(job.category)}</span>${(job.tags ?? []).slice(0, 2).map((tag) => `<span class="job-tag">${escapeHTML(tag)}</span>`).join("")}</div>
      <div class="job-position-meta">${currentLanguage() === "en" ? `${positions.remaining} position${positions.remaining === 1 ? "" : "s"} available · posted ${formatDate(job.addedAt, { day: "2-digit", month: "short", year: "numeric" })}` : `${positions.remaining} poste${positions.remaining > 1 ? "s" : ""} restant${positions.remaining > 1 ? "s" : ""} · ajoutée le ${formatDate(job.addedAt, { day: "2-digit", month: "short", year: "numeric" })}`}</div>
      <div class="job-expiry${expired ? " is-expired" : ""}" data-countdown="${escapeHTML(job.expiresAt)}">${countdownText(job.expiresAt)}</div>
      <div class="job-footer"><span class="posted-time">${escapeHTML(formatDate(job.addedAt, { day: "2-digit", month: "short" }))}</span><button class="apply-button" type="button" data-open-offer="${escapeHTML(job.id)}">${actionLabel}</button></div>
    </article>`;
}

function visibleJobs() {
  let jobs = allCandidateJobs();
  if (["stage", "emploi", "alternance"].includes(state.view)) jobs = jobs.filter((job) => job.kind === state.view);
  else if (state.view === "saved") jobs = jobs.filter((job) => state.saved.includes(job.id));
  else if (state.view === "applied") {
    const appliedIds = new Set(state.applied.map((application) => application.id));
    jobs = jobs.filter((job) => appliedIds.has(job.id));
  }
  if (state.kind !== "all") jobs = jobs.filter((job) => job.kind === state.kind);
  if (state.category !== "all") jobs = jobs.filter((job) => job.category === state.category);
  if (state.location !== "all") jobs = jobs.filter((job) => job.city === state.location);
  const normalizeSearchText = (value) => String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("fr");
  const query = normalizeSearchText(state.query.trim());
  if (query) {
    jobs = jobs.filter((job) => normalizeSearchText([
      job.title,
      job.company,
      job.city,
      job.category,
      job.duration,
      job.salary,
      job.companyDescription,
      job.description,
      job.requirements,
      ...(job.responsibilities ?? []),
      ...(job.tags ?? []),
    ].join(" ")).includes(query));
  }
  jobs.sort((first, second) => {
    const firstExpiry = new Date(first.expiresAt).getTime();
    const secondExpiry = new Date(second.expiresAt).getTime();
    if (state.sort === "closing") {
      const currentTime = Date.now();
      const firstExpired = !Number.isFinite(firstExpiry) || firstExpiry <= currentTime;
      const secondExpired = !Number.isFinite(secondExpiry) || secondExpiry <= currentTime;
      if (firstExpired !== secondExpired) return firstExpired ? 1 : -1;
      return (Number.isFinite(firstExpiry) ? firstExpiry : Number.MAX_SAFE_INTEGER)
        - (Number.isFinite(secondExpiry) ? secondExpiry : Number.MAX_SAFE_INTEGER);
    }
    const firstAdded = new Date(first.addedAt).getTime();
    const secondAdded = new Date(second.addedAt).getTime();
    return (Number.isFinite(secondAdded) ? secondAdded : 0) - (Number.isFinite(firstAdded) ? firstAdded : 0);
  });
  return jobs;
}

function syncJobFilters() {
  const categoryFilter = document.querySelector("#category-filter");
  const categories = [...new Set(allCandidateJobs()
    .map((job) => job.category?.trim())
    .filter(Boolean))]
    .sort((first, second) => first.localeCompare(second, currentLanguage()));
  if (state.category !== "all" && !categories.includes(state.category)) state.category = "all";
  categoryFilter.innerHTML = [
    `<option value="all">${escapeHTML(text("allDomains"))}</option>`,
    ...categories.map((category) => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`),
  ].join("");
  categoryFilter.value = state.category;
  document.querySelector("#sort-filter").value = state.sort;
}

function renderJobs() {
  if (!jobList) return;
  syncJobFilters();
  renderRecruitingCompanies();
  const jobs = visibleJobs();
  jobList.innerHTML = jobs.map(jobCard).join("");
  jobList.hidden = jobs.length === 0;
  emptyState.hidden = jobs.length !== 0;
  const isDefault = state.view === "all" && state.kind === "all" && state.category === "all" && state.query === "" && state.location === "all" && state.sort === "recent";
  document.querySelector("#results-summary").textContent = isDefault
    ? (currentLanguage() === "en" ? "Sample listings to explore the platform. They are not verified job postings." : "Des offres fictives pour découvrir la plateforme. Elles ne constituent pas des annonces vérifiées.")
    : (currentLanguage() === "en" ? `${jobs.length} opportunit${jobs.length === 1 ? "y" : "ies"} found.` : `${jobs.length} opportunité${jobs.length > 1 ? "s" : ""} trouvée${jobs.length > 1 ? "s" : ""}.`);
  document.querySelector("#saved-count").textContent = String(state.saved.length);
  document.querySelector('[data-kind="all"] .filter-count').textContent = String(allCandidateJobs().length);
  document.querySelector("#all-jobs-count").textContent = String(allCandidateJobs().length);
  updateCountdowns();
}

function renderRecruitingCompanies() {
  const container = document.querySelector("#recruiting-companies");
  const currentJobs = allCandidateJobs().filter((job) => {
    const expiresAt = new Date(job.expiresAt).getTime();
    return Number.isFinite(expiresAt) && expiresAt > Date.now() && jobPositionState(job).remaining > 0;
  });
  const companiesByName = new Map();
  currentJobs.forEach((job) => {
    const name = String(job.company ?? "").trim();
    if (!name) return;
    const company = companiesByName.get(name);
    if (company) {
      company.opportunities += 1;
    } else {
      companiesByName.set(name, {
        name,
        opportunities: 1,
        isDemo: job.isDemo === true,
        initials: job.initials ?? "EC",
        logo: job.logo ?? "sage",
      });
    }
  });
  const companies = [...companiesByName.values()]
    .sort((first, second) => second.opportunities - first.opportunities || first.name.localeCompare(second.name, currentLanguage()));
  const companyCount = document.querySelector("#recruiting-company-count");
  companyCount.textContent = currentLanguage() === "en"
    ? `${companies.length} ${companies.length === 1 ? "company" : "companies"}`
    : `${companies.length} entreprise${companies.length === 1 ? "" : "s"}`;
  container.innerHTML = companies.map((company) => {
    const logo = ["sage", "lilac", "peach", "blue", "yellow", "pink", "teal", "slate", "green"].includes(company.logo) ? company.logo : "sage";
    const opportunities = currentLanguage() === "en"
      ? `${company.opportunities} ${company.opportunities === 1 ? "opportunity" : "opportunities"}`
      : `${company.opportunities} opportunité${company.opportunities === 1 ? "" : "s"}`;
    return `<button class="recruiting-company" type="button" data-company-search="${escapeHTML(company.name)}">
      <span class="company-logo logo-${logo}" aria-hidden="true">${escapeHTML(company.initials)}</span>
      <span class="recruiting-company-copy"><strong>${escapeHTML(company.name)}</strong><span>${opportunities}</span></span>
      <span class="recruiting-badge">${text(company.isDemo ? "sampleCompany" : "unverifiedCompany")}</span>
    </button>`;
  }).join("");
  container.hidden = companies.length === 0;
  document.querySelector("#recruiting-note").hidden = companies.length === 0;
}

function setLocation(location) {
  state.location = location;
  document.querySelector("#location-filter").value = location;
  renderJobs();
}

function updateCountdowns() {
  document.querySelectorAll("[data-countdown]").forEach((element) => {
    const expiry = element.dataset.countdown;
    element.textContent = countdownText(expiry);
    element.classList.toggle("is-expired", new Date(expiry).getTime() <= Date.now());
  });
  const activeJob = allCandidateJobs().find((job) => job.id === state.activeJobId);
  const applyButton = document.querySelector("#detail-apply-button");
  if (activeJob && document.querySelector("#offer-dialog").open) {
    const positions = jobPositionState(activeJob);
    const expired = new Date(activeJob.expiresAt).getTime() <= Date.now();
    applyButton.disabled = positions.remaining <= 0 || expired;
    applyButton.textContent = positions.remaining <= 0 ? "Postes pourvus" : expired ? "Offre expirée" : "Postuler →";
  }
}

function setView(view) {
  state.view = viewTitles[view] ? view : "all";
  state.kind = "all";
  const isHomeView = state.view === "all";
  document.querySelector(".app-body").classList.toggle("is-listing-page", !isHomeView);
  document.querySelector(".welcome-banner").hidden = !isHomeView;
  document.querySelector(".recruiting-section").hidden = !isHomeView;
  document.querySelector(".right-rail").hidden = !isHomeView;
  document.querySelectorAll("[data-view]").forEach((button) => {
    const active = button.dataset.view === state.view;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  document.querySelector("#section-title [data-i18n='jobsForYou']").textContent = localizedViewTitle(state.view);
  document.title = applicationPageTitle();
  document.querySelectorAll("[data-kind]").forEach((button) => {
    const active = button.dataset.kind === state.kind;
    button.classList.toggle("is-selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderJobs();
  document.querySelector("#main-content").scrollIntoView({ behavior: "smooth", block: "start" });
}

function setQuery(query) {
  state.query = query.trim();
  document.querySelector("#top-query").value = query;
  document.querySelector("#hero-query").value = query;
  renderJobs();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
}

function openDialog(id) {
  const dialog = document.getElementById(id);
  if (dialog && !dialog.open) dialog.showModal();
}

function notify(role, title, message) {
  const items = state.notifications[role] ?? [];
  const updated = [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title, message, at: new Date().toISOString(), read: false }, ...items].slice(0, 30);
  state.notifications = { ...state.notifications, [role]: updated };
  writeStorage(STORAGE_KEYS.notifications, state.notifications);
  updateNotificationBadge();
}

function updateNotificationBadge() {
  const items = state.notifications[state.mode] ?? [];
  const badge = document.querySelector(".notification-dot");
  badge.hidden = !items.some((item) => !item.read);
}

function renderNotifications() {
  const items = state.notifications[state.mode] ?? [];
  const list = document.querySelector("#notification-list");
  document.querySelector("#notifications-description").textContent = state.mode === "candidate"
    ? "Alertes de vos favoris et suivi de votre espace étudiant."
    : "Suivi de vos demandes de vérification et de vos propositions d'offres.";
  list.innerHTML = items.length
    ? items.map((item) => `<article class="notification-item${item.read ? "" : " is-unread"}"><span class="notification-item-mark" aria-hidden="true">${item.read ? "✓" : "•"}</span><div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.message)}</p><time datetime="${escapeHTML(item.at)}">${escapeHTML(formatDate(item.at, { dateStyle: "medium", timeStyle: "short" }))}</time></div></article>`).join("")
    : '<div class="notification-empty"><span aria-hidden="true">♧</span><p>Aucune notification pour le moment.</p></div>';
  state.notifications = { ...state.notifications, [state.mode]: items.map((item) => ({ ...item, read: true })) };
  writeStorage(STORAGE_KEYS.notifications, state.notifications);
  updateNotificationBadge();
}

function setMode(mode, { updateUrl = true } = {}) {
  const requestedMode = mode === "employer" ? "employer" : "candidate";
  if (state.authUser && state.sessionRole !== requestedMode) {
    showToast("Déconnectez-vous avant de changer d’espace.");
    return;
  }
  state.mode = requestedMode;
  document.body.dataset.mode = state.mode;
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll("[data-space]").forEach((section) => {
    const visible = section.dataset.space === state.mode;
    section.hidden = !visible;
  });
  document.title = applicationPageTitle();
  const manifest = document.querySelector('link[rel="manifest"]');
  manifest.href = state.mode === "candidate" ? "./manifest.webmanifest" : "./entreprise.webmanifest";
  syncPortal({ updateUrl });
  if (state.mode === "candidate") {
    syncProfile();
    renderJobs();
  } else {
    syncCompanyProfile();
    renderCompanyDashboard();
  }
  updateNotificationBadge();
  applySettings();
  syncLogoutButtons();
}

function syncPortal({ updateUrl = false } = {}) {
  const portal = document.querySelector("#portal-page");
  const app = document.querySelector(".app-shell");
  portal.hidden = !state.authPage;
  app.hidden = state.authPage;
  document.querySelectorAll(".mobile-nav").forEach((navigation) => {
    navigation.hidden = state.authPage || navigation.dataset.space !== state.mode;
  });
  document.querySelectorAll("[data-portal-benefits]").forEach((section) => {
    section.hidden = section.dataset.portalBenefits !== state.mode;
  });
  document.querySelectorAll("[data-portal-role-label]").forEach((label) => {
    label.textContent = state.mode === "candidate" ? "POUR LES ÉTUDIANTS" : "POUR LES EMPLOYEURS";
  });
  document.querySelector("[data-portal-title]").textContent = state.mode === "candidate"
    ? "Votre carrière commence ici."
    : "Recrutez en toute confiance.";
  document.querySelector(".portal-prompt").textContent = state.mode === "candidate"
    ? "Ouvrez une session pour accéder à votre espace étudiant."
    : "Ouvrez une session pour accéder à votre espace employeur.";
  document.querySelector("#student-auth-notice").textContent = supabaseConfigured()
    ? "Connexion sécurisée par e-mail. Votre mot de passe est vérifié par Supabase et n'est pas stocké par Emploi Cam."
    : "Les comptes étudiants seront activés après configuration de Supabase.";
  document.querySelector("#student-registration-notice").lastChild.textContent = supabaseConfigured()
    ? " Un e-mail de confirmation sera envoyé. Votre mot de passe est géré de façon sécurisée par Supabase."
    : " L'inscription sera disponible après configuration de Supabase.";
  document.querySelector("#candidate-login-form").hidden = state.mode !== "candidate";
  document.querySelector("#employer-login-form").hidden = state.mode !== "employer";
  document.querySelectorAll(".portal-extra-links").forEach((section) => {
    section.hidden = state.mode !== "employer";
  });
  document.title = applicationPageTitle();
  if (updateUrl) {
    const url = new URL(location.href);
    if (state.mode === "employer") url.searchParams.set("espace", "entreprise");
    else url.searchParams.set("espace", "etudiant");
    if (state.authPage) url.searchParams.set("vue", "connexion");
    else url.searchParams.delete("vue");
    history.replaceState(null, "", url);
  }
}

function showPortal() {
  state.authPage = true;
  const url = new URL(location.href);
  if (state.mode === "employer") url.searchParams.set("espace", "entreprise");
  else url.searchParams.set("espace", "etudiant");
  url.searchParams.set("vue", "connexion");
  history.pushState(null, "", url);
  syncPortal();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function syncLogoutButtons() {
  document.querySelectorAll("[data-logout-role]").forEach((button) => {
    button.hidden = state.sessionRole !== button.dataset.logoutRole || state.mode !== button.dataset.logoutRole;
  });
}

function resetPortalForms() {
  document.querySelector("#candidate-login-form").reset();
  document.querySelector("#student-login-submit").innerHTML = 'Se connecter <span aria-hidden="true">→</span>';
  document.querySelector("#student-login-feedback").hidden = true;
  document.querySelector("#employer-login-form").reset();
  document.querySelector("#employer-login-feedback").hidden = true;
}

function supabaseConfigured() {
  const config = window.EMPLOI_CAM_SUPABASE;
  return Boolean(config?.url?.trim() && config?.publishableKey?.trim());
}

async function getSupabaseClient() {
  const config = window.EMPLOI_CAM_SUPABASE;
  if (!config?.url?.trim() || !config?.publishableKey?.trim()) {
    throw new Error("Les comptes ne sont pas encore configurés. L’administrateur doit relier le site à Supabase.");
  }
  if (!state.supabaseClientPromise) {
    state.supabaseClientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm")
      .then(({ createClient }) => {
        state.supabaseClient = createClient(config.url.trim(), config.publishableKey.trim(), {
          auth: {
            autoRefreshToken: true,
            detectSessionInUrl: true,
            persistSession: true,
            storageKey: "emploi-cam.supabase.auth.v1",
          },
        });
        return state.supabaseClient;
      })
      .catch((error) => {
        state.supabaseClientPromise = null;
        throw error;
      });
  }
  return state.supabaseClientPromise;
}

function roleRedirectUrl(role) {
  const url = new URL(location.href);
  url.searchParams.set("espace", role === "employer" ? "entreprise" : "etudiant");
  url.searchParams.delete("vue");
  return url.toString();
}

function accountStateForRole(role) {
  if (role === "employer") {
    const companyProfile = state.companyProfile ?? {};
    return {
      companyProfile: {
        ...companyProfile,
        status: companyProfile.status === "pending_review" ? "pending_review" : "unverified",
      },
      companyJobs: state.companyJobs.map((job) => ({
        ...job,
        status: job.status === "pending_company_verification" ? "pending_company_verification" : "pending_review",
        verified: false,
      })),
      positions: state.positions,
      companyRequests: state.companyRequests,
      notifications: state.notifications.employer ?? [],
    };
  }
  return {
    saved: state.saved,
    applied: state.applied,
    profile: state.profile,
    studentVerification: {
      ...state.studentVerification,
      status: state.studentVerification.status === "pending_review" ? "pending_review" : "unverified",
    },
    notifications: state.notifications.candidate ?? [],
  };
}

function collectLegacyAccountData(role) {
  const notifications = readStorage(STORAGE_KEYS.notifications, { candidate: [], employer: [] });
  if (role === "employer") {
    return {
      companyProfile: readStorage(STORAGE_KEYS.companyProfile, { status: "unverified" }),
      companyJobs: readStorage(STORAGE_KEYS.companyJobs, []),
      positions: readStorage(STORAGE_KEYS.positions, {}),
      companyRequests: readStorage(STORAGE_KEYS.companyRequests, []),
      notifications: notifications.employer ?? [],
    };
  }
  return {
    saved: readStorage(STORAGE_KEYS.saved, []),
    applied: readStorage(STORAGE_KEYS.applied, []),
    profile: readStorage(STORAGE_KEYS.profile, {}),
    studentVerification: readStorage(STORAGE_KEYS.studentVerification, { status: "unverified" }),
    notifications: notifications.candidate ?? [],
  };
}

function hasLegacyAccountData(role, data) {
  if (role === "employer") {
    const profileData = Object.entries(data.companyProfile ?? {})
      .some(([key, value]) => key !== "status" && typeof value === "string" && value.trim());
    return profileData
      || (data.companyJobs?.length ?? 0) > 0
      || (data.companyRequests?.length ?? 0) > 0
      || (data.notifications?.length ?? 0) > 0;
  }
  const profileData = Object.values(data.profile ?? {})
    .some((value) => typeof value === "string" && value.trim());
  return profileData
    || (data.saved?.length ?? 0) > 0
    || (data.applied?.length ?? 0) > 0
    || data.studentVerification?.status === "pending_review"
    || (data.notifications?.length ?? 0) > 0;
}

function applyAccountData(role, data) {
  state.accountData = data ?? {};
  if (role === "employer") {
    state.saved = [];
    state.applied = [];
    state.profile = {};
    state.studentVerification = { status: "unverified" };
    const companyProfile = data?.companyProfile ?? {};
    state.companyProfile = {
      ...companyProfile,
      status: companyProfile.status === "pending_review" ? "pending_review" : "unverified",
    };
    state.companyJobs = Array.isArray(data?.companyJobs) ? data.companyJobs.map((job) => ({
      ...job,
      status: job.status === "pending_company_verification" ? "pending_company_verification" : "pending_review",
      verified: false,
    })) : [];
    state.positions = data?.positions ?? {};
    state.companyRequests = Array.isArray(data?.companyRequests) ? data.companyRequests : [];
    state.notifications = { ...state.notifications, employer: Array.isArray(data?.notifications) ? data.notifications : [] };
  } else {
    state.companyProfile = { status: "unverified" };
    state.companyJobs = [];
    state.positions = {};
    state.companyRequests = [];
    state.saved = Array.isArray(data?.saved) ? data.saved : [];
    state.applied = Array.isArray(data?.applied) ? data.applied : [];
    state.profile = data?.profile ?? {};
    const verification = data?.studentVerification ?? {};
    state.studentVerification = {
      ...verification,
      status: verification.status === "pending_review" ? "pending_review" : "unverified",
    };
    state.notifications = { ...state.notifications, candidate: Array.isArray(data?.notifications) ? data.notifications : [] };
  }
}

function resetAccountData(role) {
  applyAccountData(role, role === "employer"
    ? {
      companyProfile: { status: "unverified" },
      companyJobs: [],
      positions: {},
      companyRequests: [],
      notifications: [],
    }
    : {
      saved: [],
      applied: [],
      profile: {},
      studentVerification: { status: "unverified" },
      notifications: [],
    });
}

async function syncPublicStudentProfile(client, userId, profile) {
  if (profile?.visibility === "public" && profile.name?.trim() && profile.role?.trim()) {
    const { error } = await client.from("student_public_profiles").upsert({
      user_id: userId,
      name: profile.name.trim(),
      city: profile.city?.trim() ?? "",
      specialty: profile.role.trim(),
      skills: profile.skills?.trim() ?? "",
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });
    if (error) throw error;
    return;
  }
  const { error } = await client.from("student_public_profiles").delete().eq("user_id", userId);
  if (error) throw error;
}

async function syncCompanyJobProjection(client, userId, jobs) {
  const rows = (Array.isArray(jobs) ? jobs : [])
    .filter((job) => job?.id && job.status !== "approved")
    .map((job) => {
      const status = job.status === "pending_company_verification"
        ? "pending_company_verification"
        : "pending_review";
      const data = { ...job, status, verified: false, isDemo: false };
      return {
        id: String(job.id),
        owner_id: userId,
        expires_at: job.expiresAt,
        status,
        data,
        updated_at: new Date().toISOString(),
      };
    });
  if (!rows.length) return;
  const { error } = await client.from("company_jobs").upsert(rows, { onConflict: "id" });
  if (error) throw error;
}

async function persistAccountState({ allowBeforeReady = false, notifySuccess = false } = {}) {
  if (!state.authUser || !state.sessionRole || (!allowBeforeReady && !state.remoteDataReady)) return;
  const client = await getSupabaseClient();
  const payload = {
    user_id: state.authUser.id,
    role: state.sessionRole,
    data: accountStateForRole(state.sessionRole),
    updated_at: new Date().toISOString(),
  };
  const { error } = await client.from("account_state").upsert(payload, { onConflict: "user_id" });
  if (error) throw error;
  state.accountData = payload.data;

  if (state.sessionRole === "candidate") {
    await syncPublicStudentProfile(client, state.authUser.id, state.profile);
  } else {
    await syncCompanyJobProjection(client, state.authUser.id, state.companyJobs);
  }
  state.remoteSyncPending = false;
  if (notifySuccess) showToast("Données synchronisées avec Supabase.");
}

function scheduleAccountStateSync(key, value) {
  const fieldByStorageKey = {
    [STORAGE_KEYS.saved]: "saved",
    [STORAGE_KEYS.applied]: "applied",
    [STORAGE_KEYS.profile]: "profile",
    [STORAGE_KEYS.studentVerification]: "studentVerification",
    [STORAGE_KEYS.companyProfile]: "companyProfile",
    [STORAGE_KEYS.companyJobs]: "companyJobs",
    [STORAGE_KEYS.positions]: "positions",
    [STORAGE_KEYS.companyRequests]: "companyRequests",
  };
  if (key === STORAGE_KEYS.notifications) {
    state.accountData.notifications = value?.[state.sessionRole] ?? [];
  } else if (fieldByStorageKey[key]) {
    state.accountData[fieldByStorageKey[key]] = value;
  } else {
    return;
  }
  state.remoteSyncPending = true;
  window.clearTimeout(remoteSyncTimer);
  remoteSyncTimer = window.setTimeout(() => {
    state.remoteSyncPromise = state.remoteSyncPromise
      .then(() => persistAccountState({ notifySuccess: true }))
      .catch((error) => {
        state.remoteSyncPending = false;
        console.error("Impossible de synchroniser les données avec Supabase.", error);
        showToast("La synchronisation Supabase a échoué. Les données restent sur cet appareil.");
      });
  }, 400);
}

async function loadPublicCompanyJobs() {
  if (!supabaseConfigured()) return;
  try {
    const client = await getSupabaseClient();
    const { data, error } = await client.from("company_jobs")
      .select("data")
      .eq("status", "approved")
      .gt("expires_at", new Date().toISOString());
    if (error) throw error;
    state.publicCompanyJobs = (data ?? []).map((row) => ({ ...row.data, isDemo: false, status: "approved" }));
    renderJobs();
  } catch (error) {
    console.error("Impossible de charger les offres publiques depuis Supabase.", error);
    showToast("Les offres enregistrées en base n’ont pas pu être chargées.");
  }
}

async function loadPublicStudentProfiles() {
  const client = await getSupabaseClient();
  const { data, error } = await client.from("student_public_profiles")
    .select("user_id,name,city,specialty,skills");
  if (error) throw error;
  state.publicStudentProfiles = (data ?? []).map((profile) => ({
    id: profile.user_id,
    name: profile.name,
    city: profile.city,
    role: profile.specialty,
    skills: profile.skills,
    isDemo: false,
  }));
}

async function activateAuthenticatedUser(user, expectedRole = state.expectedAuthRole ?? null) {
  if (!user) return;
  if (state.authUser?.id === user.id && state.remoteDataReady) return;
  if (state.authLoadPromise) return state.authLoadPromise;
  state.authLoadPromise = (async () => {
    const client = await getSupabaseClient();
    const { data: roleRow, error: roleError } = await client.from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle();
    if (roleError) throw roleError;
    if (!roleRow?.role) throw new Error("Le schéma de base de données n’est pas encore installé dans Supabase.");
    if (expectedRole && roleRow.role !== expectedRole) {
      await client.auth.signOut();
      throw new Error(`Ce compte est configuré pour l’espace ${roleRow.role === "employer" ? "entreprise" : "étudiant"}.`);
    }

    state.authUser = user;
    state.studentAuthUser = roleRow.role === "candidate" ? user : null;
    state.sessionRole = roleRow.role;
    state.remoteDataReady = false;
    const { data: accountRow, error: accountError } = await client.from("account_state")
      .select("role,data")
      .eq("user_id", user.id)
      .maybeSingle();
    if (accountError) throw accountError;
    if (accountRow && accountRow.role !== roleRow.role) {
      throw new Error("Le rôle du compte ne correspond pas aux données enregistrées.");
    }

    if (accountRow) {
      applyAccountData(roleRow.role, accountRow.data);
    } else {
      const legacyData = collectLegacyAccountData(roleRow.role);
      const migrationKey = `emploi-cam.migrated.v1.${roleRow.role}.${user.id}`;
      if (!localStorage.getItem(migrationKey) && hasLegacyAccountData(roleRow.role, legacyData)) {
        const roleLabel = roleRow.role === "employer" ? "entreprise" : "étudiant";
        const shouldMigrate = window.confirm(
          `Des données ${roleLabel} sont déjà enregistrées sur ce navigateur. Les copier dans votre compte Supabase les enverra dans le cloud. Les pièces sélectionnées ne seront jamais téléversées. Continuer ?`,
        );
        if (shouldMigrate) {
          state.accountData = legacyData;
          await persistAccountState({ allowBeforeReady: true });
          localStorage.setItem(migrationKey, "done");
          applyAccountData(roleRow.role, legacyData);
        } else {
          localStorage.setItem(migrationKey, "skipped");
          resetAccountData(roleRow.role);
        }
      } else {
        resetAccountData(roleRow.role);
      }
    }

    const metadata = user.user_metadata ?? {};
    if (roleRow.role === "candidate" && !state.profile.name?.trim()) {
      state.profile = {
        ...state.profile,
        name: typeof metadata.full_name === "string" ? metadata.full_name : "",
        email: user.email ?? "",
        school: typeof metadata.school === "string" ? metadata.school : "",
        phone: typeof metadata.phone === "string" ? metadata.phone : "",
      };
    } else if (roleRow.role === "employer" && !state.companyProfile.name?.trim()) {
      state.companyProfile = {
        ...state.companyProfile,
        name: typeof metadata.full_name === "string" ? metadata.full_name : "",
        email: user.email ?? "",
        website: typeof metadata.website === "string" ? metadata.website : "",
      };
    }

    state.remoteDataReady = true;
    state.expectedAuthRole = null;
    await persistAccountState();
    if (roleRow.role === "employer") await loadPublicStudentProfiles();
    setMode(roleRow.role, { updateUrl: false });
    if (state.authPage) showApplication();
    syncProfile();
    syncCompanyProfile();
    renderJobs();
    renderCompanyDashboard();
    renderStudentProfiles();
    syncLogoutButtons();
  })();
  try {
    await state.authLoadPromise;
  } finally {
    state.authLoadPromise = null;
  }
}

function clearAuthenticatedUser() {
  const previousRole = state.sessionRole;
  state.authUser = null;
  state.studentAuthUser = null;
  state.sessionRole = null;
  state.remoteDataReady = false;
  state.accountData = {};
  if (previousRole) resetAccountData(previousRole);
  syncProfile();
  syncCompanyProfile();
  renderJobs();
  renderCompanyDashboard();
  syncLogoutButtons();
}

async function initializeStudentAuth() {
  if (!supabaseConfigured()) return;
  try {
    const client = await getSupabaseClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    if (data.session?.user) await activateAuthenticatedUser(data.session.user);
    client.auth.onAuthStateChange((event, session) => {
      if (session?.user && event !== "TOKEN_REFRESHED") {
        window.setTimeout(() => {
          activateAuthenticatedUser(session.user).catch((error) => {
            console.error("Impossible de charger le compte Supabase.", error);
            showToast(error.message || "Impossible de charger les données du compte.");
          });
        }, 0);
      } else if (event === "SIGNED_OUT") {
        clearAuthenticatedUser();
        if (!state.authPage) showPortal();
      }
    });
  } catch (error) {
    console.error("Impossible de restaurer la session Supabase.", error);
    const feedback = document.querySelector(state.mode === "employer" ? "#employer-login-feedback" : "#student-login-feedback");
    setPortalFeedback(feedback, error.message || "Impossible de vérifier la session. Réessayez lorsque votre connexion sera rétablie.");
  }
}

async function logout(role) {
  if (state.sessionRole !== role) return;
  try {
    const client = await getSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error("Impossible de fermer la session Supabase.", error);
    showToast(`Déconnexion impossible : ${error.message}`);
    return;
  }
  syncLogoutButtons();
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  resetPortalForms();
  if (!state.authPage) showPortal();
}

function showApplication() {
  state.authPage = false;
  const url = new URL(location.href);
  if (state.mode === "employer") url.searchParams.set("espace", "entreprise");
  else url.searchParams.set("espace", "etudiant");
  url.searchParams.delete("vue");
  history.pushState(null, "", url);
  syncPortal();
}

function setPortalFeedback(element, message) {
  element.textContent = message;
  element.hidden = false;
}

async function handleLogin(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const role = form.id === "employer-login-form" ? "employer" : "candidate";
  const feedback = document.querySelector(role === "employer" ? "#employer-login-feedback" : "#student-login-feedback");
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Connexion…";
  feedback.hidden = true;
  try {
    const client = await getSupabaseClient();
    state.expectedAuthRole = role;
    const { data, error } = await client.auth.signInWithPassword({
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
    });
    if (error) throw error;
    if (!data.session || !data.user) throw new Error("Aucune session n’a été ouverte.");
    await activateAuthenticatedUser(data.user, role);
    resetPortalForms();
    showToast(role === "employer" ? "Connexion entreprise réussie." : "Connexion étudiant réussie.");
  } catch (error) {
    state.expectedAuthRole = null;
    console.error("Échec de la connexion Supabase.", error);
    setPortalFeedback(feedback, error.message || "Connexion impossible. Vérifiez vos identifiants et réessayez.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = role === "employer"
      ? '<span aria-hidden="true">↪</span> Ouvrir une session'
      : 'Se connecter <span aria-hidden="true">→</span>';
  }
}

async function handlePasswordReset() {
  const role = state.mode;
  const form = document.querySelector(role === "employer" ? "#employer-login-form" : "#candidate-login-form");
  const feedback = document.querySelector(role === "employer" ? "#employer-login-feedback" : "#student-login-feedback");
  const email = form.elements.email.value.trim();
  if (!email) {
    form.elements.email.setCustomValidity("Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.");
    form.elements.email.reportValidity();
    form.elements.email.setCustomValidity("");
    return;
  }
  try {
    const client = await getSupabaseClient();
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: roleRedirectUrl(role) });
    if (error) throw error;
    setPortalFeedback(feedback, "Si cette adresse correspond à un compte, un lien de réinitialisation sera envoyé. Vérifiez aussi les indésirables.");
  } catch (error) {
    console.error("Échec de la demande de réinitialisation Supabase.", error);
    setPortalFeedback(feedback, error.message || "Impossible de demander la réinitialisation pour le moment.");
  }
}

async function registerAccount(form, role) {
  const password = form.elements.password;
  const passwordConfirmation = form.elements.passwordConfirmation;
  passwordConfirmation.setCustomValidity(password.value === passwordConfirmation.value
    ? ""
    : "Les deux mots de passe ne correspondent pas.");
  if (!form.reportValidity()) return;

  const feedback = form.querySelector(".portal-feedback");
  const submitButton = form.querySelector('button[type="submit"]');
  const formData = new FormData(form);
  submitButton.disabled = true;
  submitButton.textContent = "Création du compte…";
  feedback.hidden = true;
  try {
    const client = await getSupabaseClient();
    const fullName = role === "employer"
      ? String(formData.get("company")).trim()
      : String(formData.get("name")).trim();
    const { data, error } = await client.auth.signUp({
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password")),
      options: {
        data: {
          full_name: fullName,
          school: role === "candidate" ? String(formData.get("school")).trim() : "",
          phone: role === "candidate" ? String(formData.get("phone")).trim() : "",
          website: role === "employer" ? String(formData.get("website")).trim() : "",
          role,
        },
        emailRedirectTo: roleRedirectUrl(role),
      },
    });
    if (error) throw error;

    password.value = "";
    passwordConfirmation.value = "";
    if (data.session && data.user) {
      state.expectedAuthRole = role;
      await activateAuthenticatedUser(data.user, role);
      form.reset();
      form.closest("dialog").close();
      resetPortalForms();
      showToast(role === "employer" ? "Compte entreprise créé et session ouverte." : "Compte étudiant créé et session ouverte.");
    } else {
      setPortalFeedback(feedback, "Compte créé. Confirmez l’adresse e-mail depuis le message reçu, puis revenez vous connecter.");
    }
  } catch (error) {
    state.expectedAuthRole = null;
    console.error("Échec de la création du compte Supabase.", error);
    setPortalFeedback(feedback, error.message || "Impossible de créer le compte. Vérifiez les informations et réessayez.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = role === "employer"
      ? 'Créer mon compte entreprise <span aria-hidden="true">→</span>'
      : 'Créer mon compte <span aria-hidden="true">→</span>';
  }
}

function handleRegistration(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const role = form.id === "register-employer-form" ? "employer" : "candidate";
  registerAccount(form, role);
}

function openRegistration(role) {
  const employer = role === "employer";
  const activeDialog = document.querySelector("dialog[open]");
  if (activeDialog) activeDialog.close();
  openDialog(employer ? "register-employer-dialog" : "register-candidate-dialog");
}

function setEmployerView(view) {
  state.employerView = ["offers", "students"].includes(view) ? view : "dashboard";
  document.querySelectorAll("[data-employer-view]").forEach((button) => {
    const active = button.dataset.employerView === state.employerView;
    button.classList.toggle("is-active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const isStudentsView = state.employerView === "students";
  const isOffersView = state.employerView === "offers";
  document.querySelector(".employer-welcome").hidden = isOffersView || isStudentsView;
  document.querySelector(".employer-verification-card").hidden = isOffersView || isStudentsView;
  document.querySelector(".employer-stats").hidden = isOffersView || isStudentsView;
  document.querySelector(".employer-offers").hidden = isStudentsView;
  document.querySelector("#employer-students").hidden = !isStudentsView;
  document.querySelector("#employer-offers-title").textContent = state.employerView === "offers" ? text("allOffers") : text("myOffers");
  if (isStudentsView) renderStudentProfiles();
  document.querySelector("#main-content").scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelector("[data-brand-home]").addEventListener("click", (event) => {
  event.preventDefault();
  if (state.mode === "employer") setEmployerView("dashboard");
  else setView("all");
});

function syncProfile() {
  const profile = state.profile;
  const displayName = profile.name?.trim() || "Mon profil étudiant";
  const initial = profile.name?.trim()?.charAt(0).toLocaleUpperCase("fr") || "A";
  document.querySelector("#header-name").textContent = displayName;
  document.querySelector("#header-avatar").textContent = initial;
  document.querySelector("#rail-avatar").textContent = initial;
  document.querySelector("#rail-name").textContent = profile.name?.trim() || "Votre profil étudiant";
  document.querySelector("#rail-role").textContent = profile.role?.trim() || "Ajoutez votre spécialité";
  const fields = [profile.name, profile.city, profile.role, profile.school, profile.summary, profile.experience, profile.skills]
    .filter((value) => typeof value === "string" && value.trim()).length;
  const progress = 20 + Math.round(fields * 80 / 7);
  document.querySelector("#profile-progress-value").textContent = `${progress}%`;
  document.querySelector(".candidate-profile-progress .progress-track").setAttribute("aria-valuenow", String(progress));
  document.querySelector("#profile-progress-bar").style.width = `${progress}%`;
  refreshVerificationText();
  const formStatus = document.querySelector("#student-verification-form");
  if (formStatus.elements.school) formStatus.elements.school.value = state.studentVerification.school ?? "";
  if (formStatus.elements.phone) formStatus.elements.phone.value = state.studentVerification.phone ?? "";
}

function syncProfileForm() {
  const form = document.querySelector("#profile-form");
  Object.entries(state.profile).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field && typeof value === "string") field.value = value;
  });
  const metadata = state.studentAuthUser?.user_metadata ?? {};
  if (!form.elements.email.value && state.studentAuthUser?.email) form.elements.email.value = state.studentAuthUser.email;
  if (!form.elements.school.value && typeof metadata.school === "string") form.elements.school.value = metadata.school;
  if (!form.elements.phone.value && typeof metadata.phone === "string") form.elements.phone.value = metadata.phone;
  form.elements.visibility.value = state.profile.visibility === "public" ? "public" : "private";
}

function openStudentCvPreview() {
  const profileDialog = document.querySelector("#profile-dialog");
  if (!profileDialog.open) syncProfileForm();
  const form = document.querySelector("#profile-form");
  const values = Object.fromEntries(new FormData(form).entries());
  const metadata = state.studentAuthUser?.user_metadata ?? {};
  const value = (key, fallback = "") => String(values[key] ?? "").trim() || fallback;
  const cv = {
    name: value("name", typeof metadata.full_name === "string" ? metadata.full_name : ""),
    role: value("role"),
    city: value("city"),
    school: value("school", typeof metadata.school === "string" ? metadata.school : ""),
    email: value("email", state.studentAuthUser?.email ?? ""),
    phone: value("phone", typeof metadata.phone === "string" ? metadata.phone : ""),
    summary: value("summary"),
    experience: value("experience"),
    skills: value("skills"),
  };
  if (!cv.name || !cv.role) {
    showToast(text("cvMissingProfile"));
    if (!profileDialog.open) openDialog("profile-dialog");
    return;
  }
  const contactDetails = [cv.city, cv.email, cv.phone].filter(Boolean);
  const sections = [
    [text("cvAbout"), cv.summary],
    [text("cvEducation"), cv.school],
    [text("cvExperience"), cv.experience],
    [text("skills"), cv.skills],
  ].filter(([, content]) => content);
  const cvMarkup = `
    <article class="cv-document">
      <header class="cv-document-header">
        <h3>${escapeHTML(cv.name)}</h3>
        <p class="cv-document-role">${escapeHTML(cv.role)}</p>
        ${contactDetails.length ? `<div class="cv-document-contact">${contactDetails.map((detail) => `<span>${escapeHTML(detail)}</span>`).join("")}</div>` : ""}
      </header>
      ${sections.map(([heading, content]) => `<section class="cv-document-section"><h4>${escapeHTML(heading)}</h4><p>${escapeHTML(content)}</p></section>`).join("")}
    </article>`;
  document.querySelector("#cv-print-view").innerHTML = cvMarkup;
  document.querySelector("#cv-print-page").innerHTML = cvMarkup;
  if (profileDialog.open) profileDialog.close();
  openDialog("cv-dialog");
}

function printStudentCv() {
  const dialog = document.querySelector("#cv-dialog");
  if (!dialog.open) return;
  const previousTitle = document.title;
  const finishPrinting = () => {
    document.body.classList.remove("is-printing-cv");
    document.title = previousTitle;
    if (dialog.open) dialog.close();
  };
  document.title = `${text("studentCv")} - ${document.querySelector("#cv-print-view .cv-document-header h3").textContent}`;
  document.body.classList.add("is-printing-cv");
  window.addEventListener("afterprint", finishPrinting, { once: true });
  try {
    window.print();
  } catch (error) {
    window.removeEventListener("afterprint", finishPrinting);
    finishPrinting();
    console.error("Impossible de démarrer l'impression du CV.", error);
    showToast(text("cvPrintError"));
  }
}

function saveProfile(event) {
  event.preventDefault();
  const profile = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (profile.visibility === "public" && (!String(profile.name).trim() || !String(profile.role).trim())) {
    showToast(text("missingProfile"));
    return;
  }
  if (writeStorage(STORAGE_KEYS.profile, profile)) {
    state.profile = profile;
    syncProfile();
    renderStudentProfiles();
    event.currentTarget.closest("dialog").close();
    showToast(currentLanguage() === "en" ? "Your student profile was saved on this device." : "Votre profil étudiant est enregistré sur cet appareil.");
  }
}

function openStudentRequest(candidateId) {
  const candidate = publicStudents().find((student) => student.id === candidateId);
  if (!candidate || state.companyRequests.some((request) => request.candidateId === candidateId)) return;
  const form = document.querySelector("#student-request-form");
  form.reset();
  form.elements.candidateId.value = candidate.id;
  document.querySelector("#student-request-candidate").textContent = `${candidate.name} · ${studentRole(candidate)} · ${candidate.city}`;
  openDialog("student-request-dialog");
}

function saveStudentRequest(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form).entries());
  const candidate = publicStudents().find((student) => student.id === values.candidateId);
  if (!candidate || state.companyRequests.some((request) => request.candidateId === candidate.id)) {
    form.closest("dialog").close();
    renderStudentProfiles();
    return;
  }
  const request = {
    id: `request-${crypto.randomUUID?.() ?? Date.now()}`,
    candidateId: candidate.id,
    candidateName: candidate.name,
    companyName: state.companyProfile.name?.trim() || (currentLanguage() === "en" ? "My company" : "Mon entreprise"),
    kind: String(values.kind),
    message: String(values.message).trim(),
    createdAt: new Date().toISOString(),
  };
  const updated = [request, ...state.companyRequests];
  if (!writeStorage(STORAGE_KEYS.companyRequests, updated)) return;
  state.companyRequests = updated;
  form.closest("dialog").close();
  if (candidate.id === "local-student-profile") {
    notify("candidate", currentLanguage() === "en" ? "New employer request" : "Nouvelle demande d'un employeur", currentLanguage() === "en"
      ? `A ${request.kind === "stage" ? "internship" : "job"} request was recorded for your profile. This demo did not send it.`
      : `Une demande de ${request.kind === "stage" ? "stage" : "emploi"} a été enregistrée pour votre profil. Cette maquette ne l'a pas envoyée.`);
  }
  renderStudentProfiles();
  showToast(text("requestSaved"));
}

function submitStudentVerification(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const certificate = data.get("certificate");
  const card = data.get("student-card");
  for (const file of [certificate, card]) {
    if (!(file instanceof File) || file.size === 0) {
      showToast("Sélectionnez les deux pièces demandées.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Chaque pièce doit peser moins de 5 Mo.");
      return;
    }
  }
  const verification = {
    status: "pending_review",
    school: String(data.get("school")).trim(),
    phone: String(data.get("phone")).trim(),
    submittedAt: new Date().toISOString(),
  };
  if (!writeStorage(STORAGE_KEYS.studentVerification, verification)) return;
  state.studentVerification = verification;
  syncProfile();
  form.reset();
  form.closest("dialog").close();
  notify("candidate", "Vérification étudiante en attente", "Votre demande est enregistrée localement. Un service sécurisé devra contrôler vos pièces avant toute validation.");
  showToast("Demande reçue en démonstration ; aucune pièce n'a été envoyée.");
}

function syncCompanyProfile() {
  const profile = state.companyProfile;
  const displayName = profile.name?.trim() || "Mon entreprise";
  document.querySelector("#company-header-name").textContent = displayName;
  document.querySelector("#company-header-avatar").textContent = profile.name?.trim()?.charAt(0).toLocaleUpperCase("fr") || "E";
  const status = profile.status ?? "unverified";
  refreshVerificationText();
  const form = document.querySelector("#company-verification-form");
  for (const [key, value] of Object.entries(profile)) {
    const field = form.elements.namedItem(key);
    if (field && typeof value === "string") field.value = value;
  }
  document.querySelector("#company-verification-form-status").textContent = currentLanguage() === "en"
    ? (status === "pending_review" ? "Status: request submitted, verification pending." : status === "verified" ? "Status: company verified." : "")
    : (status === "pending_review" ? "Statut : demande envoyée, vérification en attente." : status === "verified" ? "Statut : entreprise vérifiée." : "");
}

function submitCompanyVerification(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const profile = Object.fromEntries(new FormData(form).entries());
  const website = safeHttpUrl(String(profile.website));
  if (!website) {
    form.elements.website.setCustomValidity("Utilisez l'adresse HTTP(S) officielle de votre entreprise.");
    form.elements.website.reportValidity();
    form.elements.website.setCustomValidity("");
    return;
  }
  profile.status = "pending_review";
  profile.submittedAt = new Date().toISOString();
  if (!writeStorage(STORAGE_KEYS.companyProfile, profile)) return;
  state.companyProfile = profile;
  syncCompanyProfile();
  renderCompanyDashboard();
  form.closest("dialog").close();
  notify("employer", "Vérification reçue", "Votre entreprise est en attente d'un examen humain. Aucune offre ne sera publiée avant approbation.");
  showToast("Demande enregistrée en attente de vérification. Rien n'est publié.");
}

function openCompanyVerification() {
  syncCompanyProfile();
  openDialog("company-verification-dialog");
}

function openPublishDialog() {
  if (state.companyProfile.status === "unverified") {
    openCompanyVerification();
    showToast("Complétez le profil de l'entreprise avant de proposer une offre.");
    return;
  }
  const form = document.querySelector("#publish-form");
  form.elements.company.value = state.companyProfile.name ?? "";
  form.elements.contactEmail.value = state.companyProfile.email ?? "";
  form.elements.contactPhone.value = state.companyProfile.supportPhone ?? state.companyProfile.phone ?? "";
  form.elements.website.value = state.companyProfile.website ?? "";
  form.elements.expiresAt.min = new Date().toISOString().slice(0, 10);
  form.elements.expiresAt.value = new Date(Date.now() + 14 * day).toISOString().slice(0, 10);
  openDialog("publish-dialog");
}

function renderEmployerJob(job) {
  const positions = jobPositionState(job);
  const status = job.status === "approved"
    ? "Approuvée et publiée"
    : job.status === "pending_company_verification" ? "Entreprise à vérifier" : "Offre en attente d'approbation";
  const expired = new Date(job.expiresAt).getTime() <= Date.now();
  return `<article class="company-offer-row">
    <div class="company-offer-heading"><span class="company-logo logo-${escapeHTML(job.logo ?? "teal")}" aria-hidden="true">${escapeHTML(job.initials ?? "EC")}</span><div><h3>${escapeHTML(job.title)}</h3><p>${escapeHTML(job.company)} · ${escapeHTML(job.city)} · ajoutée le ${escapeHTML(formatDate(job.addedAt, { dateStyle: "medium" }))}</p></div></div>
    <div class="company-offer-status ${job.status === "approved" ? "is-approved" : ""}"><span></span>${status}</div>
    <div class="company-offer-expiry-block"><span class="company-offer-expiry${expired ? " is-expired" : ""}" data-countdown="${escapeHTML(job.expiresAt)}">${countdownText(job.expiresAt)}</span><time datetime="${escapeHTML(job.expiresAt)}">Échéance : ${escapeHTML(formatDate(job.expiresAt, { day: "2-digit", month: "short", year: "numeric" }))}</time></div>
    <div class="company-offer-positions"><strong>${positions.remaining} / ${positions.total}</strong><span>postes restants</span></div>
    ${job.status === "approved" ? `<button class="button button-outline company-hire-button" type="button" data-hire="${escapeHTML(job.id)}"${positions.remaining === 0 ? " disabled" : ""}>Déclarer une embauche</button>` : '<span class="company-pending-note">Le suivi des postes s’active après publication.</span>'}
  </article>`;
}

function renderCompanyDashboard() {
  if (!document.querySelector("#company-offer-list")) return;
  const jobs = companyJobs();
  document.querySelector("#company-offer-list").innerHTML = jobs.map(renderEmployerJob).join("");
  document.querySelector("#company-empty-state").hidden = jobs.length > 0;
  document.querySelector("#company-offer-count").textContent = String(jobs.length);
  document.querySelector("#company-total-count").textContent = String(jobs.length);
  document.querySelector("#company-pending-count").textContent = String(jobs.filter((job) => job.status !== "approved").length);
  document.querySelector("#company-filled-count").textContent = String(jobs.reduce((count, job) => count + jobPositionState(job).total - jobPositionState(job).remaining, 0));
  updateCountdowns();
}

function openOfferDetails(jobId) {
  const job = allCandidateJobs().find((item) => item.id === jobId);
  if (!job) return;
  state.activeJobId = jobId;
  const positions = jobPositionState(job);
  document.querySelector("#detail-company-logo").textContent = job.initials ?? "EC";
  document.querySelector("#detail-company").textContent = job.company;
  document.querySelector("#offer-detail-title").textContent = job.title;
  const verificationLabel = job.isDemo ? "Annonce fictive — identité non vérifiée" : job.verified ? "Entreprise vérifiée" : "En attente de vérification";
  document.querySelector("#detail-badges").innerHTML = `<span class="job-tag kind-${escapeHTML(job.kind)}">${escapeHTML(kindLabel(job.kind))}</span><span class="job-tag">${escapeHTML(job.category)}</span><span class="unverified-offer-badge">${escapeHTML(verificationLabel)}</span>`;
  const countdown = document.querySelector("#offer-detail-countdown");
  countdown.dataset.countdown = job.expiresAt;
  document.querySelector("#offer-detail-expiry-date").textContent = `Date limite : ${formatDate(job.expiresAt, { dateStyle: "full", timeStyle: "short" })}`;
  document.querySelector("#detail-meta").innerHTML = `
    <div><span>Lieu</span><strong>${escapeHTML(job.city)}</strong></div>
    <div><span>Contrat</span><strong>${escapeHTML(kindLabel(job.kind))} · ${escapeHTML(job.duration)}</strong></div>
    <div><span>Rémunération</span><strong>${escapeHTML(job.salary || "À préciser")}</strong></div>
    <div><span>Nombre de postes</span><strong>${positions.remaining} restant${positions.remaining > 1 ? "s" : ""} sur ${positions.total}</strong></div>
    <div><span>Date d'ajout</span><strong>${escapeHTML(formatDate(job.addedAt, { dateStyle: "full", timeStyle: "short" }))}</strong></div>`;
  document.querySelector("#detail-company-description").textContent = job.companyDescription || "Entreprise employeur.";
  document.querySelector("#detail-description").textContent = job.description || "Description à préciser.";
  document.querySelector("#detail-responsibilities").innerHTML = (job.responsibilities ?? []).map((item) => `<li>${escapeHTML(item)}</li>`).join("");
  document.querySelector("#detail-requirements").textContent = job.requirements || "Profil à préciser.";
  const website = safeHttpUrl(job.website);
  const websiteLink = document.querySelector("#detail-company-website");
  websiteLink.hidden = !website;
  if (website) websiteLink.href = website;
  else websiteLink.removeAttribute("href");
  const contactSection = document.querySelector("#detail-contact-section");
  const contacts = document.querySelector("#detail-contacts");
  if (job.isDemo || (!job.contactEmail && !job.contactPhone && !job.supportPhone && !job.website && !job.address)) {
    contactSection.hidden = true;
    contacts.replaceChildren();
  } else {
    contactSection.hidden = false;
    contacts.innerHTML = `
      ${job.contactEmail ? `<p>Courriel : <a href="mailto:${escapeHTML(job.contactEmail)}">${escapeHTML(job.contactEmail)}</a></p>` : ""}
      ${job.contactPhone ? `<p>Téléphone : <a href="tel:${escapeHTML(job.contactPhone)}">${escapeHTML(job.contactPhone)}</a></p>` : ""}
      ${job.supportPhone ? `<p>Service client : <a href="tel:${escapeHTML(job.supportPhone)}">${escapeHTML(job.supportPhone)}</a></p>` : ""}
      ${job.address ? `<p>Adresse de l'entreprise : ${escapeHTML(job.address)}</p>` : ""}`;
  }
  const saved = state.saved.includes(job.id);
  const saveButton = document.querySelector("#detail-save-button");
  saveButton.classList.toggle("is-saved", saved);
  saveButton.setAttribute("aria-pressed", String(saved));
  saveButton.innerHTML = `<span aria-hidden="true">${saved ? "♥" : "♡"}</span> ${saved ? "Retirer des favoris" : "Ajouter aux favoris"}`;
  const applyButton = document.querySelector("#detail-apply-button");
  applyButton.disabled = positions.remaining <= 0 || new Date(job.expiresAt).getTime() <= Date.now();
  applyButton.textContent = positions.remaining <= 0 ? "Postes pourvus" : applyButton.disabled ? "Offre expirée" : "Postuler →";
  openDialog("offer-dialog");
}

function toggleSaved(jobId) {
  const saved = state.saved.includes(jobId);
  const updated = saved ? state.saved.filter((id) => id !== jobId) : [jobId, ...state.saved];
  if (!writeStorage(STORAGE_KEYS.saved, updated)) return;
  state.saved = updated;
  renderJobs();
  if (state.activeJobId === jobId && document.querySelector("#offer-dialog").open) {
    const button = document.querySelector("#detail-save-button");
    button.classList.toggle("is-saved", !saved);
    button.setAttribute("aria-pressed", String(!saved));
    button.innerHTML = `<span aria-hidden="true">${saved ? "♡" : "♥"}</span> ${saved ? "Ajouter aux favoris" : "Retirer des favoris"}`;
  }
  showToast(saved ? "Offre retirée de vos favoris." : "Offre ajoutée à vos favoris.");
}

function openApplication() {
  const job = allCandidateJobs().find((item) => item.id === state.activeJobId);
  if (!job) return;
  if (job.isDemo) showToast("Démonstration : cette offre n'est pas vérifiée et la candidature ne sera pas transmise.");
  document.querySelector("#apply-job-title").textContent = `${job.title} · ${job.company}`;
  document.querySelector("#offer-dialog").close();
  openDialog("apply-dialog");
}

function saveApplication(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const job = allCandidateJobs().find((item) => item.id === state.activeJobId);
  if (!job || new Date(job.expiresAt).getTime() <= Date.now() || jobPositionState(job).remaining <= 0) {
    form.closest("dialog").close();
    showToast("Cette offre est expirée ou tous les postes sont pourvus.");
    renderJobs();
    return;
  }
  const application = { id: job.id, date: new Date().toISOString() };
  const updated = [application, ...state.applied.filter((item) => item.id !== application.id)];
  if (!writeStorage(STORAGE_KEYS.applied, updated)) return;
  state.applied = updated;
  form.closest("dialog").close();
  form.reset();
  renderJobs();
  notify("candidate", "Candidature ajoutée au suivi", `Votre candidature de démonstration pour « ${job.title} » est enregistrée sur cet appareil ; elle n'a pas été transmise.`);
  notify("employer", "Nouvelle candidature de démonstration", `Une candidature locale a été enregistrée pour « ${job.title} ». Cette maquette ne transmet pas les candidatures.`);
  showToast("Candidature ajoutée au suivi local ; elle n'a pas été envoyée.");
}

function publishJob(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form).entries());
  const expiresAt = new Date(`${values.expiresAt}T23:59:59`).toISOString();
  if (new Date(expiresAt).getTime() <= Date.now()) {
    form.elements.expiresAt.setCustomValidity("Choisissez une date ultérieure à aujourd'hui.");
    form.elements.expiresAt.reportValidity();
    form.elements.expiresAt.setCustomValidity("");
    return;
  }
  const positionsTotal = Number(values.positions);
  if (!Number.isInteger(positionsTotal) || positionsTotal < 1 || positionsTotal > 1000) {
    form.elements.positions.setCustomValidity("Saisissez un nombre de postes compris entre 1 et 1 000.");
    form.elements.positions.reportValidity();
    form.elements.positions.setCustomValidity("");
    return;
  }
  const website = safeHttpUrl(String(values.website).trim());
  if (!website) {
    form.elements.website.setCustomValidity("Utilisez l'adresse HTTP(S) officielle de votre entreprise.");
    form.elements.website.reportValidity();
    form.elements.website.setCustomValidity("");
    return;
  }
  const company = state.companyProfile;
  const job = {
    id: `local-${crypto.randomUUID?.() ?? Date.now()}`,
    title: String(values.title).trim(),
    company: String(values.company).trim(),
    initials: String(values.company).trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("fr"),
    logo: "teal",
    city: String(values.city),
    kind: String(values.kind),
    category: String(values.category).trim(),
    tags: [],
    duration: values.kind === "emploi" ? "CDI" : "Durée à préciser",
    salary: String(values.salary).trim() || "À préciser",
    addedAt: new Date().toISOString(),
    expiresAt,
    positionsTotal,
    positionsRemaining: positionsTotal,
    description: String(values.description).trim(),
    requirements: String(values.requirements).trim(),
    responsibilities: [],
    companyDescription: `${company.name} · Référence RCCM : ${company.registration}`,
    contactEmail: String(values.contactEmail).trim(),
    contactPhone: String(values.contactPhone).trim(),
    supportPhone: company.supportPhone || company.phone || "",
    website,
    address: company.address || "",
    verified: company.status === "verified",
    isDemo: false,
    status: company.status === "verified" ? "pending_review" : "pending_company_verification",
  };
  const updated = [job, ...state.companyJobs];
  const positions = { ...state.positions, [job.id]: { total: positionsTotal, remaining: positionsTotal } };
  if (!writeStorage(STORAGE_KEYS.companyJobs, updated) || !writeStorage(STORAGE_KEYS.positions, positions)) return;
  state.companyJobs = updated;
  state.positions = positions;
  form.closest("dialog").close();
  form.reset();
  renderCompanyDashboard();
  setEmployerView("offers");
  notify("employer", "Offre soumise pour examen", `« ${job.title} » est enregistrée et attend l'approbation de l'équipe de vérification.`);
  showToast("Offre en attente de contrôle ; elle n'est pas visible des candidats.");
}

function confirmHiring(event) {
  event.preventDefault();
  const job = companyJobs().find((item) => item.id === state.hireJobId);
  if (!job) return;
  const current = jobPositionState(job);
  if (current.remaining <= 0) {
    showToast("Tous les postes de cette offre sont déjà pourvus.");
    event.currentTarget.closest("dialog").close();
    return;
  }
  const positions = { ...state.positions, [job.id]: { ...current, remaining: current.remaining - 1 } };
  if (!writeStorage(STORAGE_KEYS.positions, positions)) return;
  state.positions = positions;
  event.currentTarget.closest("dialog").close();
  renderCompanyDashboard();
  notify("employer", "Effectif actualisé", `Il reste ${current.remaining - 1} poste${current.remaining - 1 > 1 ? "s" : ""} pour « ${job.title} ».`);
  showToast("Nombre de places restantes mis à jour.");
}

function localPhoneIsValid(value) {
  return /^(?:(?:\+?237))?6\d{8}$/.test(String(value).replace(/[\s().-]/g, ""));
}

function createOfferFromHireButton(jobId) {
  const job = companyJobs().find((item) => item.id === jobId);
  if (!job) return;
  state.hireJobId = jobId;
  const positions = jobPositionState(job);
  document.querySelector("#hire-description").textContent = `« ${job.title} » : ${positions.remaining} poste${positions.remaining > 1 ? "s" : ""} restant${positions.remaining > 1 ? "s" : ""} sur ${positions.total}. Confirmez uniquement lorsqu'un recrutement est finalisé.`;
  openDialog("hire-dialog");
}

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

document.querySelectorAll("[data-action='show-portal']").forEach((button) => {
  button.addEventListener("click", showPortal);
});
document.querySelectorAll("[data-action='show-app']").forEach((button) => {
  button.addEventListener("click", showApplication);
});
document.querySelector("[data-portal-home]").addEventListener("click", (event) => {
  event.preventDefault();
  showApplication();
});
document.querySelector("#candidate-login-form").addEventListener("submit", handleLogin);
document.querySelector("#employer-login-form").addEventListener("submit", handleLogin);
document.querySelector("#register-candidate-form").addEventListener("submit", handleRegistration);
document.querySelector("#register-employer-form").addEventListener("submit", handleRegistration);
document.querySelectorAll("[data-action='register-candidate']").forEach((button) => {
  button.addEventListener("click", () => openRegistration("candidate"));
});
document.querySelectorAll("[data-action='register-employer']").forEach((button) => {
  button.addEventListener("click", () => openRegistration("employer"));
});
document.querySelector("[data-action='forgot-password']").addEventListener("click", handlePasswordReset);
document.querySelector("[data-portal-home]").addEventListener("keydown", (event) => {
  if (event.key === "Escape") showApplication();
});

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

document.querySelectorAll("[data-employer-view]").forEach((button) => {
  button.addEventListener("click", () => setEmployerView(button.dataset.employerView));
});

document.querySelectorAll("[data-kind]").forEach((button) => {
  button.addEventListener("click", () => {
    state.kind = button.dataset.kind;
    document.querySelectorAll("[data-kind]").forEach((chip) => {
      const active = chip === button;
      chip.classList.toggle("is-selected", active);
      chip.setAttribute("aria-pressed", String(active));
    });
    renderJobs();
  });
});

document.querySelector("#location-filter").addEventListener("change", (event) => {
  setLocation(event.currentTarget.value);
});

document.querySelector("#category-filter").addEventListener("change", (event) => {
  state.category = event.currentTarget.value;
  renderJobs();
});

document.querySelector("#sort-filter").addEventListener("change", (event) => {
  state.sort = event.currentTarget.value === "closing" ? "closing" : "recent";
  renderJobs();
});

document.querySelector("#top-search").addEventListener("submit", (event) => {
  event.preventDefault();
  setQuery(new FormData(event.currentTarget).get("query")?.toString() ?? "");
});

document.querySelector("#hero-search").addEventListener("submit", (event) => {
  event.preventDefault();
  setQuery(new FormData(event.currentTarget).get("query")?.toString() ?? "");
});

document.querySelectorAll("#top-query, #hero-query").forEach((input) => {
  input.addEventListener("input", () => setQuery(input.value));
});

document.querySelectorAll("[data-search]").forEach((button) => {
  button.addEventListener("click", () => setQuery(button.dataset.search));
});

jobList.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-save]");
  if (saveButton) {
    toggleSaved(saveButton.dataset.save);
    return;
  }
  const openButton = event.target.closest("[data-open-offer]");
  if (openButton) openOfferDetails(openButton.dataset.openOffer);
});

document.querySelector("#detail-save-button").addEventListener("click", () => {
  if (state.activeJobId) toggleSaved(state.activeJobId);
});
document.querySelector("#detail-apply-button").addEventListener("click", openApplication);
document.querySelector("#profile-form").addEventListener("submit", saveProfile);
document.querySelector("#student-verification-form").addEventListener("submit", submitStudentVerification);
document.querySelector("#company-verification-form").addEventListener("submit", submitCompanyVerification);
document.querySelector("#student-request-form").addEventListener("submit", saveStudentRequest);
document.querySelector("#apply-form").addEventListener("submit", saveApplication);
document.querySelector("#publish-form").addEventListener("submit", publishJob);
document.querySelector("#hire-form").addEventListener("submit", confirmHiring);

document.querySelector("#company-offer-list").addEventListener("click", (event) => {
  const hireButton = event.target.closest("[data-hire]");
  if (hireButton && !hireButton.disabled) createOfferFromHireButton(hireButton.dataset.hire);
});

document.querySelector("#student-profile-list").addEventListener("click", (event) => {
  const requestButton = event.target.closest("[data-request-student]");
  if (requestButton && !requestButton.disabled) openStudentRequest(requestButton.dataset.requestStudent);
});

document.querySelector("#student-search").addEventListener("input", renderStudentProfiles);
document.querySelector("#language-setting").addEventListener("change", (event) => {
  updateSettings("language", event.currentTarget.value === "en" ? "en" : "fr");
});
document.querySelector("#theme-setting").addEventListener("change", (event) => {
  const theme = ["system", "light", "dark", "gray"].includes(event.currentTarget.value) ? event.currentTarget.value : "system";
  updateSettings("theme", theme);
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
  if (state.settings.theme === "system") applySettings();
});

document.addEventListener("click", (event) => {
  const companyButton = event.target.closest("[data-company-search]");
  if (companyButton) {
    state.view = "all";
    state.kind = "all";
    state.category = "all";
    state.sort = "recent";
    setLocation("all");
    setQuery(companyButton.dataset.companySearch);
    setView("all");
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  const action = actionButton?.dataset.action;
  if (action === "logout") {
    logout(actionButton.dataset.logoutRole);
  } else if (action === "profile") {
    syncProfileForm();
    syncProfile();
    openDialog("profile-dialog");
  } else if (action === "export-cv") {
    openStudentCvPreview();
  } else if (action === "print-cv") {
    printStudentCv();
  } else if (action === "company-profile") {
    syncCompanyProfile();
    openDialog("company-verification-dialog");
  } else if (action === "student-verification") {
    if (state.studentVerification.status === "pending_review") {
      showToast("Votre demande est en attente. Les pièces ne sont pas transmises dans cette maquette.");
    } else if (state.studentVerification.status === "verified") {
      showToast("Votre statut étudiant est déjà vérifié.");
    } else {
      document.querySelector("#profile-dialog").close();
      openDialog("student-verification-dialog");
    }
  } else if (action === "publish") {
    openPublishDialog();
  } else if (action === "notifications") {
    renderNotifications();
    openDialog("notifications-dialog");
  } else if (action === "reset-filters") {
    state.view = "all";
    state.kind = "all";
    state.category = "all";
    state.sort = "recent";
    setLocation("all");
    setQuery("");
    setView("all");
  }
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => button.closest("dialog").close());
});

document.querySelectorAll(".app-dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.querySelector("#cv-dialog").addEventListener("close", () => {
  document.querySelector("#cv-print-view").replaceChildren();
  document.querySelector("#cv-print-page").replaceChildren();
});

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(location.search);
  state.mode = params.get("espace") === "entreprise" ? "employer" : "candidate";
  state.authPage = params.get("vue") === "connexion";
  setMode(state.mode, { updateUrl: false });
  syncPortal();
});

document.querySelectorAll('input[type="tel"][name="phone"], input[type="tel"][name="supportPhone"]').forEach((field) => {
  field.addEventListener("input", () => {
    const isStudentMobile = field.form.id === "student-verification-form";
    const valid = isStudentMobile
      ? localPhoneIsValid(field.value)
      : /^(?:(?:\+?237))?[26]\d{8}$/.test(field.value.replace(/[\s().-]/g, ""));
    field.setCustomValidity(valid ? "" : isStudentMobile
      ? "Saisissez un numéro mobile camerounais valide (9 chiffres, préfixe +237 facultatif)."
      : "Saisissez un numéro camerounais valide (9 chiffres, préfixe +237 facultatif).");
  });
});

document.querySelectorAll("[data-mode]").forEach((button) => {
  button.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.querySelector("dialog[open]")) {
      document.querySelector("dialog[open]").close();
    }
  });
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEYS.settings) {
    state.settings = readStorage(STORAGE_KEYS.settings, { language: "fr", theme: "system" });
    applySettings();
  }
});

document.querySelector("#publish-form").elements.expiresAt.min = new Date().toISOString().slice(0, 10);

syncProfile();
syncCompanyProfile();
renderJobs();
renderCompanyDashboard();
setMode(state.mode, { updateUrl: false });
syncPortal();
initializeStudentAuth();
loadPublicCompanyJobs();

countdownTimer = window.setInterval(updateCountdowns, 1000);
window.addEventListener("pagehide", () => window.clearInterval(countdownTimer));

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Impossible d'activer le mode hors connexion.", error);
    });
  });
}
