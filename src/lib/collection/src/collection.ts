import postgresLib from 'postgres';
import { Storage } from 'unstorage';
import axios, { AxiosInstance } from 'axios';
import { destr } from 'destr';
import fm, { FrontMatterResult } from 'front-matter';

export type Item = Record<string, any>;
type CollectionType = 'in-memory' | 'external' | 'lazy-loaded';

export abstract class Collection<T extends Item> {
  public idKey: keyof T;

  // in-memory: keeps everything in-memory while also syncing to an external store
  // external: fetches data on request, can filter all of the data (e.g. sql)
  // lazy-loaded: fetches data on request, can only filter the data that has already been fetched (e.g. kv, s3, fs, etc)
  static collectionType: CollectionType;
  abstract collectionName: string; // TODO: start using zod schemas instead of relying on typescript types

  abstract findOne(id: string): Promise<T | null>;
  abstract findWhereEq(key: keyof T, value: T[keyof T]): Promise<Array<T>>;
  abstract save(item: T): Promise<T>; // if not supported (e.g. s3), throws an error
}
// TODO: Compare last modified between sources

export class MapCollection<T extends Item> implements Collection<T> {
  private data: Map<string, T>;
  constructor(items: ArrayLike<T>, public idKey: keyof T) {
    // console.log(Array.from(items));
    this.data = new Map(Array.from(items).map((T) => [T[idKey], T]));
    // console.log(this.data);
  }
  async findOne(id: string): Promise<T | null> {
    return this.data.get(id) ?? null;
  }
  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<Array<T>> {
    return this.toArray().filter((T) => T[key] === value);
  }
  async save(item: T): Promise<T> {
    this.data.set(item[this.idKey], item);
    return item;
  }

  toArray(): Array<T> {
    return Array.from(this.data.values());
  }

  static collectionType: CollectionType = 'in-memory';
}

// this will only do single-table queries with JSON columns
// for relational and non-JSON queries (joins), build the implementation separately within each repository
export class PostgresJSONCollection<T extends Item> implements Collection<T> {
  private idColumn = 'id';
  private jsonColumn = 'data';

  constructor(
    private sql: postgresLib.Sql,
    private tableName: string,
    public idKey: string // only necessary for setting data; getting data is done with primary key column `id`
  ) {}

  async findOne(id: string): Promise<T | null> {
    const item = await this.sql<
      Array<T>
    >`select from ${this.tableName} where ${this.idColumn} = ${id}`;
    return item[0];
  }
  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<Array<T>> {
    const items = this.sql<Array<T>>`select from ${this.tableName} where ${
      this.jsonColumn
    }->${key.toString()} = ${value}`;
    return items;
  }
  async save(item: T): Promise<T> {
    // const res = this.sql``
  }

  static collectionType: CollectionType = 'external';
}

// export class MongoCollection<T extends Item> implements Collection<T> {
//   constructor(
//     private mongo: Mongo,
//     private tableName: string,
//     public idKey: string // only necessary for setting data; getting data is done with primary key column `id`
//   ) {}

//   async findOne(id: string): Promise<T | null> {
//     const item = await this.sql<
//       Array<T>
//     >`select from ${this.tableName} where id = ${id}`;
//     return item[0];
//   }
//   async findWhereEq(key: keyof T, value: T[keyof T]): Promise<Array<T>> {
//     const items = this.sql<Array<T>>`select from ${
//       this.tableName
//     } where data->${key.toString()} = ${value}`;
//     return items;
//   }

//   static collectionType: CollectionType = 'external';
// }

export class SFTPCollection<T extends Item> implements Collection<T> {
  constructor(public collections: Array<Collection<T>>, public idKey: string) {}
  async findOne(id: string): Promise<T | null> {
    return this.collections.reduce((acc, collection) => {
      const item = collection.findOne(id);
      return acc ?? item;
    }, null);
  }
  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<T[]> {}
  async save(item: T): Promise<T> {}
  static collectionType: CollectionType = 'external';
}

export class LazyMarkdownCollection<T extends Item> implements Collection<T> {
  private cache: Collection<T>;
  constructor(
    private unstorage: Storage,
    public idKey: string,
    options: {
      cache?: Collection<T>;
    }
  ) {
    this.cache = options.cache ?? new MapCollection([], idKey);
  }

  async findOne(id: string): Promise<T | null> {
    const itemMarkdown = (await this.unstorage.get(`${id}.md`))?.toString();
    return itemMarkdown ? this.deserialize(itemMarkdown) : null;
  }

  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<T[]> {
    return this.cache?.findWhereEq(key, value);
  }

  async save(item: T): Promise<T> {
    await this.unstorage.set(`${item[this.idKey]}.md`, this.serialize(item));
    const savedItem = (await this.unstorage.get(`${item[this.idKey]}.md`)) as T;
    return savedItem;
  }

  private deserialize(markdownText: string): T {
    const { attributes, body } = fm(markdownText);
    // TODO: Cache the body so we can re-serialize
    return attributes as T;
  }
  private serialize(item: T): string {}

  static collectionType: CollectionType = 'lazy-loaded';
}

// TEST: use https://unjs.io/packages/destr for parsing
export class LazyJSONCollection<T extends Item> implements Collection<T> {
  private cache: Collection<T>;
  private humanReadable = true;
  private tabWidth: number;
  constructor(
    private unstorage: Storage,
    public idKey: string,
    options: {
      cache?: Collection<T>;
      humanReadable?: boolean;
      tabWidth?: number;
    } = {}
  ) {
    this.cache = options.cache ?? new MapCollection([], idKey);
    this.humanReadable = options.humanReadable ?? true;
    this.tabWidth = options.tabWidth ?? 2;
  }

  async findOne(id: string): Promise<T | null> {
    const itemJson = (await this.unstorage.get(`${id}.json`))?.toString();
    return itemJson ? destr<T>(itemJson) : null;
  }

  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<T[]> {
    return this.cache?.findWhereEq(key, value);
  }

  async save(item: T): Promise<T> {
    await this.unstorage.set(
      `${item[this.idKey]}.json`,
      JSON.stringify(item, undefined, this.humanReadable ? 2 : undefined)
    );
    const savedItem = (await this.unstorage.get(
      `${item[this.idKey]}.json`
    )) as T;
    return savedItem;
  }
  static collectionType: CollectionType = 'lazy-loaded';
}

// export class HttpCollection<T extends Item> implements Collection<T> {
//   private cache?: InMemoryCollection<T>;
//   constructor(
//     private axios: AxiosInstance,
//     public idKey: string,
//     options: {
//       cache?: InMemoryCollection<T>;
//     } = {}
//   ) {
//     this.cache = options.cache;
//   }

//   findOne(id: string): Promise<T | null>;

//   public collectionType: CollectionType = 'lazy-loaded';
// }

export class MultiCollection<T extends Item> implements Collection<T> {
  constructor(public collections: Array<Collection<T>>, public idKey: string) {}
  async findOne(id: string): Promise<T | null> {
    return this.collections.reduce((acc, collection) => {
      const item = collection.findOne(id);
      return acc ?? item;
    }, null);
  }
  async findWhereEq(key: keyof T, value: T[keyof T]): Promise<T[]> {}
  async save(item: T): Promise<T> {}
}
