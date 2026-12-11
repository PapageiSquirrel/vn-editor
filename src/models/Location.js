let locationId = 0;

export default class Location {
	constructor(name, description, places) {
		this.id = locationId++;
		this.name = name;
		this.description = description;
		this.places = places && places.map(p => new Place(p.name, p.backgroundImageUrl, p.fileName)) || [];
	}
}

class Place {
	constructor(name, backgroundImageUrl, fileName) {
		this.name = name;
		this.backgroundImageUrl = backgroundImageUrl;
		this.fileName = fileName;
	}
}