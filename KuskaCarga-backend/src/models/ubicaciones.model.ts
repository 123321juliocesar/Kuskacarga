import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('ubicaciones', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    departamento: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'Apurímac' },
    provincia: { type: DataTypes.TEXT, allowNull: false },
    distrito: { type: DataTypes.TEXT, allowNull: false },
    direccion: { type: DataTypes.TEXT, allowNull: false },
    latitud: { type: DataTypes.DECIMAL(9, 6), allowNull: true },
    longitud: { type: DataTypes.DECIMAL(9, 6), allowNull: true }
}, { tableName: 'ubicaciones', schema: 'kuskacarga', timestamps: false });
