# CampusPlanner

Application mobile de gestion des tâches et échéances universitaires développée avec **React Native (Expo)**, **TypeScript**, **Expo Router** et une **API REST Node.js / Express**.

## Structure du projet
- `server/` : API REST locale (Node.js + Express, stockage en mémoire avec 8 tâches initiales).
- `mobile/` : Application mobile React Native (Expo + TypeScript).

## Prérequis
- Node.js (v18+)
- npm
- Application **Expo Go** sur téléphone (ou émulateur / navigateur web).

## Lancement

### 1. Démarrer le serveur (API REST)
```bash
cd server
npm install
npm start
```
Le serveur démarre sur `http://localhost:3000`.

### 2. Configurer l'adresse IP côté mobile
Ouvrez `mobile/src/services/api.ts` et remplacez l'adresse IP par celle de votre ordinateur si vous testez sur un téléphone physique avec Expo Go (exemple : `http://192.168.1.149:3000/api`).

### 3. Démarrer l'application mobile
```bash
cd mobile
npm install
npx expo start
```
Scannez le QR Code avec **Expo Go** ou appuyez sur `w` pour ouvrir dans le navigateur.
## Démonstration vidéo
La vidéo de démonstration de l'application CampusPlanner est accessible ici :
- [Voir la vidéo de démonstration (Google Drive)](https://drive.google.com/file/d/1_Fuc9CtpwZdvHzbkbh0Kg4rsQ4rbtPi5/view?usp=sharing)
