<template>
	<header class="page-header">
		<div class="d-flex align-center ga-3 min-w-0">
			<div v-if="icon" class="header-icon"><v-icon :icon="icon" size="22" /></div>
			<div class="min-w-0">
				<h1 class="header-title">{{ title }}</h1>
				<p v-if="subtitle" class="header-subtitle text-truncate">{{ subtitle }}</p>
			</div>
		</div>
		<div class="d-flex align-center ga-2 flex-wrap">
			<slot />
		</div>
	</header>
</template>

<script setup>
defineProps({
	title: String,
	subtitle: String,
	icon: String
})
</script>

<style scoped>
.page-header {
	position: sticky;
	top: 64px;
	z-index: 5;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 16px;
	flex-wrap: wrap;
	padding: 20px 32px 16px;
	background: linear-gradient(to bottom, rgba(19, 17, 27, 0.96) 70%, rgba(19, 17, 27, 0));
	backdrop-filter: blur(6px);
}

.header-icon {
	width: 42px;
	height: 42px;
	border-radius: 12px;
	display: grid;
	place-items: center;
	color: rgb(var(--v-theme-primary));
	background: rgba(var(--v-theme-primary), 0.12);
	border: 1px solid rgba(var(--v-theme-primary), 0.25);
	flex-shrink: 0;
}

.header-title {
	font-family: var(--vn-font-story);
	font-size: 1.9rem;
	font-weight: 600;
	line-height: 1.1;
}

.header-subtitle {
	margin: 2px 0 0;
	font-size: 0.85rem;
	color: rgba(var(--v-theme-on-surface), 0.6);
}
</style>
