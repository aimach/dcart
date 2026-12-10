#!/usr/bin/env bash
# Déploiement DCART sur Huma-Num.
#
# Aucune clé SSH ni ~/.ssh/config nécessaire : le script ouvre une connexion SSH partagée
# au début et ssh te demande le mot de passe directement dans le terminal
# (2 fois : user01 puis wcluster-app-a). Toutes les étapes suivantes réutilisent ces
# connexions, sans redemander le mot de passe. Le mot de passe n'est jamais stocké.
#
# Usage :
#   scripts/deploy.sh            # build + upload + restart (demande confirmation)
#   DRY_RUN=1 scripts/deploy.sh  # build + montre ce qui serait envoyé, sans rien changer
#   SKIP_BUILD=1 scripts/deploy.sh
#
# Chemins distants modifiables via REMOTE_FRONTEND / REMOTE_BACKEND.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SSH_USER="${SSH_USER:-dcartmap}"
GW="${SSH_USER}@${GW_HOST:-user01.huma-num.fr}"
APP="${SSH_USER}@${APP_HOST:-wcluster-app-a.huma-num.fr}"
REMOTE_FRONTEND="${REMOTE_FRONTEND:-/sites/dcartmap/www/app/frontend}"
REMOTE_BACKEND="${REMOTE_BACKEND:-/sites/dcartmap/www/app/backend}"
PM2_APP="${PM2_APP:-app}"

step() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }

# --- Connexions SSH partagées (mot de passe saisi une seule fois par serveur) ---
CTL_DIR="$(mktemp -d /tmp/dcart-ssh.XXXXXX)"
SSH_MUX=(-o ControlMaster=auto -o "ControlPath=$CTL_DIR/%C" -o ControlPersist=yes)
SSH_GW=(ssh "${SSH_MUX[@]}")
# Dans ProxyCommand, ssh n'accepte que %h/%p/%r/%n : %C doit être échappé en %%C.
PROXY_MUX="-o ControlMaster=auto -o ControlPath=$CTL_DIR/%%C -o ControlPersist=yes"
SSH_APP=(ssh "${SSH_MUX[@]}" -o "ProxyCommand=ssh $PROXY_MUX -W %h:%p $GW")

cleanup() {
  ssh -o "ControlPath=$CTL_DIR/%C" -O exit "$APP" 2>/dev/null || true
  ssh -o "ControlPath=$CTL_DIR/%C" -O exit "$GW" 2>/dev/null || true
  rm -rf "$CTL_DIR"
}
trap cleanup EXIT

step "Connexion à $GW (mot de passe demandé)"
"${SSH_GW[@]}" "$GW" true
step "Connexion à $APP (mot de passe demandé)"
"${SSH_APP[@]}" "$APP" true

step "Vérification des dossiers distants"
"${SSH_GW[@]}" "$GW" "test -d '$REMOTE_FRONTEND' && test -d '$REMOTE_BACKEND'" || {
  echo "Dossier '$REMOTE_FRONTEND' ou '$REMOTE_BACKEND' introuvable sur $GW (home : $("${SSH_GW[@]}" "$GW" pwd))."
  echo "Contenu du home :"; "${SSH_GW[@]}" "$GW" "ls -la"
  echo "Relance avec REMOTE_FRONTEND=... REMOTE_BACKEND=... (chemins vus dans FileZilla)."
  exit 1
}

RSYNC_OPTS=(-az --no-perms --itemize-changes -e "ssh ${SSH_MUX[*]}")
if [[ "${DRY_RUN:-0}" == "1" ]]; then
  RSYNC_OPTS+=(--dry-run)
  echo ">> Mode DRY_RUN : aucun fichier ne sera modifié sur le serveur."
fi

if [[ "${SKIP_BUILD:-0}" != "1" ]]; then
  step "Build du frontend"
  (cd "$ROOT/frontend" && npm run build)

  step "Build du backend (tsc uniquement, le serveur n'est pas lancé)"
  (cd "$ROOT/backend" && npx tsc)
fi

[[ -f "$ROOT/frontend/dist/index.html" ]] || { echo "frontend/dist/index.html introuvable"; exit 1; }
[[ -d "$ROOT/backend/dist" ]] || { echo "backend/dist introuvable"; exit 1; }

if [[ "${DRY_RUN:-0}" != "1" ]]; then
  read -r -p $'\nDéployer en production sur Huma-Num ? [o/N] ' answer
  [[ "$answer" =~ ^[oOyY]$ ]] || { echo "Annulé."; exit 0; }
fi

step "Upload du frontend (index.html + assets/, anciens assets supprimés)"
rsync "${RSYNC_OPTS[@]}" "$ROOT/frontend/dist/index.html" "$GW:$REMOTE_FRONTEND/index.html"
rsync "${RSYNC_OPTS[@]}" --delete "$ROOT/frontend/dist/assets/" "$GW:$REMOTE_FRONTEND/assets/"

step "Upload du backend (dist/, fichiers remplacés)"
rsync "${RSYNC_OPTS[@]}" "$ROOT/backend/dist/" "$GW:$REMOTE_BACKEND/dist/"

if [[ "${DRY_RUN:-0}" == "1" ]]; then
  step "DRY_RUN : pas de redémarrage pm2."
  exit 0
fi

step "Redémarrage de l'application ($PM2_APP) sur $APP"
"${SSH_APP[@]}" "$APP" "bash -lc 'pm2 list && pm2 flush && pm2 restart $PM2_APP && sleep 5 && pm2 list && pm2 logs $PM2_APP --nostream --lines 40'"

step "Déploiement terminé."
