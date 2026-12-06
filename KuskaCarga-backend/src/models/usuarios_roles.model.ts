import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('usuarios_roles', {
    usuario_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    rol: { type: DataTypes.TEXT, allowNull: false, primaryKey: true }
}, { tableName: 'usuarios_roles', schema: 'kuskacarga', timestamps: false });
