"use client";

import { DataTable } from "../data-table";
import { api } from "~/trpc/react";
import { EagerCollection } from "~/lib/collection";

export default function DemoPage() {
  // TODO: get collectionName from url route params
  // const {} = api.file.getCollection({ collectionName: "artists" });
  const { data, isLoading, isError } = api.file.getCollection.useQuery({
    collectionName: "artists",
  });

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
      <DataTable collection={collection} minPercentageForColumns={0.1} />
    </div>
  );
}
