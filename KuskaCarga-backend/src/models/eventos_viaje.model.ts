import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('eventos_viaje', {
    id: { type: DataTypes.BIGINT, allowNull: false, primaryKey: true, autoIncrement: true },
    viaje_id: { type: DataTypes.UUID, allowNull: false },
    estado: { type: DataTypes.TEXT, allowNull: false },
    actor_id: { type: DataTypes.UUID, allowNull: true },
    ocurrido_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'eventos_viaje', schema: 'kuskacarga', timestamps: false });
