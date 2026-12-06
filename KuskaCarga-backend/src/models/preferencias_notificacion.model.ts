import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('preferencias_notificacion', {
    usuario_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    whatsapp_comercial: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    whatsapp_logistica: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    whatsapp_verificacion: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    whatsapp_mercado: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    whatsapp_personal: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    whatsapp_sistema: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'preferencias_notificacion', schema: 'kuskacarga', timestamps: false });
