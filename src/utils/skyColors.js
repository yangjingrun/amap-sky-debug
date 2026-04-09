export const defaultSkyPalette = {
  sky: '#548cd6',
  atmosphere: '#548cd6',
  ground: '#0000ff',
}

const originalFnsMap = new WeakMap()

export const hexToUnitRgba = (hex) => {
  if (typeof hex !== 'string' || !/^#([\da-f]{6})$/i.test(hex)) {
    return [0, 0, 0, 1]
  }

  const clean = hex.slice(1)
  const rgb = clean.match(/.{2}/g).map(v => parseInt(v, 16))
  return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, 1]
}

export const hexToByteRgba = (hex) => {
  const [r, g, b] = hexToUnitRgba(hex)
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255), 255]
}

export const rgbaToCss = (rgba) => {
  if (!Array.isArray(rgba) || rgba.length < 4) {
    return 'rgba(0, 0, 0, 0)'
  }

  const rgb = rgba.slice(0, 3).map(v => {
    if (v <= 1) return Math.round(v * 255)
    return Math.round(v)
  })
  const alpha = rgba[3] > 1 ? +(rgba[3] / 255).toFixed(3) : +rgba[3].toFixed(3)

  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`
}

export const createColorState = (css = 'rgba(0, 0, 0, 0)') => ({
  css,
  text: css,
})

/**
 * 固定高德 3D 地图天空相关的三种颜色。
 *
 * 结论基于当前 JSAPI 源码和运行时验证：
 * - `map.JF()` 控制顶部天空主色
 * - `map.sX()` 控制低缩放时更明显的 atmosphere 底色
 * - `map.mapStyle.dn(30001, 1, zoom).faceColor` 控制地平线过渡色
 *
 * 因此如果要“直接覆盖内部颜色”，最小做法不是改 SkyLayer 配置，
 * 而是覆写这三个运行时取色入口。
 *
 * 这是运行时包裹：
 * - 不修改高德内部源码
 * - 首次调用时缓存原始方法
 * - `enabled=false` 时恢复原始地图样式逻辑
 */
export const setFixedSkyColors = (map, palette = defaultSkyPalette, enabled = true) => {
  if (!map?.mapStyle) return

  let originalFns = originalFnsMap.get(map)
  if (!originalFns) {
    originalFns = {
      JF: map.JF.bind(map),
      sX: map.sX.bind(map),
      dn: map.mapStyle.dn.bind(map.mapStyle),
    }
    originalFnsMap.set(map, originalFns)
  }

  if (!enabled) {
    map.JF = originalFns.JF
    map.sX = originalFns.sX
    map.mapStyle.dn = originalFns.dn
    map.setNeedUpdate(true)
    return
  }

  map.JF = () => hexToUnitRgba(palette.sky)
  map.sX = () => hexToUnitRgba(palette.atmosphere)
  map.mapStyle.dn = (...args) => {
    const result = originalFns.dn(...args)
    if (args[0] === 30001 && args[1] === 1) {
      const rgba = hexToByteRgba(palette.ground)
      const normalized = hexToUnitRgba(palette.ground)
      return {
        ...result,
        faceColor: {
          ...(result?.faceColor || {}),
          rgba,
          U8t: normalized,
          normalize() {
            return normalized
          },
        },
      }
    }
    return result
  }
  map.setNeedUpdate(true)
}

export const readSkyDebugState = (map) => {
  if (!map?.mapStyle?.dn) {
    return {
      zoom: '-',
      sky: createColorState(),
      atmosphere: createColorState(),
      ground: createColorState(),
    }
  }

  const currentZoom = Math.floor(map.getZoom())
  const groundStyle = map.mapStyle.dn(30001, 1, currentZoom)
  const groundFace = groundStyle?.faceColor?.rgba || groundStyle?.faceColor?.U8t

  return {
    zoom: currentZoom,
    sky: {
      css: rgbaToCss(map.JF?.(currentZoom)),
      text: rgbaToCss(map.JF?.(currentZoom)),
    },
    atmosphere: {
      css: rgbaToCss(map.sX?.(currentZoom)),
      text: rgbaToCss(map.sX?.(currentZoom)),
    },
    ground: {
      css: rgbaToCss(groundFace),
      text: rgbaToCss(groundFace),
    },
  }
}
