# Emploi Cam

Maquette responsive et installable de la plateforme du projet EMPLOI CAM, conçue pour mettre en relation les étudiants et les entreprises au Cameroun.

## Deux espaces d'application

- **Espace étudiant** : page d'accueil et de recherche. Installez l'application « Emploi Cam Étudiant » depuis l'espace étudiant.
- **Espace entreprise** : tableau de bord séparé pour le profil employeur et le suivi des offres. Installez séparément l'application « Emploi Cam Recruteur » depuis l'espace entreprise.
- **CV étudiant** : complétez votre profil, prévisualisez-le et imprimez-le ou enregistrez-le en PDF depuis le navigateur.

Les deux raccourcis d'installation ouvrent les mêmes ressources front-end mais directement dans l'espace correspondant.

## Lancer en local

À partir de ce dossier, démarrez un serveur web local :

```powershell
python -m http.server 4173
```

Ouvrez ensuite <http://localhost:4173/?espace=etudiant&vue=connexion> ou <http://localhost:4173/?espace=entreprise&vue=connexion> pour voir les deux pages d'accueil et de session inspirées des captures. Les vues de la maquette restent disponibles sur <http://localhost:4173/?espace=etudiant> et <http://localhost:4173/?espace=entreprise>. Utilisez un serveur local plutôt que d'ouvrir `index.html` directement pour activer le mode hors connexion et l'installation PWA. Aucun paquet à installer n'est nécessaire.

## Hébergement de l'application et de Supabase

Supabase fournit l'authentification et la base de données de l'application, mais ne sert pas directement ces fichiers HTML/CSS/JavaScript comme un hébergeur de site statique. Publiez le front-end sur Netlify ou GitHub Pages et configurez l'URL publique obtenue dans Supabase.

### Front-end sur Netlify

Le dépôt GitHub du projet est <https://github.com/elishamahounand10-cpu/emplois-cam>. Dans Netlify, choisissez **Add new site** puis **Import an existing project**, connectez GitHub et sélectionnez `elishamahounand10-cpu/emplois-cam`. Le fichier `netlify.toml` configure le dossier publié (`.`) ; aucun outil de compilation n'est nécessaire. Après le premier déploiement, Netlify fournira une adresse publique en `https://<nom-du-site>.netlify.app`.

Les pages de connexion sont accessibles avec `?espace=etudiant&vue=connexion` ou `?espace=entreprise&vue=connexion`. L'adresse publique Netlify permettra d'y accéder depuis un téléphone ou un autre appareil connecté à Internet.

## Publier sur GitHub Pages

Dans les paramètres du dépôt GitHub, ouvrez **Pages**, sélectionnez **Deploy from a branch**, puis choisissez la branche `main` et le dossier `/ (root)`, et enregistrez. Une fois la publication terminée, l'adresse du site sera <https://elishamahounand10-cpu.github.io/emplois-cam/>. Les pages de connexion seront disponibles en ajoutant `?espace=etudiant&vue=connexion` ou `?espace=entreprise&vue=connexion`. Les chemins des ressources et le démarrage des deux applications sont relatifs, pour fonctionner sous le chemin `/emplois-cam/`.

## Fonctionnalités de la maquette

- Recherche par métier, entreprise, ville, domaine et compétence.
- Filtrage des offres par type, ville et domaine, avec tri par date d'ajout ou de clôture.
- Mise en avant des employeurs présents dans les offres disponibles, avec accès direct à leurs annonces.
- Enregistrement d'offres, suivi de candidatures et édition d'un profil de démonstration.
- Détail complet d'une offre avec date d'ajout, date d'expiration et compte à rebours actualisé chaque seconde.
- Nombre de places restantes, favori accessible depuis une offre, et tableau de bord de suivi des propositions.
- Parcours de demande de vérification du profil entreprise et du statut étudiant.
- Répertoire employeur des profils étudiants publics, avec visibilité privée par défaut et demandes de recrutement enregistrées localement.
- Menu Paramètres regroupant la langue (français/anglais) et le thème (clair, sombre, gris ou selon l'appareil).
- Les nouvelles offres sont placées dans une file d'attente et ne sont jamais exposées aux candidats sans approbation.
- Notifications locales liées aux actions et aux deux espaces.
- Interface adaptée aux mobiles et ajout à l'écran d'accueil sur les navigateurs compatibles.
- Deux manifestes PWA distincts : `manifest.webmanifest` pour les étudiants et `entreprise.webmanifest` pour les recruteurs.
- Formulaires d'inscription et de connexion Supabase pour les étudiants; parcours de démonstration pour les entreprises.
- Shell de l'application disponible hors connexion après une première visite en ligne.

## Configurer Supabase

Dans le projet Supabase, ouvrez **SQL Editor**, collez le contenu de [`supabase/schema.sql`](./supabase/schema.sql) et exécutez-le. Ce script crée les tables, les règles de sécurité RLS et le déclencheur qui attribue le rôle lors de l'inscription. Sans cette étape, les appels à `company_jobs` échouent car la table n'existe pas.

Dans **Project Settings → API**, copiez l'URL du projet et sa clé publique `publishable` (ou l'ancienne clé `anon`) dans `supabase-config.js`. Une clé publique peut être exposée dans le navigateur lorsque les tables sont protégées par les politiques RLS du schéma. N'insérez jamais une clé `service_role` ou une clé secrète dans le site.

Dans **Authentication → URL Configuration**, définissez l'adresse Netlify (ou GitHub Pages) comme URL principale et autorisez les redirections vers les deux espaces, par exemple `https://<nom-du-site>.netlify.app/?espace=etudiant` et `https://<nom-du-site>.netlify.app/?espace=entreprise`. Activez la confirmation des adresses e-mail et configurez un SMTP personnalisé avec un domaine/adresse d'expédition vérifié. Le SMTP d'essai de Supabase ne livre qu'aux adresses des membres du projet; il ne permet donc pas les inscriptions publiques.

## Limites de cette version

Cette version est un prototype, pas encore un service de recrutement. Les comptes étudiants et entreprises utilisent Supabase Auth quand le projet est configuré. Après connexion, le profil, les favoris, le suivi personnel des candidatures, les demandes de vérification et les annonces en attente sont synchronisés avec Supabase. Le CV est prévisualisé et imprimé dans le navigateur; il n'est pas téléversé. Les entreprises, profils et offres d'exemple sont fictifs. Les demandes de vérification et les annonces ne sont pas examinées automatiquement : une équipe habilitée doit approuver les offres avant leur publication. Le suivi personnel ne transmet pas les candidatures aux employeurs. Les pièces sélectionnées dans le formulaire étudiant ne sont ni lues ni téléversées. Les notifications ne sont pas des push ni des courriels. Le compteur de postes est un suivi de démonstration, pas un registre de recrutements fiable.

Ne saisissez et ne joignez pas de données personnelles ou de documents réels dans cette maquette. Avant un lancement public, il faut un backend HTTPS et une base de données avec contrôle d'accès, authentification, stockage chiffré des justificatifs, procédure d'examen et d'approbation par une équipe habilitée, validation des contacts et des domaines d'entreprise, application atomique des candidatures et des places restantes, notifications serveur (courriel et push), règles de conservation et procédure de suppression des documents.
