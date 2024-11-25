import { homedir } from 'os';
import { createStorage } from 'unstorage';
import fsDriver from 'unstorage/drivers/fs';
import { snakeCase } from 'change-case';

export const dataStorage = (collection: string) =>
  createStorage({
    driver: fsDriver({
      base: `${homedir}/code/scripts/data/${collection}/json`,
    }),
  });

export const jsonKey = (key: string) => `${key.replaceAll(':', '-')}.json`;

// flattens nested files
export const logseqMarkdownKey = (key: string) =>
  `${key.replaceAll(':', '-').replaceAll('/', '___')}.md`;

export const normalizeRecordKeys = (
  record: Record<string, any>,
  options?: { recursive?: boolean }
): Record<string, any> => {
  if (options?.recursive) {
    // return normalizeRecordKeysRecursive(record, options);
    throw new Error(
      'Recursive not yet implemented. See chatgpt function below'
    );
  }

  return Object.fromEntries(
    Object.entries(record).map((entry) => [snakeCase(entry[0]), entry[1]])
  );
};

// TEST: https://chatgpt.com/c/670c235b-1bec-800d-b5f8-cd4934c66ac5
const normalizeRecordKeysRecursive = (
  record: Record<string, any>,
  options?: { recursive?: boolean }
): Record<string, any> => {
  if (!options?.recursive) {
    return Object.fromEntries(
      Object.entries(record).map((entry) => [snakeCase(entry[0]), entry[1]])
    );
  }

  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => {
      const normalizedKey = snakeCase(key);
      const normalizedValue =
        typeof value === 'object' && value !== null && !Array.isArray(value)
          ? normalizeRecordKeys(value, options) // Recursive call for objects
          : value; // Keep the value as is for primitives or arrays
      return [normalizedKey, normalizedValue];
    })
  );
};
