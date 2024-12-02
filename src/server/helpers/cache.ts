import { join } from 'path';
import { paths } from './env-paths';
import { type Item } from '../controllers/file';
import { getJsonl, saveJsonl } from '../loaders/jsonl';
import { mkdir } from 'fs/promises';

const cacheDir = paths.cache;
const databasesDir = join(cacheDir, 'databases');

export async function getCollectionCache(
  databaseName: string,
  collectionName: string,
): Promise<Array<Item>> {
  return getJsonl(
    join(databasesDir, databaseName, 'collections', `${collectionName}.jsonl`),
  );
}

export async function saveCollectionCache(
  databaseName: string,
  collectionName: string,
  items: Array<Item>,
) {
  await mkdir(join(databasesDir, databaseName, 'collections'), {
    recursive: true,
  });
  return saveJsonl(
    join(databasesDir, databaseName, 'collections', `${collectionName}.jsonl`),
    items,
  );
}
