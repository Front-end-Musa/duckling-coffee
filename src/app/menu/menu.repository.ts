import { Injectable } from "@angular/core";
import { MenuCatalog } from "../core/menu.models";
import { catalog } from "./menu-config";

@Injectable({ providedIn: "root" })
export class MenuRepository {
  get catalog(): MenuCatalog {
    return catalog;
  }
}
