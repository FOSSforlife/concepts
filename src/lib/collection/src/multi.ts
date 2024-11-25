// https://chatgpt.com/c/671bdf73-15dc-800d-9b06-a2aaff8621f7
export type AtLeastOne<T, Keys extends keyof T = keyof T> = Pick<
  T,
  Exclude<keyof T, Keys>
> &
  {
    [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
  }[Keys];

async function fetchMultiple(
  key: string,
  fetchers: AtLeastOne<{
    fs: boolean;
    s3: boolean;
    external: () => Promise<string>;
  }>,
  options?: {
    saveFs?: boolean;
  }
): Promise<string> {
  const saveFs = options?.saveFs ?? true;

  if (fetchers.fs) {
    const item = await fsStorage.getItem(key);
    if (item) {
      console.log(`${key} found in fs`);
      return item as string;
    }
  }

  if (fetchers.s3) {
    const item = await storage.getItem(key);
    if (item) {
      console.log(`${key} found in s3`);
      if (saveFs) {
        fsStorage.setItem(key, item);
        console.log(`${key} saved to fs`);
      }
      return item as string;
    }
  }
  if (fetchers.external) {
    console.log(`Fetching ${key} externally`);
    const item = await fetchers.external();
    if (item) {
      console.log(`${key} found externally`);
      if (saveFs) {
        fsStorage.setItem(key, item);
        console.log(`${key} saved to fs`);
      }
      return item as string;
    }
  }

  throw new Error('All fetchers failed or not enough were specified');
}
