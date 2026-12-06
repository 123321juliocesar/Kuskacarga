import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('cargas_viaje', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    viaje_id: { type: DataTypes.UUID, allowNull: false },
    pedido_id: { type: DataTypes.UUID, allowNull: false },
    peso_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    volumen_m3: { type: DataTypes.DECIMAL(12, 3), allowNull: true },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'reservada' }
}, { tableName: 'cargas_viaje', schema: 'kuskacarga', timestamps: false });
