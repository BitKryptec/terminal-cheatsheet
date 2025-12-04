# 🧰 Terminal Cheatsheet + Command Runner

Une application Web locale permettant :

- d'afficher un énorme tableau de commandes (bash, git, docker, npm, etc.)
- de filtrer par recherche
- de classer automatiquement le niveau de danger des commandes :
  - 🟢 safe  
  - 🟡 attention  
  - 🟠 high risk  
  - 🔴 danger critique (confirmation écrite requise)
- d'exécuter une commande directement dans un terminal intégré
- d'ajouter de nouvelles commandes via un formulaire
- de charger automatiquement toutes les commandes depuis `commands.json`
- d'avoir un vrai backend Node.js pour exécuter les commandes (via `exec()`)

⚠️ **Cette application doit être utilisée uniquement en local.  
Ne jamais l’exposer sur Internet.**

---

## 🚀 Fonctionnement

### **1. Interface Web**
Le fichier `index.html` charge :

- `style.css` → styles et mise en page  
- `app.js` → logique Frontend (render, validation, terminal, danger…)  
- `commands.json` → liste des commandes par catégorie

La page génère automatiquement :

- un tableau par catégorie
- une colonne **Commande**
- une colonne **Description**
- une colonne **Action** avec bouton “Exécuter”

Chaque commande se voit attribuer un danger évalué **automatiquement** selon son contenu.

---

## ⚙️ 2. Backend Node.js (sécurisé)

Le fichier `server.js` contient un serveur Express minimal :

- écoute sur **port 5050**
- route `POST /run` permettant d’exécuter une commande reçue
- utilise `child_process.exec` avec buffer sécurisé

Démarrer le backend :

```bash
node server.js
```

---

## 📦 3. Ajouter des commandes

Le fichier `commands.json` contient :

```json
{
  "Navigation": [
    { "cmd": "ls -la", "desc": "Liste les fichiers en mode détaillé" },
    { "cmd": "rm -rf test", "desc": "Supprime un dossier (dangereux)" }
  ]
}
```

Vous pouvez :

- ajouter des catégories  
- ajouter des commandes  
- éditer les descriptions  

Le niveau de danger **n’est pas écrit dans le JSON** :  
il est calculé automatiquement par `app.js` via `autoDanger()`.

---

## 🛡️ 4. Niveaux de danger automatiques

### 🔴 **RED — Danger critique**
- `rm -rf`, `pkill`, `kill -9`, `docker rm`, `docker rmi`
- `shutdown`, `reboot`, `mkfs`, `dd`

### 🟠 **ORANGE — Danger élevé**
- `kill`, `docker stop`, `systemctl stop`, `chmod 777`, `pm2 stop`

### 🟡 **YELLOW — Attention**
- `docker restart`, `git reset --hard`, `npm uninstall -g`

### 🟢 **SAFE**
Toutes les commandes sans impact critique.

---

## 🧪 5. Lancer le projet

### Backend :
```bash
node server.js
```

### Frontend :
Ouvre simplement `index.html` dans ton navigateur.

---

## ❗ Sécurité

Ce projet exécute **des commandes système réelles**.  
Ne jamais l’exposer en public, ne jamais utiliser sur une machine distante.

Usage uniquement personnel.

---

## 📝 Licence
Usage privé autorisé.

---

# 🎉 Enjoy your Terminal Control Center!
