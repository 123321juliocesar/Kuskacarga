-- KUSKACARGA AI | instalación completa para Supabase | v3
-- Ejecutar una sola vez en SQL Editor de un proyecto Supabase nuevo.
-- No borra esquemas existentes. Si kuskacarga existe, la transacción aborta.
BEGIN;
CREATE SCHEMA kuskacarga;
SET LOCAL search_path = kuskacarga, pg_catalog;
-- Entidades principales

CREATE TABLE usuarios (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT, nombres text NOT NULL CHECK(btrim(nombres)<>''), apellidos text NOT NULL CHECK(btrim(apellidos)<>''),
 whatsapp varchar(16) UNIQUE CHECK (whatsapp ~ '^\+[1-9][0-9]{7,14}$'), whatsapp_opt_in boolean NOT NULL DEFAULT false,
 activo boolean NOT NULL DEFAULT true, creado_en timestamptz NOT NULL DEFAULT now(),
 CHECK (NOT whatsapp_opt_in OR whatsapp IS NOT NULL));
CREATE TABLE roles (codigo text PRIMARY KEY CHECK(codigo IN ('PRODUCTOR','COMPRADOR','TRANSPORTISTA','ADMIN')));
INSERT INTO roles VALUES ('PRODUCTOR'),('COMPRADOR'),('TRANSPORTISTA'),('ADMIN');
CREATE TABLE usuarios_roles (usuario_id uuid REFERENCES usuarios, rol text REFERENCES roles, PRIMARY KEY(usuario_id,rol));
CREATE TABLE ubicaciones (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), departamento text NOT NULL DEFAULT 'Apurímac', provincia text NOT NULL, distrito text NOT NULL, direccion text NOT NULL, latitud numeric(9,6), longitud numeric(9,6), CHECK ((latitud IS NULL)=(longitud IS NULL)), CHECK(latitud BETWEEN -90 AND 90), CHECK(longitud BETWEEN -180 AND 180));
CREATE TABLE empresas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), usuario_id uuid NOT NULL REFERENCES usuarios, razon_social text NOT NULL, ruc varchar(11) UNIQUE CHECK(ruc ~ '^[0-9]{11}$'), tipo text NOT NULL CHECK(tipo IN ('restaurante','fabrica','mercado','hotel','comerciante','otro')), ubicacion_id uuid NOT NULL REFERENCES ubicaciones, aprobada boolean NOT NULL DEFAULT false);
CREATE TABLE transportistas (usuario_id uuid PRIMARY KEY REFERENCES usuarios, dni varchar(8) NOT NULL UNIQUE CHECK(dni ~ '^[0-9]{8}$'), licencia text, aprobado boolean NOT NULL DEFAULT false);
CREATE TABLE vehiculos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), transportista_id uuid NOT NULL REFERENCES transportistas(usuario_id), placa text NOT NULL UNIQUE CHECK(placa=upper(btrim(placa))), tipo text NOT NULL, marca text, capacidad_kg numeric(12,3) NOT NULL CHECK(capacidad_kg>0), capacidad_m3 numeric(12,3) CHECK(capacidad_m3>0), refrigerado boolean NOT NULL DEFAULT false, aprobado boolean NOT NULL DEFAULT false, activo boolean NOT NULL DEFAULT true);
CREATE TABLE disponibilidad_vehiculos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), vehiculo_id uuid NOT NULL REFERENCES vehiculos, desde timestamptz NOT NULL, hasta timestamptz NOT NULL, CHECK(hasta>desde));
CREATE TABLE productos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL UNIQUE, categoria text NOT NULL, requiere_refrigeracion boolean NOT NULL DEFAULT false, grupo_compatibilidad text NOT NULL, activo boolean NOT NULL DEFAULT true);
CREATE TABLE ofertas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), productor_id uuid NOT NULL REFERENCES usuarios, producto_id uuid NOT NULL REFERENCES productos, ubicacion_id uuid NOT NULL REFERENCES ubicaciones, peso_kg numeric(12,3) NOT NULL CHECK(peso_kg>0), precio_kg_pen numeric(12,2) NOT NULL CHECK(precio_kg_pen>0), volumen_m3 numeric(12,3) CHECK(volumen_m3>0), disponible_hasta timestamptz, texto_original text, estado text NOT NULL DEFAULT 'publicada' CHECK(estado IN ('borrador','publicada','cancelada')), creado_en timestamptz NOT NULL DEFAULT now());
CREATE TABLE demandas (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), empresa_id uuid NOT NULL REFERENCES empresas, producto_id uuid NOT NULL REFERENCES productos, peso_kg numeric(12,3) NOT NULL CHECK(peso_kg>0), precio_max_kg_pen numeric(12,2) NOT NULL CHECK(precio_max_kg_pen>0), necesita_antes timestamptz, frecuencia text NOT NULL DEFAULT 'unica' CHECK(frecuencia IN ('unica','semanal','mensual')), estado text NOT NULL DEFAULT 'publicada' CHECK(estado IN ('borrador','publicada','cancelada')), creado_en timestamptz NOT NULL DEFAULT now());
CREATE TABLE coincidencias (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), oferta_id uuid NOT NULL REFERENCES ofertas, demanda_id uuid NOT NULL REFERENCES demandas, peso_kg numeric(12,3) NOT NULL CHECK(peso_kg>0), precio_kg_pen numeric(12,2) NOT NULL CHECK(precio_kg_pen>0), estado text NOT NULL DEFAULT 'propuesta' CHECK(estado IN ('propuesta','aceptada','rechazada','vencida')), productor_acepta boolean NOT NULL DEFAULT false, comprador_acepta boolean NOT NULL DEFAULT false, creado_en timestamptz NOT NULL DEFAULT now(), CHECK(estado<>'aceptada' OR (productor_acepta AND comprador_acepta)));
CREATE TABLE pedidos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), coincidencia_id uuid NOT NULL UNIQUE REFERENCES coincidencias, peso_kg numeric(12,3) NOT NULL CHECK(peso_kg>0), precio_kg_pen numeric(12,2) NOT NULL CHECK(precio_kg_pen>0), subtotal_pen numeric(16,2) GENERATED ALWAYS AS (round(peso_kg*precio_kg_pen,2)) STORED, estado text NOT NULL DEFAULT 'reservado' CHECK(estado IN ('reservado','entregado','cancelado')), entregado_en timestamptz, creado_en timestamptz NOT NULL DEFAULT now(), CHECK((estado='entregado')=(entregado_en IS NOT NULL)));
CREATE TABLE viajes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), vehiculo_id uuid NOT NULL REFERENCES vehiculos, empresa_id uuid NOT NULL REFERENCES empresas, zona_departamento text NOT NULL, zona_provincia text NOT NULL, zona_distrito text NOT NULL, capacidad_kg numeric(12,3) NOT NULL CHECK(capacidad_kg>0), capacidad_m3 numeric(12,3) CHECK(capacidad_m3>0), modo_carga text NOT NULL CHECK(modo_carga IN ('ambiente','refrigerado')), grupo_compatibilidad text NOT NULL, salida_programada timestamptz, llegada_estimada timestamptz, aprobado_por uuid REFERENCES usuarios, aprobado_en timestamptz, espacio_verificado boolean NOT NULL DEFAULT false, costo_transporte_pen numeric(12,2) CHECK(costo_transporte_pen>=0), estado text NOT NULL DEFAULT 'consolidando' CHECK(estado IN ('consolidando','programado','en_ruta','completado','cancelado')), creado_en timestamptz NOT NULL DEFAULT now(), CHECK((salida_programada IS NULL)=(llegada_estimada IS NULL)), CHECK(llegada_estimada>salida_programada), CHECK(estado NOT IN ('programado','en_ruta','completado') OR (salida_programada IS NOT NULL AND aprobado_por IS NOT NULL AND aprobado_en IS NOT NULL AND espacio_verificado)));
CREATE TABLE cargas_viaje (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), viaje_id uuid NOT NULL REFERENCES viajes, pedido_id uuid NOT NULL REFERENCES pedidos, peso_kg numeric(12,3) NOT NULL CHECK(peso_kg>0), volumen_m3 numeric(12,3) CHECK(volumen_m3>0), estado text NOT NULL DEFAULT 'reservada' CHECK(estado IN ('reservada','recogida','entregada','cancelada')), UNIQUE(viaje_id,pedido_id));
CREATE UNIQUE INDEX una_carga_activa_por_pedido ON cargas_viaje(pedido_id) WHERE estado<>'cancelada';
CREATE TABLE eventos_viaje (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, viaje_id uuid NOT NULL REFERENCES viajes, estado text NOT NULL, actor_id uuid REFERENCES usuarios, ocurrido_en timestamptz NOT NULL DEFAULT now());
CREATE TABLE notificaciones (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), usuario_id uuid NOT NULL REFERENCES usuarios, viaje_id uuid NOT NULL REFERENCES viajes, canal text NOT NULL CHECK(canal IN ('whatsapp','app')), tipo text NOT NULL CHECK(tipo IN ('programacion','recordatorio_24h','cancelacion')), programada_en timestamptz NOT NULL, estado text NOT NULL DEFAULT 'pendiente' CHECK(estado IN ('pendiente','procesando','enviada','entregada','fallida','cancelada')), intentos integer NOT NULL DEFAULT 0 CHECK(intentos>=0), mensaje text, proveedor_id text UNIQUE, ultimo_error text, enviado_en timestamptz, creado_en timestamptz NOT NULL DEFAULT now(), UNIQUE(usuario_id,viaje_id,canal,tipo));
CREATE TABLE interpretaciones_ia (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), usuario_id uuid NOT NULL REFERENCES usuarios, oferta_id uuid REFERENCES ofertas, demanda_id uuid REFERENCES demandas, texto_original text NOT NULL, modelo text NOT NULL, resultado jsonb NOT NULL, campos_faltantes text[] NOT NULL DEFAULT '{}', estado text NOT NULL CHECK(estado IN ('pendiente','validada','rechazada','error')), creado_en timestamptz NOT NULL DEFAULT now(), CHECK(oferta_id IS NULL OR demanda_id IS NULL));
CREATE INDEX ofertas_busqueda ON ofertas(producto_id,estado,precio_kg_pen);
CREATE INDEX demandas_busqueda ON demandas(producto_id,estado,precio_max_kg_pen);
CREATE INDEX coincidencias_oferta ON coincidencias(oferta_id);
CREATE INDEX coincidencias_demanda ON coincidencias(demanda_id);
CREATE INDEX cargas_viaje_idx ON cargas_viaje(viaje_id);
CREATE INDEX cola_notificaciones ON notificaciones(programada_en) WHERE estado IN ('pendiente','fallida');
CREATE VIEW v_ofertas_disponibles AS SELECT o.*, o.peso_kg-coalesce((SELECT sum(p.peso_kg) FROM pedidos p JOIN coincidencias c ON c.id=p.coincidencia_id WHERE c.oferta_id=o.id AND p.estado<>'cancelado'),0) AS saldo_kg FROM ofertas o;
CREATE VIEW v_demandas_pendientes AS SELECT d.*, d.peso_kg-coalesce((SELECT sum(p.peso_kg) FROM pedidos p JOIN coincidencias c ON c.id=p.coincidencia_id WHERE c.demanda_id=d.id AND p.estado<>'cancelado'),0) AS saldo_kg FROM demandas d;
CREATE VIEW v_candidatos AS SELECT o.id oferta_id,d.id demanda_id,o.producto_id,least(o.saldo_kg,d.saldo_kg) peso_posible_kg,o.precio_kg_pen,d.precio_max_kg_pen FROM v_ofertas_disponibles o JOIN v_demandas_pendientes d USING(producto_id) JOIN empresas e ON e.id=d.empresa_id JOIN productos pr ON pr.id=o.producto_id WHERE o.estado='publicada' AND d.estado='publicada' AND e.aprobada AND pr.activo AND o.saldo_kg>0 AND d.saldo_kg>0 AND o.precio_kg_pen<=d.precio_max_kg_pen AND (o.disponible_hasta IS NULL OR o.disponible_hasta>=now()+interval '7 days') AND (d.necesita_antes IS NULL OR d.necesita_antes>now()+interval '7 days');
CREATE VIEW v_ocupacion_viajes AS SELECT v.*, coalesce(a.peso,0) peso_reservado_kg, v.capacidad_kg-coalesce(a.peso,0) peso_libre_kg, round(100*coalesce(a.peso,0)/v.capacidad_kg,2) ocupacion_pct, coalesce(a.peso,0)=v.capacidad_kg AS listo_para_revision FROM viajes v LEFT JOIN LATERAL (SELECT sum(c.peso_kg) peso FROM cargas_viaje c WHERE c.viaje_id=v.id AND c.estado<>'cancelada') a ON true;
CREATE VIEW v_mercado_productos AS SELECT pr.id producto_id,pr.nombre,coalesce((SELECT sum(o.saldo_kg) FROM v_ofertas_disponibles o WHERE o.producto_id=pr.id AND o.estado='publicada' AND (o.disponible_hasta IS NULL OR o.disponible_hasta>now())),0) oferta_pendiente_kg,coalesce((SELECT sum(d.saldo_kg) FROM v_demandas_pendientes d JOIN empresas e ON e.id=d.empresa_id WHERE d.producto_id=pr.id AND d.estado='publicada' AND e.aprobada AND (d.necesita_antes IS NULL OR d.necesita_antes>now())),0) demanda_pendiente_kg,coalesce((SELECT sum(p.peso_kg) FROM pedidos p JOIN coincidencias c ON c.id=p.coincidencia_id JOIN ofertas o ON o.id=c.oferta_id WHERE o.producto_id=pr.id AND p.estado='entregado'),0) vendido_kg,coalesce((SELECT sum(p.subtotal_pen) FROM pedidos p JOIN coincidencias c ON c.id=p.coincidencia_id JOIN ofertas o ON o.id=c.oferta_id WHERE o.producto_id=pr.id AND p.estado='entregado'),0) ventas_brutas_pen FROM productos pr;
CREATE VIEW v_ventas_diarias AS SELECT o.producto_id,(p.entregado_en AT TIME ZONE 'America/Lima')::date dia,sum(p.peso_kg) vendido_kg,sum(p.subtotal_pen) ventas_brutas_pen,round(sum(p.subtotal_pen)/sum(p.peso_kg),2) precio_promedio_kg FROM pedidos p JOIN coincidencias c ON c.id=p.coincidencia_id JOIN ofertas o ON o.id=c.oferta_id WHERE p.estado='entregado' GROUP BY 1,2;

-- Todas las operaciones logísticas usan el mismo bloqueo transaccional para el MVP.
-- Ejecutar con aislamiento READ COMMITTED. El backend debe usar estas funciones
-- y no modificar directamente reservas, cargas ni estados operativos.
CREATE FUNCTION tiene_rol(p_usuario uuid,p_rol text) RETURNS boolean LANGUAGE sql STABLE SET search_path=kuskacarga,pg_catalog AS $$ SELECT EXISTS(SELECT 1 FROM usuarios_roles r JOIN usuarios u ON u.id=r.usuario_id WHERE r.usuario_id=p_usuario AND r.rol=p_rol AND u.activo) $$;
CREATE FUNCTION aceptar_coincidencia(p_id uuid,p_actor uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE c coincidencias%ROWTYPE; o ofertas%ROWTYPE; d demandas%ROWTYPE; e empresas%ROWTYPE; nuevo uuid; so numeric; sd numeric;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001);
 SELECT * INTO STRICT c FROM coincidencias WHERE id=p_id FOR UPDATE;
 SELECT * INTO STRICT o FROM ofertas WHERE id=c.oferta_id FOR UPDATE;
 SELECT * INTO STRICT d FROM demandas WHERE id=c.demanda_id FOR UPDATE;
 SELECT * INTO STRICT e FROM empresas WHERE id=d.empresa_id;
 IF NOT ((p_actor=o.productor_id AND tiene_rol(p_actor,'PRODUCTOR')) OR (p_actor=e.usuario_id AND tiene_rol(p_actor,'COMPRADOR'))) THEN RAISE EXCEPTION 'Actor no autorizado'; END IF;
 IF c.estado='aceptada' THEN SELECT id INTO nuevo FROM pedidos WHERE coincidencia_id=c.id; RETURN nuevo; END IF;
 IF c.estado<>'propuesta' OR o.estado<>'publicada' OR d.estado<>'publicada' OR NOT e.aprobada OR NOT EXISTS(SELECT 1 FROM productos WHERE id=o.producto_id AND activo) OR o.producto_id<>d.producto_id OR c.precio_kg_pen<o.precio_kg_pen OR c.precio_kg_pen>d.precio_max_kg_pen OR o.disponible_hasta<now()+interval '7 days' OR d.necesita_antes<=now()+interval '7 days' THEN RAISE EXCEPTION 'Coincidencia no válida'; END IF;
 UPDATE coincidencias SET productor_acepta=productor_acepta OR p_actor=o.productor_id, comprador_acepta=comprador_acepta OR p_actor=e.usuario_id WHERE id=c.id RETURNING * INTO c;
 IF NOT(c.productor_acepta AND c.comprador_acepta) THEN RETURN NULL; END IF;
 SELECT saldo_kg INTO so FROM v_ofertas_disponibles WHERE id=o.id; SELECT saldo_kg INTO sd FROM v_demandas_pendientes WHERE id=d.id;
 IF c.peso_kg>least(so,sd) THEN RAISE EXCEPTION 'Stock o demanda insuficiente'; END IF;
 UPDATE coincidencias SET estado='aceptada' WHERE id=c.id;
 INSERT INTO pedidos(coincidencia_id,peso_kg,precio_kg_pen) VALUES(c.id,c.peso_kg,c.precio_kg_pen) RETURNING id INTO nuevo;
 RETURN nuevo;
END $$;
CREATE FUNCTION crear_viaje(p_admin uuid,p_vehiculo uuid,p_empresa uuid,p_zona uuid,p_modo text,p_grupo text) RETURNS uuid LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE v vehiculos%ROWTYPE; z ubicaciones%ROWTYPE; nuevo uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001);
 IF NOT tiene_rol(p_admin,'ADMIN') THEN RAISE EXCEPTION 'Solo administrador'; END IF;
 SELECT * INTO STRICT v FROM vehiculos WHERE id=p_vehiculo FOR UPDATE;
 SELECT * INTO STRICT z FROM ubicaciones WHERE id=p_zona;
 IF NOT(v.activo AND v.aprobado) OR NOT EXISTS(SELECT 1 FROM transportistas t WHERE t.usuario_id=v.transportista_id AND t.aprobado AND tiene_rol(t.usuario_id,'TRANSPORTISTA')) OR NOT EXISTS(SELECT 1 FROM empresas WHERE id=p_empresa AND aprobada) OR (p_modo='refrigerado' AND NOT v.refrigerado) THEN RAISE EXCEPTION 'Vehículo o empresa no disponible'; END IF;
 INSERT INTO viajes(vehiculo_id,empresa_id,zona_departamento,zona_provincia,zona_distrito,capacidad_kg,capacidad_m3,modo_carga,grupo_compatibilidad) VALUES(v.id,p_empresa,z.departamento,z.provincia,z.distrito,v.capacidad_kg,v.capacidad_m3,p_modo,p_grupo) RETURNING id INTO nuevo;
 INSERT INTO eventos_viaje(viaje_id,estado,actor_id) VALUES(nuevo,'consolidando',p_admin); RETURN nuevo;
END $$;
CREATE FUNCTION asignar_pedido(p_admin uuid,p_viaje uuid,p_pedido uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE v viajes%ROWTYPE; p pedidos%ROWTYPE; c coincidencias%ROWTYPE; o ofertas%ROWTYPE; d demandas%ROWTYPE; z ubicaciones%ROWTYPE; pr productos%ROWTYPE; peso numeric; volumen numeric; vol_nuevo numeric; nuevo uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001);
 IF NOT tiene_rol(p_admin,'ADMIN') THEN RAISE EXCEPTION 'Solo administrador'; END IF;
 SELECT * INTO STRICT v FROM viajes WHERE id=p_viaje FOR UPDATE; SELECT * INTO STRICT p FROM pedidos WHERE id=p_pedido FOR UPDATE;
 SELECT * INTO STRICT c FROM coincidencias WHERE id=p.coincidencia_id; SELECT * INTO STRICT o FROM ofertas WHERE id=c.oferta_id; SELECT * INTO STRICT d FROM demandas WHERE id=c.demanda_id; SELECT * INTO STRICT z FROM ubicaciones WHERE id=o.ubicacion_id; SELECT * INTO STRICT pr FROM productos WHERE id=o.producto_id;
 IF v.estado<>'consolidando' OR p.estado<>'reservado' OR o.estado<>'publicada' OR d.estado<>'publicada' OR d.empresa_id<>v.empresa_id OR (z.departamento,z.provincia,z.distrito)<>(v.zona_departamento,v.zona_provincia,v.zona_distrito) OR pr.grupo_compatibilidad<>v.grupo_compatibilidad OR (pr.requiere_refrigeracion AND v.modo_carga<>'refrigerado') THEN RAISE EXCEPTION 'Pedido incompatible'; END IF;
 SELECT coalesce(sum(peso_kg),0),coalesce(sum(volumen_m3),0) INTO peso,volumen FROM cargas_viaje WHERE viaje_id=v.id AND estado<>'cancelada';
 vol_nuevo:=o.volumen_m3*p.peso_kg/o.peso_kg;
 IF peso+p.peso_kg>v.capacidad_kg OR (v.capacidad_m3 IS NOT NULL AND volumen+coalesce(vol_nuevo,0)>v.capacidad_m3) THEN RAISE EXCEPTION 'Excede capacidad'; END IF;
 INSERT INTO cargas_viaje(viaje_id,pedido_id,peso_kg,volumen_m3) VALUES(v.id,p.id,p.peso_kg,vol_nuevo) RETURNING id INTO nuevo; RETURN nuevo;
END $$;
CREATE FUNCTION programar_viaje(p_admin uuid,p_viaje uuid,p_salida timestamptz,p_llegada timestamptz,p_espacio_verificado boolean,p_costo numeric) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE v viajes%ROWTYPE; veh vehiculos%ROWTYPE; peso numeric;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001);
 IF NOT tiene_rol(p_admin,'ADMIN') THEN RAISE EXCEPTION 'Solo administrador'; END IF;
 SELECT * INTO STRICT v FROM viajes WHERE id=p_viaje FOR UPDATE; SELECT * INTO STRICT veh FROM vehiculos WHERE id=v.vehiculo_id FOR UPDATE;
 SELECT coalesce(sum(peso_kg),0) INTO peso FROM cargas_viaje WHERE viaje_id=v.id AND estado='reservada';
 IF v.estado<>'consolidando' OR peso<>v.capacidad_kg OR p_espacio_verificado IS DISTINCT FROM true OR p_costo IS NULL OR p_costo<0 OR p_salida IS NULL OR p_llegada IS NULL OR p_salida<clock_timestamp()+interval '7 days' OR p_llegada<=p_salida THEN RAISE EXCEPTION 'Requiere capacidad completa, espacio verificado y aviso mínimo de 7 días'; END IF;
 IF NOT(veh.activo AND veh.aprobado) OR veh.capacidad_kg<v.capacidad_kg OR (veh.capacidad_m3 IS NOT NULL AND (v.capacidad_m3 IS NULL OR veh.capacidad_m3<v.capacidad_m3)) OR (v.modo_carga='refrigerado' AND NOT veh.refrigerado) OR NOT EXISTS(SELECT 1 FROM transportistas WHERE usuario_id=veh.transportista_id AND aprobado AND tiene_rol(usuario_id,'TRANSPORTISTA')) OR NOT EXISTS(SELECT 1 FROM empresas WHERE id=v.empresa_id AND aprobada) THEN RAISE EXCEPTION 'Vehículo o empresa no autorizado'; END IF;
 IF NOT EXISTS(SELECT 1 FROM disponibilidad_vehiculos WHERE vehiculo_id=veh.id AND desde<=p_salida AND hasta>=p_llegada) OR EXISTS(SELECT 1 FROM viajes x WHERE x.vehiculo_id=veh.id AND x.id<>v.id AND x.estado IN ('programado','en_ruta','completado') AND x.salida_programada<p_llegada AND x.llegada_estimada>p_salida) THEN RAISE EXCEPTION 'Vehículo no disponible en ese horario'; END IF;
 IF EXISTS(SELECT 1 FROM cargas_viaje cv JOIN pedidos p ON p.id=cv.pedido_id JOIN coincidencias c ON c.id=p.coincidencia_id JOIN ofertas o ON o.id=c.oferta_id JOIN demandas d ON d.id=c.demanda_id WHERE cv.viaje_id=v.id AND cv.estado='reservada' AND (o.estado<>'publicada' OR d.estado<>'publicada' OR p.estado<>'reservado' OR o.disponible_hasta<p_salida OR d.necesita_antes<p_llegada)) THEN RAISE EXCEPTION 'Carga no disponible para la fecha o plazo de comprador vencido'; END IF;
 UPDATE viajes SET salida_programada=p_salida,llegada_estimada=p_llegada,aprobado_por=p_admin,aprobado_en=clock_timestamp(),espacio_verificado=true,costo_transporte_pen=p_costo,estado='programado' WHERE id=v.id;
 INSERT INTO eventos_viaje(viaje_id,estado,actor_id) VALUES(v.id,'programado',p_admin);
END $$;
CREATE FUNCTION confirmar_recojo(p_actor uuid,p_carga uuid) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE c cargas_viaje%ROWTYPE; v viajes%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001); SELECT * INTO STRICT c FROM cargas_viaje WHERE id=p_carga FOR UPDATE; SELECT * INTO STRICT v FROM viajes WHERE id=c.viaje_id;
 IF NOT (tiene_rol(p_actor,'ADMIN') OR (tiene_rol(p_actor,'TRANSPORTISTA') AND EXISTS(SELECT 1 FROM vehiculos WHERE id=v.vehiculo_id AND transportista_id=p_actor))) OR v.estado<>'en_ruta' OR c.estado<>'reservada' THEN RAISE EXCEPTION 'Recojo no permitido'; END IF;
 UPDATE cargas_viaje SET estado='recogida' WHERE id=c.id;
END $$;
CREATE FUNCTION cancelar_pedido(p_actor uuid,p_pedido uuid) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE p pedidos%ROWTYPE; c coincidencias%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001); SELECT * INTO STRICT p FROM pedidos WHERE id=p_pedido FOR UPDATE; SELECT * INTO STRICT c FROM coincidencias WHERE id=p.coincidencia_id;
 IF NOT (tiene_rol(p_actor,'ADMIN') OR EXISTS(SELECT 1 FROM ofertas WHERE id=c.oferta_id AND productor_id=p_actor AND tiene_rol(p_actor,'PRODUCTOR')) OR EXISTS(SELECT 1 FROM demandas d JOIN empresas e ON e.id=d.empresa_id WHERE d.id=c.demanda_id AND e.usuario_id=p_actor AND tiene_rol(p_actor,'COMPRADOR'))) OR p.estado<>'reservado' OR EXISTS(SELECT 1 FROM cargas_viaje WHERE pedido_id=p.id AND estado<>'cancelada') THEN RAISE EXCEPTION 'Cancelación no permitida: liberar viaje primero'; END IF;
 UPDATE pedidos SET estado='cancelado' WHERE id=p.id;
END $$;

-- Centro de notificaciones y preferencias
ALTER TABLE notificaciones ALTER COLUMN viaje_id DROP NOT NULL;
ALTER TABLE notificaciones DROP CONSTRAINT notificaciones_tipo_check;
ALTER TABLE notificaciones DROP CONSTRAINT notificaciones_usuario_id_viaje_id_canal_tipo_key;
ALTER TABLE notificaciones ADD COLUMN titulo text NOT NULL DEFAULT 'Aviso de KuskaCarga',
 ADD COLUMN categoria text NOT NULL DEFAULT 'logistica' CHECK(categoria IN ('comercial','logistica','verificacion','mercado','personal','sistema')),
 ADD COLUMN clave_evento text, ADD COLUMN leido_en timestamptz,
 ADD COLUMN oferta_id uuid REFERENCES ofertas, ADD COLUMN demanda_id uuid REFERENCES demandas,
 ADD COLUMN coincidencia_id uuid REFERENCES coincidencias, ADD COLUMN pedido_id uuid REFERENCES pedidos,
 ADD COLUMN vehiculo_id uuid REFERENCES vehiculos,
 ADD CONSTRAINT lectura_app CHECK(leido_en IS NULL OR canal='app');
CREATE UNIQUE INDEX notificacion_viaje_legacy ON notificaciones(usuario_id,viaje_id,canal,tipo) WHERE clave_evento IS NULL;
CREATE UNIQUE INDEX notificacion_evento_unico ON notificaciones(usuario_id,canal,clave_evento) WHERE clave_evento IS NOT NULL;
CREATE INDEX bandeja_usuario ON notificaciones(usuario_id,programada_en DESC) WHERE canal='app' AND estado<>'cancelada';
CREATE TABLE preferencias_notificacion (
 usuario_id uuid REFERENCES usuarios PRIMARY KEY,
 whatsapp_comercial boolean NOT NULL DEFAULT true,
 whatsapp_logistica boolean NOT NULL DEFAULT true,
 whatsapp_verificacion boolean NOT NULL DEFAULT true,
 whatsapp_mercado boolean NOT NULL DEFAULT false,
 whatsapp_personal boolean NOT NULL DEFAULT true,
 whatsapp_sistema boolean NOT NULL DEFAULT true
);
CREATE FUNCTION whatsapp_habilitado(p_usuario uuid,p_categoria text) RETURNS boolean LANGUAGE sql STABLE SET search_path=kuskacarga,pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM usuarios u LEFT JOIN preferencias_notificacion p ON p.usuario_id=u.id WHERE u.id=p_usuario AND u.activo AND u.whatsapp_opt_in AND u.whatsapp IS NOT NULL AND CASE p_categoria WHEN 'comercial' THEN coalesce(p.whatsapp_comercial,true) WHEN 'logistica' THEN coalesce(p.whatsapp_logistica,true) WHEN 'verificacion' THEN coalesce(p.whatsapp_verificacion,true) WHEN 'mercado' THEN coalesce(p.whatsapp_mercado,false) WHEN 'personal' THEN coalesce(p.whatsapp_personal,true) WHEN 'sistema' THEN coalesce(p.whatsapp_sistema,true) ELSE false END);
$$;
CREATE FUNCTION crear_aviso(p_usuario uuid,p_tipo text,p_categoria text,p_titulo text,p_mensaje text,p_fecha timestamptz,p_clave text,p_viaje uuid DEFAULT NULL,p_oferta uuid DEFAULT NULL,p_demanda uuid DEFAULT NULL,p_coincidencia uuid DEFAULT NULL,p_pedido uuid DEFAULT NULL,p_vehiculo uuid DEFAULT NULL) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
BEGIN
 IF p_clave IS NULL OR btrim(p_clave)='' OR p_titulo IS NULL OR p_mensaje IS NULL THEN RAISE EXCEPTION 'Aviso incompleto'; END IF;
 INSERT INTO notificaciones(usuario_id,viaje_id,canal,tipo,categoria,titulo,mensaje,programada_en,clave_evento,oferta_id,demanda_id,coincidencia_id,pedido_id,vehiculo_id)
 SELECT u.id,p_viaje,ch.canal,p_tipo,p_categoria,p_titulo,p_mensaje,p_fecha,p_clave,p_oferta,p_demanda,p_coincidencia,p_pedido,p_vehiculo FROM usuarios u CROSS JOIN (VALUES('app'),('whatsapp')) ch(canal) WHERE u.id=p_usuario AND u.activo AND (ch.canal='app' OR whatsapp_habilitado(u.id,p_categoria))
 ON CONFLICT DO NOTHING;
END $$;
CREATE FUNCTION destinatarios_viaje(p_viaje uuid) RETURNS TABLE(usuario_id uuid) LANGUAGE sql STABLE SET search_path=kuskacarga,pg_catalog AS $$
 SELECT o.productor_id FROM cargas_viaje cv JOIN pedidos p ON p.id=cv.pedido_id JOIN coincidencias c ON c.id=p.coincidencia_id JOIN ofertas o ON o.id=c.oferta_id WHERE cv.viaje_id=p_viaje AND cv.estado<>'cancelada'
 UNION SELECT e.usuario_id FROM viajes v JOIN empresas e ON e.id=v.empresa_id WHERE v.id=p_viaje
 UNION SELECT veh.transportista_id FROM viajes v JOIN vehiculos veh ON veh.id=v.vehiculo_id WHERE v.id=p_viaje;
$$;
CREATE FUNCTION avisos_comerciales() RETURNS trigger LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE r uuid; c coincidencias%ROWTYPE;
BEGIN
 IF TG_TABLE_NAME='ofertas' THEN
  IF NEW.estado='publicada' AND (TG_OP='INSERT' OR OLD.estado IS DISTINCT FROM NEW.estado) THEN
   PERFORM crear_aviso(NEW.productor_id,'oferta_registrada','comercial','Oferta registrada','Tu oferta está publicada. Te avisaremos cuando haya un comprador.',now(),'oferta:'||NEW.id,NULL,NEW.id);
  END IF;
 ELSIF TG_TABLE_NAME='demandas' THEN
  IF NEW.estado='publicada' AND (TG_OP='INSERT' OR OLD.estado IS DISTINCT FROM NEW.estado) THEN
   SELECT usuario_id INTO r FROM empresas WHERE id=NEW.empresa_id;
   PERFORM crear_aviso(r,'demanda_registrada','comercial','Necesidad registrada','Tu necesidad de compra está publicada.',now(),'demanda:'||NEW.id,NULL,NULL,NEW.id);
  END IF;
 ELSIF TG_TABLE_NAME='coincidencias' THEN
  IF NEW.estado='propuesta' THEN
   FOR r IN SELECT productor_id FROM ofertas WHERE id=NEW.oferta_id UNION SELECT e.usuario_id FROM demandas d JOIN empresas e ON e.id=d.empresa_id WHERE d.id=NEW.demanda_id LOOP
    PERFORM crear_aviso(r,'coincidencia','comercial','Coincidencia comercial','Se encontró una posible operación. Revisa y confirma sus condiciones.',now(),'coincidencia:'||NEW.id,NULL,NEW.oferta_id,NEW.demanda_id,NEW.id);
   END LOOP;
  END IF;
 ELSIF TG_TABLE_NAME='pedidos' THEN
  IF (TG_OP='INSERT' AND NEW.estado='reservado') OR (TG_OP='UPDATE' AND NEW.estado='cancelado' AND OLD.estado<>NEW.estado) THEN
   SELECT * INTO STRICT c FROM coincidencias WHERE id=NEW.coincidencia_id;
   FOR r IN SELECT productor_id FROM ofertas WHERE id=c.oferta_id UNION SELECT e.usuario_id FROM demandas d JOIN empresas e ON e.id=d.empresa_id WHERE d.id=c.demanda_id LOOP
    PERFORM crear_aviso(r,CASE WHEN NEW.estado='reservado' THEN 'pedido_confirmado' ELSE 'pedido_cancelado' END,'comercial',CASE WHEN NEW.estado='reservado' THEN 'Pedido confirmado' ELSE 'Pedido cancelado' END,CASE WHEN NEW.estado='reservado' THEN 'Tu pedido fue confirmado. Espera la programación del recojo.' ELSE 'El pedido fue cancelado. Consulta el detalle.' END,now(),'pedido:'||NEW.id||':'||NEW.estado,NULL,c.oferta_id,c.demanda_id,c.id,NEW.id);
   END LOOP;
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aviso_oferta AFTER INSERT OR UPDATE OF estado ON ofertas FOR EACH ROW EXECUTE FUNCTION avisos_comerciales();
CREATE TRIGGER aviso_demanda AFTER INSERT OR UPDATE OF estado ON demandas FOR EACH ROW EXECUTE FUNCTION avisos_comerciales();
CREATE TRIGGER aviso_coincidencia AFTER INSERT ON coincidencias FOR EACH ROW EXECUTE FUNCTION avisos_comerciales();
CREATE TRIGGER aviso_pedido AFTER INSERT OR UPDATE OF estado ON pedidos FOR EACH ROW EXECUTE FUNCTION avisos_comerciales();
CREATE FUNCTION avisos_vehiculos() RETURNS trigger LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE r uuid;
BEGIN
 IF TG_OP='INSERT' AND NOT NEW.aprobado THEN
  FOR r IN SELECT usuario_id FROM usuarios_roles WHERE rol='ADMIN' UNION SELECT NEW.transportista_id LOOP
   PERFORM crear_aviso(r,'vehiculo_pendiente','verificacion','Vehículo pendiente de aprobación','Revisa el estado de la verificación del vehículo.',now(),'vehiculo_pendiente:'||NEW.id,NULL,NULL,NULL,NULL,NULL,NEW.id);
  END LOOP;
 ELSIF NEW.aprobado AND (TG_OP='INSERT' OR NOT OLD.aprobado) THEN
  PERFORM crear_aviso(NEW.transportista_id,'vehiculo_aprobado','verificacion','Vehículo aprobado','Tu vehículo ha sido aprobado.',now(),'vehiculo_aprobado:'||NEW.id,NULL,NULL,NULL,NULL,NULL,NEW.id);
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aviso_vehiculo AFTER INSERT OR UPDATE OF aprobado ON vehiculos FOR EACH ROW EXECUTE FUNCTION avisos_vehiculos();
CREATE FUNCTION avisos_carga() RETURNS trigger LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE r uuid; v viajes%ROWTYPE; c coincidencias%ROWTYPE;
BEGIN
 SELECT * INTO STRICT v FROM viajes WHERE id=NEW.viaje_id;
 IF TG_OP='INSERT' AND NEW.estado='reservada' AND (SELECT coalesce(sum(peso_kg),0) FROM cargas_viaje WHERE viaje_id=v.id AND estado<>'cancelada')=v.capacidad_kg THEN
  FOR r IN SELECT usuario_id FROM usuarios_roles WHERE rol='ADMIN' UNION SELECT transportista_id FROM vehiculos WHERE id=v.vehiculo_id LOOP
   PERFORM crear_aviso(r,'carga_completa','logistica','Carga completa','El vehículo alcanzó su capacidad. Se requiere revisión y programación.',now(),'carga_completa:'||v.id,v.id);
  END LOOP;
 ELSIF TG_OP='UPDATE' AND NEW.estado='recogida' AND OLD.estado<>NEW.estado THEN
  SELECT co.* INTO STRICT c FROM coincidencias co JOIN pedidos p ON p.coincidencia_id=co.id WHERE p.id=NEW.pedido_id;
  FOR r IN SELECT productor_id FROM ofertas WHERE id=c.oferta_id UNION SELECT e.usuario_id FROM demandas d JOIN empresas e ON e.id=d.empresa_id WHERE d.id=c.demanda_id UNION SELECT transportista_id FROM vehiculos WHERE id=v.vehiculo_id LOOP
   PERFORM crear_aviso(r,'producto_recogido','logistica','Producto recogido','Se confirmó el recojo del pedido.',now(),'recojo:'||NEW.id,v.id,NULL,NULL,NULL,NEW.pedido_id);
  END LOOP;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aviso_carga AFTER INSERT OR UPDATE OF estado ON cargas_viaje FOR EACH ROW EXECUTE FUNCTION avisos_carga();
CREATE FUNCTION avisos_viajes() RETURNS trigger LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE r uuid; texto text;
BEGIN
 IF OLD.estado=NEW.estado THEN RETURN NEW; END IF;
 IF NEW.estado='programado' THEN
  texto:=to_char(NEW.salida_programada AT TIME ZONE 'America/Lima','DD/MM/YYYY HH24:MI');
  FOR r IN SELECT usuario_id FROM destinatarios_viaje(NEW.id) UNION SELECT usuario_id FROM usuarios_roles WHERE rol='ADMIN' LOOP
   PERFORM crear_aviso(r,'programacion','logistica','Viaje programado','Inicio del recojo: '||texto||' (hora Perú). Consulta tu punto de recojo o entrega.',now(),'programacion:'||NEW.id,NEW.id);
   PERFORM crear_aviso(r,'recordatorio_24h','logistica','Viaje mañana','Recuerda el viaje del '||texto||' (hora Perú). Revisa tus detalles.',NEW.salida_programada-interval '24 hours','24h:'||NEW.id,NEW.id);
   IF NEW.salida_programada-interval '7 days'>clock_timestamp()+interval '1 hour' THEN
    PERFORM crear_aviso(r,'recordatorio_7d','logistica','Viaje en una semana','Inicio del recojo: '||texto||' (hora Perú). Prepara lo necesario.',NEW.salida_programada-interval '7 days','7d:'||NEW.id,NEW.id);
   END IF;
  END LOOP;
 ELSIF NEW.estado IN ('en_ruta','completado') THEN
  FOR r IN SELECT usuario_id FROM destinatarios_viaje(NEW.id) UNION SELECT usuario_id FROM usuarios_roles WHERE rol='ADMIN' LOOP
   PERFORM crear_aviso(r,NEW.estado,'logistica',CASE WHEN NEW.estado='en_ruta' THEN 'Vehículo en camino' ELSE 'Entrega completada' END,CASE WHEN NEW.estado='en_ruta' THEN 'El viaje ha comenzado. Consulta el detalle.' ELSE 'El viaje terminó. Consulta los pedidos entregados.' END,now(),'viaje:'||NEW.id||':'||NEW.estado,NEW.id);
  END LOOP;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aviso_viaje AFTER UPDATE OF estado ON viajes FOR EACH ROW EXECUTE FUNCTION avisos_viajes();
-- Bandeja: avisos inmediatos y recordatorios vencidos, incluidos los legacy; el backend debe filtrar por usuario autenticado.
CREATE VIEW v_bandeja_notificaciones AS SELECT id,usuario_id,viaje_id,oferta_id,demanda_id,coincidencia_id,pedido_id,vehiculo_id,tipo,categoria,CASE WHEN titulo='Aviso de KuskaCarga' THEN CASE tipo WHEN 'programacion' THEN 'Viaje programado' WHEN 'recordatorio_24h' THEN 'Viaje mañana' WHEN 'cancelacion' THEN 'Viaje cancelado' ELSE titulo END ELSE titulo END AS titulo,coalesce(mensaje,CASE tipo WHEN 'programacion' THEN 'Se programó tu viaje. Consulta la fecha y condiciones de recojo o entrega.' WHEN 'recordatorio_24h' THEN 'Recuerda consultar los detalles de tu viaje de mañana.' WHEN 'cancelacion' THEN 'El viaje fue cancelado. Consulta el estado de tus pedidos.' END) AS mensaje,programada_en,leido_en,leido_en IS NULL AS no_leida FROM notificaciones WHERE canal='app' AND estado<>'cancelada' AND programada_en<=now();
CREATE FUNCTION marcar_aviso_leido(p_usuario uuid,p_aviso uuid) RETURNS boolean LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
BEGIN UPDATE notificaciones SET leido_en=coalesce(leido_en,now()) WHERE id=p_aviso AND usuario_id=p_usuario AND canal='app' AND estado<>'cancelada' AND programada_en<=now(); RETURN FOUND; END $$;
CREATE FUNCTION marcar_todos_avisos_leidos(p_usuario uuid) RETURNS integer LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE n integer;
BEGIN UPDATE notificaciones SET leido_en=now() WHERE usuario_id=p_usuario AND canal='app' AND leido_en IS NULL AND estado<>'cancelada' AND programada_en<=now(); GET DIAGNOSTICS n=ROW_COUNT; RETURN n; END $$;
CREATE FUNCTION crear_recordatorio_personal(p_usuario uuid,p_titulo text,p_mensaje text,p_fecha timestamptz,p_idempotencia uuid) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
BEGIN IF p_fecha IS NULL OR p_fecha<=now() OR p_idempotencia IS NULL OR nullif(btrim(p_titulo),'') IS NULL OR nullif(btrim(p_mensaje),'') IS NULL THEN RAISE EXCEPTION 'Recordatorio inválido'; END IF;
 PERFORM crear_aviso(p_usuario,'recordatorio_personal','personal',p_titulo,p_mensaje,p_fecha,'personal:'||p_idempotencia); END $$;
CREATE FUNCTION cambiar_viaje(p_admin uuid,p_viaje uuid,p_estado text) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE v viajes%ROWTYPE; r uuid;
BEGIN
 PERFORM pg_advisory_xact_lock(4271001);
 IF NOT tiene_rol(p_admin,'ADMIN') THEN RAISE EXCEPTION 'Solo administrador'; END IF;
 SELECT * INTO STRICT v FROM viajes WHERE id=p_viaje FOR UPDATE;
 IF p_estado='en_ruta' AND v.estado='programado' AND now()>=v.salida_programada THEN NULL;
 ELSIF p_estado='completado' AND v.estado='en_ruta' AND NOT EXISTS(SELECT 1 FROM cargas_viaje WHERE viaje_id=v.id AND estado='reservada') THEN
 UPDATE pedidos SET estado='entregado',entregado_en=now() WHERE id IN(SELECT pedido_id FROM cargas_viaje WHERE viaje_id=v.id AND estado='recogida');
 UPDATE cargas_viaje SET estado='entregada' WHERE viaje_id=v.id AND estado='recogida';
 ELSIF p_estado='cancelado' AND v.estado IN ('consolidando','programado') THEN

 UPDATE notificaciones SET estado='cancelada' WHERE viaje_id=v.id AND estado IN ('pendiente','fallida','procesando') AND (canal='whatsapp' OR programada_en>now() OR tipo IN ('recordatorio_7d','recordatorio_24h','recordatorio_admin_24h'));
 FOR r IN SELECT usuario_id FROM destinatarios_viaje(v.id) UNION SELECT usuario_id FROM usuarios_roles WHERE rol='ADMIN' LOOP
  PERFORM crear_aviso(r,'cancelacion','logistica','Viaje cancelado','El viaje fue cancelado. Consulta tus pedidos y próximos pasos.',now(),'cancelacion:'||v.id,v.id);
 END LOOP;
 UPDATE cargas_viaje SET estado='cancelada' WHERE viaje_id=v.id AND estado='reservada';

 ELSE RAISE EXCEPTION 'Transición no permitida'; END IF;
 UPDATE viajes SET estado=p_estado WHERE id=v.id; INSERT INTO eventos_viaje(viaje_id,estado,actor_id) VALUES(v.id,p_estado,p_admin);
END $$;

-- Alta del perfil: llamar solamente desde el backend tras validar la identidad con Supabase Auth.
-- No crear contraseñas ni cuentas de Auth con INSERT manual.
CREATE FUNCTION registrar_perfil(p_usuario uuid,p_nombres text,p_apellidos text,p_rol text,p_whatsapp text DEFAULT NULL,p_opt_in boolean DEFAULT false) RETURNS uuid LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
BEGIN
 IF p_rol IS NULL OR p_rol NOT IN ('PRODUCTOR','COMPRADOR','TRANSPORTISTA') THEN RAISE EXCEPTION 'Rol de registro inválido'; END IF;
 INSERT INTO usuarios(id,nombres,apellidos,whatsapp,whatsapp_opt_in) VALUES(p_usuario,p_nombres,p_apellidos,p_whatsapp,p_opt_in);
 INSERT INTO usuarios_roles(usuario_id,rol) VALUES(p_usuario,p_rol);
 INSERT INTO preferencias_notificacion(usuario_id) VALUES(p_usuario);
 RETURN p_usuario;
END $$;

-- Recordatorios recurrentes: hora local de Perú. El worker invoca materializar_recordatorios.
CREATE TABLE recordatorios_recurrentes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), usuario_id uuid NOT NULL REFERENCES usuarios,
 titulo text NOT NULL CHECK(btrim(titulo)<>''), mensaje text NOT NULL CHECK(btrim(mensaje)<>''),
 frecuencia text NOT NULL CHECK(frecuencia IN ('diaria','semanal','mensual')),
 proxima_en timestamptz NOT NULL, activo boolean NOT NULL DEFAULT true,
 creado_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX recordatorios_vencidos ON recordatorios_recurrentes(proxima_en) WHERE activo;
CREATE FUNCTION materializar_recordatorios(p_limite integer DEFAULT 100) RETURNS integer LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE r recordatorios_recurrentes%ROWTYPE; siguiente timestamptz; paso interval; n integer:=0;
BEGIN
 FOR r IN SELECT * FROM recordatorios_recurrentes WHERE activo AND proxima_en<=now() ORDER BY proxima_en LIMIT least(greatest(coalesce(p_limite,100),1),500) FOR UPDATE SKIP LOCKED LOOP
  PERFORM crear_aviso(r.usuario_id,'recordatorio_recurrente','personal',r.titulo,r.mensaje,r.proxima_en,'recurrente:'||r.id||':'||extract(epoch FROM r.proxima_en));
  paso:=CASE r.frecuencia WHEN 'diaria' THEN interval '1 day' WHEN 'semanal' THEN interval '7 days' ELSE interval '1 month' END;
  siguiente:=((r.proxima_en AT TIME ZONE 'America/Lima')+paso) AT TIME ZONE 'America/Lima';
  -- Omitir ocurrencias históricas acumuladas para no inundar la bandeja.
  WHILE siguiente<=now() LOOP siguiente:=((siguiente AT TIME ZONE 'America/Lima')+paso) AT TIME ZONE 'America/Lima'; END LOOP;
  UPDATE recordatorios_recurrentes SET proxima_en=siguiente WHERE id=r.id; n:=n+1;
 END LOOP;
 RETURN n;
END $$;

-- Recomendaciones IA sustentadas en indicadores, no en ventas futuras garantizadas.
CREATE TABLE recomendaciones_ia (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), producto_id uuid NOT NULL REFERENCES productos,
 destinatario_rol text NOT NULL REFERENCES roles(codigo) CHECK(destinatario_rol IN ('PRODUCTOR','COMPRADOR')),
 titulo text NOT NULL, mensaje text NOT NULL, indicadores jsonb NOT NULL CHECK(jsonb_typeof(indicadores)='object'),
 periodo_desde date NOT NULL, periodo_hasta date NOT NULL CHECK(periodo_hasta>=periodo_desde),
 modelo text NOT NULL, creado_en timestamptz NOT NULL DEFAULT now(), publicada_en timestamptz
);
CREATE FUNCTION publicar_recomendacion(p_admin uuid,p_id uuid) RETURNS void LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
DECLARE rec recomendaciones_ia%ROWTYPE; r uuid;
BEGIN
 IF NOT tiene_rol(p_admin,'ADMIN') THEN RAISE EXCEPTION 'Solo administrador'; END IF;
 SELECT * INTO STRICT rec FROM recomendaciones_ia WHERE id=p_id FOR UPDATE;
 IF rec.publicada_en IS NOT NULL THEN RETURN; END IF;
 UPDATE recomendaciones_ia SET publicada_en=now() WHERE id=p_id;
 FOR r IN SELECT usuario_id FROM usuarios_roles WHERE rol=rec.destinatario_rol LOOP
  PERFORM crear_aviso(r,'recomendacion_mercado','mercado',rec.titulo,rec.mensaje,now(),'recomendacion:'||rec.id);
 END LOOP;
END $$;

-- Estimación de ahorro: referencia individual opcional por pedido, independiente del precio de venta.
ALTER TABLE pedidos ADD COLUMN costo_individual_estimado_pen numeric(12,2) CHECK(costo_individual_estimado_pen>0);
CREATE VIEW v_ahorro_logistico AS
WITH base AS (
 SELECT cv.viaje_id,cv.pedido_id,cv.peso_kg,p.costo_individual_estimado_pen,v.costo_transporte_pen,
 sum(cv.peso_kg) OVER(PARTITION BY cv.viaje_id) AS peso_total,
 row_number() OVER(PARTITION BY cv.viaje_id ORDER BY cv.id) AS fila,
 count(*) OVER(PARTITION BY cv.viaje_id) AS filas
 FROM cargas_viaje cv JOIN viajes v ON v.id=cv.viaje_id JOIN pedidos p ON p.id=cv.pedido_id
 WHERE cv.estado<>'cancelada' AND v.estado IN ('programado','en_ruta','completado') AND v.costo_transporte_pen IS NOT NULL
), cuotas AS (
 SELECT *,trunc(costo_transporte_pen*peso_kg/peso_total,2) AS cuota_base FROM base
), reparto AS (
 SELECT *,cuota_base+CASE WHEN fila=filas THEN costo_transporte_pen-sum(cuota_base) OVER(PARTITION BY viaje_id) ELSE 0 END AS cuota_pen FROM cuotas
)
SELECT viaje_id,pedido_id,peso_kg,costo_individual_estimado_pen,cuota_pen AS costo_compartido_estimado_pen,
 costo_individual_estimado_pen-cuota_pen AS ahorro_estimado_pen,
 round(100*(costo_individual_estimado_pen-cuota_pen)/nullif(costo_individual_estimado_pen,0),2) AS ahorro_pct FROM reparto;

CREATE VIEW v_demanda_diaria AS
SELECT d.producto_id,(d.creado_en AT TIME ZONE 'America/Lima')::date AS dia,
 count(*) AS solicitudes,sum(d.peso_kg) AS demanda_registrada_kg,
 round(sum(d.peso_kg*d.precio_max_kg_pen)/sum(d.peso_kg),2) AS precio_max_promedio_kg
FROM demandas d JOIN empresas e ON e.id=d.empresa_id
WHERE d.estado='publicada' AND e.aprobada GROUP BY 1,2;

-- Reclamo atómico de mensajes WhatsApp por el worker de backend. Confirmar consentimiento otra vez antes del envío.
ALTER TABLE notificaciones ADD COLUMN reclamada_en timestamptz, ADD COLUMN siguiente_intento_en timestamptz;
CREATE FUNCTION reclamar_whatsapp(p_limite integer DEFAULT 50) RETURNS SETOF notificaciones LANGUAGE plpgsql SET search_path=kuskacarga,pg_catalog AS $$
BEGIN
 RETURN QUERY WITH lote AS (
  SELECT n.id FROM notificaciones n WHERE n.canal='whatsapp' AND n.estado IN ('pendiente','fallida') AND n.intentos<5
   AND n.programada_en<=now() AND coalesce(n.siguiente_intento_en,n.programada_en)<=now()
   AND whatsapp_habilitado(n.usuario_id,n.categoria)
  ORDER BY n.programada_en,n.id LIMIT least(greatest(coalesce(p_limite,50),1),200) FOR UPDATE SKIP LOCKED
 ) UPDATE notificaciones n SET estado='procesando',intentos=n.intentos+1,reclamada_en=now() FROM lote WHERE n.id=lote.id RETURNING n.*;
END $$;
CREATE VIEW v_notificaciones_pendientes_admin AS SELECT estado,count(*) total FROM notificaciones WHERE canal='whatsapp' AND estado IN ('pendiente','procesando','fallida') GROUP BY estado;

-- Catálogo inicial editable por administración (no contiene cuentas ni datos personales).
INSERT INTO productos(nombre,categoria,grupo_compatibilidad,requiere_refrigeracion) VALUES
 ('Papa','Tubérculos','alimentos_secos',false),('Maíz','Cereales','alimentos_secos',false),
 ('Quinua','Cereales','alimentos_secos',false),('Haba seca','Legumbres','alimentos_secos',false),
 ('Trigo','Cereales','alimentos_secos',false),('Palta','Frutas','frutas_frescas',false),
 ('Lana de oveja','Fibra animal','fibras',false);

-- Seguridad: esquema privado; todos los accesos pasan por el backend Node/Express.
-- Sin políticas para anon/authenticated: RLS deniega acceso de clientes por defecto.
DO $$ DECLARE t record; BEGIN
 FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='kuskacarga' LOOP
  EXECUTE format('ALTER TABLE kuskacarga.%I ENABLE ROW LEVEL SECURITY',t.tablename);
 END LOOP;
END $$;
REVOKE ALL ON SCHEMA kuskacarga FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA kuskacarga FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA kuskacarga FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA kuskacarga FROM PUBLIC,anon,authenticated,service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA kuskacarga REVOKE ALL ON TABLES FROM PUBLIC,anon,authenticated,service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA kuskacarga REVOKE ALL ON SEQUENCES FROM PUBLIC,anon,authenticated,service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA kuskacarga REVOKE ALL ON FUNCTIONS FROM PUBLIC,anon,authenticated,service_role;
-- Nota: privilegios por defecto globales podrían prevalecer sobre revocaciones por esquema.
-- Cada migración nueva debe repetir las revocaciones explícitas y activar RLS en nuevas tablas.

COMMIT;
