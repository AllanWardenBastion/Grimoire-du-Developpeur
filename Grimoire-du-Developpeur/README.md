# 📖 Grimoire du Développeur

**Le portfolio d'Allan Mulot, développeur web en formation, sous la forme d'un livre de sorcier interactif caché dans une taverne.**

On arrive devant la porte d'une taverne pleine de créatures qui font la fête, on la pousse, le silence tombe, et un vieux grimoire s'ouvre : chaque double-page présente le profil, les compétences, les projets, les chroniques, l'inventaire et un formulaire de contact. Un guide, **le Gardien du Grimoire**, commente chaque page.

> Nom du projet : **Grimoire du Développeur** (anciennement « proto-taverne »).

C'est un **site statique** : uniquement du HTML, du CSS et du JavaScript. Pas de serveur, pas de base de données, pas de framework, **aucune bibliothèque**, aucun appel réseau.

---

## Sommaire

1. [Ce que fait le site](#1-ce-que-fait-le-site)
2. [Lancer le projet](#2-lancer-le-projet)
3. [Technologies et bibliothèques](#3-technologies-et-bibliothèques)
4. [Arborescence et rôle de chaque dossier](#4-arborescence-et-rôle-de-chaque-dossier)
5. [Les fichiers principaux, un par un](#5-les-fichiers-principaux-un-par-un)
6. [La logique générale de l'application](#6-la-logique-générale-de-lapplication)
7. [Données conservées et réseau](#7-données-conservées-et-réseau)
8. [Modifier le contenu](#8-modifier-le-contenu)
9. [Ce qu'il ne faut pas toucher](#9-ce-quil-ne-faut-pas-toucher)
10. [Écrans, accessibilité et compatibilité](#10-écrans-accessibilité-et-compatibilité)
11. [État actuel, points d'attention et limites](#11-état-actuel-points-dattention-et-limites)
12. [Crédits](#12-crédits)

---

## 1. Ce que fait le site

| Moment | Ce qui se passe |
|---|---|
| **L'entrée** | Une porte de taverne. Un premier clic (« S'approcher de la porte ») fait monter le bruit d'une fête de créatures. Un second clic (« Pousser la porte ») fait grincer la porte, coupe la fête net, puis lance la musique et fait apparaître le grimoire. |
| **La couverture** | Couverture de cuir sombre avec cercles magiques, runes et bouton « Ouvrir le grimoire ». |
| **Le livre (10 pages, 5 doubles-pages)** | Le Personnage (avec un cadre pour ta photo), Compétences (3 pages), Quêtes accomplies / suite / à venir (3 pages), Chroniques, Inventaire, Contact. |
| **Tourner les pages** | Une vraie feuille 3D pivote autour de la reliure, avec un bruit de page et une ombre qui passe sur le papier. |
| **Le Gardien** | Une boîte de dialogue « RPG » : il écrit lettre par lettre, avec une petite voix, et change de phrase à chaque double-page. Un clic sur lui répète sa phrase. |
| **Le contact** | Le bouton « Me contacter » ouvre un parchemin (formulaire) où le Gardien aide le visiteur : il explique chaque case, signale les erreurs, et vient aider si le visiteur ne fait rien pendant 30 secondes. |
| **La fin** | Après la dernière page : le verso de la couverture, avec « Retour au grimoire » (retour à la couverture). |
| **L'ambiance** | Décor de taverne (brume, éclairs, chandelles aux flammes vertes, chope, pièces, fiole), étincelles et symboles qui flottent, musique ON/OFF. |

---

## 2. Lancer le projet

Aucune installation : le projet n'utilise ni serveur ni réseau.

1. Dézippe le dossier.
2. Ouvre `index.html` dans un navigateur récent (Chrome, Edge, Firefox, Safari).

Un petit serveur local (extension **Live Server** de VS Code, ou `python3 -m http.server 8000` dans le dossier) fonctionne aussi, mais n'est pas nécessaire.

**Pourquoi deux clics à l'entrée ?** Les navigateurs interdisent de jouer un son avant que le visiteur ait cliqué quelque part. Le premier clic « débloque » le son (la fête commence), le second pousse la porte.

---

## 3. Technologies et bibliothèques

### Technologies utilisées

| Technologie | Usage |
|---|---|
| **HTML5** | Une seule page `index.html` : décor, entrée, livre (10 sections), parchemin de contact, guide. Balises sémantiques (`main`, `section`, `article`, `nav`, `aside`, `figure`). |
| **CSS3** | Une seule feuille de style (≈ 1 440 lignes) : variables CSS, flexbox et grid, dégradés (dont `conic-gradient`), **transformations 3D** (`perspective`, `rotateY`, `backface-visibility`), 12 animations `@keyframes`, `mix-blend-mode`, propriété `scale`, fond de papier généré par un **filtre SVG** (`feTurbulence`) intégré en `data:` dans le CSS. |
| **JavaScript (vanilla, ES6+)** | Un seul fichier (`app.js`, ≈ 500 lignes) : constantes, fonctions, objets, fonctions fléchées, minuteurs, événements. Pas de modules, pas de classes. |

### API du navigateur utilisées

| API | Où |
|---|---|
| **DOM** (`querySelector`, `createElement`, `cloneNode`, `classList`, `dataset`, `addEventListener`) | Partout |
| **`Audio`** (l'objet audio du navigateur) | Musique, bruit de page, fête, porte, voix du Gardien |
| **`setTimeout` / `setInterval`** | Durée de la feuille qui tourne, texte lettre par lettre, montée du son, rappel du Gardien |
| **Propriété CSS personnalisée** `--echelle` (modifiée par JavaScript) | Faire rétrécir le livre selon la taille de l'écran |
| **`mailto:`** | Préparer l'e-mail du formulaire de contact (voir §6) |

### Bibliothèques : aucune

Pas de `npm`, pas de `package.json`, pas de CDN, pas de framework (React, jQuery, Bootstrap, GSAP…), pas d'étape de compilation. Les polices sont celles du système.

### Ressources externes : aucune

Le projet ne contient aucune adresse Internet (le seul `http://` du code est une déclaration SVG interne). Il fonctionne **entièrement hors ligne**.

---

## 4. Arborescence et rôle de chaque dossier

```
Grimoire-du-Developpeur/
├── index.html        La page unique : décor, entrée, livre, parchemin de contact, guide
├── style.css         TOUT le style (≈ 1 440 lignes, organisé en sections commentées)
├── app.js            TOUTE la logique (≈ 505 lignes)
├── README.md         Ce fichier
│
├── sons/             Les 7 fichiers audio (voir §5)
│   ├── The Dark Amulet.mp3     Musique d'ambiance (utilisée)
│   ├── Page Turning Sfx.wav    Bruit d'une page qui se tourne (utilisé)
│   ├── fete.wav                La fête de créatures derrière la porte (utilisé)
│   ├── porte.wav               Le grincement de la porte (utilisé)
│   ├── gardien.wav             La petite voix du Gardien (utilisé)
│   ├── taverne.wav             Ancienne musique (NON utilisé)
│   └── page.wav                Ancien bruit de page (NON utilisé)
│
└── images/
    └── LISEZ-MOI.txt           Explique où mettre ta photo de profil
```

Il n'y a **que trois fichiers de code** : un par langage (`index.html`, `style.css`, `app.js`). Les dossiers ne contiennent que des médias.

---

## 5. Les fichiers principaux, un par un

### `index.html` : la structure (≈ 470 lignes)

Dans l'ordre où le navigateur les lit :

| Bloc | Identifiant / classe | Rôle |
|---|---|---|
| Décor de la taverne | `.taverne` | Brume, lumière, éclair, chandelles, chope, pièces, fiole. Placé derrière tout (`aria-hidden`). |
| Écran d'entrée | `#entree`, `#porte`, `#entreeTexte`, `#entrer` | La porte et les deux clics d'entrée. |
| Bouton son | `#boutonMusique` | Couper ou relancer la musique. |
| Le livre | `main.grimoire` | Contient la couverture, les 10 pages, le verso et la navigation. |
| Couverture | `#couverture`, `#ouvrir` | Titre, nom, bouton d'ouverture. |
| Les 10 pages | `section.page` | Une page = une `<section class="page …">`. Les cartes sont des `<article>`. |
| Verso | `#versoCouverture`, `#retourGrimoire` | Écran de fin (⚠️ n'a **pas** la classe `page`). |
| Navigation | `nav.navigation`, `#precedent`, `#suivant` | Boutons de page. |
| Parchemin de contact | `#parcheminFond`, `#formContact`, `#champNom`… | Le formulaire de contact. |
| Le guide | `#guide`, `#guideTexte` | La boîte de dialogue du Gardien. |

Le fichier charge `style.css` dans l'en-tête et `app.js` tout en bas (le JavaScript doit être chargé **après** le HTML).

### `style.css` : le style (≈ 1 440 lignes)

Une seule feuille, organisée en sections commentées :

| Section | Contenu |
|---|---|
| Couleurs et coins en métal | Variables `:root` (`--or`, `--cuir`, `--papier`, `--grain`…). Il y a **deux** blocs `:root` : le dernier gagne. |
| Base, Grimoire, Pages, Titres, Texte, Cartes, Boutons | Fondations du livre et des composants |
| Inventaire, Contact | Mises en page de ces deux pages (cases d'inventaire en grille) |
| Couverture et verso | Cuir, coins dorés, gemme, cercles magiques |
| Navigation du grimoire | Boutons de page dans les coins |
| La taverne | Décor : planches, brume, chandelles, objets |
| Écran d'entrée, la porte | Plaque d'entrée, porte en bois qui s'ouvre |
| Bouton musique | Bouton Son |
| Pages sans défilement | Les pages ont `overflow: hidden` : tout le texte doit tenir |
| **La feuille qui se tourne (3D)** | `.feuille`, `.tourne`, `.suivante`, `.precedente`, faces avant/arrière |
| Livre ouvert réaliste | Creux de la reliure, tranche des pages, numéros de page |
| Le guide | Boîte de dialogue, portrait animé quand il parle |
| Taille | `html, body { overflow: hidden }` et `.grimoire { scale: var(--echelle) }` |
| Style sorcier, arrière-plan chaos, plus sombre | Cercles magiques, runes, tourbillon, brume, éclairs, voile noir |
| Le portrait | Cadre doré de ta photo |
| Le parchemin de contact | Formulaire déroulant, sceau de cire rouge |

Un seul point d'adaptation `@media` (`max-width: 1299px`) : il cache les objets du décor (chandelles, chope, pièces, fiole) sur les écrans étroits.

### `app.js` : toute la logique (≈ 505 lignes)

Organisé en 5 parties numérotées dans le fichier, plus des blocs ajoutés ensuite :

| Partie | Contenu |
|---|---|
| **1. Les éléments de la page** | Récupère les éléments HTML (`pages`, boutons, couverture, verso…), crée les sons (`Audio`) et le dictionnaire `paroles` : **les phrases du Gardien** (clés `accueil`, `ferme`, `fin` et `0, 2, 4, 6, 8` = numéro de la page de gauche de chaque double-page). |
| **2. La mémoire du livre** | `pageActuelle` (page de gauche affichée, 0 au départ) et `derniereDoublePage` (calculée : nombre de pages − 2). |
| **3. Les fonctions** | `afficherPages(gauche, droite)` · `tournerFeuille(sens)` · `parler(texte)` · `bipGardien()` · `lancerMusique()` · `mettreAJourBoutonMusique()` · `jouerSonPage()` |
| **4. Les événements** | Scène de la porte (`etapeEntree` : 0, 1, 2), photo de profil, **parchemin de contact** (`ADRESSE_CONTACT`, `aides`, validation, `mailto`), boutons Ouvrir / Suivant / Précédent / Retour, `ajusterTailleLivre()`, étincelles et symboles flottants |
| **5. Au démarrage** | Numérote les pages (`data-num`) et affiche les deux premières |

### Les sons (`sons/`)

| Fichier | Taille | Rôle |
|---|---|---|
| `The Dark Amulet.mp3` | 4,1 Mo | **Musique d'ambiance** : le code essaie d'abord `taverne.ogg` (absent), puis retombe sur ce fichier. Boucle, volume 0,35. |
| `Page Turning Sfx.wav` | 0,2 Mo | Bruit de page |
| `fete.wav` | 1,1 Mo | Fête de créatures (étape 1 de l'entrée) |
| `porte.wav` | 0,06 Mo | Grincement de la porte |
| `gardien.wav` | 5 Ko | Petit « bip » grave du Gardien (joué toutes les 2 lettres, hauteur variable) |
| `taverne.wav`, `page.wav` | 2,1 Mo + 0,08 Mo | **Non utilisés** par le code actuel |

Deux fichiers optionnels peuvent être ajoutés et passent **en premier** : `sons/taverne.ogg` (ta propre musique) et `sons/fete.ogg` (ta propre fête). **Le bouton Son** coupe ou relance la musique. Seule la petite voix du Gardien le suit (elle reste muette quand la musique est coupée) : le bruit de page, la fête et la porte jouent toujours.

### `images/`
Contient seulement `LISEZ-MOI.txt`. Pour afficher ta photo : mets `profil.jpg` (ou `.png`, `.webp`) dans ce dossier ; le code les essaie dans cet ordre. Sans photo, le cadre doré montre une silhouette.

---

## 6. La logique générale de l'application

### Le principe : une page, deux « mondes »

Tout est dans **une seule page HTML**. Les écrans (entrée, couverture, livre, verso) sont superposés, et c'est le **CSS qui montre ou cache** chacun, selon des classes que le **JavaScript ajoute ou retire** (`taverne-ouverte`, `grimoire-ouvert`, `verso-visible`, `navigation-visible`, `ouverte`…).

> JavaScript ne dessine presque rien : il **colle et décolle des classes**, le CSS fait le dessin. C'est le fil rouge du projet.

### Le parcours

```
Écran d'entrée (porte)
  │ clic 1 « S'approcher » → la fête (fete.wav) monte doucement      [etapeEntree = 1]
  │ clic 2 « Pousser »     → porte.wav, fête coupée, porte qui s'ouvre [etapeEntree = 2]
  ▼ après 2,6 s : classe taverne-ouverte, musique lancée, le Gardien accueille
Couverture ── « Ouvrir le grimoire » ──▶ Double-page 1 (pages 0 et 1)
  ◀── « Page précédente » / « Page suivante » ──▶  doubles-pages 2, 3, 4, 5
Dernière double-page ── « Page suivante » ──▶ Verso (Fin du Grimoire)
Verso ── « Retour au grimoire » ──▶ Couverture (livre refermé, pageActuelle = 0)
```

### Comment fonctionne le livre

- Les 10 pages sont des `<section class="page">` : JavaScript les compte avec `querySelectorAll(".page")`, donc le livre s'adapte au nombre de pages à condition qu'il soit **pair**.
- **Une seule double-page est visible à la fois** : `afficherPages(gauche, droite)` met toutes les pages en `display: none`, puis montre les deux demandées avec les classes `page-gauche` et `page-droite`.
- **La feuille qui se tourne** (`tournerFeuille`) est un petit tour de passe-passe en 5 temps :
  1. elle **photocopie** (`cloneNode`) la page du dessus et celle qui apparaît derrière ;
  2. elle place cette feuille de deux faces exactement sur la page, à la taille et à la place mesurées (`offsetLeft`, `offsetWidth`…) ;
  3. dessous, elle prépare déjà la **page suivante** ;
  4. elle ajoute la classe `tourne` : le CSS fait pivoter la feuille de 180° autour de la reliure en 0,9 s ;
  5. après 900 ms, elle jette la copie et affiche la nouvelle double-page.
- `enAnimation` empêche de cliquer pendant que la feuille tourne.
- Le **numéro de page** vient de l'attribut `data-num`, affiché par le CSS (`::before`).

### Le Gardien

`parler(texte)` écrit le texte lettre par lettre (`setInterval`, 25 ms), joue un petit « bip » (`bipGardien`) toutes les 2 lettres, et fait bouger son portrait pendant qu'il parle (classe `parle`). À chaque double-page, la phrase est `paroles[pageActuelle]`. Si une double-page n'a pas de phrase, il se tait au lieu de planter.

### Le formulaire de contact

Le site n'a pas de serveur : le formulaire **prépare un e-mail** avec `mailto:` (sujet et corps déjà remplis), et le visiteur n'a plus qu'à appuyer sur « Envoyer » dans son logiciel de messagerie.

```
Validation (nom non vide → e-mail valide → message ≥ 10 caractères)
   ├─ erreur → message rouge + le Gardien explique et remet le curseur sur la case
   └─ ok → ADRESSE_CONTACT est-elle remplie ?
            ├─ non → le Gardien prévient que l'adresse manque
            └─ oui → ouverture du logiciel de messagerie (mailto)
```

Le Gardien aide à chaque case (au clic), explique chaque erreur, et revient aider après 30 secondes d'inactivité.

### Adaptation à l'écran

`ajusterTailleLivre()` calcule une échelle = `min((hauteur − 150) / 710, (largeur − 40) / 960, 1)` et la donne au CSS (`--echelle`) : le livre **rétrécit en bloc** pour tenir dans l'écran, au-dessus de la boîte du Gardien. Le calcul est refait à chaque changement de taille de fenêtre.

---

## 7. Données conservées et réseau

- **Aucune donnée n'est conservée** : pas de `localStorage`, pas de `sessionStorage`, pas de cookie. Quand on recharge la page, on repart de la porte.
- **Aucun appel réseau** : pas de `fetch`, pas d'adresse externe. Le texte « stockage du navigateur (localStorage et sessionStorage) » qui apparaît dans la page « Compétences » est du **contenu rédactionnel** (une compétence), pas une fonction du site.
- Le seul « envoi » possible est le `mailto:` du formulaire, qui passe par le logiciel de messagerie du visiteur.

---

## 8. Modifier le contenu

| Je veux… | Je modifie… |
|---|---|
| Changer un **texte** | `index.html` : chercher le texte (Ctrl + F), ne changer que le texte entre les balises |
| Mettre **ma photo** | Ajouter `images/profil.jpg` (ou `.png`, `.webp`) |
| Renseigner **mon adresse e-mail** | `app.js` : la constante `ADRESSE_CONTACT` (entre les guillemets). **Sans elle, le formulaire ne peut pas partir.** |
| Changer les **phrases du Gardien** | `app.js` : l'objet `paroles` |
| Ajouter des **pages** | Copier un bloc `<section class="page …">` dans `index.html` **par paires** (un nombre pair de pages), puis mettre à jour les clés de `paroles` (la phrase d'une double-page porte le numéro de sa page de gauche : 0, 2, 4, 6, 8, puis 10…) |
| Changer les **couleurs** | Les variables `:root` de `style.css` (la dernière déclaration gagne) |
| Utiliser **ma propre musique** | Ajouter `sons/taverne.ogg` (passe avant `The Dark Amulet.mp3`) |
| Utiliser **ma propre fête** | Ajouter `sons/fete.ogg` |
| Changer la **taille des pages** | `style.css` : la hauteur de `.page` (⚠️ le texte ne défile pas : il doit tenir) |

Après avoir ajouté du texte, **vérifie qu'il n'est pas coupé en bas de la page** (le défilement est désactivé : un texte trop long est caché).

**Avant toute modification** : fais une copie du dossier (ou un commit Git), change **une seule chose à la fois**, puis teste. En cas de problème, ouvre la console du navigateur (F12, onglet *Console*) : le message en rouge indique la ligne en cause.

---

## 9. Ce qu'il ne faut pas toucher

| Élément | Pourquoi |
|---|---|
| Les **`id`** (`entrer`, `ouvrir`, `precedent`, `suivant`, `retourGrimoire`, `couverture`, `versoCouverture`, `boutonMusique`, `guide`, `guideTexte`, `porte`, `entreeTexte`, `portrait`, `photoProfil`, `ouvrirContact`, `formContact`, `champNom`, `champEmail`, `champSujet`, `champMessage`…) | `app.js` cherche ces éléments par leur nom : en renommer un tue le bouton |
| La classe **`page`** sur chaque page du livre | `app.js` compte les pages avec ce nom |
| Un **nombre pair** de pages | Sinon la dernière double-page est bancale |
| Le verso (`verso-couverture`) | Il ne doit **pas** avoir la classe `page` |
| **`900`** dans `app.js` (fin de `tournerFeuille`) et **`0.9s`** dans le CSS (`.feuille`) | C'est la même durée : si tu changes l'un, change l'autre |
| Les classes `.feuille`, `.tourne`, `.suivante`, `.precedente`, `.face-avant`, `.face-arriere` | C'est le mécanisme de la page qui se tourne |
| `overflow: hidden` sur `.page` | Sinon le texte déborde sur la page voisine |
| L'ordre des balises `<script>` / `<link>` | Le JavaScript doit être chargé après le HTML |
| Les **noms exacts des fichiers** de `sons/` (majuscules et espaces compris : `Page Turning Sfx.wav`, `The Dark Amulet.mp3`) | `app.js` les appelle par leur nom |

---

## 10. Écrans, accessibilité et compatibilité

**Écrans.** Le livre a une taille de base fixe (940 px de large) et **rétrécit** pour tenir dans l'écran. Sur PC et sur tablette, il reste lisible. **Sur téléphone, il est très réduit** (à 390 px de large, l'échelle tombe vers 0,36) et le texte devient très petit : le site est pensé pour PC et tablette. La page ne défile pas (`overflow: hidden`).

**Accessibilité.** Les images ont un texte alternatif, les boutons et le parchemin ont des `aria-label`, le Gardien est annoncé aux lecteurs d'écran (`aria-live`), le parchemin se ferme avec Échap, et le décor est caché des lecteurs d'écran (`aria-hidden`). Pas de réglage pour `prefers-reduced-motion` : les animations (flammes, éclairs, tourbillon, étincelles) ne s'arrêtent pas. L'accessibilité n'a pas été auditée de façon complète.

**Compatibilité.** Navigateurs récents. Le projet utilise notamment la propriété CSS `scale`, `conic-gradient`, `inset` et `backface-visibility`.

---

## 11. État actuel, points d'attention et limites

**Fait**
- Entrée en deux clics avec ambiance sonore, livre en 10 pages avec feuille 3D, Gardien parlant, formulaire de contact guidé, adaptation à la taille de l'écran.

**À faire / à vérifier**
- 🔧 **`ADRESSE_CONTACT` est vide** : tant que tu n'y mets pas ton adresse, le formulaire affiche que l'adresse manque.
- 🔧 **Pas de photo** : `images/profil.jpg` n'existe pas encore (le cadre affiche une silhouette).
- 🔧 **Les 4 boutons de l'Inventaire** (« Consulter le CV », « Voir GitHub », « Voir LinkedIn », « Voir les projets ») **ne font rien** : ils n'ont pas de lien ni d'action. Il faut leur donner une adresse ou une action.
- 🧹 **Deux fichiers inutilisés** : `sons/taverne.wav` (2,1 Mo) et `sons/page.wav`. Tu peux les supprimer pour alléger le projet (7,4 Mo au total).
- ⚠️ **Musique de secours** : si `The Dark Amulet.mp3` est renommé ou supprimé, le navigateur redéclenche l'erreur de chargement en boucle. Le test `endsWith("taverne.wav")` du code ne protège de rien (`taverne.wav` n'est jamais chargé).
- ⚠️ **Licences** : l'origine et la licence de `The Dark Amulet.mp3` et de `Page Turning Sfx.wav` ne sont pas documentées dans le projet. À vérifier avant une mise en ligne publique.

**Limites**
- Site statique : pas de vrai envoi de message (le `mailto:` dépend du logiciel de messagerie du visiteur), pas de compte, pas de statistiques.
- Il n'y a pas de tests automatisés dans le projet.
- Un seul fichier JavaScript de ≈ 500 lignes : tout est global. Pour grandir, il faudra le découper en plusieurs fichiers.

---

## 12. Crédits

- **Auteur** : Allan Mulot.
- **Musique** `The Dark Amulet.mp3` et **bruit de page** `Page Turning Sfx.wav` : sources et licences à documenter.
- **Sons** `fete.wav`, `porte.wav`, `gardien.wav`, `taverne.wav`, `page.wav` : sons générés par synthèse avec des scripts extérieurs au projet.
- Une partie du code (page 3D, adaptation à l'écran, Gardien, parchemin de contact) a été écrite avec l'aide de **Claude** (IA d'Anthropic).
