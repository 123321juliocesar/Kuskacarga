import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('interpretaciones_ia', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    usuario_id: { type: DataTypes.UUID, allowNull: false },
    oferta_id: { type: DataTypes.UUID, allowNull: true },
    demanda_id: { type: DataTypes.UUID, allowNull: true },
    texto_original: { type: DataTypes.TEXT, allowNull: false },
    modelo: { type: DataTypes.TEXT, allowNull: false },
    resultado: { type: DataTypes.JSONB, allowNull: false },
    campos_faltantes: { type: DataTypes.ARRAY(DataTypes.TEXT), allowNull: false, defaultValue: [] },
    estado: { type: DataTypes.TEXT, allowNull: false },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW }
}, { tableName: 'interpretaciones_ia', schema: 'kuskacarga', timestamps: false });
