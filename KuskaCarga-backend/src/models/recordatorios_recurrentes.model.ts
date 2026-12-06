import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('recordatorios_recurrentes', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    usuario_id: { type: DataTypes.UUID, allowNull: false },
    titulo: { type: DataTypes.TEXT, allowNull: false },
    mensaje: { type: DataTypes.TEXT, allowNull: false },
    frecuencia: { type: DataTypes.TEXT, allowNull: false },
    proxima_en: { type: DataTypes.DATE, allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'recordatorios_recurrentes', schema: 'kuskacarga', timestamps: false });
