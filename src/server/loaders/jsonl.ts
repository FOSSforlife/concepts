import { readFileSync } from 'fs';
import type { Item } from '../controllers/file';

export async function getJsonl(file: string): Promise<Array<Item>> {
  const items = readFileSync(file)
    .toString()
    .split('\n')
    .filter((line) => line.length > 0)
    .map((line) => ({ data: Object.entries(JSON.parse(line)) }) as Item);
  return items;
}
