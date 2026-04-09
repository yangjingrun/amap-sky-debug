# @y250031003/amap-sky-debug

用于覆盖和调试高德 3D 地图天空颜色。

提供两种用法：

- 方法：`setFixedSkyColors`
  直接在地图初始化时覆盖内部颜色，不依赖组件。
- 组件：`SkyDebugPanel`
  在页面右上角显示调试面板，实时查看和调整颜色。

## 安装

```bash
npm i @y250031003/amap-sky-debug
```

如果你要使用调试面板，需要额外引入样式：

```js
import '@y250031003/amap-sky-debug/dist-lib/amap-sky-debug.css'
```

## 方法用法

```js
import { setFixedSkyColors } from '@y250031003/amap-sky-debug'

setFixedSkyColors(map, {
  sky: '#548cd6',
  atmosphere: '#548cd6',
  ground: '#0000ff',
})
```

说明：

- `sky`
  顶部天空主色
- `atmosphere`
  大气层颜色，低缩放时更明显
- `ground`
  地平线过渡色

## 组件用法

```vue
<template>
  <SkyDebugPanel :map="mapRef" />
</template>

<script setup>
import { ref } from 'vue'
import { SkyDebugPanel } from '@y250031003/amap-sky-debug'
import '@y250031003/amap-sky-debug/dist-lib/amap-sky-debug.css'

const mapRef = ref(null)
</script>
```

## 导出

```js
import {
  SkyDebugPanel,
  defaultSkyPalette,
  setFixedSkyColors,
  readSkyDebugState,
} from '@y250031003/amap-sky-debug'
```

## 类型

包内自带 `types/index.d.ts`，可直接在 TypeScript 项目中使用。
