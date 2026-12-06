import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('productos', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    nombre: { type: DataTypes.TEXT, allowNull: false },
    categoria: { type: DataTypes.TEXT, allowNull: false },
    requiere_refrigeracion: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    grupo_compatibilidad: { type: DataTypes.TEXT, allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'productos', schema: 'kuskacarga', timestamps: false });
