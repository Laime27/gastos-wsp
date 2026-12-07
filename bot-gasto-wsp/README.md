# Gastos WSP — Bot de WhatsApp

Bot que registra gastos, ingresos y transferencias desde WhatsApp. Entiende mensajes libres con Gemini y guarda todo en la API (`back-gasto-wsp`), así que lo ves también en la web.

## Cómo funciona

1. Baileys conecta un WhatsApp escaneando un QR, igual que WhatsApp Web.
2. Llega un mensaje: el bot saca el número del remitente y llama a la API con `X-Bot-Key` y `X-User-Phone`. Si el número no existe en el sistema, no responde. Todo lo que crea queda con el `user_id` de ese usuario, porque la API lo saca del número.
3. `saldo`, `últimos`, `borrar` y `ayuda` se responden sin IA.
4. Cualquier otro texto va a Gemini junto con tus cuentas y categorías. Gemini solo devuelve un JSON (tipo, monto, cuenta, categoría, fecha); el bot es quien guarda.
5. Si la cuenta o la categoría no existe, el bot la crea. Si no nombras cuenta, usa la del último movimiento (o crea *Efectivo* si no tienes ninguna).
6. Si Gemini falla o se acaba la cuota gratis, el bot entiende el formato simple: `gasto 15.50 comida yape almuerzo`.

## Configuración

1. En el `.env` del **backend** pon `BOT_API_KEY` con una clave de al menos 32 caracteres y reinicia el backend. Puedes generarla con:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. Crea la API key gratis de Gemini en https://aistudio.google.com/apikey.
3. Copia `.env.example` a `.env` y completa los datos:

| Variable | Para qué sirve |
| --- | --- |
| `API_URL` | URL de la API, por defecto `http://localhost:3000/api` |
| `BOT_API_KEY` | La **misma** clave del backend |
| `GEMINI_API_KEYS` | Una o varias keys de Google AI Studio separadas por coma. Si una falla o llega a su límite, se usa la siguiente. Vacía = solo comandos y formato simple |
| `GEMINI_MODELS` | Modelos en orden de preferencia, por defecto `gemini-3.5-flash-lite,gemini-3.1-flash-lite`. Si uno está saturado o se retira, se usa el siguiente |
| `DEFAULT_COUNTRY_CODE` | Código de país, por defecto `51`. Permite registrar el teléfono sin él (`995305303`) |
| `BOT_TIMEZONE` | Zona horaria para "hoy" y "ayer", por defecto `America/Lima` |
| `AUTH_DIR` | Carpeta donde se guarda la sesión de WhatsApp |
| `ALLOWED_PHONES` | Opcional: números que puede atender, separados por coma (`51987654321`) |
| `SELF_CHAT` | `true` = también atiende el chat "Tú" (mensajes a ti mismo) del número conectado |
| `REPLY_UNREGISTERED` | `true` = responde a números no registrados pidiendo que se registren |
| `BOT_HTTP_HOST` / `BOT_HTTP_PORT` | Servidor interno de estado que consulta el backend, por defecto `127.0.0.1:3001` |

## Arrancar

```bash
npm install
npm run dev
```

Abre la web, entra a **Conectar bot** y escanea el QR desde WhatsApp > **Dispositivos vinculados** > **Vincular un dispositivo** (también aparece en la terminal). La web muestra si el bot está conectado, esperando el QR o apagado, y tiene un botón para desconectarlo. La sesión se guarda en `AUTH_DIR`, así que solo se escanea una vez. Si cierras la sesión desde el celular o desde la web, el bot borra la sesión guardada y muestra un QR nuevo.

### ¿Con qué número?

- **Número aparte (recomendado):** conecta un chip dedicado al bot y escríbele desde tu WhatsApp personal. Tu número personal debe estar registrado en la web.
- **Tu mismo número:** conecta tu WhatsApp, deja `SELF_CHAT=true` y escribe en el chat contigo mismo ("Tú"). Pon tu número en `ALLOWED_PHONES` para que el bot nunca responda a tus contactos.

Baileys no es oficial: WhatsApp puede bloquear el número si detecta un uso automatizado abusivo. Para uso personal el riesgo es bajo, pero existe.

## Ejemplos

- _gasté 5 soles ayer en comida_ → gasto de S/ 5.00, categoría Comida (la crea si no existe), fecha de ayer
- _pagué 8 de taxi con yape_
- _me pagaron 3500 de sueldo en el BCP_
- _retiré 200 del BCP_ → transferencia del BCP a Efectivo
- _saldo_, _últimos_, _borrar_, _ayuda_

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm run dev` | Arranca con recarga automática |
| `npm run build` y `npm start` | Compila a `dist/` y arranca en producción |
| `npm run test` | Pruebas (Vitest) |
| `npm run typecheck` / `npm run lint` | Tipos y Oxlint |
