import type { DefineComponent } from 'vue'

export interface SkyPalette {
  sky: string
  atmosphere: string
  ground: string
}

export interface ColorState {
  css: string
  text: string
}

export interface SkyDebugState {
  zoom: number | '-'
  sky: ColorState
  atmosphere: ColorState
  ground: ColorState
}

export interface AMapLike {
  JF: (zoom?: number) => number[]
  sX: (zoom?: number) => number[]
  getZoom: () => number
  setNeedUpdate: (needUpdate: boolean) => void
  mapStyle: {
    dn: (...args: any[]) => any
  }
}

export interface SkyDebugPanelProps {
  map?: AMapLike | null
  initialPalette?: Partial<SkyPalette>
  enabledByDefault?: boolean
}

export const defaultSkyPalette: SkyPalette

export function hexToUnitRgba(hex: string): number[]
export function hexToByteRgba(hex: string): number[]
export function rgbaToCss(rgba: number[]): string
export function createColorState(css?: string): ColorState

/**
 * 覆写高德 3D 地图内部天空取色逻辑。
 *
 * - `map.JF()`：顶部天空主色
 * - `map.sX()`：大气层底色
 * - `map.mapStyle.dn(30001, 1, zoom).faceColor`：地平线过渡色
 */
export function setFixedSkyColors(
  map: AMapLike,
  palette?: Partial<SkyPalette>,
  enabled?: boolean
): void

export function readSkyDebugState(map: AMapLike | null | undefined): SkyDebugState

export const SkyDebugPanel: DefineComponent<SkyDebugPanelProps>

export default SkyDebugPanel
