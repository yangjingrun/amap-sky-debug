<template>
  <div class="page">
    <el-amap
        view-mode="3D"
        :pitch="50"
        :center="center"
        :zoom="zoom"
        @init="init"
        mapStyle='amap://styles/blue'

    >
      <el-amap-layer-custom-xyz :url="url"/>
      <el-amap-loca>
        <el-amap-loca-icon
            :source-data="sourceData"
            :layer-style="layerStyle"
        />
      </el-amap-loca>
    </el-amap>
    <SkyDebugPanel :map="mapRef" />
  </div>
</template>

<script setup>
  import SkyDebugPanel from './components/SkyDebugPanel.vue'
  import {ElAmap, ElAmapLayerCustomXyz} from '@vuemap/vue-amap'
  import {ElAmapLoca, ElAmapLocaIcon} from "@vuemap/vue-amap-loca";
  import {ref} from "vue";
  import {defaultSkyPalette, setFixedSkyColors} from './utils/skyColors'

  const center = ref([120, 31]);
  const zoom = ref(14)
  let mapRef = null
  const fixedSkyPalette = {
    ...defaultSkyPalette,
  }

  const init = (map) => {
  mapRef = map
  // 初始化时固定三段天空色：
  // - sky: 顶部天空主色
  // - atmosphere: 下层大气底色
  // - ground: 地平线过渡色
  setFixedSkyColors(map, fixedSkyPalette, true)
  }

  const resolveTileUrl = (rawUrl) => {
    const fallback = 'http://localhost:8082/styles/dark-blue/512/{z}/{x}/{y}.png'
    const value = (rawUrl?.trim() || fallback)
      .replaceAll('[x]', '{x}')
      .replaceAll('[y]', '{y}')
      .replaceAll('[z]', '{z}')

    if (/^https?:\/\//i.test(value)) {
      return value
    }

    if (value.startsWith('//')) {
      return `${window.location.protocol}${value}`
    }

    const pathname = value.startsWith('/') ? value : `/${value}`
    return new URL(pathname, window.location.origin).toString()
  }

  const url = resolveTileUrl(import.meta.env.VITE_OFFLINE_TILE_URL)

  const layerStyle = {
    unit: 'px',
    icon: 'https://a.amap.com/Loca/static/loca-v2/demos/images/traffic-control.png',
    iconSize: [40,40],
    rotation: 0,
  }

  const sourceData = ref({
    "type": "FeatureCollection",
    "features": [{
      "type": "Feature",
      "properties": {},
      "geometry": {
        "type": "Point",
        "coordinates": center
      }
    }],
  })
</script>

<style scoped>
.page {
  position: relative;
  height: 920px;
}

:deep(.amap-container),
:deep(.amap-maps),
:deep(.amap-layers) {
  background: #233d62 !important;
}
</style>
