import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '~/server/trpc';
import { getMarkdownFiles } from '../loaders/obsidian';
import TestDatabases from '../../../.temp/.config/concepts/databases';
import { getJsonl } from '../loaders/jsonl';

// retrieve list of markdown files
// for each file, parse frontmatter into a flattened format (ItemMetadata)
// https://blacksmithgu.github.io/obsidian-dataview/annotation/metadata-pages/
// remember to use helper libraries from ej-copilot
export type FieldValue = string | number | Date;
export type ItemMetadataEntries = Array<
  [string, FieldValue | Array<FieldValue>]
>;
export type ItemMetadata = Record<string, FieldValue | Array<FieldValue>>;
export function getEntries(item: ItemMetadata): ItemMetadataEntries {
  return Object.entries(item);
}

export interface Item {
  data: ItemMetadataEntries;
  notes?: {
    raw?: string;
    sections?: any;
  };
}
// type Option<T> = T | null;

export interface CollectionConfig {
  location: string;
  type: 'markdown' | 'jsonl';
}

export interface DatabaseConfig {
  collections: Record<string, CollectionConfig>;
}

// TODO: Replace with actual persistent storage
class UserConfig {
  private databases: Record<string, DatabaseConfig> = TestDatabases;

  async getCollection(
    databaseName: keyof typeof this.databases,
    collectionName: keyof (typeof this.databases)[typeof databaseName]['collections'],
  ): Promise<CollectionConfig> {
    const databaseConfig = this.databases[databaseName];
    if (!databaseConfig) {
      throw new Error(
        `Database does not exist (this should not happen): ${databaseName}`,
      );
    }

    const collectionConfig = databaseConfig.collections[collectionName];
    if (!collectionConfig) {
      throw new Error(
        `Collection does not exist (this should not happen): ${collectionName}`,
      );
    }
    return collectionConfig;
  }

  listDatabases(): Array<string> {
    return Object.keys(this.databases);
  }
}
const userConfig = new UserConfig();

export const fileRouter = createTRPCRouter({
  testData: publicProcedure.query(async (): Promise<ItemMetadataEntries> => {
    const data: ItemMetadataEntries = [
      ['author', 'Theodore Roosevelt'],
      ['source', 'https://vox.com'],
      ['file.size', 128],
      ['file.ctime', new Date()],
    ];
    return data;
  }),
  getCollection: publicProcedure
    .input(z.object({ databaseName: z.string(), collectionName: z.string() }))
    .query(async ({ input }): Promise<Array<Item>> => {
      const databases = userConfig.listDatabases();
      if (!databases.includes(input.databaseName)) {
        console.error({ databases, input });
        throw new Error('Collection does not exist');
      }
      const collectionConfig = await userConfig.getCollection(
        input.databaseName,
        input.collectionName,
      );
      switch (collectionConfig.type) {
        case 'markdown':
          return getMarkdownFiles(collectionConfig.location);
        case 'jsonl':
          return getJsonl(collectionConfig.location);
        default:
          throw new Error('Collection type not implemented yet');
      }
    }),
});
