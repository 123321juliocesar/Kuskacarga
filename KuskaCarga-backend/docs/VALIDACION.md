# Verificación del paquete

- Se contrastaron las 21 entidades, 10 vistas y firmas de funciones SQL con `database/kuskacarga_supabase.sql` (copia del esquema v3 que recibió el usuario).
- Se revisó que el código no ejecute `sync`, no borre tablas y que los endpoints de administración exijan rol ADMIN. Las operaciones con reservas y viajes delegan a funciones SQL originales.
- TypeScript: transpilation/syntax check de los 81 archivos .ts sin errores de sintaxis. Esto **no equivale** a un typecheck completo.
- Pruebas ejecutadas localmente con Node 22: 5/5 pruebas de algoritmos pasaron (combinación exacta, volumen, gramos, capacidad nula y matching sin sobreasignación).
- Pruebas DTO incluidas (4) pero no ejecutadas: el entorno no pudo resolver registry.npmjs.org (EAI_AGAIN), por lo que no se instalaron dependencias externas. No se generó package-lock. Ejecuta `npm install`, `npm run typecheck`, `npm test`, `npm run build` en tu equipo. Tras validar, conserva el lockfile y cambia CI/Docker a npm ci.
- No se probó la API contra Supabase ni se ejecutaron OpenAI/WhatsApp: no hay credenciales ni acceso al servidor del usuario. No se afirma que la instalación del esquema del usuario esté completa. Ejecuta `npm run check:db` y la prueba manual de `FLUJO_MVP.md` antes de usar datos reales.
- Las decisiones no explícitas (72 horas de vigencia de propuestas, matching FIFO, consultas paginadas, IA opcional, worker independiente) se documentan en README.
