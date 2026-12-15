// @ts-check
/* Minimum : le flyer en JPEG, pour les réseaux (le client, 14.12.2026 :
   « quand le flyer sera fini il faut que les visiteurs du site puissent le
   copier facilement sous forme de Jpeg pour alimenter leurs réseaux (idem
   pour nous) : c’est à ça que sert la machine à flyers »).

   Le navigateur fait l’image lui-même, à partir du flyer tel que le site
   l’écrit (js/flyer.js) : on le pose hors de l’écran à 540 px de large, on
   relève où la page a mis la photo et chaque lettre, et on redessine tout
   sur une toile de 1080 × 1620 (2:3, la taille d’un post Instagram en
   portrait). Les lettres sont posées une à une là où la page les a mises :
   l’image est le flyer du site, approche et interlettrage compris.

   Sur un téléphone, le bouton ouvre le partage (Instagram, WhatsApp,
   « Enregistrer l’image ») ; ailleurs, il télécharge le fichier. L’image
   est faite à l’avance, dès que la page est prête : le partage doit partir
   tout de suite après le toucher, sans quoi le téléphone le refuse. */

/** La largeur de l’image, en pixels ; la hauteur suit (2:3). */
const LARGEUR_JPEG = 1080;

/**
 * Le nom du fichier : « south-garden-minimum.jpg ».
 * @param {string} titre
 * @returns {string}
 */
export function nomDuFichier(titre) {
  const mots = titre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLocaleLowerCase("fr")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${mots || "flyer"}-minimum.jpg`;
}

/**
 * La plus grande source de l’image du flyer, au moins 1080 px si elle existe.
 * @param {HTMLImageElement} image
 * @returns {string}
 */
function laPlusGrandeSource(image) {
  const candidates = (image.getAttribute("srcset") ?? "")
    .split(",")
    .map((s) => s.trim().split(/\s+/))
    .map(([url = "", largeur = "0w"]) => ({ url, largeur: Number.parseInt(largeur, 10) || 0 }))
    .filter((c) => c.url)
    .sort((a, b) => a.largeur - b.largeur);
  const assez = candidates.find((c) => c.largeur >= LARGEUR_JPEG) ?? candidates.at(-1);
  return assez ? new URL(assez.url, document.baseURI).href : image.currentSrc || image.src;
}

/**
 * Une image qu’on peut dessiner sur la toile et relire (CORS : la CDN de
 * Sanity répond aux origines du site).
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
function chargerImage(src) {
  return new Promise((resoudre, rejeter) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.decoding = "async";
    image.onload = () => resoudre(image);
    image.onerror = () => rejeter(new Error(`Image illisible : ${src}`));
    image.src = src;
  });
}

/**
 * Passe ce coin de la toile en noir et blanc, comme le filtre du flyer
 * (grayscale(1) contrast(1.1), css/flyer.css) : à la main, tous les
 * navigateurs ne connaissant pas ctx.filter.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} l
 * @param {number} h
 */
function enNoirEtBlanc(ctx, x, y, l, h) {
  const zone = ctx.getImageData(x, y, l, h);
  const p = zone.data;
  for (let i = 0; i < p.length; i += 4) {
    const gris = 0.2126 * (p[i] ?? 0) + 0.7152 * (p[i + 1] ?? 0) + 0.0722 * (p[i + 2] ?? 0);
    const v = Math.max(0, Math.min(255, (gris - 127.5) * 1.1 + 127.5));
    p[i] = v;
    p[i + 1] = v;
    p[i + 2] = v;
  }
  ctx.putImageData(zone, x, y);
}

/**
 * Le flyer, en JPEG.
 * @param {string} html   Le flyer, tel que l’écrit js/flyer.js.
 * @returns {Promise<Blob>}
 */
export async function flyerEnJpeg(html) {
  const boite = document.createElement("div");
  boite.className = "flyer-jpeg";
  boite.setAttribute("aria-hidden", "true");
  boite.inert = true;
  boite.innerHTML = html;
  document.body.append(boite);
  try {
    const flyer = boite.querySelector(".flyer");
    if (!(flyer instanceof HTMLElement)) throw new Error("Pas de flyer.");
    const style = getComputedStyle(flyer);
    await document.fonts?.load(`900 100px ${style.fontFamily}`);
    await document.fonts?.ready;

    const cadre = flyer.getBoundingClientRect();
    const k = LARGEUR_JPEG / cadre.width;
    const toile = document.createElement("canvas");
    toile.width = LARGEUR_JPEG;
    toile.height = Math.round(cadre.height * k);
    const ctx = toile.getContext("2d");
    if (!ctx) throw new Error("Pas de toile.");
    ctx.fillStyle = style.backgroundColor;
    ctx.fillRect(0, 0, toile.width, toile.height);

    /* La photo : entière (contain), calée en haut à gauche de sa case ; ou,
       en hauteur, remplissant le flyer. */
    const photo = flyer.querySelector(".flyer__image");
    if (photo instanceof HTMLImageElement) {
      const image = await chargerImage(laPlusGrandeSource(photo));
      const caseP = photo.getBoundingClientRect();
      const x = Math.round((caseP.left - cadre.left) * k);
      const y = Math.round((caseP.top - cadre.top) * k);
      let l, h;
      const recadree = flyer.classList.contains("flyer--recadre");
      if (recadree || flyer.classList.contains("flyer--dessus")) {
        /* Une photo en hauteur remplit le flyer (cover), recadrée au centre
           sur les côtés, en haut pour une story ; une photo recadrée en
           hauteur perd surtout son bas (object-position : center 20 %), le
           haut, souvent une tête, à peine. */
        const echelle = Math.max(caseP.width / image.naturalWidth, caseP.height / image.naturalHeight);
        const sl = caseP.width / echelle;
        const sh = caseP.height / echelle;
        l = Math.round(caseP.width * k);
        h = Math.round(caseP.height * k);
        const sy = recadree ? (image.naturalHeight - sh) * 0.2 : 0;
        ctx.drawImage(image, (image.naturalWidth - sl) / 2, sy, sl, sh, x, y, l, h);
      } else {
        const echelle = Math.min(caseP.width / image.naturalWidth, caseP.height / image.naturalHeight);
        l = Math.round(image.naturalWidth * echelle * k);
        h = Math.round(image.naturalHeight * echelle * k);
        ctx.drawImage(image, x, y, l, h);
      }
      if (flyer.classList.contains("flyer--noir-et-blanc") && l > 0 && h > 0) enNoirEtBlanc(ctx, x, y, l, h);
    }

    /* Écrit sur la photo (flyer--dessus), chaque ligne a sa bande de
       couleur : on les pose d’abord, toutes, puis les lettres. */
    const lignes = [...flyer.querySelectorAll(".flyer__nom > span, .flyer__lignes > span")];
    for (const ligne of lignes) {
      const fond = getComputedStyle(ligne).backgroundColor;
      if (!fond || fond === "transparent" || /^rgba\(.*,\s*0\)$/.test(fond)) continue;
      const r = ligne.getBoundingClientRect();
      ctx.fillStyle = fond;
      /* Arrondies vers l’extérieur : pas de fil de photo entre deux bandes. */
      const x = Math.floor((r.left - cadre.left) * k);
      const y = Math.floor((r.top - cadre.top) * k);
      ctx.fillRect(x, y, Math.ceil((r.right - cadre.left) * k) - x, Math.ceil((r.bottom - cadre.top) * k) - y);
    }

    /* Le texte, lettre par lettre, là où la page l’a posé. */
    const range = document.createRange();
    for (const ligne of lignes) {
      const texte = ligne.firstChild;
      if (!texte || texte.nodeType !== Node.TEXT_NODE) continue;
      const s = getComputedStyle(ligne);
      const taille = Number.parseFloat(s.fontSize) * k;
      ctx.font = `${s.fontWeight} ${taille}px ${s.fontFamily}`;
      ctx.fillStyle = s.color;
      ctx.textBaseline = "alphabetic";
      const hausse = ctx.measureText("H").fontBoundingBoxAscent;
      const interlettre = (Number.parseFloat(s.letterSpacing) || 0) * k;
      const lettres = texte.textContent ?? "";
      for (let i = 0; i < lettres.length; i++) {
        const lettre = (lettres[i] ?? "").toLocaleUpperCase("fr");
        if (!lettre.trim()) continue;
        range.setStart(texte, i);
        range.setEnd(texte, i + 1);
        const boiteL = range.getClientRects()[0];
        if (!boiteL || boiteL.width === 0) continue;
        /* Centrée dans sa case : les chiffres du flyer sont à chasse fixe
           (tabular-nums), que la toile ne connaît pas. */
        const decalage = (boiteL.width * k - interlettre - ctx.measureText(lettre).width) / 2;
        ctx.fillText(lettre, (boiteL.left - cadre.left) * k + decalage, (boiteL.top - cadre.top) * k + hausse);
      }
    }

    return await new Promise((resoudre, rejeter) =>
      toile.toBlob((b) => (b ? resoudre(b) : rejeter(new Error("JPEG impossible."))), "image/jpeg", 0.92)
    );
  } finally {
    boite.remove();
  }
}

/**
 * Le bouton, avant que l’image soit prête.
 * @param {string} classe
 * @returns {string}
 */
export function boutonFlyerHTML(classe) {
  return `<button type="button" class="${classe}" data-flyer-jpeg disabled>Le flyer en JPEG</button>`;
}

/** Partager plutôt que télécharger : sur un écran tactile qui sait partager un fichier. */
function partagerUnFichier(/** @type {File} */ fichier) {
  return matchMedia("(pointer: coarse)").matches && typeof navigator.canShare === "function" && navigator.canShare({ files: [fichier] });
}

/**
 * @param {File} fichier
 */
function telecharger(fichier) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(fichier);
  lien.download = fichier.name;
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(lien.href), 60_000);
}

/**
 * Fait le JPEG du flyer et branche les boutons de la zone : partager ou
 * télécharger. Sans JPEG possible, les boutons s’en vont.
 * @param {ParentNode} zone
 * @param {string} html     Le flyer (js/flyer.js).
 * @param {string} titre    Le nom de la soirée ou de l’artiste.
 * @param {AbortSignal} signal
 */
export function brancherFlyerJpeg(zone, html, titre, signal) {
  const boutons = [...zone.querySelectorAll("[data-flyer-jpeg]")];
  if (boutons.length === 0) return;
  /* L’image (et sa photo en 1080 px) ne se fait que quand le bouton
     approche de l’écran : pas de téléchargement pour qui ne descend pas. */
  const faire = () => {
    if (!signal.aborted) preparer(boutons, html, titre, signal);
  };
  if (!("IntersectionObserver" in window)) return faire();
  const guet = new IntersectionObserver(
    (entrees) => {
      if (!entrees.some((e) => e.isIntersecting)) return;
      guet.disconnect();
      faire();
    },
    { rootMargin: "800px 0px" }
  );
  for (const bouton of boutons) guet.observe(bouton);
  signal.addEventListener("abort", () => guet.disconnect());
}

/**
 * @param {Element[]} boutons
 * @param {string} html
 * @param {string} titre
 * @param {AbortSignal} signal
 */
function preparer(boutons, html, titre, signal) {
  flyerEnJpeg(html)
    .then((blob) => {
      if (signal.aborted) return;
      const fichier = new File([blob], nomDuFichier(titre), { type: "image/jpeg" });
      const partager = partagerUnFichier(fichier);
      const agir = (/** @type {Event} */ e) => {
        e.preventDefault();
        if (!partager) return telecharger(fichier);
        navigator.share({ files: [fichier], title: titre }).catch((/** @type {unknown} */ erreur) => {
          if (!(erreur instanceof DOMException && erreur.name === "AbortError")) telecharger(fichier);
        });
      };
      for (const bouton of boutons) {
        if (bouton instanceof HTMLButtonElement) {
          bouton.disabled = false;
          bouton.textContent = partager ? "Partager le flyer" : "Télécharger le flyer (JPEG)";
        }
        bouton.addEventListener("click", agir, { signal });
      }
    })
    .catch((/** @type {unknown} */ erreur) => {
      console.warn("Flyer en JPEG :", erreur);
      for (const bouton of boutons) bouton.remove();
    });
}

/**
 * Un bouton qui fait le JPEG au moment du clic, du flyer tel qu’il est à
 * cet instant (la machine à flyers : l’essai change à chaque frappe ;
 * l’onglet « Flyer » du Studio). Il le télécharge.
 * @param {HTMLButtonElement} bouton
 * @param {() => { html: string, titre: string }} flyerDuMoment
 * @param {AbortSignal} [signal]
 */
export function brancherSurDemande(bouton, flyerDuMoment, signal) {
  bouton.disabled = false;
  bouton.textContent = "Télécharger le flyer (JPEG)";
  bouton.addEventListener(
    "click",
    () => {
      const { html, titre } = flyerDuMoment();
      bouton.disabled = true;
      flyerEnJpeg(html)
        .then((blob) => telecharger(new File([blob], nomDuFichier(titre), { type: "image/jpeg" })))
        .catch((/** @type {unknown} */ erreur) => {
          console.warn("Flyer en JPEG :", erreur);
          bouton.textContent = "JPEG impossible (la photo ne se laisse pas copier)";
        })
        .finally(() => {
          bouton.disabled = false;
        });
    },
    signal ? { signal } : undefined
  );
}
