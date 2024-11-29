"use client";

import { DataTable } from "../../../../components/data-table/data-table";
import { api } from "~/trpc/react";
import { EagerCollection } from "~/lib/collection";
import { Slider } from "~/components/ui/slider";
import { use, useState } from "react";

export default function DemoPage({
  params,
}: {
  params: Promise<{ collectionName: string; databaseName: string }>;
}) {
  // TODO: get collectionName from url route params
  // const {} = api.file.getCollection({ collectionName: "artists" });

  const { collectionName, databaseName } = use(params);

  const { data, isLoading, isError } = api.file.getCollection.useQuery({
    collectionName,
    databaseName,
  });

  const [minPercentageForColumns, setMinPercentageForColumns] = useState(0.2);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isError || !data) {
    return <div>Error</div>;
  }

  // const firstEntry = artists.values().next().value;

  const collection = new EagerCollection(data);

  return (
    <div className="container mx-auto py-10">
      <Slider
        className="mb-5"
        defaultValue={[0.2]}
        max={1}
        min={0}
        step={0.1}
        value={[minPercentageForColumns]}
        onValueChange={(e) => setMinPercentageForColumns(e[0] ?? 0)}
      ></Slider>
      <DataTable
        collection={collection}
        minPercentageForColumns={minPercentageForColumns}
      />
    </div>
  );
}
