# KuskaCarga AI | Backend v3.0

API REST para comercialización y consolidación logística de productores de Apurímac. Monolito modular, arquitectura N capas + MVC (React es la vista externa), DTO, Repository, Service y Model. Node.js 22+, Express 4, TypeScript, Sequelize 6, PostgreSQL de Supabase. La base de datos es **el esquema privado kuskacarga de 21 tablas que ya diseñamos**; no se crea otro esquema al iniciar Node.

## 1. Instalar en Windows (PowerShell)

1. Descomprime el ZIP y abre `KuskaCarga-backend` en VS Code (File > Open Folder).
2. Instala Node.js LTS (22 o superior), comprueba `node -v`, `npm -v`.
3. En Supabase SQL Editor ejecuta `database/verificar_instalacion.sql`. Si el esquema ya existe, **no vuelvas a ejecutar el SQL de instalación**. Si falta estructura, revisa los resultados antes de modificar nada; no borres tus datos. `database/kuskacarga_supabase.sql` es la copia original para instalaciones nuevas.
4. En PowerShell, dentro de la carpeta:

```powershell
npm install
Copy-Item .env.example .env
```

5. Edita `.env` con tus datos (nunca compartas claves ni contraseña):
   - `SUPABASE_URL`: Project URL, por ejemplo `https://TU-PROYECTO.supabase.co`.
   - `SUPABASE_PUBLISHABLE_KEY`: clave publishable (o anon heredada) en el panel del proyecto, no la service role. Solo se usa para Supabase Auth.
   - `DATABASE_URL`: en Supabase, botón **Connect > Session pooler**; copia la URI PostgreSQL, reemplaza `[YOUR-PASSWORD]` por la contraseña de base de datos. Codifica caracteres especiales de contraseña como `%40` para `@`. Usa conexión directa si tienes IPv6 y corresponde. No uses la URL HTTPS en este campo. El usuario suele tener formato `postgres.<project-ref>` en el pooler. No deshabilites TLS: si hay error de CA, obtén el certificado correcto y configura `DATABASE_CA_FILE` con su ruta.
   - `CORS_ORIGINS`: URL de tu frontend, separa varios orígenes por coma.
   - Deja `AI_ENABLED=false` y `WHATSAPP_ENABLED=false` durante la primera prueba.
6. Verifica la conexión y compila:

```powershell
npm run check:db
npm run typecheck
npm test
npm run dev
```

Abre `http://localhost:3000/health` y `http://localhost:3000/ready`. El segundo verifica acceso a la estructura PostgreSQL. En otra terminal de la misma carpeta:

```powershell
npm run worker:dev
```

El worker genera coincidencias cada 5 minutos (configurable), materializa recordatorios y procesa WhatsApp si está habilitado. La API y el worker son procesos independientes. Sin worker, se pueden crear coincidencias manualmente por el administrador y los avisos en app generados por SQL siguen disponibles; los recordatorios recurrentes y WhatsApp no avanzan.

## 2. Administrador y autenticación

Crea el primer administrador desde Authentication > Users en Supabase. Edita y ejecuta `database/crear_admin.sql` con su correo. No uses un formulario de registro para dar rol ADMIN. Los demás roles son PRODUCTOR, COMPRADOR y TRANSPORTISTA.

React puede autenticarse directamente con `@supabase/supabase-js`, o usar `POST /api/v1/auth/registro`, `/auth/login`, `/auth/refresh`. Confirma el correo si Supabase lo exige. Para perfiles nuevos, manda `POST /api/v1/auth/perfil` con el access token y los datos personales. El ID viene del JWT verificado mediante `auth.getUser(token)`, nunca del body. Un usuario sin perfil solo accede a registro de perfil y `/auth/me`. `GET /api/v1/auth/me` devuelve roles y perfil. El frontend debe renovar tokens con Supabase; no almacenes credenciales de PostgreSQL en React.

La API devuelve `{ "data": ... }`; errores `{ "error": { "code": ..., "message": ..., "requestId": ... } }`. Los valores NUMERIC de PostgreSQL pueden llegar como cadenas para no perder precisión. Las fechas llevan offset explícito (hora Perú `-05:00`). Los listados aceptan `limit` (1–100) y `offset`.

## 3. Organización del código

```text
src/
  config/          conexión Sequelize, Supabase Auth, variables de entorno
  routes/          endpoints y autorización por rol
  controllers/     recepción HTTP, validación DTO, respuesta
  dtos/            esquemas Zod de entrada, contratos de salida
  services/        reglas de negocio y orquestación
  repositories/    acceso parametrizado a PostgreSQL y funciones SQL
  models/          21 modelos Sequelize alineados al esquema original
  algorithms/      matching y consolidación de cargas
  integrations/    OpenAI y WhatsApp Cloud API
  middlewares/     autenticación, autorización, rate limiting, errores
  jobs/            worker independiente y verificación DB
  utils/           tipos y errores comunes
  app.ts           configuración Express
  server.ts        arranque y cierre ordenado
```

La capa de repositorio utiliza modelos Sequelize para inserciones y SQL parametrizado para consultas/vistas y funciones transaccionales. No se usa `sequelize.sync()` ni se cambian tablas automáticamente. Las funciones SQL preservan stock, capacidad y transiciones; los servicios llaman al bloqueo transaccional compartido para operaciones coordinadas. Los controladores reutilizan validadores, sin SQL ni lógica de negocio directa. Los módulos de negocio están agrupados en auth, catálogo, comercial, viaje, notificación, IA y estadística.

## 4. Flujo de demostración

Consulta `docs/FLUJO_MVP.md` para los JSON y pasos exactos, `docs/ENDPOINTS.md` para los endpoints. La prueba requiere cuatro cuentas Auth separadas y datos de demostración que tú crees (no hay usuarios falsos ni credenciales preinstaladas).

- Productor publica producto, kg, precio por kg, ubicación; no puede definir fecha de recojo. Puede declarar límite de conservación.
- Comprador registra empresa, admin aprueba, comprador publica demanda.
- Worker o admin generan coincidencias; ambas partes aceptan, recién entonces se reserva un pedido.
- Transportista registra DNI, licencia, vehículo y disponibilidad; admin aprueba perfil y vehículo.
- Admin crea viaje para una empresa y un distrito. Agrega pedidos compatibles manualmente o usa consolidación automática. El algoritmo elige una combinación de pedidos completos, buscando maximizar peso sin exceder capacidad; es una heurística acotada, no garantiza óptimo global. Debe comprobarse volumen físico.
- Al alcanzar 100%, SQL avisa al administrador y transportista. Admin verifica espacio, programa fecha con mínimo siete días, disponibilidad del vehículo y plazos. No hay salida automática el mismo día.
- SQL genera avisos inmediatos y recordatorios para participantes y admin. Worker envía WhatsApp con opt-in. Admin inicia viaje; transportista confirma recogidas; admin completa tras confirmar todos los recojos.
- Solo pedidos entregados cuentan como venta. Estadísticas y recomendaciones de mercado basadas en datos agregados; no se inventan ventas.

## 5. IA y WhatsApp

IA: configura `OPENAI_API_KEY`, `OPENAI_MODEL` con un modelo disponible en tu cuenta compatible con JSON mode y `AI_ENABLED=true`. API de OpenAI es un servicio separado que requiere credenciales y puede generar cargos. `POST /ia/interpretar` devuelve una sugerencia guardada; el usuario confirma campos mediante formulario y crea oferta/demanda con `interpretacion_id`. No se ejecutan acciones comerciales automáticamente por texto. Para recordatorios, confirma el resultado mediante `POST /recordatorios`. `POST /recomendaciones/generar` crea borrador con indicadores de PostgreSQL; ADMIN revisa y publica explícitamente.

WhatsApp: requiere cuenta Meta Business, número emisor, token, plantilla aprobada, consentimiento y webhook HTTPS. Configura `WHATSAPP_*` y `WHATSAPP_ENABLED=true`. Plantilla de ejemplo `kuskacarga_aviso` con dos parámetros body, título y mensaje, sujeta a aprobación Meta; sustituye el nombre/idioma por el aprobado. No uses mensajes libres fuera de la ventana permitida. Configura el webhook `/webhooks/whatsapp` y suscribe `messages`; el código comprueba HMAC de la solicitud y procesa confirmaciones. El worker reintenta HTTP 429; ante timeout o resultado ambiguo deja fallo para revisión, no duplica automáticamente. Las notificaciones de app funcionan sin integración externa. El número declarado no está verificado por OTP en este MVP; verifica titularidad y consentimiento fuera de la plataforma antes de activar envíos reales. Antes de producción usa plantillas específicas por evento si Meta no acepta la plantilla genérica. El SQL garantiza fecha programada, no entrega efectiva del mensaje; admin debe revisar avisos fallidos y reprogramar si no se logra anticipación.

## 6. Despliegue

`npm run build` y `npm start` para API, `npm run worker` para trabajador. Alternativa `docker compose up --build -d` levanta dos servicios; no levanta PostgreSQL local. Si usas certificado CA personalizado, monta el archivo dentro de los contenedores. Railway/Render/AWS: configurar un servicio web y un worker que no duerma; variables privadas. Ajustar CORS, configuración de proxy y límites de conexiones al plan Supabase. `.github/workflows/ci.yml` ejecuta typecheck, pruebas y build en push/PR.

## 7. Seguridad y límites

- Esquema privado y RLS sin acceso directo a clientes. El backend es el único acceso y verifica JWT, rol y propiedad de recursos. SQL parametrizado, Zod estricto, Helmet y rate limiting básico. Nunca exponer DB_URL, OpenAI key ni token WhatsApp. Para producción usa rol DB dedicado con privilegios mínimos; el propietario de DB tiene acceso amplio. Rate limiter en memoria para MVP (almacén compartido y proxy confiable en producción).
- El SQL mantiene un comprador por viaje, misma zona de recojo y grupo de compatibilidad, 100% de peso, sin pagos ni entregas parciales ni rutas GPS. Costos de transporte separados del precio del producto; ahorro estimado no significa pago real. No se ofrece edición de capacidad de vehículos o stock reservado; publicar nueva oferta o cancelar sin reservas. La disponibilidad se añade por intervalos. Frecuencia de demanda es informativa; el comprador crea la siguiente demanda. Propuestas vencen tras 72 horas por worker y una propuesta rechazada no se genera automáticamente de nuevo para el mismo par.
- Para garantizar privacidad, DNI se devuelve solo al transportista titular o admin. Los productores ven sus propias cargas, los compradores las de su empresa, los transportistas las del vehículo asignado. Administradores deben limitar acceso a información personal y aplicar políticas de retención.
- No hay pasarela de pago ni frontend en este ZIP. No se implementa OTP de WhatsApp, revocación administrativa de perfiles, rutas GPS, conciliación de entrega parcial ni optimización global de flota.
- El paquete incluye pruebas unitarias para algoritmos/DTO y pasos de integración. En el entorno de creación no se pudo descargar dependencias npm (DNS/red) ni conectar al Supabase del usuario; ver `docs/VALIDACION.md` para el alcance verificado. Ejecuta npm install, typecheck, tests y flujo completo en tu entorno antes de presentar el MVP como funcional en producción. Genera y conserva package-lock.json con npm install; después podrás usar npm ci.

Referencias oficiales: https://supabase.com/docs/reference/javascript/auth-getuser · https://sequelize.org/docs/v6/core-concepts/raw-queries/ · https://sequelize.org/docs/v6/other-topics/transactions/ · https://supabase.com/docs/guides/platform/ssl-enforcement
