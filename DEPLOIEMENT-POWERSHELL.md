# Déploiement PowerShell — Insertion diplômés

## 1. Vérifier le projet en local

```powershell
Set-Location "C:\chemin\vers\insertion-diplomes"

Set-Location .\backend
npm ci
npm run build

Set-Location ..\frontend
npm ci
npm run build

Set-Location ..
git status
```

Le build frontend utilise `VITE_API_URL` uniquement au moment de la compilation. En local, sans cette variable, les appels passent par le proxy Vite vers `http://localhost:3000`.

## 2. Publier la configuration

```powershell
Set-Location "C:\chemin\vers\insertion-diplomes"
git add render.yaml frontend/src/api.ts frontend/src/pages/AdminStats.tsx frontend/src/pages/Campagnes.tsx DEPLOIEMENT-POWERSHELL.md
git commit -m "Déployer l API et connecter le frontend Render"
git push origin main
```

## 3. Créer les services Render

Le fichier `render.yaml` décrit trois ressources :

- une base PostgreSQL `insertion-diplomes-db` ;
- une API Node/Express `insertion-diplomes-api` ;
- un site statique Vite `insertion-diplomes-web`.

Dans Render, créer un Blueprint depuis le dépôt GitHub et sélectionner `render.yaml`. Au premier déploiement, renseigner les deux variables demandées :

- `FRONTEND_URL` sur l’API : URL publique du site frontend ;
- `VITE_API_URL` sur le frontend : URL publique de l’API.

Les deux URL doivent utiliser `https://` et ne pas finir par `/`. Exemple :

```text
FRONTEND_URL=https://insertion-diplomes-web.onrender.com
VITE_API_URL=https://insertion-diplomes-api.onrender.com
```

Si Render attribue d’autres noms ou domaines, utiliser les URL réellement affichées dans le tableau de bord.

## 4. Vérifier l’API depuis PowerShell

```powershell
$api = "https://insertion-diplomes-api.onrender.com"

Invoke-RestMethod "$api/api/health"
Invoke-RestMethod "$api/api/health/db"
Invoke-RestMethod "$api/api/public/accueil"
```

Les réponses attendues sont respectivement un état `ok`, un état de connexion PostgreSQL `ok` et un objet JSON contenant `stats` et `dernieresOffres`.

## 5. Vérifier le site frontend

```powershell
$site = "https://insertion-diplomes-web.onrender.com"
Invoke-WebRequest $site -UseBasicParsing | Select-Object StatusCode, Content
```

Ouvrir ensuite les routes `/`, `/offres`, `/login` et `/inscription`. Les compteurs de la page d’accueil restent à zéro tant qu’aucune donnée n’est créée dans PostgreSQL.

## 6. Charger les données de démonstration, seulement si nécessaire

Le seed crée des comptes et des offres de démonstration. Ne pas l’exécuter sur une base contenant des données réelles sans sauvegarde et validation préalable.

Depuis un poste disposant d’un accès PostgreSQL et de la chaîne de connexion Render :

```powershell
$env:DATABASE_URL = "postgresql://..."
Set-Location ".\backend"
npx prisma db seed
Remove-Item Env:DATABASE_URL
```

Le compte de démonstration utilise le mot de passe défini dans `backend/prisma/seed.ts`. Modifier ce mot de passe avant toute utilisation publique.

## 7. Diagnostic rapide

- `Invoke-RestMethod "$api/api/health"` renvoie HTML : l’URL utilisée pointe vers le frontend, pas vers l’API.
- `health` répond `ok` mais `health/db` répond `503` : vérifier `DATABASE_URL` et le service PostgreSQL.
- Le frontend affiche encore zéro : vérifier `VITE_API_URL`, reconstruire le site statique, puis contrôler `/api/public/accueil` sur l’URL de l’API.
- Une erreur CORS apparaît : vérifier que `FRONTEND_URL` contient exactement l’origine du frontend, sans chemin supplémentaire.
- Les exports et QR codes échouent : vérifier que le frontend a été reconstruit après la configuration de `VITE_API_URL`.
