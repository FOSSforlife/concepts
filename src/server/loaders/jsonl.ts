import { readFileSync } from 'fs';
import type { Item } from '../controllers/file';
import { writeFile } from 'fs/promises';

// TODO: stream response (so it can handle large files)
export async function getJsonl(
  file: string,
  options?: { embeddedNotes: boolean },
): Promise<Array<Item>> {
  const embeddedNotes = options?.embeddedNotes ?? false;
  const items = readFileSync(file)
    .toString()
    .split('\n')
    .filter((line) => line.length > 0)
    .map(
      (line) =>
        (embeddedNotes
          ? line
          : { data: Object.entries(JSON.parse(line)) }) as Item,
    );
  return items;
}

export async function saveJsonl(file: string, items: Array<unknown>) {
  await writeFile(file, items.map((item) => JSON.stringify(item)).join('\n'));
}
