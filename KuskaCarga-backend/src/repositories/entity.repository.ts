import { Transaction } from 'sequelize';
import { models, Table } from '../models';
// Solo se invoca con tabla y datos construidos por servicios, no con req.body sin filtrar.
export async function insert(table: Table, values: Record<string, unknown>, t?: Transaction) { const row = await models[table].create(values, { transaction: t, returning: true }); return row.get({ plain: true }) as Record<string, any>; }
