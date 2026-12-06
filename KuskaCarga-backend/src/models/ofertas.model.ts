import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('ofertas', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    productor_id: { type: DataTypes.UUID, allowNull: false },
    producto_id: { type: DataTypes.UUID, allowNull: false },
    ubicacion_id: { type: DataTypes.UUID, allowNull: false },
    peso_kg: { type: DataTypes.DECIMAL(12, 3), allowNull: false },
    precio_kg_pen: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    volumen_m3: { type: DataTypes.DECIMAL(12, 3), allowNull: true },
    disponible_hasta: { type: DataTypes.DATE, allowNull: true },
    texto_original: { type: DataTypes.TEXT, allowNull: true },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'publicada' },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'ofertas', schema: 'kuskacarga', timestamps: false });
