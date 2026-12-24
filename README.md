# Portfolio PatrickDev

Portfolio de **N'Dri Kouakou Patrick Angelin** (PatrickDev), développeur web à Abidjan.
Je crée des sites web pour les entreprises du bâtiment et de la menuiserie, en Europe et en Afrique.

- **En ligne :** https://patrickdev-portfolio.vercel.app
- **Contact :** patrickndri120@gmail.com
- **WhatsApp :** +225 05 00 18 39 20
- **GitHub :** https://github.com/PATRICK110304/patcodev-portfolio

## Ce que le site présente

- Des sites clairs pour présenter une entreprise, ses réalisations et recevoir des demandes de devis.
- Des services en langage simple : site vitrine, refonte de site, demande de devis en ligne, galerie de chantiers, application web.
- Une prise de contact directe par WhatsApp ou par e-mail.

## Réalisations présentées

1. [BEZOK BTP SARL](https://bezok-btp.vercel.app/) — site vitrine BTP avec demande de devis.
2. [Northline Commercial](https://northline-commercial-umber.vercel.app/) — site vitrine immobilier premium.
3. [ZeroRang](https://zerorang.netlify.app/) — application web d'inscription et de suivi de scolarité.
4. [Groupe Scolaire Farandole](https://farandoleci.vercel.app/) — site institutionnel avec visite virtuelle et inscriptions.
5. [Groupe Scolaire Madeleine-Daniélou](https://madeleinedanielou.vercel.app/) — site vitrine et espace d'administration.
6. [IPC Impact CTRL](https://impactctrl.com/) — site vitrine d'agence de marketing digital.
7. [IPC Espace apprenant](https://app.impactctrl.com/) — PWA de suivi de parcours et de livrables.
8. [AppGest CI](https://appgest-ci.infinityfree.io/) — site vitrine et espace client PHP/MySQL (projet d'équipe).

## Stack

- HTML, CSS, JavaScript vanilla
- Polices Mona Sans et Chivo Mono
- Images WebP locales, logos SVG, favicon SVG
- Déploiement Vercel

## Lancer en local

```bash
python3 -m http.server 4173
```

Puis ouvrir `http://localhost:4173`.

## Structure

```text
index.html          page principale
style.css           styles
script.js           interactions et données des projets
public/             images, logos, CV, favicon, image Open Graph
robots.txt          directives d'indexation
sitemap.xml         plan de site
vercel.json         configuration Vercel
```

## Déploiement

Le projet est relié à Vercel. Chaque `git push` sur `main` déclenche un déploiement de production.

```bash
git add .
git commit -m "Refonte portfolio entreprises BTP"
git push git@github.com:PATRICK110304/patcodev-portfolio.git main:main
```
