import { getSP } from "./pnpjsConfig";

import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/fields";

export interface IFieldMapRow {
  Title: string;
  InternalName: string;
  EntityPropertyName: string;
  TypeAsString: string;
  Required: boolean;
  Hidden: boolean;
  ReadOnlyField: boolean;
}

/**
 * Returns all visible SharePoint fields
 * for a given list
 */
export async function dumpListFieldMap(
  listTitle: string
): Promise<IFieldMapRow[]> {

  const sp = getSP();

  const fields = await sp.web.lists
    .getByTitle(listTitle)
    .fields
    .select(
      "Title",
      "InternalName",
      "EntityPropertyName",
      "TypeAsString",
      "Required",
      "Hidden",
      "ReadOnlyField",
      "FromBaseType"
    )();

  return (fields as any[])
    .filter(
      (f) =>
        !f.Hidden &&
        (
          !f.FromBaseType ||  // custom column
          f.InternalName === "Title" // allow Title column
        )
    );
}