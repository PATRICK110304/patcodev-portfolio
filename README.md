# Portfolio PatrickDev

Portfolio de **N'Dri Kouakou Patrick Angelin**, développeur d'applications web et mobiles à Abidjan.

- **En ligne :** https://patrickdev-portfolio.vercel.app
- **GitHub :** https://github.com/PATRICK110304/patcodev-portfolio
- **Vercel :** https://vercel.com/angelin-projet/patrickdev-portfolio

## Stack

HTML · CSS · JavaScript vanilla · polices Mona Sans et Chivo Mono.

## Projets en ligne présentés

- [Northline Commercial](https://northline-commercial-umber.vercel.app/) — site vitrine immobilier d'entreprise premium.
- [ZeroRang](https://zerorang.netlify.app/) — application web d'inscription et de suivi de scolarité.
- [Groupe Scolaire Farandole](https://farandoleci.vercel.app/) — site institutionnel avec visite virtuelle et inscriptions.
- [Groupe Scolaire Madeleine-Daniélou](https://madeleinedanielou.vercel.app/) — site vitrine et espace d'administration.
- [BEZOK BTP SARL](https://bezok-btp.vercel.app/) — vitrine, demande de devis et back-office.
- [IPC Impact CTRL](https://impactctrl.com/) — site vitrine de l'agence de marketing digital.
- [IPC Espace apprenant](https://app.impactctrl.com/) — PWA de suivi de parcours et de livrables.

## Compétences présentées

Logos SVG locaux dans `public/logos/` :

- **Design :** Figma, Photoshop, Illustrator, Canva, Notion.
- **Langages & frameworks :** HTML5, CSS3, JavaScript, TypeScript, PHP, Kotlin, React, Next.js, Tailwind CSS, MySQL, PostgreSQL.
- **Outils :** VS Code, Android Studio, IntelliJ IDEA, Git, GitHub, Docker, Supabase, Vercel, Vite, Prisma.

## Le labo

- **AppGest CI** — site vitrine et espace client PHP/MySQL exécuté en local avec Docker, pas encore d'URL publique (capture dans `public/appgest-shot.webp`).
- Portfolio PatrickDev, VITRINE — boutique 3D, APK-Guard.

## Lancer en local

```bash
python -m http.server 4173
```

Puis ouvrir `http://localhost:4173`.

## Déploiement

Le projet est relié à Vercel : chaque `git push` sur `main` déclenche un déploiement de production.

```bash
git add .
git commit -m "Mise à jour du portfolio"
git push
```

## Structure

```
index.html          page principale
style.css           styles
script.js           interactions et données projets
public/             images, logos SVG, CV, favicon, image Open Graph
robots.txt          directives d'indexation
sitemap.xml         plan de site
vercel.json         configuration Vercel
.vercelignore       fichiers exclus du déploiement
```
