-- Ejecutar después del SQL principal. No modifica registros.
SELECT count(*) AS tablas_esperadas_21 FROM pg_tables WHERE schemaname='kuskacarga';
SELECT count(*) AS vistas_esperadas_10 FROM pg_views WHERE schemaname='kuskacarga';
SELECT tablename,rowsecurity FROM pg_tables WHERE schemaname='kuskacarga' ORDER BY tablename;
SELECT has_schema_privilege('anon','kuskacarga','USAGE') AS anon_acceso_debe_ser_false,
       has_schema_privilege('authenticated','kuskacarga','USAGE') AS usuario_acceso_debe_ser_false;
SELECT * FROM kuskacarga.roles;
SELECT nombre,categoria FROM kuskacarga.productos ORDER BY nombre;
SELECT * FROM kuskacarga.v_mercado_productos;
