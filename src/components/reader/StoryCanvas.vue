<template>
	<div class="canvas" :style="{ backgroundImage: `url(${background})` }">
		<div class="vignette" />
		<DialogReader :key="runKey" @restart="runKey++" />
	</div>
</template>

<script setup>
import { ref } from 'vue'
import DialogReader from './DialogReader.vue'
import background from '../../assets/backgrounds/bg1.jpg'

const runKey = ref(0)
</script>

<style scoped>
.canvas {
	position: relative;
	height: calc(100vh - 64px);
	overflow: hidden;
	background-size: cover;
	background-position: center;
}
.vignette {
	position: absolute;
	inset: 0;
	pointer-events: none;
	background:
		linear-gradient(to bottom, rgba(10, 8, 16, 0.25), rgba(10, 8, 16, 0) 30%, rgba(10, 8, 16, 0.75) 100%),
		radial-gradient(ellipse at center, transparent 50%, rgba(0, 0, 0, 0.45));
}
</style>
