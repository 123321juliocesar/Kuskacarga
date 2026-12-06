import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('vehiculos', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    transportista_id: { type: DataTypes.UUID, allowNull: false },
    placa: { type: DataTypes.TEXT, allowNull: false },
    tipo: { type: DataTypes.TEXT, allowNull: false },
    marca: { type: DataTypes.TEXT, allowNull: true },
    capacidad_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    capacidad_m3: { type: DataTypes.DECIMAL(12, 3), allowNull: true },
    refrigerado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    aprobado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'vehiculos', schema: 'kuskacarga', timestamps: false });
