import { type CollectionConfig, type Item } from '../controllers/file';

export async function getUpdates(
  cachedItems: Array<Item>,
  cacheTimestamp: Date,
  collectionConfig: CollectionConfig,
): Promise<Array<Item>> {
  // TODO: implement
  // get updated files since cacheTimestamp
  // for each file
  //   copy old data
  //   read new data
  //   save timeline events

  return cachedItems;
}
