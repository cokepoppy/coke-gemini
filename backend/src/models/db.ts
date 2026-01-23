import mysql from 'mysql2/promise';
import { loadEnv } from '../config/env.js';

const env = loadEnv();

export const pool = mysql.createPool(env.databaseUrl);

export const query = async <T>(sql: string, params: Array<string | number> = []) => {
  const [rows] = await pool.execute<T[]>(sql, params);
  return rows;
};
