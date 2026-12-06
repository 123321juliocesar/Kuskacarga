import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('roles', {
    codigo: { type: DataTypes.TEXT, allowNull: false, primaryKey: true }
}, { tableName: 'roles', schema: 'kuskacarga', timestamps: false });
