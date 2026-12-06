import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('usuarios', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    nombres: { type: DataTypes.TEXT, allowNull: false },
    apellidos: { type: DataTypes.TEXT, allowNull: false },
    whatsapp: { type: DataTypes.STRING(16), allowNull: true },
    whatsapp_opt_in: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'usuarios', schema: 'kuskacarga', timestamps: false });
