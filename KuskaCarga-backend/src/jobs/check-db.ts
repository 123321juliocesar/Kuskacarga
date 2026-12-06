
import { db } from '../config/database';
import { rows } from '../repositories/base.repository';
import { models } from '../models';

type NombreFila = string[] | Record<string, string>;

function obtenerNombre(fila: NombreFila): string {
    return Array.isArray(fila)
        ? fila[0]
        : fila.table_name ?? fila.tablename;
}

async function main() {
    try {
        await db.authenticate();

        console.log('Conexión exitosa con Supabase');

        const tables = await rows<NombreFila>(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'kuskacarga'
            AND table_type = 'BASE TABLE'
        `);

        const nombresTablas = tables.map(obtenerNombre);

        const missing = Object.keys(models).filter(
            nombre => !nombresTablas.includes(nombre)
        );

        const noRls = await rows<NombreFila>(`
            SELECT tablename
            FROM pg_tables
            WHERE schemaname = 'kuskacarga'
            AND NOT rowsecurity
        `);

        const views = await rows<NombreFila>(`
            SELECT table_name
            FROM information_schema.views
            WHERE table_schema = 'kuskacarga'
        `);

        const nombresVistas = views.map(obtenerNombre);

        const required = [
            'v_ofertas_disponibles',
            'v_demandas_pendientes',
            'v_candidatos',
            'v_ocupacion_viajes',
            'v_mercado_productos',
            'v_ventas_diarias',
            'v_demanda_diaria',
            'v_bandeja_notificaciones',
            'v_ahorro_logistico',
            'v_notificaciones_pendientes_admin'
        ];

        const missingViews = required.filter(
            nombre => !nombresVistas.includes(nombre)
        );

        console.log({
            tables: tables.length,
            views: views.length,
            missing,
            missingViews,
            rlsDisabled: noRls.map(obtenerNombre)
        });

        if (
            missing.length ||
            missingViews.length ||
            noRls.length
        ) {
            console.error('La estructura requiere revisión.');
            process.exitCode = 1;
        } else {
            console.log('Base de datos verificada correctamente.');
            console.log('KuskaCarga AI conectado a Supabase.');
        }

    } finally {
        await db.close();
    }
}

main().catch(e => {
    console.error('Error de conexión:', e?.name);
    console.error('Mensaje:', e?.message);
    console.error(
        'Código:',
        e?.parent?.code ?? e?.original?.code
    );
    process.exitCode = 1;
});
