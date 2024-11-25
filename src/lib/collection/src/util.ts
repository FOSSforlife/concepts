import destr from 'destr';
import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { ZodSchema } from 'zod';

export function loadJson<T>(
  dir: string,
  options?: { addKey?: string; schema?: ZodSchema }
): Array<T> {
  // console.log(readdirSync(dir).filter((file) => file.endsWith('.json')));
  return readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const data = destr<T>(readFileSync(path.join(dir, file)).toString());
      if (options?.schema) {
        const validation = options.schema.safeParse(data);
        if (!validation.success) {
          console.error(
            `Schema validation error on ${file}: ${validation.error}`
          );
          return null;
        }
      }
      if (options?.addKey) {
        data[options.addKey] = file.replace('.json', '');
      }
      return data;
    })
    .filter((item): item is T => !!item);
}
