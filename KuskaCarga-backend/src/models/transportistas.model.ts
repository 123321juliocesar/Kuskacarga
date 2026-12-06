import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('transportistas', {
    usuario_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    dni: { type: DataTypes.STRING(8), allowNull: false },
    licencia: { type: DataTypes.TEXT, allowNull: true },
    aprobado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, { tableName: 'transportistas', schema: 'kuskacarga', timestamps: false });
