import { DataTypes } from 'sequelize';
import { db } from '../config/database';
// Mapeo del esquema Supabase existente. Nunca usar sync().
export const model = db.define('notificaciones', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    usuario_id: { type: DataTypes.UUID, allowNull: false },
    viaje_id: { type: DataTypes.UUID, allowNull: true },
    canal: { type: DataTypes.TEXT, allowNull: false },
    tipo: { type: DataTypes.TEXT, allowNull: false },
    programada_en: { type: DataTypes.DATE, allowNull: false },
    estado: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'pendiente' },
    intentos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    mensaje: { type: DataTypes.TEXT, allowNull: true },
    proveedor_id: { type: DataTypes.TEXT, allowNull: true },
    ultimo_error: { type: DataTypes.TEXT, allowNull: true },
    enviado_en: { type: DataTypes.DATE, allowNull: true },
    creado_en: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    titulo: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'Aviso de KuskaCarga' },
    categoria: { type: DataTypes.TEXT, allowNull: false, defaultValue: 'logistica' },
    clave_evento: { type: DataTypes.TEXT, allowNull: true },
    leido_en: { type: DataTypes.DATE, allowNull: true },
    oferta_id: { type: DataTypes.UUID, allowNull: true },
    demanda_id: { type: DataTypes.UUID, allowNull: true },
    coincidencia_id: { type: DataTypes.UUID, allowNull: true },
    pedido_id: { type: DataTypes.UUID, allowNull: true },
    vehiculo_id: { type: DataTypes.UUID, allowNull: true },
    reclamada_en: { type: DataTypes.DATE, allowNull: true },
    siguiente_intento_en: { type: DataTypes.DATE, allowNull: true }
}, { tableName: 'notificaciones', schema: 'kuskacarga', timestamps: false });
