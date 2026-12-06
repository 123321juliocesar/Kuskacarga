import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('disponibilidad_vehiculos', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    vehiculo_id: { type: DataTypes.UUID, allowNull: false },
    desde: { type: DataTypes.DATE, allowNull: false },
    hasta: { type: DataTypes.DATE, allowNull: false }
}, { tableName: 'disponibilidad_vehiculos', schema: 'kuskacarga', timestamps: false });
