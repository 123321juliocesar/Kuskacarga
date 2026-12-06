import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('coincidencias', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    oferta_id: { type: DataTypes.UUID, allowNull: false },
    demanda_id: { type: DataTypes.UUID, allowNull: false },
    peso_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    precio_kg_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'propuesta' },
    productor_acepta: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    comprador_acepta: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'coincidencias', schema: 'kuskacarga', timestamps: false });
