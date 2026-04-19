import { DemoDataSource } from "./sources/DemoDataSource";
import { ApiDataSource } from "./sources/ApiDataSource";
import type { DataSource } from "./DataSource";

// Selection rule: if VITE_API_URL is set the frontend hits the real backend;
// otherwise it renders demo fixtures. The "📁 DEMO MODE" banner keys off
// `isDemoMode()` so the UI makes the distinction obvious.
const apiUrl = import.meta.env.VITE_API_URL;
let activeSource: DataSource = apiUrl
  ? new ApiDataSource(apiUrl)
  : new DemoDataSource();

export function getDataSource(): DataSource {
  return activeSource;
}

export function setDataSource(source: DataSource): void {
  activeSource = source;
}

export function isDemoMode(): boolean {
  return !activeSource.isLive;
}
