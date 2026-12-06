import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('empresas', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    usuario_id: { type: DataTypes.UUID, allowNull: false },
    razon_social: { type: DataTypes.TEXT, allowNull: false },
    ruc: { type: DataTypes.STRING(11), allowNull: true },
    tipo: { type: DataTypes.TEXT, allowNull: false },
    ubicacion_id: { type: DataTypes.UUID, allowNull: false },
    aprobada: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, { tableName: 'empresas', schema: 'kuskacarga', timestamps: false });
