import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('pedidos', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    coincidencia_id: { type: DataTypes.UUID, allowNull: false },
    peso_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    precio_kg_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    subtotal_pen: { type: DataTypes.DECIMAL(16, 2), allowNull: true },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'reservado' },
    entregado_en: { type: DataTypes.DATE, allowNull: true },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    costo_individual_estimado_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: true }
}, { tableName: 'pedidos', schema: 'kuskacarga', timestamps: false });
