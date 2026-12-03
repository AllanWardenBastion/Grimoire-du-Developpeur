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

// Détection mobile : on pose la MÊME question que le CSS (media query).
// ✅ Mobile = écran étroit (≤ 768px) OU écran bas (≤ 500px de haut),
// ce qui couvre aussi un téléphone tenu en paysage.
const questionMobile = window.matchMedia(
  "(max-width: 768px), (max-height: 500px)",
);
const estMobile = () => questionMobile.matches;

// Le bruit d'une page qui se tourne (le fichier est dans le dossier "sons")
const sonPage = new Audio("sons/Page Turning Sfx.wav");
sonPage.volume = 0.6;

// L'écran d'entrée et la musique de fond de la taverne
const boutonEntrer = document.querySelector("#entrer");
const boutonMusique = document.querySelector("#boutonMusique");

const musique = new Audio("sons/taverne.ogg");
musique.addEventListener("error", function () {
  if (!musique.src.endsWith("taverne.wav"))
    musique.src = "sons/The Dark Amulet.mp3";
});
musique.loop = true;
musique.volume = 0.35;

// Le guide
const guideTexte = document.querySelector("#guideTexte");
const guide = document.querySelector("#guide");
const guidePortrait = document.querySelector(".guide-portrait");

const voixGardien = [0, 1, 2].map(() => new Audio("sons/gardien.wav"));
voixGardien.forEach((v) => {
  v.volume = 0.3;
  v.preservesPitch = false;
});
let prochaineVoix = 0;

function bipGardien() {
  if (musique.paused) return;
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

let pageActuelle = 0;

// ✅ CORRECTION 1 : de combien de pages on avance à chaque clic ?
//   - PC / tablette : 2 pages à la fois (page de gauche + page de droite)
//   - Mobile        : 1 seule page à la fois
// (avant, le mobile avançait de 2 tout en n'affichant qu'1 page :
//  les pages 1, 3, 5, 7 et 9 n'étaient jamais visibles)
const pas = () => (estMobile() ? 1 : 2);

// L'index de la dernière page où l'on peut se trouver
// PC : 8 (pages 8 et 9 affichées) / Mobile : 9
const dernierePage = () => pages.length - pas();

// =========================
// 3. LES FONCTIONS
// =========================

function mettreAJourBoutonMusique() {
  const enMarche = !musique.paused;
  boutonMusique.textContent = enMarche ? "🔊 Musique : ON" : "🔇 Musique : OFF";
  boutonMusique.setAttribute("aria-pressed", enMarche);
}

function lancerMusique() {
  musique.play().then(mettreAJourBoutonMusique).catch(mettreAJourBoutonMusique);
}

let frappe = null;
let derniereParole = "";

function parler(texte) {
  if (!texte) return;
  derniereParole = texte;
  clearInterval(frappe);
  guidePortrait.classList.remove("parle");
  guideTexte.textContent = "";
  guidePortrait.classList.add("parle");

  let i = 0;
  frappe = setInterval(function () {
    i++;
    guideTexte.textContent = texte.slice(0, i);

    // ✅ CORRECTION 4 : la bulle du Gardien défile vers le bas pendant
    // qu'il écrit (utile quand le texte est plus long que la bulle, sur mobile)
    guideTexte.scrollTop = guideTexte.scrollHeight;

    if (i % 2 === 0 && texte[i - 1] !== " ") bipGardien();
    if (i >= texte.length) {
      clearInterval(frappe);
      guidePortrait.classList.remove("parle");
    }
  }, 25);
}

function jouerSonPage() {
  sonPage.currentTime = 0;
  sonPage.play().catch(() => {});
}

// ✅ CARTES RPG : les petits points de position (visibles seulement sur mobile)
// On crée un point par page, et on les place entre les deux boutons.
const points = document.createElement("div");
points.className = "points";
points.setAttribute("aria-hidden", "true");
pages.forEach(function () {
  const point = document.createElement("span");
  point.className = "point";
  points.append(point);
});
navigation.insertBefore(points, boutonSuivant);

function mettreAJourPoints() {
  [...points.children].forEach(function (point, i) {
    point.classList.toggle("actif", i === pageActuelle);
  });
}

// Affiche la page de gauche, et celle de droite seulement sur PC / tablette
function afficherPages(gauche = pageActuelle, droite = pageActuelle + 1) {
  pages.forEach((page) => {
    page.style.display = "none";
    page.classList.remove("page-gauche", "page-droite");
  });

  if (pages[gauche]) {
    pages[gauche].style.display = "block";
    pages[gauche].classList.add("page-gauche");
  }

  mettreAJourPoints();

  // Sur mobile : on n'affiche PAS la page de droite
  if (estMobile()) return;

  if (pages[droite]) {
    pages[droite].style.display = "block";
    pages[droite].classList.add("page-droite");
  }
}

let enAnimation = false;

function tournerFeuille(sens) {
  // --- VERSION MOBILE : pas de 3D, changement instantané ---
  if (estMobile()) {
    const suivante = sens === "suivante";

    // ✅ CORRECTION 1 : +1 / -1 (et non plus +2 / -2)
    pageActuelle += suivante ? 1 : -1;
    afficherPages();

    // ✅ CARTES RPG : la nouvelle carte glisse depuis le côté
    const carte = pages[pageActuelle];
    carte.scrollTop = 0;
    carte.classList.remove("glisse-gauche", "glisse-droite");
    void carte.offsetWidth; // oblige le navigateur à "oublier" l'ancienne animation
    carte.classList.add(suivante ? "glisse-gauche" : "glisse-droite");

    // Les paroles existent pour les pages paires (0, 2, 4...) : sur une page
    // impaire, le Gardien reprend la parole de la page paire juste avant.
    parler(paroles[pageActuelle - (pageActuelle % 2)]);
    return;
  }

  // --- VERSION PC / TABLETTE : animation 3D d'origine ---
  enAnimation = true;

  const suivante = sens === "suivante";
  const p = pageActuelle;

  const devant = suivante ? pages[p + 1] : pages[p];
  const derriere = suivante ? pages[p + 2] : pages[p - 1];

  const feuille = document.createElement("div");
  feuille.className = "feuille " + sens;
  feuille.style.left = devant.offsetLeft + "px";
  feuille.style.top = devant.offsetTop + "px";
  feuille.style.width = devant.offsetWidth + "px";
  feuille.style.height = devant.offsetHeight + "px";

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

  if (suivante) {
    afficherPages(p, p + 3);
  } else {
    afficherPages(p - 2, p + 1);
  }

  feuille.offsetWidth;
  feuille.classList.add("tourne");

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

const porte = document.querySelector("#porte");
const entreeTexte = document.querySelector("#entreeTexte");

const fete = new Audio("sons/fete.ogg");
fete.addEventListener("error", function () {
  if (!fete.src.endsWith(".wav")) fete.src = "sons/fete.wav";
});
fete.loop = true;
fete.volume = 0;

const sonPorte = new Audio("sons/porte.wav");
sonPorte.volume = 0.6;

let etapeEntree = 0;

boutonEntrer.addEventListener("click", function () {
  if (etapeEntree === 0) {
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

// Photo de profil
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
// LE PARCHEMIN DE CONTACT
// =========================

const ADRESSE_CONTACT = "";

const parcheminFond = document.querySelector("#parcheminFond");
const formContact = document.querySelector("#formContact");
const champNom = document.querySelector("#champNom");
const champEmail = document.querySelector("#champEmail");
const champSujet = document.querySelector("#champSujet");
const champMessage = document.querySelector("#champMessage");
const erreurParchemin = document.querySelector("#erreurParchemin");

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

  // ✅ CORRECTION 1 (suite) : même règle que dans tournerFeuille, pour
  // que le Gardien retrouve la bonne parole même sur une page impaire (mobile)
  parler(paroles[pageActuelle - (pageActuelle % 2)]);
}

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

parcheminFond.addEventListener("click", function (e) {
  if (e.target === parcheminFond) fermerParchemin();
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && parcheminFond.classList.contains("ouvert"))
    fermerParchemin();
});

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

guide.addEventListener("click", function () {
  parler(derniereParole);
});

boutonMusique.addEventListener("click", function () {
  if (musique.paused) {
    lancerMusique();
  } else {
    musique.pause();
    mettreAJourBoutonMusique();
  }
});

boutonOuvrir.addEventListener("click", function () {
  couverture.classList.add("grimoire-ouvert");
  navigation.classList.add("navigation-visible");
  parler(paroles[0]);
});

boutonSuivant.addEventListener("click", function () {
  if (enAnimation) return;
  jouerSonPage();

  // ✅ CORRECTION 1 : dernierePage() s'adapte (8 sur PC, 9 sur mobile)
  if (pageActuelle < dernierePage()) {
    tournerFeuille("suivante");
  } else {
    navigation.classList.remove("navigation-visible");
    versoCouverture.classList.add("verso-visible");
    parler(paroles.fin);
  }
});

boutonPrecedent.addEventListener("click", function () {
  if (enAnimation) return;
  jouerSonPage();

  // ✅ CORRECTION 1 : pas() vaut 2 sur PC, 1 sur mobile
  if (pageActuelle >= pas()) {
    tournerFeuille("precedente");
  } else {
    couverture.classList.remove("grimoire-ouvert");
    navigation.classList.remove("navigation-visible");
    parler(paroles.ferme);
  }
});

boutonRetourGrimoire.addEventListener("click", function () {
  versoCouverture.classList.remove("verso-visible");
  couverture.classList.remove("grimoire-ouvert");
  navigation.classList.remove("navigation-visible");
  pageActuelle = 0;
  afficherPages();
  parler(paroles.ferme);
});

// ✅ CARTES RPG : glisser le doigt pour changer de carte.
// On note où le doigt se pose, puis où il se lève : si le mouvement est
// surtout HORIZONTAL et assez long, on clique sur le bon bouton.
let departX = 0;
let departY = 0;

document.querySelector(".grimoire").addEventListener(
  "touchstart",
  function (e) {
    departX = e.touches[0].clientX;
    departY = e.touches[0].clientY;
  },
  { passive: true },
);

document.querySelector(".grimoire").addEventListener("touchend", function (e) {
  if (!estMobile()) return;
  // seulement quand les pages sont visibles (pas sur la couverture ni le verso)
  if (!navigation.classList.contains("navigation-visible")) return;
  if (parcheminFond.classList.contains("ouvert")) return;

  const dx = e.changedTouches[0].clientX - departX;
  const dy = e.changedTouches[0].clientY - departY;

  // trop court, ou plutôt vertical (c'est un défilement) : on ne fait rien
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

  if (dx < 0) boutonSuivant.click();
  else boutonPrecedent.click();
});

// ✅ CORRECTION 2 : le livre rétrécit (scale) sur PC ET sur tablette.
// Seul le mobile (≤ 768px) abandonne le scale et utilise le CSS responsive.
// (avant, le seuil était 1024 : les tablettes n'avaient plus de scale,
// mais gardaient des pages à hauteur fixe → texte coupé)
function ajusterTailleLivre() {
  if (estMobile()) {
    document.documentElement.style.removeProperty("--echelle");
    return;
  }

  const echelle = Math.min(
    (window.innerHeight - 150) / 710,
    (window.innerWidth - 40) / 960,
    1,
  );
  document.documentElement.style.setProperty("--echelle", echelle);
}

window.addEventListener("resize", function () {
  ajusterTailleLivre();

  // ✅ CORRECTION 3 : sur PC / tablette, la page de gauche doit toujours
  // avoir un index PAIR (0, 2, 4...). Si on vient du mobile sur une page
  // impaire (ex : 3), on recule d'une page pour retomber sur une double-page.
  if (!estMobile()) pageActuelle -= pageActuelle % 2;

  afficherPages();
});
ajusterTailleLivre();

// Des étincelles magiques
for (let i = 0; i < 16; i++) {
  const etincelle = document.createElement("span");
  etincelle.className = "etincelle";
  etincelle.style.left = Math.random() * 100 + "%";
  etincelle.style.animationDuration = 7 + Math.random() * 9 + "s";
  etincelle.style.animationDelay = Math.random() * 10 + "s";
  document.querySelector(".taverne").append(etincelle);
}

// Des symboles du chaos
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

pages.forEach((page, i) => (page.dataset.num = i + 1));

afficherPages();
