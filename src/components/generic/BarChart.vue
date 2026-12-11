<template>
	<div class="chart">
		<div v-for="item in items" :key="item.id" class="bar">
			<div v-for="(child, index) in item[childrenProp]" :key="child.name" class="section" :style="barStyle(item, child, index)">

			</div>
		</div>
		
	</div>
</template>

<script>
export default {
	name: 'BarChart',
	props: {
		items: Array,
		childrenProp: String,
		weightProp: String,
		totalWidth: Number
	},
	methods: {
		nbChildren(item) {
			return item[this.childrenProp].length;
		},
		neutralChild(item) {
			return item[this.childrenProp].find(i => i.value === 0);
		},
		neutralChildIndex(item) {
			return item[this.childrenProp].findIndex(i => i.value === 0);
		},
		barStyle(item, child, childIndex) {
			let iLimit = 0;
			let sLimit = this.nbChildren(item);
			let diffFromMiddle = childIndex - this.neutralChildIndex(item);
			let redColor = 100 + diffFromMiddle * 100 / (iLimit - this.neutralChildIndex(item));
			let greenColor = 100 + diffFromMiddle * 100 / (sLimit - this.neutralChildIndex(item));
			if (isPositive && item[weightProp] >= child[weightProp]) {
				return {
					width: this.totalWidth / this.nbChildren(item)+1; // Doubled for neutral+ and neutral-
					'background-color': 'rgba(' + redColor + ',' + greenColor + ',' + 0 + ')',
					'background-size': ''
				};
			} else if (!isPositive && item[weightProp] <= child[weightProp]) {
				return {
					'background-color': 'rgba(' + 200 + ',' + 0 + ',' + 0 + ')',
					'background-size': ''
				};
			} else {
				return {
					'background-color': 'rgba(' + 200 + ',' + 200 + ',' + 0 + ')',
					'background-size': ''
				};
			}
		},
		barWidth() {
			if (diffFromMiddle === 0) {
				return 
			}
		}
	}
}
</script>

<style lang="scss" scoped>
</style>