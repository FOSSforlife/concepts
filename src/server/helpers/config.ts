import { join } from 'path';
import { paths } from './env-paths';
import { type DatabaseConfig } from '../controllers/file';

export async function getDatabaseConfig(
  databaseName: string,
): Promise<DatabaseConfig> {
  const config = await import(join(paths.config, databaseName, 'index.ts'));
  return config;
  // return config.default;
}
