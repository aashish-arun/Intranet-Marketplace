import { spfi, SPFx, SPFI } from "@pnp/sp/presets/all";
import { WebPartContext } from "@microsoft/sp-webpart-base";

let _sp: SPFI;

export const setupPnP = (context: WebPartContext): void => {
  _sp = spfi().using(SPFx(context));
};

export const getSP = (): SPFI => {
  if (!_sp) {
    throw new Error("PnP not initialized. Call setupPnP(context) first.");
  }

  return _sp;
};