import { readFileSync } from 'node:fs';
import { Sequelize, Transaction } from 'sequelize';
import { env } from './env';
// Evitar que sslmode en la URI sustituya la configuración TLS del driver.
const uri = new URL(env.DATABASE_URL);
for (const k of ['sslmode', 'ssl', 'sslcert', 'sslkey', 'sslrootcert'])
    uri.searchParams.delete(k);
export const db = new Sequelize(uri.toString(), { dialect: 'postgres', logging: false, timezone: '+00:00', pool: { max: 4, min: 0, idle: 10000, acquire: 20000 }, dialectOptions: { ssl: env.DATABASE_SSL ? { rejectUnauthorized: true, ...(env.DATABASE_CA_FILE ? { ca: readFileSync(env.DATABASE_CA_FILE, 'utf8') } : {}) } : false, statement_timeout: 30000 }, define: { schema: 'kuskacarga', timestamps: false, freezeTableName: true } });
export const transaction = <T>(fn: (t: Transaction) => Promise<T>) => db.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, fn);
