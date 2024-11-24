import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

// retrieve list of markdown files
// for each file, parse frontmatter into a flattened format (ItemMetadata)
type FieldValue = string | number | Date;
type ItemMetadata = Array<[string, FieldValue | Array<FieldValue>]>;

export const fileRouter = createTRPCRouter({
  testData: publicProcedure.query(async (): Promise<ItemMetadata> => {
    const data: ItemMetadata = [
      ["author", "Theodore Roosevelt"],
      ["source", "https://vox.com"],
      ["file.size", 128],
      ["file.ctime", new Date()],
    ];
    return data;
  }),
});
