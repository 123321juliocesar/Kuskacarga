-- 1. Crear primero tu cuenta en Authentication > Users, desde Supabase.
-- 2. Cambiar el correo de ejemplo por el correo REAL de esa cuenta.
-- 3. Ejecutar manualmente una vez como administrador del proyecto.
DO $$
DECLARE uid uuid;
BEGIN
 SELECT id INTO STRICT uid FROM auth.users WHERE email='CAMBIAR_POR_TU_CORREO';
 INSERT INTO kuskacarga.usuarios(id,nombres,apellidos) VALUES(uid,'Administrador','KuskaCarga') ON CONFLICT(id) DO NOTHING;
 INSERT INTO kuskacarga.usuarios_roles(usuario_id,rol) VALUES(uid,'ADMIN') ON CONFLICT DO NOTHING;
 INSERT INTO kuskacarga.preferencias_notificacion(usuario_id) VALUES(uid) ON CONFLICT DO NOTHING;
END $$;
