# Nexto - Gestion intelligente des files d'attente administratives

## Description
Nexto est une application web moderne qui simplifie la gestion des files d'attente dans les services administratifs tels que les mairies, préfectures ou guichets des impôts.

## Fonctionnalités
- Prise de ticket en ligne
- Suivi en temps réel du numéro
- Affichage public des tickets
- Panel d'administration pour gérer la file
- Liste d'attente avec temps estimé

## Pages
- `next.html` / `index.html` : Page d'accueil
- `take-ticket.html` : Prendre un ticket
- `ticket.html` : Ticket généré
- `display.html` : Écran d'affichage public
- `waiting-list.html` : Liste d'attente
- `admin.html` : Panel d'administration

## Technologies utilisées
- HTML5
- CSS3 (Flexbox/Grid)
- JavaScript (ES6+)
- LocalStorage pour la persistance

## Installation et utilisation
1. Ouvrez `next.html` dans un navigateur web
2. Naviguez entre les pages pour tester les fonctionnalités
3. Pour l'administration, allez sur `admin.html`

## Structure des données
Les tickets sont stockés dans le localStorage avec :
- ID unique (lettre du service + numéro)
- Service choisi
- Statut (waiting, current, completed, cancelled)
- Timestamp

## Services supportés
- Carte d'identité / Passeport (A)
- Permis de conduire (B)
- Certificat de résidence (C)
- Impôts / Taxes (D)

## Développement
- Code organisé et commenté
- Responsive design
- Bonne sémantique HTML
- Pratiques CSS modernes

## Livrables
- Code source complet
- Styles modernes et ergonomiques
- Fonctionnalités complètes selon les user stories