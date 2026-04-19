import { DemoDataSource } from "./sources/DemoDataSource";
import type { DataSource } from "./DataSource";

let activeSource: DataSource = new DemoDataSource();

export function getDataSource(): DataSource {
  return activeSource;
}

export function setDataSource(source: DataSource): void {
  activeSource = source;
}

export function isDemoMode(): boolean {
  return !activeSource.isLive;
}
