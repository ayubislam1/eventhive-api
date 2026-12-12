import { PoolClient } from "pg";
import { pool } from "../db";

export const withTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>,
) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};
