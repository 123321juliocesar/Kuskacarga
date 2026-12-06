# KuskaCarga AI · Frontend 3.0

Interfaz responsive en español, React 18 + TypeScript + Vite, estilo minimalista verde, logo aportado por el usuario. Implementa la arquitectura Feature-Based con componentes compartidos, servicios HTTP, hooks y tipos. Consume el backend KuskaCarga AI v3.0 en `/api/v1`. No se conecta directamente a la base de datos ni necesita claves de Supabase en el navegador.

## Ejecutar en Windows / VS Code
1. Descomprime este ZIP. Abre la carpeta `KuskaCarga-frontend` en VS Code.
2. Usa Node.js 22 y ejecuta `npm install`.
3. `Copy-Item .env.example .env` (PowerShell). `VITE_API_URL=http://localhost:3000/api/v1` es la configuración predeterminada. Si despliegas la API, usa su URL HTTPS incluyendo `/api/v1`.
4. En una terminal aparte, levanta el backend que ya tienes: `npm run dev` y, para automatizaciones, `npm run worker:dev`. Comprueba `http://localhost:3000/health`. El backend debe permitir `http://localhost:5173` en `CORS_ORIGINS`.
5. En el frontend ejecuta `npm run dev` y abre http://localhost:5173.
6. `npm run typecheck` y `npm run build` comprueban tipos y crean `dist/`. `npm run preview` sirve la compilación.

## Ingreso y permisos
Registro/login usan el backend y Supabase Auth. Si el correo exige confirmación, revisa tu bandeja e inicia sesión después. La primera vez crea el perfil con PRODUCTOR, COMPRADOR o TRANSPORTISTA. El ADMIN se asigna con el script del backend, no desde la interfaz. La sesión vive en memoria (al recargar la página debes ingresar nuevamente); el cliente intenta renovar el token de acceso mediante `/auth/refresh`. Los permisos y la identidad siempre son validados por el servidor. No pongas secrets de PostgreSQL, OpenAI o WhatsApp en variables VITE_.

Todo acceso a los paneles requiere una cuenta autenticada. No se incluyen perfiles de prueba ni datos ficticios para los roles; usa las cuentas y registros reales de tu backend para probar cada actor.

## Organización
```
src/
  app/                Enrutamiento hash y navegación
  assets/             Logo y sistema de estilos responsive
  layouts/            Sidebar y barra superior
  features/
    auth/             Contexto, login, registro, creación de perfil
    dashboard/        Resumen, viajes, mercado y actividad
    catalogos/        Empresas, transportistas, vehículos, catálogo
    comercial/        Ofertas, demandas, propuestas, pedidos, ahorro
    viajes/           Consolidación, detalle, programación y recojo
    notificaciones/   Bandeja, preferencias, recordatorios, control admin
    mercado/          Estadísticas y recomendaciones
    asistente/        Interpretación y confirmación de datos de IA
    perfil/           Contacto y preferencias
  shared/
    api/              Cliente HTTP + autorización/refresh
    components/       Formularios, tablas, modal, estados de interfaz
    hooks/            Consultas y recarga
    types/            Contratos de sesión y filas
    utils/            Formatos y construcción de campos
```
Los servicios por feature encapsulan los endpoints; los formularios construyen los DTO de entrada conforme al código del backend. Se usa validación HTML y validación de servidor como autoridad final. Los listados consultan hasta 100 registros por endpoint y ofrecen paginación y búsqueda local sobre esa ventana (para producción: implementar paginación de servidor en UI). No incluye pagos ni GPS en vivo porque el backend no los ofrece.

## Prueba manual completa
- Crear las tres cuentas, perfiles y administrador según `docs/FLUJO_MVP.md` del backend.
- Admin: revisar catálogo; comprador: registrar empresa; admin: aprobar; comprador: publicar necesidad.
- Productor: publicar oferta sin fecha de recojo, indicando producto, kg, precio y ubicación. Si no tiene propuestas activas ni pedidos no cancelados, puede modificar la oferta publicada desde «Mis productos en venta». Si ya tiene coincidencias guardadas, puede cambiar sus condiciones, pero no sustituir el producto para conservar el historial. Admin: generar coincidencias; productor y comprador: aceptar cada propuesta; revisar pedidos.
- Transportista: registrar DNI/licencia y vehículo; admin: aprobar transportista y después vehículo; transportista: registrar intervalo de disponibilidad.
- Admin: crear viaje eligiendo vehículo, empresa, zona y grupo; consolidar y verificar el 100%; programar con mínimo 7 días, confirmar volumen/espacio. Revisa la bandeja de todos los participantes. Iniciar viaje solo al horario válido y registrar recojos; completar al finalizar.
- Cada rol: consultar notificaciones y configurar recordatorio individual o recurrente y consentimiento WhatsApp. El worker backend es necesario para WhatsApp y los recordatorios automáticos. La IA requiere `AI_ENABLED` y credenciales válidas en el backend. La aplicación permite registro manual aunque IA no esté disponible.

## Decisiones y validación
La compilación se valida con `npm run typecheck` y `npm run build`. No se modificó la base de datos ni el backend. El sistema de diseño usa CSS, no Tailwind, para reducir dependencias. Los selectores se alimentan de datos reales de la API. El registro de perfiles no permite elegir administrador. Las operaciones de logística se validan en el servidor, y no se envía fecha de recojo desde las ofertas. Las fechas de formularios se interpretan en UTC-5 (Perú). Si un registro es mayor que los primeros 100, la interfaz actual necesita paginación remota para seleccionarlo.

### Docker (opcional)
`docker build --build-arg VITE_API_URL=https://TU-API/api/v1 -t kuskacarga-frontend .` y `docker run --rm -p 5173:80 kuskacarga-frontend`. La URL de Vite se incluye al compilar. Configura CORS en el backend para el origen real del frontend.
