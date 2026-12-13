import { mockProvider } from "../mock/mock-provider"
import type { ClinicalDataProvider } from "../mock/types"

export type DataMode = "mock" | "live"

/** Default Mock Mode for product demo. Live Mode reserved for later API swap. */
let mode: DataMode = "mock"

export function setDataMode(next: DataMode) {
  mode = next
}

export function getDataMode(): DataMode {
  return mode
}

export function getDataProvider(): ClinicalDataProvider {
  if (mode === "live") {
    // Live Mode not implemented this phase — fall back to mock with warning.
    console.warn(
      "[clinical-experience] Live Mode not available; using Mock Provider.",
    )
  }
  return mockProvider
}
