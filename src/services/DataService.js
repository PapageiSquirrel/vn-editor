import axios from 'axios'

import Tree from '../models/Tree'
import Character from '../models/Character'
import History from '../models/History'
import Location from '../models/Location'
import Trait from '../models/Trait'
import Trigger from '../models/Trigger'

import { cacheService, CACHE_TYPE, CACHE_KEY } from './CacheService'

const API_URL = "/api/";

class DataService {
	constructor() {
		this.pendingGets = {};
		this.pendingSets = {};
		this.adapters = {
			trees: treeAdapter,
			characters: characterAdapter,
			histories: historyAdapter,
			locations: locationAdapter,
			traits: traitAdapter,
			triggers: triggerAdapter
		}
	}

	_track(registry, collection, promise) {
		const tracked = promise.finally(() => {
			if (registry[collection] === tracked) {
				registry[collection] = null;
			}
		});
		registry[collection] = tracked;
		return tracked;
	}

	get(collection, params, keepCache) {
		if (keepCache) {
			let cacheKey = cacheService.getCacheKeyByCollection(collection);
			let cache = cacheService.getCache(CACHE_TYPE.SESSION, cacheKey);
			if (cache) {
				return Promise.resolve(this.revive(collection, cache));
			}
		}

		if (this.pendingGets[collection]) {
			return this.pendingGets[collection];
		}

		let id = params === PARAMETER.ALL ? null : this.adapters[collection].getIdentifier(params);
		// Wait for a save in progress on the same collection so we read fresh data
		let promise = (this.pendingSets[collection] || Promise.resolve())
			.catch(() => {})
			.then(() => axios.get(API_URL + collection + (id ? '?id=' + id : "")))
			.then(result => {
				return params !== PARAMETER.ALL ? this.adapters[collection].convert(result.data) : this.adapters[collection].convertAll(result.data);
			})
			.then(data => {
				if (keepCache) {
					let cacheKey = cacheService.getCacheKeyByCollection(collection);
					cacheService.addToCache(CACHE_TYPE.SESSION, cacheKey, JSON.stringify(data));
				}
				return data;
			});

		return this._track(this.pendingGets, collection, promise);
	}

	set(collection, operation, data, clearCache) {
		let params = this.adapters[collection].addIdentifier(data);
		// Saves on the same collection are chained so none is lost
		let promise = (this.pendingSets[collection] || Promise.resolve())
			.catch(() => {})
			.then(() => axios.post(API_URL + operation + "/" + collection, params))
			.then(result => {
				let saved = result.data;
				if (saved && clearCache) {
					let id = this.adapters[collection].getIdentifier();
					let cacheKey = cacheService.getCacheKeyByCollection(collection);
					let entry = Array.isArray(saved) && saved.find(el => el.id === id);
					if (entry) {
						cacheService.addToCache(CACHE_TYPE.SESSION, cacheKey, JSON.stringify(entry.data));
					}
				}
				return saved;
			});

		return this._track(this.pendingSets, collection, promise);
	}

	create(collection) {
		return this.adapters[collection].create();
	}

	// Rebuilds model instances from a plain JSON snapshot (used by undo)
	revive(collection, plain) {
		return this.adapters[collection].revive(plain);
	}
}

const COLLECTION = {
	TREES: "trees",
	CHARACTERS: "characters",
	HISTORIES: "histories",
	LOCATIONS: "locations",
	TRAITS: "traits",
	TRIGGERS: "triggers"
};

const OPERATION = {
	ADD: "add",
	UPDATE: "update",
	SAVE: "save",
	DELETE: "delete"
};

const PARAMETER = {
	ALL: "all"
};

const treeAdapter = {
	addIdentifier(data) {
		data.id |= cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
		return data;
	},
	getIdentifier(data) {
		return data && data.id || cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
	},
	convert(result) {
		if (Array.isArray(result)) {
			return result.map(r => new Tree(r.id, r.trunk, r.name));
		}
		return result && new Tree(result.id, result.trunk, result.name);
	},
	revive(plain) {
		return this.convert(plain);
	},
	convertAll() {
		// TODO: implementation for trees is not yet necessary
		return [];
	},
	create() {
		return new Tree();
	}
};

const characterAdapter = {
	addIdentifier(data) {
		let id = this.getIdentifier();
		return {
			id: id,
			data: data
		};
	},
	getIdentifier() {
		return cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
	},
	convert(result) {
		return result && result.data ? result.data.map(c => new Character(c.name, c.description, c.color, c.moods)) : [];
	},
	revive(plain) {
		return this.convert({ data: plain });
	},
	convertAll(result) {
		return result && result.reduce((res,l) => { 
			res[l.id] = l.data.map(c => new Character(c.name, c.description, c.color, c.moods));
			return res;
		}, {});
	},
	create() {
		return new Character("New Character", "description of the character");
	}
};

const historyAdapter = {
	addIdentifier(data) {
		return data;
	},
	getIdentifier(data) {
		return data && data.id;
	},
	convert(result) {
		return result ? result.map(h => new History(h.id, h.name, h.description)) : [];
	},
	revive(plain) {
		return this.convert(plain);
	},
	convertAll() {
		// TODO: implementation for stories is not yet necessary
		return [];
	},
	create() {
		return new History(null, "New Story", "Description of the story");
	}
};

const locationAdapter = {
	addIdentifier(data) {
		let id = this.getIdentifier();
		return {
			id: id,
			data: data
		};
	},
	getIdentifier() {
		return cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
	},
	convert(result) {
		return result && result.data ? result.data.map(l => new Location(l.name, l.description, l.places)) : [];
	},
	revive(plain) {
		return this.convert({ data: plain });
	},
	convertAll(result) {
		return result && result.reduce((res,l) => { 
			res[l.id] = l.data.map(loc => new Location(loc.name, loc.description, loc.places));
			return res;
		}, {});
	},
	create() {
		return new Location("New Location", "Description of the location", []);
	}
};


const traitAdapter = {
	addIdentifier(data) {
		let id = this.getIdentifier();
		return {
			id: id,
			data: data
		};
	},
	getIdentifier() {
		return cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
	},
	convert(result) {
		return result && result.data ? result.data.map(c => new Trait(c.name, c.steps)) : [];
	},
	revive(plain) {
		return this.convert({ data: plain });
	},
	convertAll(result) {
		return result && result.reduce((res,l) => { 
			res[l.id] = l.data.map(r => new Trait(r.name, r.steps));
			return res;
		}, {});
	},
	create() {
		return new Trait("New Trait");
	}
};

const triggerAdapter = {
	addIdentifier(data) {
		let id = this.getIdentifier();
		return {
			id: id,
			data: data
		};
	},
	getIdentifier() {
		return cacheService.getCache(CACHE_TYPE.SESSION, CACHE_KEY.HISTORY_IDENTIFIER);
	},
	convert(result) {
		return result && result.data ? result.data.map(c => new Trigger(c.name)) : [];
	},
	revive(plain) {
		return this.convert({ data: plain });
	},
	convertAll(result) {
		return result && result.reduce((res,l) => {
			res[l.id] = l.data.map(t => new Trigger(t.name));
			return res;
		}, {});
	},
	create() {
		return new Trigger("Trigger name");
	}
};

const dataService = new DataService();
export { dataService, COLLECTION, OPERATION, PARAMETER };