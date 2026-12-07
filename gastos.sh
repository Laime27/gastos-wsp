#!/usr/bin/env bash
# Control de gastos-wsp con Docker. Uso: ./gastos.sh <comando> [servicios...]
# Servicios: back, front, bot, db  (sin servicio = todos)
set -euo pipefail
cd "$(dirname "$0")"

dc() { docker compose "$@"; }

# Traduce nombres amigables a los nombres del compose
services() {
  local out=()
  for s in "$@"; do
    case "$s" in
      front|web) out+=(web) ;;
      back|api) out+=(back) ;;
      bot|wsp) out+=(bot) ;;
      db|mysql) out+=(mysql) ;;
      *) echo "Servicio desconocido: $s (usa back, front, bot o db)" >&2; exit 1 ;;
    esac
  done
  echo "${out[@]:-}"
}

typeorm() {
  dc run --rm back node ./node_modules/typeorm/cli.js -d dist/database/data-source.js "$@"
}

require_env() {
  [ -f .env ] || { echo "Falta .env: copia .env.example a .env y rellénalo." >&2; exit 1; }
}

cmd="${1:-help}"; shift || true

# Valida los servicios antes de ejecutar nada (si uno no existe, se aborta aquí)
case "$cmd" in
  up|on|stop|start|restart|build|logs) SVC=$(services "$@") ;;
  shell) SVC=$(services "${1:-back}") ;;
  *) SVC="" ;;
esac

case "$cmd" in
  up|on)       require_env; dc up -d --build $SVC; dc ps ;;
  down|off)    dc down ;;
  stop)        dc stop $SVC ;;
  start)       dc start $SVC ;;
  restart)     dc restart $SVC ;;
  build)       require_env; dc up -d --build --force-recreate $SVC ;;
  update)      require_env; git pull; dc up -d --build; dc image prune -f ;;
  status|ps)   dc ps ;;
  logs)        dc logs -f --tail 100 $SVC ;;
  qr)          dc logs -f --tail 60 bot ;;

  migrate)         typeorm migration:run ;;
  migrate:revert)  typeorm migration:revert ;;
  migrate:show)    typeorm migration:show ;;

  db)          dc exec mysql sh -c 'mysql -u "$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE"' ;;
  backup)
    mkdir -p backups
    file="backups/gastos_$(date +%Y%m%d_%H%M%S).sql"
    dc exec -T mysql sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction "$MYSQL_DATABASE"' > "$file"
    echo "Backup guardado en $file" ;;
  restore)
    file="${1:?Uso: ./gastos.sh restore backups/archivo.sql}"
    dc exec -T mysql sh -c 'mysql -u root -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < "$file"
    echo "Restaurado desde $file" ;;
  shell)       dc exec "$SVC" sh ;;

  wsp:reset)
    read -r -p "Esto desvincula WhatsApp y pedirá un QR nuevo. ¿Seguro? (s/N) " ok
    [ "$ok" = "s" ] || exit 0
    dc stop bot; dc rm -f bot
    docker volume rm gastos-wsp_bot_auth
    dc up -d bot; dc logs -f --tail 60 bot ;;

  *)
    cat <<'EOF'
Uso: ./gastos.sh <comando> [servicios]     servicios: back, front, bot, db (vacío = todos)

  up [svc]          Construye y levanta (ej: ./gastos.sh up  |  ./gastos.sh up bot)
  down              Apaga todo (los datos se conservan)
  stop|start|restart [svc]
  build [svc]       Reconstruye y recrea (tras cambiar código)
  update            git pull + reconstruye todo (para el servidor)
  status            Estado de los contenedores
  logs [svc]        Ver logs en vivo
  qr                Ver el QR / logs del bot de WhatsApp
  migrate           Ejecuta migraciones pendientes
  migrate:revert    Revierte la última migración
  migrate:show      Lista migraciones y su estado
  db                Consola MySQL
  backup            Respaldo de la BD en backups/
  restore <file>    Restaura un respaldo
  shell [svc]       Terminal dentro de un contenedor
  wsp:reset         Desvincula WhatsApp y genera QR nuevo
EOF
    ;;
esac
