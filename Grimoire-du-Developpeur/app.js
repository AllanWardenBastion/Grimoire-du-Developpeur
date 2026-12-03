// =========================
// 1. LES ÉLÉMENTS DE LA PAGE
// =========================

const pages = document.querySelectorAll(".page");

const boutonPrecedent = document.querySelector("#precedent");
const boutonSuivant = document.querySelector("#suivant");

const couverture = document.querySelector("#couverture");
const boutonOuvrir = document.querySelector("#ouvrir");

const versoCouverture = document.querySelector("#versoCouverture");
const boutonRetourGrimoire = document.querySelector("#retourGrimoire");

const navigation = document.querySelector(".navigation");

// Le bruit d'une page qui se tourne (le fichier est dans le dossier "sons")
const sonPage = new Audio("sons/Page Turning Sfx.wav");
sonPage.volume = 0.6;

// L'écran d'entrée et la musique de fond de la taverne
const boutonEntrer = document.querySelector("#entrer");
const boutonMusique = document.querySelector("#boutonMusique");

// On essaie d'abord "sons/taverne.ogg" (ta propre musique) ; s'il n'existe pas, on prend "taverne.wav"
const musique = new Audio("sons/taverne.ogg");
musique.addEventListener("error", function () {
  if (!musique.src.endsWith("taverne.wav"))
    musique.src = "sons/The Dark Amulet.mp3";
});
musique.loop = true; // la musique recommence toute seule
musique.volume = 0.35; // plus doux que le bruit des pages

// Le guide : la boîte de dialogue et ce qu'il dit à chaque double-page
const guideTexte = document.querySelector("#guideTexte");
const guide = document.querySelector("#guide");
const guidePortrait = document.querySelector(".guide-portrait");

// La voix du Gardien : un petit « bip » grave à chaque 2 lettres, comme dans un RPG
// (3 lecteurs en rotation pour que les bips ne se coupent pas entre eux)
const voixGardien = [0, 1, 2].map(() => new Audio("sons/gardien.wav"));
voixGardien.forEach((v) => {
  v.volume = 0.3;
  v.preservesPitch = false; // la vitesse change aussi la hauteur : voix plus grave ou plus aiguë
});
let prochaineVoix = 0;

function bipGardien() {
  if (musique.paused) return; // même interrupteur que la musique (bouton Musique)
  const voix = voixGardien[prochaineVoix];
  prochaineVoix = (prochaineVoix + 1) % voixGardien.length;
  voix.playbackRate = 0.8 + Math.random() * 0.5;
  voix.currentTime = 0;
  voix.play().catch(function () {});
}

const paroles = {
  accueil:
    "Bienvenue, voyageur ! Ce grimoire raconte l'histoire d'Allan, développeur web en formation. Ouvre-le : je te guiderai.",
  ferme: "Le grimoire est refermé. Rouvre-le quand tu veux, je t'attends ici.",
  0: "Voici le Personnage : Allan, développeur web en formation, qui construit ses compétences pas à pas. Sa grande quête : créer un jour des jeux vidéo. À droite, ses premières compétences : HTML et CSS.",
  2: "Du JavaScript et Git & GitHub, puis des compétences en plus : le responsive, de premières notions de serveur Node.js et un JavaScript qui donne vie aux sites.",
  4: "Deux grandes quêtes : ce grimoire lui-même, et sa Base de Connaissances Astral, où chaque étoile allumée est une leçon écrite. Allan le dit sans détour : pour les parties les plus difficiles, comme les pages qui se tournent en 3D, il a travaillé avec Claude, une IA.",
  6: "Une quête verrouillée t'attend, encore secrète... À droite, les chroniques : sa formation commence en octobre 2026.",
  8: "L'inventaire : CV, GitHub, LinkedIn, projets. Et si tu veux lui proposer une quête, la page de contact est juste là !",
  fin: "Fin du grimoire ! Merci d'être passé par la taverne, voyageur.",
};

// =========================
// 2. LA MÉMOIRE DU LIVRE
// =========================

// Numéro de la page de gauche (0 = la toute première page)
let pageActuelle = 0;

// Numéro de la page de gauche de la DERNIÈRE double-page
const derniereDoublePage = pages.length - 2;

// =========================
// 3. LES FONCTIONS
// =========================

function mettreAJourBoutonMusique() {
  const enMarche = !musique.paused;

  boutonMusique.textContent = enMarche ? "🔊 Musique : ON" : "🔇 Musique : OFF";
  boutonMusique.setAttribute("aria-pressed", enMarche);
}

function lancerMusique() {
  // Si le navigateur refuse, le bouton affichera simplement "OFF"
  musique.play().then(mettreAJourBoutonMusique).catch(mettreAJourBoutonMusique);
}

// Le guide parle lettre par lettre (comme dans un jeu)
let frappe = null;
let derniereParole = "";

function parler(texte) {
  // Si une double-page n'a pas de phrase dans "paroles", le guide se tait (au lieu de planter)
  if (!texte) return;

  derniereParole = texte;
  clearInterval(frappe);
  guidePortrait.classList.remove("parle");
  guideTexte.textContent = "";

  // Pendant qu'il parle, le portrait s'agite (classe "parle" dans le CSS)
  guidePortrait.classList.add("parle");

  let i = 0;
  frappe = setInterval(function () {
    i++;
    guideTexte.textContent = texte.slice(0, i);
    if (i % 2 === 0 && texte[i - 1] !== " ") bipGardien();
    if (i >= texte.length) {
      clearInterval(frappe);
      guidePortrait.classList.remove("parle");
    }
  }, 25);
}

function jouerSonPage() {
  // On repart du début, même si le son d'avant joue encore
  sonPage.currentTime = 0;

  // Si le navigateur refuse de jouer le son, on ne fait rien (pas d'erreur)
  sonPage.play().catch(() => {});
}

// On affiche une page à gauche et une page à droite (par défaut : la double-page actuelle)
function afficherPages(gauche = pageActuelle, droite = pageActuelle + 1) {
  pages.forEach((page) => {
    page.style.display = "none";
    page.classList.remove("page-gauche", "page-droite");
  });

  if (pages[gauche]) {
    pages[gauche].style.display = "block";
    pages[gauche].classList.add("page-gauche");
  }

  if (pages[droite]) {
    pages[droite].style.display = "block";
    pages[droite].classList.add("page-droite");
  }
}

// Vrai pendant qu'une feuille se tourne (pour ne pas cliquer 2 fois de suite)
let enAnimation = false;

// Tourne une vraie feuille : sens = "suivante" ou "precedente"
function tournerFeuille(sens) {
  enAnimation = true;

  const suivante = sens === "suivante";
  const p = pageActuelle;

  // Face visible au départ, et face cachée qui apparaît quand la feuille se retourne
  const devant = suivante ? pages[p + 1] : pages[p];
  const derriere = suivante ? pages[p + 2] : pages[p - 1];

  // La feuille a exactement la taille et la place de la page qu'elle recouvre
  const feuille = document.createElement("div");
  feuille.className = "feuille " + sens;
  feuille.style.left = devant.offsetLeft + "px";
  feuille.style.top = devant.offsetTop + "px";
  feuille.style.width = devant.offsetWidth + "px";
  feuille.style.height = devant.offsetHeight + "px";

  // Les 2 faces sont des copies des vraies pages
  const faceAvant = devant.cloneNode(true);
  const faceArriere = derriere.cloneNode(true);
  faceAvant.classList.add("face-avant");
  faceArriere.classList.add(
    "face-arriere",
    suivante ? "page-gauche" : "page-droite",
  );
  faceAvant.style.display = "block";
  faceArriere.style.display = "block";

  feuille.append(faceAvant, faceArriere);
  document.querySelector(".grimoire").append(feuille);

  // Sous la feuille, on prépare déjà la page qui va être découverte
  if (suivante) {
    afficherPages(p, p + 3);
  } else {
    afficherPages(p - 2, p + 1);
  }

  // On force le navigateur à "voir" la feuille à plat, puis on la fait pivoter
  feuille.offsetWidth;
  feuille.classList.add("tourne");

  // Quand elle a fini de tourner : on l'enlève et on affiche la nouvelle double-page
  setTimeout(function () {
    feuille.remove();
    pageActuelle += suivante ? 2 : -2;
    afficherPages();
    enAnimation = false;
    parler(paroles[pageActuelle]);
  }, 900);
}

// =========================
// 4. LES ÉVÉNEMENTS (les clics)
// =========================

// La scène de la porte : on s'approche, on entend la fête, on pousse la porte, le silence tombe
const porte = document.querySelector("#porte");
const entreeTexte = document.querySelector("#entreeTexte");

// Le bruit de la fête (ton propre fichier "sons/fete.ogg" passe en premier s'il existe)
const fete = new Audio("sons/fete.ogg");
fete.addEventListener("error", function () {
  if (!fete.src.endsWith(".wav")) fete.src = "sons/fete.wav";
});
fete.loop = true;
fete.volume = 0;

const sonPorte = new Audio("sons/porte.wav");
sonPorte.volume = 0.6;

let etapeEntree = 0; // 0 = devant la taverne, 1 = on entend la fête, 2 = porte poussée

boutonEntrer.addEventListener("click", function () {
  if (etapeEntree === 0) {
    // Étape 1 : on s'approche, le bruit de la fête monte doucement
    etapeEntree = 1;
    fete.play().catch(function () {});
    let volume = 0;
    const montee = setInterval(function () {
      volume = Math.min(volume + 0.05, 0.7);
      fete.volume = volume;
      if (volume >= 0.7 || etapeEntree === 2) clearInterval(montee);
    }, 150);

    entreeTexte.textContent =
      "Des gobelins, des trolls et d'autres créatures des ténèbres font la fête là-dedans. Sur la table du fond, un vieux grimoire t'attend... Prêt à entrer ?";
    boutonEntrer.textContent = "Pousser la porte";
    return;
  }

  if (etapeEntree === 1) {
    // Étape 2 : la porte grince, la fête s'arrête net, puis le grimoire apparaît
    etapeEntree = 2;
    boutonEntrer.disabled = true;
    fete.pause();
    fete.currentTime = 0;
    sonPorte.play().catch(function () {});
    porte.classList.add("ouverte");
    entreeTexte.textContent =
      "Silence soudain... Toutes les créatures se sont tues et te regardent.";

    setTimeout(function () {
      document.body.classList.add("taverne-ouverte");
      lancerMusique();
      setTimeout(() => parler(paroles.accueil), 2500);
    }, 2600);
  }
});

// Ta photo de profil : on essaie profil.jpg, puis .png, puis .webp
const portrait = document.querySelector("#portrait");
const photo = document.querySelector("#photoProfil");
const formatsPhoto = ["images/moi.jpg", "images/moi.png", "images/moi.webp"];
let essaiPhoto = 0;

photo.addEventListener("load", () => portrait.classList.add("avec-photo"));
photo.addEventListener("error", function () {
  essaiPhoto++;
  if (essaiPhoto < formatsPhoto.length) photo.src = formatsPhoto[essaiPhoto];
});
photo.src = formatsPhoto[0];

// =========================
// LE PARCHEMIN DE CONTACT (avec l'aide du Gardien)
// =========================

// ⚠️ METS TON ADRESSE E-MAIL ICI (entre les guillemets). Sans elle, le message ne peut pas partir.
const ADRESSE_CONTACT = "";

const parcheminFond = document.querySelector("#parcheminFond");
const formContact = document.querySelector("#formContact");
const champNom = document.querySelector("#champNom");
const champEmail = document.querySelector("#champEmail");
const champSujet = document.querySelector("#champSujet");
const champMessage = document.querySelector("#champMessage");
const erreurParchemin = document.querySelector("#erreurParchemin");

// Ce que dit le Gardien pour aider le visiteur
const aides = {
  ouverture:
    "Un parchemin vierge, voyageur ! Écris à Allan : ton nom, ton corbeau messager (ton e-mail), la nature de ta quête et ton message. Je t'accompagne.",
  nom: "Dis-nous comment t'appeler : ton prénom ou ton nom suffit.",
  email:
    "Ton corbeau messager, c'est ton adresse e-mail : c'est là qu'Allan te répondra. Exemple : prenom@exemple.fr",
  sujet:
    "Choisis ce qui ressemble le plus à ta demande : une mission, un stage, une collaboration, une question...",
  message:
    "Raconte ta quête avec tes mots : ce que tu cherches, pour quand, et comment te répondre. Quelques lignes suffisent.",
  perdu:
    "Tu sembles perdu, voyageur ? Remplis les 4 cases dans l'ordre, puis appuie sur le sceau rouge. Je suis là.",
  aide: "Pas de panique ! Un : ton nom. Deux : ton e-mail. Trois : le type de quête. Quatre : ton message. Puis le sceau rouge pour envoyer. Si une case est fausse, je te le dirai.",
  erreurNom: "Il me faut ton nom, voyageur, pour savoir qui écrit.",
  erreurEmail:
    "Ton corbeau ne trouve pas de nid : l'adresse e-mail semble incorrecte. Il manque peut-être le @ ou le point.",
  erreurMessage:
    "Ton parchemin est presque vide ! Écris au moins une ou deux phrases.",
  sansAdresse:
    "Oups : Allan n'a pas encore indiqué son adresse e-mail dans le grimoire. Réessaie un peu plus tard !",
  envoye:
    "Le sceau est posé ! Ton application de messagerie s'ouvre : il ne reste qu'à appuyer sur Envoyer. Allan te répondra dès qu'il le pourra.",
};

// Si le visiteur ne fait rien pendant 30 secondes, le Gardien vient l'aider
let minuteurPerdu = null;

function armerRappel() {
  clearTimeout(minuteurPerdu);
  minuteurPerdu = setTimeout(function () {
    parler(aides.perdu);
    armerRappel();
  }, 30000);
}

function ouvrirParchemin() {
  erreurParchemin.textContent = "";
  parcheminFond.classList.add("ouvert");
  parcheminFond.querySelector(".parchemin").focus();
  parler(aides.ouverture);
  armerRappel();
}

function fermerParchemin() {
  parcheminFond.classList.remove("ouvert");
  clearTimeout(minuteurPerdu);
  parler(paroles[pageActuelle]);
}

// Séparé dans une fonction pour pouvoir la tester sans ouvrir vraiment la messagerie
function ouvrirMessagerie(lien) {
  window.location.href = lien;
}

function montrerErreur(texte, aide, champ) {
  erreurParchemin.classList.remove("succes");
  erreurParchemin.textContent = texte;
  parler(aide);
  champ.focus();
}

document
  .querySelector("#ouvrirContact")
  .addEventListener("click", ouvrirParchemin);
document
  .querySelector("#fermerParchemin")
  .addEventListener("click", fermerParchemin);
document.querySelector("#aideParchemin").addEventListener("click", function () {
  parler(aides.aide);
  armerRappel();
});

// Cliquer à côté du parchemin ou appuyer sur Échap le referme
parcheminFond.addEventListener("click", function (e) {
  if (e.target === parcheminFond) fermerParchemin();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && parcheminFond.classList.contains("ouvert"))
    fermerParchemin();
});

// Chaque case explique ce qu'il faut écrire dès qu'on clique dedans
champNom.addEventListener("focus", () => parler(aides.nom));
champEmail.addEventListener("focus", () => parler(aides.email));
champSujet.addEventListener("focus", () => parler(aides.sujet));
champMessage.addEventListener("focus", () => parler(aides.message));
formContact.addEventListener("input", armerRappel);

formContact.addEventListener("submit", function (e) {
  e.preventDefault();

  const nom = champNom.value.trim();
  const email = champEmail.value.trim();
  const message = champMessage.value.trim();

  if (nom === "")
    return montrerErreur("Il manque ton nom.", aides.erreurNom, champNom);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return montrerErreur(
      "L'adresse e-mail n'est pas valide.",
      aides.erreurEmail,
      champEmail,
    );
  if (message.length < 10)
    return montrerErreur(
      "Ton message est trop court.",
      aides.erreurMessage,
      champMessage,
    );

  if (ADRESSE_CONTACT === "")
    return montrerErreur(
      "Le corbeau n'a pas encore de destination.",
      aides.sansAdresse,
      champNom,
    );

  // On prépare un e-mail déjà rempli : le visiteur n'a plus qu'à appuyer sur « Envoyer »
  const sujet = "Portfolio - " + champSujet.value + " - " + nom;
  const corps =
    "Nom : " +
    nom +
    "\nE-mail : " +
    email +
    "\nQuête : " +
    champSujet.value +
    "\n\nMessage :\n" +
    message;
  const lien =
    "mailto:" +
    ADRESSE_CONTACT +
    "?subject=" +
    encodeURIComponent(sujet) +
    "&body=" +
    encodeURIComponent(corps);

  erreurParchemin.classList.add("succes");
  erreurParchemin.textContent =
    "Sceau posé ! Si rien ne s'ouvre, écris directement à " +
    ADRESSE_CONTACT +
    ".";
  parler(aides.envoye);
  clearTimeout(minuteurPerdu);
  ouvrirMessagerie(lien);
});

// Cliquer sur le guide : il répète ce qu'il vient de dire
guide.addEventListener("click", function () {
  parler(derniereParole);
});

// Couper ou relancer la musique
boutonMusique.addEventListener("click", function () {
  if (musique.paused) {
    lancerMusique();
  } else {
    musique.pause();
    mettreAJourBoutonMusique();
  }
});

// Ouvrir le grimoire
boutonOuvrir.addEventListener("click", function () {
  couverture.classList.add("grimoire-ouvert");
  navigation.classList.add("navigation-visible");
  parler(paroles[0]);
});

// Page suivante
boutonSuivant.addEventListener("click", function () {
  if (enAnimation) return;
  jouerSonPage();

  if (pageActuelle < derniereDoublePage) {
    // Il reste des pages : on tourne la feuille
    tournerFeuille("suivante");
  } else {
    // Plus de pages : on ferme le livre et on montre le verso
    navigation.classList.remove("navigation-visible");
    versoCouverture.classList.add("verso-visible");
    parler(paroles.fin);
  }
});

// Page précédente
boutonPrecedent.addEventListener("click", function () {
  if (enAnimation) return;
  jouerSonPage();

  if (pageActuelle >= 2) {
    // Il y a des pages avant : on tourne la feuille en arrière
    tournerFeuille("precedente");
  } else {
    // Première double-page : on referme le grimoire (retour à la couverture)
    couverture.classList.remove("grimoire-ouvert");
    navigation.classList.remove("navigation-visible");
    parler(paroles.ferme);
  }
});

// Retour depuis le verso
boutonRetourGrimoire.addEventListener("click", function () {
  // On revient à la couverture « Grimoire du Développeur », livre refermé
  versoCouverture.classList.remove("verso-visible");
  couverture.classList.remove("grimoire-ouvert");
  navigation.classList.remove("navigation-visible");
  pageActuelle = 0;
  afficherPages();
  parler(paroles.ferme);
});

// Le livre rétrécit si l'écran est petit (pour ne rien cacher sous le guide)
function ajusterTailleLivre() {
  const echelle = Math.min(
    (window.innerHeight - 150) / 710,
    (window.innerWidth - 40) / 960,
    1,
  );
  document.documentElement.style.setProperty("--echelle", echelle);
}

window.addEventListener("resize", ajusterTailleLivre);
ajusterTailleLivre();

// Des étincelles magiques qui montent dans la taverne
for (let i = 0; i < 16; i++) {
  const etincelle = document.createElement("span");
  etincelle.className = "etincelle";
  etincelle.style.left = Math.random() * 100 + "%";
  etincelle.style.animationDuration = 7 + Math.random() * 9 + "s";
  etincelle.style.animationDelay = Math.random() * 10 + "s";
  document.querySelector(".taverne").append(etincelle);
}

// Des symboles du chaos qui dérivent et tournent derrière le livre
const symboles = ["ᛉ", "ᚦ", "☠", "✶", "🦇", "ᛟ", "📜", "ᚾ", "☽", "🔮"];
for (let i = 0; i < 14; i++) {
  const s = document.createElement("span");
  s.className = "flottant";
  s.textContent = symboles[i % symboles.length];
  s.style.left = Math.random() * 100 + "%";
  s.style.top = Math.random() * 100 + "%";
  s.style.fontSize = 18 + Math.random() * 26 + "px";
  s.style.setProperty("--dx", Math.random() * 300 - 150 + "px");
  s.style.setProperty("--dy", Math.random() * 300 - 150 + "px");
  s.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
  s.style.animationDuration = 8 + Math.random() * 12 + "s";
  s.style.animationDelay = -Math.random() * 12 + "s";
  document.querySelector(".taverne").append(s);
}

// =========================
// 5. AU DÉMARRAGE
// =========================

// Chaque page reçoit son numéro (affiché en bas de la page)
pages.forEach((page, i) => (page.dataset.num = i + 1));

// On affiche les 2 premières pages dès le chargement
afficherPages();
