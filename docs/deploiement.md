# Déploiement de DCART sur Huma-Num

Le déploiement se fait avec un seul script, `scripts/deploy.sh`, lancé depuis le Mac, à la racine du projet. Il remplace les étapes manuelles (build, FileZilla, connexion SSH, pm2).

## En bref

```bash
cd ~/dev/dcart
scripts/deploy.sh
```

1. Taper le mot de passe du compte `dcartmap` quand `user01.huma-num.fr` le demande.
2. Le taper une deuxième fois pour `wcluster-app-a.huma-num.fr`.
3. Attendre la fin des builds, puis répondre `o` à « Déployer en production sur Huma-Num ? ».
4. Vérifier à la fin que `app` est `online` et que les logs affichent les connexions aux bases et `Server running on …`.

Le mot de passe est saisi dans le terminal. Il n'est ni stocké ni écrit dans un fichier.

## Ce que fait le script

| Étape | Avant (manuel) | Maintenant (script) |
|---|---|---|
| Connexion | FileZilla + `ssh` deux fois | 2 connexions ouvertes au début, réutilisées jusqu'à la fin |
| Build frontend | `cd frontend && npm run build` | Idem, en local |
| Build backend | `npm run start-build`, puis arrêter le serveur | `tsc` seul : le serveur n'est pas lancé, rien à arrêter |
| Frontend | Supprimer `index.html` et `assets/`, déposer les nouveaux | `rsync` : `index.html` remplacé, `assets/` synchronisé (les anciens fichiers sont supprimés) |
| Backend | Glisser `dist/` et choisir « Remplacer » | `rsync` : fichiers de `dist/` remplacés, rien n'est supprimé |
| Redémarrage | `pm2 list`, `pm2 flush`, `pm2 restart app`, `pm2 logs` | Idem, automatiquement, avec les 40 dernières lignes de logs |

Le script demande une confirmation avant toute modification sur le serveur. Les droits d'accès des fichiers du serveur sont conservés.

## Chemins et serveurs

| | Valeur |
|---|---|
| Utilisateur | `dcartmap` |
| Serveur de fichiers | `user01.huma-num.fr` |
| Serveur Node (pm2) | `wcluster-app-a.huma-num.fr` (joint en passant par `user01`) |
| Frontend | `/sites/dcartmap/www/app/frontend` |
| Backend | `/sites/dcartmap/www/app/backend` |
| Application pm2 | `app` |

## Options

| Commande | Effet |
|---|---|
| `DRY_RUN=1 scripts/deploy.sh` | Essai à blanc : build et liste de ce qui serait envoyé, sans rien modifier ni redémarrer |
| `SKIP_BUILD=1 scripts/deploy.sh` | Déploie les dossiers `dist/` déjà construits, sans refaire les builds |
| `REMOTE_FRONTEND=… REMOTE_BACKEND=… scripts/deploy.sh` | Utilise d'autres dossiers sur le serveur |

Lire la sortie d'un essai à blanc :

- `<f+++++++` : nouveau fichier envoyé
- `<f.st....` : fichier modifié
- `<f..t....` : fichier identique, seule la date change
- `*deleting` : ancien fichier supprimé (dans `assets/` uniquement)

## Messages normaux

- `WARNING: connection is not using a post-quantum key exchange algorithm` : avertissement du serveur Huma-Num, sans incidence.
- `Deprecation Warning [legacy-js-api]` pendant le build du frontend : avertissement de Sass, sans incidence.
- `In-memory PM2 is out-of-date, do: pm2 update` : pm2 tourne encore avec une ancienne version. Ça ne bloque rien. `pm2 update` relance tous les processus, à ne faire qu'en cas de problème.

## En cas de problème

- **`Dossier … introuvable`** : les chemins sur le serveur ont changé. Vérifier dans FileZilla et relancer avec `REMOTE_FRONTEND` / `REMOTE_BACKEND`.
- **`Permission denied` à la connexion** : mot de passe incorrect. Relancer le script.
- **`app` n'est pas `online` après le redémarrage** : se connecter à la main pour lire les logs complets :

  ```bash
  ssh dcartmap@user01.huma-num.fr
  ssh dcartmap@wcluster-app-a.huma-num.fr
  pm2 logs app --lines 100
  ```

- **Revenir à la version précédente** : faire un `git checkout` du commit précédent, puis relancer `scripts/deploy.sh`.

La procédure manuelle (FileZilla et `ssh`) reste possible si le script ne fonctionne pas.
