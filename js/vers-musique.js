// @ts-check
/* La radio fait partie de la page Musique depuis le 26.11.2026 : les anciens
   liens (radio/, radio/#live-…) y mènent, avec leur ancre. Dans un fichier
   à part : la politique de sécurité du site (script-src 'self') refuse les
   scripts écrits dans le HTML. */
location.replace("../musique/" + location.hash);
