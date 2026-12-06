# Endpoints REST

Base: `http://localhost:3000/api/v1`. Todos los endpoints privados usan `Authorization: Bearer ACCESS_TOKEN`. `*`: cualquier perfil activo; `-`: JWT válido, incluso sin perfil. Listados: `?limit=50&offset=0`. Los cuerpos están definidos en src/dtos.

| Método | Ruta | Rol | DTO |
|---|---|---|---|
| POST | /api/v1/auth/registro | public | credentialsDto |
| POST | /api/v1/auth/login | public | credentialsDto |
| POST | /api/v1/auth/refresh | public | refreshDto |
| POST | /api/v1/auth/perfil | - | profileDto |
| GET | /api/v1/auth/me | - | empty |
| PATCH | /api/v1/auth/contacto | * | contactDto |
| GET | /api/v1/productos | * | PAGE |
| POST | /api/v1/productos | ADMIN | productoDto |
| GET | /api/v1/empresas | COMPRADOR ADMIN | PAGE |
| POST | /api/v1/empresas | COMPRADOR | empresaDto |
| POST | /api/v1/empresas/:id/aprobar | ADMIN | empty |
| GET | /api/v1/transportistas | TRANSPORTISTA ADMIN | PAGE |
| POST | /api/v1/transportistas | TRANSPORTISTA | transportistaDto |
| POST | /api/v1/transportistas/:id/aprobar | ADMIN | empty |
| GET | /api/v1/vehiculos | TRANSPORTISTA ADMIN | PAGE |
| POST | /api/v1/vehiculos | TRANSPORTISTA | vehiculoDto |
| POST | /api/v1/vehiculos/:id/aprobar | ADMIN | empty |
| GET | /api/v1/vehiculos/:id/disponibilidad | TRANSPORTISTA ADMIN | IDPAGE |
| POST | /api/v1/vehiculos/:id/disponibilidad | TRANSPORTISTA | disponibilidadDto |
| GET | /api/v1/ofertas | PRODUCTOR ADMIN | PAGE |
| POST | /api/v1/ofertas | PRODUCTOR | ofertaDto |
| PATCH | /api/v1/ofertas/:id | PRODUCTOR | updateOfertaDto |
| POST | /api/v1/ofertas/:id/cancelar | PRODUCTOR ADMIN | empty |
| GET | /api/v1/demandas | COMPRADOR ADMIN | PAGE |
| POST | /api/v1/demandas | COMPRADOR | demandaDto |
| POST | /api/v1/demandas/:id/cancelar | COMPRADOR ADMIN | empty |
| GET | /api/v1/coincidencias | PRODUCTOR COMPRADOR ADMIN | PAGE |
| POST | /api/v1/coincidencias/generar | ADMIN | matchingDto |
| POST | /api/v1/coincidencias/:id/aceptar | PRODUCTOR COMPRADOR | empty |
| POST | /api/v1/coincidencias/:id/rechazar | PRODUCTOR COMPRADOR ADMIN | empty |
| GET | /api/v1/pedidos | PRODUCTOR COMPRADOR ADMIN | PAGE |
| POST | /api/v1/pedidos/:id/cancelar | PRODUCTOR COMPRADOR ADMIN | empty |
| PATCH | /api/v1/pedidos/:id/costo-individual | PRODUCTOR ADMIN | ahorroDto |
| GET | /api/v1/ahorros | PRODUCTOR COMPRADOR ADMIN | PAGE |
| GET | /api/v1/viajes | * | PAGE |
| GET | /api/v1/viajes/:id | * | empty |
| POST | /api/v1/viajes | ADMIN | viajeDto |
| POST | /api/v1/viajes/:id/cargas | ADMIN | asignarDto |
| POST | /api/v1/viajes/:id/consolidar | ADMIN | empty |
| POST | /api/v1/viajes/:id/programar | ADMIN | programarDto |
| POST | /api/v1/viajes/:id/estado | ADMIN | estadoViajeDto |
| POST | /api/v1/cargas/:id/recojo | TRANSPORTISTA ADMIN | empty |
| GET | /api/v1/notificaciones | * | PAGE |
| GET | /api/v1/notificaciones/no-leidas | * | empty |
| POST | /api/v1/notificaciones/leer-todas | * | empty |
| POST | /api/v1/notificaciones/:id/leer | * | empty |
| GET | /api/v1/notificaciones/preferencias | * | empty |
| PUT | /api/v1/notificaciones/preferencias | * | preferencesDto |
| GET | /api/v1/recordatorios | * | PAGE |
| POST | /api/v1/recordatorios | * | recordatorioDto |
| DELETE | /api/v1/recordatorios/:id | * | empty |
| GET | /api/v1/recordatorios/recurrentes | * | PAGE |
| POST | /api/v1/recordatorios/recurrentes | * | recurrenteDto |
| DELETE | /api/v1/recordatorios/recurrentes/:id | * | empty |
| GET | /api/v1/admin/notificaciones/resumen | ADMIN | empty |
| GET | /api/v1/admin/notificaciones/fallidas | ADMIN | PAGE |
| POST | /api/v1/ia/interpretar | * | interpretarDto |
| GET | /api/v1/ia/interpretaciones | * | PAGE |
| POST | /api/v1/ia/interpretaciones/:id/rechazar | * | empty |
| GET | /api/v1/recomendaciones | * | PAGE |
| POST | /api/v1/recomendaciones/generar | ADMIN | recomendacionDto |
| POST | /api/v1/recomendaciones/:id/publicar | ADMIN | empty |
| GET | /api/v1/estadisticas/mercado | * | PAGE |
| GET | /api/v1/estadisticas/ventas | * | PAGE |
| GET | /api/v1/estadisticas/demanda | * | PAGE |
| GET | /api/v1/dashboard | * | empty |
