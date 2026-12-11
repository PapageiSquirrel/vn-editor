import { reactive } from 'vue'
import { cacheService, CACHE_TYPE, CACHE_KEY } from '../services/CacheService'

// The story currently being edited, kept in session storage so a refresh keeps it.
export const storyState = reactive({
	current: cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.STORY) || null
})

export function setCurrentStory(story) {
	storyState.current = story ? { ...story } : null
}

// Global snackbar
export const notifier = reactive({
	show: false,
	text: '',
	color: 'success',
	icon: 'mdi-check-circle-outline'
})

const ICONS = {
	success: 'mdi-check-circle-outline',
	error: 'mdi-alert-circle-outline',
	info: 'mdi-information-outline',
	warning: 'mdi-alert-outline'
}

export function notify(text, color = 'success') {
	notifier.text = text
	notifier.color = color
	notifier.icon = ICONS[color] || ICONS.info
	notifier.show = true
}
