import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('demandas', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    empresa_id: { type: DataTypes.UUID, allowNull: false },
    producto_id: { type: DataTypes.UUID, allowNull: false },
    peso_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    precio_max_kg_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    necesita_antes: { type: DataTypes.DATE, allowNull: true },
    frecuencia: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'unica' },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'publicada' },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'demandas', schema: 'kuskacarga', timestamps: false });
