# Sandwich Commande

Application web simple pour prendre et préparer des commandes de sandwichs.

## Rôles

- **Caissier** : sandwichs, barquettes, poulet, boissons + panier
- **Cuisinier** : file d’attente, confirmation, historique + total des ventes

## Lancer en local

```bash
npm install
npm run dev
```

- Interface : http://localhost:5173
- API : http://localhost:3000

Production locale :

```bash
npm install
npm start
```

## Déploiement gratuit (Render)

1. Compte sur [render.com](https://render.com) (connexion GitHub)
2. **New → Blueprint** ou **Web Service**, choisis ce dépôt
3. Réglages :
   - **Build Command** : `npm install`
   - **Start Command** : `npm start`
4. Deploy → tu obtiens une URL du type `https://sandwich-commande.onrender.com`

Sur le free tier, le service s’endort après inactivité (~1 min au réveil). Les commandes peuvent être perdues si le service redémarre (pas de disque gratuit).
