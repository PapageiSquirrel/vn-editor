class Condition {
	constructor(trait, operator, value) {
		this.id = conditionId++;
		this.trait = trait;
		if (operator != null) {
			this.operator = operator;
		}
		this.value = value
	}
}

let conditionId = 0;

export { Condition };