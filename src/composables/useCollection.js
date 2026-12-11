import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { dataService, OPERATION } from '../services/DataService'
import { notify } from '../stores/story'

/**
 * Loads one collection from the API and gives undo / save helpers.
 * Replaces the old NavData mixin.
 */
export function useCollection(collection, options = {}) {
	const {
		params = null,
		keepCache = false,
		clearCache = false,
		saveOnLeave = true,
		beforeSave = null,
		onLoaded = null,
		afterRevive = null,
		// Keys left out of the undo history (e.g. the tree cursor, which is only navigation)
		ignoreKeys = [],
		label = collection
	} = options

	const data = ref(null)
	const loaded = ref(false)
	const failed = ref(false)
	const saving = ref(false)
	const savedSnapshot = ref(null)
	const history = ref([])

	const replacer = ignoreKeys.length ? (key, value) => (ignoreKeys.includes(key) ? undefined : value) : undefined
	const snapshot = computed(() => (data.value == null ? null : JSON.stringify(data.value, replacer)))
	// Model ids are renumbered when data is rebuilt, so they are left out of the comparison
	const contentOf = value => (value == null ? null : JSON.stringify(value, (key, v) => (key === 'id' || ignoreKeys.includes(key) ? undefined : v)))
	const content = computed(() => contentOf(data.value))
	const dirty = computed(() => loaded.value && content.value !== savedSnapshot.value)
	let stopWatch = null

	function watchChanges() {
		stopWatch = watch(snapshot, (newVal, oldVal) => {
			if (oldVal == null || newVal === oldVal) {
				return
			}
			history.value.push(oldVal)
		})
	}

	function add() {
		const item = dataService.create(collection)
		if (Array.isArray(data.value)) {
			data.value.push(item)
		} else {
			data.value = item
		}
		return item
	}

	function remove(item) {
		if (!Array.isArray(data.value)) {
			return
		}
		const index = data.value.indexOf(item)
		if (index !== -1) {
			data.value.splice(index, 1)
		}
	}

	function undo() {
		if (!history.value.length) {
			return
		}
		stopWatch && stopWatch()
		const previous = data.value
		data.value = dataService.revive(collection, JSON.parse(history.value.pop()))
		if (afterRevive) afterRevive(data.value, previous)
		watchChanges()
	}

	async function save({ silent = false, force = false } = {}) {
		if (!dirty.value && !force) {
			if (!silent) notify('Everything is already saved', 'info')
			return
		}
		if (data.value == null) {
			return
		}
		if (beforeSave) {
			beforeSave(data.value)
		}
		const sent = content.value
		const payload = Array.isArray(data.value) ? [...data.value] : { ...data.value }
		saving.value = true
		try {
			await dataService.set(collection, OPERATION.SAVE, payload, clearCache)
			savedSnapshot.value = sent
			if (!silent) notify(`${label.charAt(0).toUpperCase() + label.slice(1)} saved`)
		} catch (e) {
			notify(`Could not save ${label}. Is the API server running?`, 'error')
		} finally {
			saving.value = false
		}
	}

	dataService.get(collection, params, keepCache)
		.then(result => {
			data.value = result
			loaded.value = true
			if (onLoaded) onLoaded({ data, add })
			savedSnapshot.value = content.value
			watchChanges()
		})
		.catch(() => {
			failed.value = true
			loaded.value = true
			notify(`Could not load ${label}. Is the API server running?`, 'error')
		})

	onBeforeUnmount(() => {
		stopWatch && stopWatch()
		// Same behaviour as the old editor: leaving a screen saves it
		if (saveOnLeave && dirty.value) {
			save({ silent: true })
		}
	})

	return { data, loaded, failed, saving, dirty, history, add, remove, undo, save }
}
