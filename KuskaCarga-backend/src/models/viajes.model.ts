import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('viajes', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    vehiculo_id: { type: DataTypes.UUID, allowNull: false },
    empresa_id: { type: DataTypes.UUID, allowNull: false },
    zona_departamento: { type: DataTypes.TEXT, allowNull: false },
    zona_provincia: { type: DataTypes.TEXT, allowNull: false },
    zona_distrito: { type: DataTypes.TEXT, allowNull: false },
    capacidad_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    capacidad_m3: { type: DataTypes.DECIMAL(12, 3), allowNull: true },
    modo_carga: { type: DataTypes.TEXT, allowNull: false },
    grupo_compatibilidad: { type: DataTypes.TEXT, allowNull: false },
    salida_programada: { type: DataTypes.DATE, allowNull: true },
    llegada_estimada: { type: DataTypes.DATE, allowNull: true },
    aprobado_por: { type: DataTypes.UUID, allowNull: true },
    aprobado_en: { type: DataTypes.DATE, allowNull: true },
    espacio_verificado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    costo_transporte_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'consolidando' },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'viajes', schema: 'kuskacarga', timestamps: false });
