# Despliegue (Hostinger VPS + Docker)

> Necesitas un **VPS** de Hostinger (el hosting compartido no corre Docker).
> Al crearlo elige la plantilla **Ubuntu 24.04 with Docker**.

## Primera vez

```bash
ssh root@IP_DEL_VPS
git clone https://github.com/TU_USUARIO/gastos-wsp.git
cd gastos-wsp
cp .env.example .env
nano .env            # rellena claves (openssl rand -hex 32 para JWT_SECRET y BOT_API_KEY)
chmod +x gastos.sh
./gastos.sh up       # construye y levanta todo
./gastos.sh qr       # escanea el QR con WhatsApp (solo la primera vez)
```

- Con dominio: crea un registro **A** apuntando a la IP del VPS y pon `DOMAIN=midominio.com` en `.env`. Caddy saca HTTPS solo.
- Sin dominio: deja `DOMAIN=:80` y entra por `http://IP_DEL_VPS`.
- Abre en el firewall del VPS solo los puertos 22, 80 y 443.

## Actualizar

```bash
cd gastos-wsp
./gastos.sh update   # git pull + reconstruye
```

Las migraciones se aplican solas cuando arranca el back.

## Comandos (`./gastos.sh`)

Servicios: `back`, `front`, `bot`, `db`. Sin servicio = todos. En Windows úsalo desde **Git Bash**.

| Comando | Qué hace |
|---|---|
| `./gastos.sh up [svc]` | Construye y levanta |
| `./gastos.sh down` | Apaga todo (los datos se conservan) |
| `./gastos.sh stop / start / restart [svc]` | Ej: `./gastos.sh stop bot` |
| `./gastos.sh build [svc]` | Reconstruye tras cambiar código |
| `./gastos.sh update` | `git pull` + reconstruye (servidor) |
| `./gastos.sh status` | Estado de los contenedores |
| `./gastos.sh logs [svc]` | Logs en vivo |
| `./gastos.sh qr` | QR / logs del bot |
| `./gastos.sh migrate` / `migrate:revert` / `migrate:show` | Migraciones (también corren solas al arrancar el back) |
| `./gastos.sh db` | Consola MySQL |
| `./gastos.sh backup` / `restore <archivo>` | Respaldo en `backups/` |
| `./gastos.sh shell [svc]` | Terminal dentro de un contenedor |
| `./gastos.sh wsp:reset` | Desvincula WhatsApp y pide QR nuevo |

## Datos

Datos persistentes (volúmenes Docker): `mysql_data` (base de datos), `bot_auth` (sesión de WhatsApp), `caddy_data` (certificados).
**No ejecutes `docker compose down -v`**: borra esos volúmenes.
