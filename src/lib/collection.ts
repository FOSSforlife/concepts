import type {
  Item,
  ItemMetadata,
  ItemMetadataEntries,
} from "~/server/controllers/file";
import { MapSet } from "./map-set";

interface Field {
  fieldName: string;
  usage: number;
}

export function getAllFields(items: Array<Item>): Array<Field> {
  const fields = new MapSet<string, Item>();
  for (const item of items) {
    for (const field of item.data.filter(
      ([_, value]) => (value ?? "").toString().length > 0,
    )) {
      fields.add(field[0], item);
    }
  }

  return fields.toArray().map(([fieldName, fieldItems]) => ({
    fieldName,
    usage: fieldItems.length / items.length, // this should give us how common the key is throughout the collection (from 0 = none to 1 = all)
  }));
}

export class EagerCollection {
  private fields: Array<Field>;
  public items: Array<Item>;

  constructor(entries: Array<Item>) {
    this.fields = getAllFields(entries);
    this.items = entries;
  }

  // used to generate ColumnDef for TanStack Table
  // e.g. minPercentage = 0 if you want all fields across all files displayed
  // e.g. minPercentage = 1 if you want only the fields that are in every file displayed
  columnDef(minPercentage = 0.8) {
    return this.fields
      .filter((f) => f.usage > minPercentage)
      .map((f) => ({
        accessorFn: (item: ItemMetadataEntries) =>
          Object.fromEntries(item)[f.fieldName],
        header: f.fieldName,
      }));
  }

  tableData() {
    return this.items.map((item) => item.data);
  }
}
