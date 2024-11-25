import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/trpc";
import { getMarkdownFiles } from "../fetchers/obsidian";
import { TestMusicCollectionArtists } from "../../../.temp/artists-collection";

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
}
// type Option<T> = T | null;

export interface CollectionConfig {
  location: string;
}

// TODO: Replace with actual persistent storage
class UserConfig {
  private collections: Record<string, CollectionConfig> = {
    artists: TestMusicCollectionArtists,
  };

  // sanitize the input using userConfig.listCollections() on the backend before calling this
  getCollection(name: string): CollectionConfig {
    const collectionConfig = this.collections[name];
    if (!collectionConfig) {
      throw new Error("Collection does not exist (this should not happen)");
    }
    return collectionConfig;
  }

  listCollections(): Array<string> {
    return Object.keys(this.collections);
  }
}
const userConfig = new UserConfig();

export const fileRouter = createTRPCRouter({
  testData: publicProcedure.query(async (): Promise<ItemMetadataEntries> => {
    const data: ItemMetadataEntries = [
      ["author", "Theodore Roosevelt"],
      ["source", "https://vox.com"],
      ["file.size", 128],
      ["file.ctime", new Date()],
    ];
    return data;
  }),
  getCollection: publicProcedure
    .input(z.object({ collectionName: z.string() }))
    .query(async ({ input }): Promise<Array<Item>> => {
      const collectionConfig = userConfig.getCollection(input.collectionName);
      return getMarkdownFiles(collectionConfig.location);
    }),
});
