# Prueba manual de extremo a extremo (entorno de desarrollo)

Base `http://localhost:3000/api/v1`. Usa Postman, Thunder Client o VS Code REST Client. En todas las rutas privadas, header `Authorization: Bearer <access_token>` y `Content-Type: application/json`. Las respuestas vienen dentro de `data`. No compartas tokens en capturas. Sustituye UUIDs de ejemplo por IDs de respuestas reales. Crea cuentas distintas con correo confirmado y contraseñas seguras. Los datos de productos y valores son demostrativos.

## 1. Registro y roles

`POST /auth/registro` y `POST /auth/login` con `{"email":"tu-correo-de-prueba","password":"tu-password-seguro"}`. Si no hay sesión en registro, confirma el correo. Copia `data.session.access_token` del login. `POST /auth/perfil` (token productor):

```json
{"nombres":"Ana","apellidos":"Prueba","rol":"PRODUCTOR","whatsapp_opt_in":false}
```

Repite con roles COMPRADOR y TRANSPORTISTA. El admin se crea por `database/crear_admin.sql`, nunca por este endpoint. `GET /auth/me` verifica cada rol.

## 2. Catálogo, empresa y demanda

`GET /productos`: copia id de Papa. Comprador `POST /empresas`:

```json
{"razon_social":"Restaurante demo","tipo":"restaurante","ubicacion":{"provincia":"Abancay","distrito":"Abancay","direccion":"Punto de entrega de prueba"}}
```

ADMIN `POST /empresas/{id}/aprobar` con `{}`. Comprador `POST /demandas`:

```json
{"empresa_id":"UUID_EMPRESA","producto_id":"UUID_PAPA","peso_kg":1000,"precio_max_kg_pen":2.5,"frecuencia":"unica"}
```

## 3. Oferta y pedido

Productor `POST /ofertas`:

```json
{"producto_id":"UUID_PAPA","ubicacion":{"provincia":"Abancay","distrito":"Curahuasi","direccion":"Punto de recojo demo"},"peso_kg":1000,"precio_kg_pen":2,"volumen_m3":2}
```

En una demostración más realista usa dos productores de 500 kg cada uno, misma zona. No se envía fecha de recojo. ADMIN `POST /coincidencias/generar` con `{"limite":30}` (o esperar al worker). Ambas partes consultan `GET /coincidencias` y cada una hace `POST /coincidencias/{id}/aceptar` con `{}`. La primera respuesta puede ser `pedido_id:null`; después de la segunda se crea el pedido. `GET /pedidos` para comprobarlo.

## 4. Vehículo y disponibilidad

Transportista `POST /transportistas` con `{"dni":"12345678","licencia":"LICENCIA-DEMO"}` (dato ficticio para ambiente de prueba, no usar DNI ajenos). `POST /vehiculos` con:

```json
{"placa":"DEMO-001","tipo":"Camioneta","capacidad_kg":1000,"capacidad_m3":4,"refrigerado":false}
```

ADMIN `POST /transportistas/{usuario_id}/aprobar`, luego `POST /vehiculos/{id}/aprobar`. Transportista `POST /vehiculos/{id}/disponibilidad`: cuerpo `{"desde":"ISO_FECHA","hasta":"ISO_FECHA"}`. Escoge un intervalo futuro que cubra la salida y llegada. Usa una fecha al menos ocho días después del momento de la prueba, para cumplir siete días incluso con retrasos.

## 5. Consolidación y viaje

ADMIN `POST /viajes`:

```json
{"vehiculo_id":"UUID_VEHICULO","empresa_id":"UUID_EMPRESA","zona_id":"UUID_UBICACION_DE_OFERTA","modo_carga":"ambiente","grupo_compatibilidad":"alimentos_secos"}
```

El `zona_id` aparece como `ubicacion_id` en `GET /ofertas`. El grupo debe coincidir con catálogo. `POST /viajes/{id}/consolidar` con `{}` asigna pedidos compatibles usando el algoritmo, o `POST /viajes/{id}/cargas` con `{"pedido_id":"UUID_PEDIDO"}`. `GET /viajes/{id}` muestra `ocupacion_pct`, `peso_reservado_kg`, `peso_libre_kg`, `listo_para_revision`, cargas y eventos.

ADMIN `POST /viajes/{id}/programar`:

```json
{"salida":"ISO_FECHA_8_DIAS_DESPUES","llegada":"ISO_FECHA_MISMO_DIA_MAS_TARDE","espacio_verificado":true,"costo_transporte_pen":360}
```

Ejemplo de formato: `2027-01-15T08:00:00-05:00` (elige fecha futura válida al probar). Debe cumplir disponibilidad, 100% capacidad y plazos de conservación/compra. Todos los actores consultan `GET /notificaciones`. Los recordatorios futuros aparecen cuando llega la fecha. No manipular reloj/estados de un proyecto real para demostrar una entrega. En la fecha programada, ADMIN `POST /viajes/{id}/estado` `{"estado":"en_ruta"}`. Transportista `POST /cargas/{id}/recojo` por cada carga. ADMIN cambia viaje a `{"estado":"completado"}`. `GET /estadisticas/mercado` refleja ventas entregadas.

## 6. Recordatorios y ahorro

Cualquier perfil `POST /recordatorios` con `{"titulo":"Preparar sacos","mensaje":"Dejar lista la carga","fecha":"ISO_FECHA_FUTURA","idempotencia":"UUID_GENERADO_POR_CLIENTE"}`. `POST /recordatorios/recurrentes` con `{"titulo":"Revisar inventario","mensaje":"Contar existencias","frecuencia":"semanal","proxima_en":"ISO_FECHA_FUTURA"}`. Worker materializa avisos. `GET /notificaciones/no-leidas` y `POST /notificaciones/{id}/leer` prueban la bandeja. Para ahorro, productor o admin `PATCH /pedidos/{id}/costo-individual` con `{"costo_individual_estimado_pen":500}` y `GET /ahorros` después de programar el viaje.

## 7. Pruebas negativas imprescindibles

- Token inválido -> 401; rol insuficiente -> 403; intentar registrarse ADMIN -> 400.
- Oferta con fecha_recojo, peso negativo o productor_id ajeno -> 400.
- Comprador de otra empresa intenta aceptar una coincidencia -> rechazo; consulta de listas no muestra datos ajenos.
- Aceptar más stock/demanda de lo disponible -> 409; doble asignación -> 409.
- Programar antes de 7 días, con vehículo incompleto o sin disponibilidad -> 409.
- Transportista ajeno intenta confirmar recojo -> rechazo; no se permite iniciar antes del horario.
- Usuario intenta leer/cancelar aviso de otro -> rechazo.
- Desactivar opt-in impide envío WhatsApp; cancelación de viaje invalida avisos futuros. Probar usando sandbox de Meta y números de prueba autorizados.
