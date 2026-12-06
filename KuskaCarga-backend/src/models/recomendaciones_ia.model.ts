import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('recomendaciones_ia', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    producto_id: { type: DataTypes.UUID, allowNull: false },
    destinatario_rol: { type: DataTypes.TEXT, allowNull: false },
    titulo: { type: DataTypes.TEXT, allowNull: false },
    mensaje: { type: DataTypes.TEXT, allowNull: false },
    indicadores: { type: DataTypes.JSONB, allowNull: false },
    periodo_desde: { type: DataTypes.DATEONLY, allowNull: false },
    periodo_hasta: { type: DataTypes.DATEONLY, allowNull: false },
    modelo: { type: DataTypes.TEXT, allowNull: false },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    publicada_en: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'recomendaciones_ia', schema: 'kuskacarga', timestamps: false });
