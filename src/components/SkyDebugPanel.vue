<template>
  <div class="debug-panel">
    <div class="debug-title">天空调试面板 / Sky Debug</div>
    <div class="debug-summary">
      用于覆盖高德内部天空取色逻辑。
      `JF` 控制顶部天空，`sX` 控制低缩放大气层，`30001-1` 控制地平线过渡色。
    </div>
    <div class="debug-row">
      <span class="debug-swatch" :style="{ background: colorDebug.sky.css }"></span>
      <div>
        <div class="debug-label">顶部天空 / Top Sky (`JF`)</div>
        <div class="debug-help">高缩放时主要可见，控制天空上半部分主色。</div>
        <div class="debug-value">{{ colorDebug.sky.text }}</div>
      </div>
    </div>
    <div class="debug-row">
      <span class="debug-swatch" :style="{ background: colorDebug.atmosphere.css }"></span>
      <div>
        <div class="debug-label">大气层 / Atmosphere (`sX`)</div>
        <div class="debug-help">低缩放更明显，通常在 `zoom <= 11` 时更容易看到。</div>
        <div class="debug-value">{{ colorDebug.atmosphere.text }}</div>
      </div>
    </div>
    <div class="debug-row">
      <span class="debug-swatch" :style="{ background: colorDebug.ground.css }"></span>
      <div>
        <div class="debug-label">地平线过渡 / Horizon Blend (`30001-1`)</div>
        <div class="debug-help">来自地面主色，会参与天空靠近地面的过渡混色。</div>
        <div class="debug-value">{{ colorDebug.ground.text }}</div>
      </div>
    </div>
    <div class="debug-controls">
      <label class="debug-toggle">
        <input v-model="overrideState.enabled" type="checkbox" @change="syncOverrides">
        <span>启用覆盖 / Enable Override</span>
      </label>
      <div class="debug-control">
        <span class="debug-control-label">顶部天空 / Top Sky</span>
        <input v-model="overrideState.sky" class="debug-color" type="color" @input="syncOverrides">
      </div>
      <div class="debug-control">
        <span class="debug-control-label">大气层 / Atmosphere</span>
        <input v-model="overrideState.atmosphere" class="debug-color" type="color" @input="syncOverrides">
      </div>
      <div class="debug-control">
        <span class="debug-control-label">地平线过渡 / Horizon</span>
        <input v-model="overrideState.ground" class="debug-color" type="color" @input="syncOverrides">
      </div>
    </div>
    <div class="debug-meta">当前缩放 / Zoom {{ colorDebug.zoom }}</div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import {
  createColorState,
  defaultSkyPalette,
  readSkyDebugState,
  setFixedSkyColors,
} from '../utils/skyColors'

const props = defineProps({
  map: {
    type: Object,
    default: null,
  },
  initialPalette: {
    type: Object,
    default: () => defaultSkyPalette,
  },
  enabledByDefault: {
    type: Boolean,
    default: true,
  },
})

let frameId = 0

const colorDebug = ref({
  zoom: '-',
  sky: createColorState(),
  atmosphere: createColorState(),
  ground: createColorState(),
})

const overrideState = ref({
  enabled: props.enabledByDefault,
  ...defaultSkyPalette,
  ...props.initialPalette,
})

const syncOverrides = () => {
  if (!props.map) return
  setFixedSkyColors(props.map, overrideState.value, overrideState.value.enabled)
}

const updateDebugPanel = () => {
  if (!props.map) return
  colorDebug.value = readSkyDebugState(props.map)
  frameId = requestAnimationFrame(updateDebugPanel)
}

watch(
  () => props.map,
  (map) => {
    cancelAnimationFrame(frameId)
    if (!map) return
    syncOverrides()
    updateDebugPanel()
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
})
</script>

<style scoped>
.debug-panel {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 10;
  min-width: 320px;
  padding: 14px 16px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 12px;
  background: rgba(12, 18, 30, 0.82);
  backdrop-filter: blur(10px);
  color: #e8eefc;
  font: 12px/1.4 SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

.debug-title {
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
}

.debug-summary {
  margin-bottom: 12px;
  color: rgba(232, 238, 252, 0.72);
}

.debug-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.debug-row + .debug-row {
  margin-top: 10px;
}

.debug-swatch {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 4px;
}

.debug-label {
  color: rgba(232, 238, 252, 0.72);
}

.debug-help {
  margin-top: 2px;
  color: rgba(232, 238, 252, 0.56);
}

.debug-value {
  margin-top: 2px;
  word-break: break-all;
}

.debug-meta {
  margin-top: 12px;
  color: rgba(232, 238, 252, 0.72);
}

.debug-controls {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.debug-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  color: rgba(232, 238, 252, 0.9);
}

.debug-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.debug-control + .debug-control {
  margin-top: 8px;
}

.debug-control-label {
  color: rgba(232, 238, 252, 0.72);
}

.debug-color {
  width: 42px;
  height: 28px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 6px;
  background: transparent;
  cursor: pointer;
}
</style>
