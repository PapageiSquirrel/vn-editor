import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

const midnight = {
	dark: true,
	colors: {
		background: '#13111b',
		surface: '#1c1927',
		'surface-bright': '#262236',
		'surface-light': '#2a2638',
		'surface-variant': '#cfc8e6',
		'on-surface-variant': '#1c1927',
		primary: '#f0a875',
		'on-primary': '#22160d',
		secondary: '#a396ff',
		'on-secondary': '#14102a',
		decisive: '#ef6f8a',
		'on-decisive': '#2a0d14',
		error: '#ef5b6b',
		info: '#7cc4f0',
		success: '#6fcf97',
		warning: '#f2c94c'
	},
	variables: {
		'border-color': '#cfc8e6',
		'border-opacity': 0.12,
		'medium-emphasis-opacity': 0.68
	}
}

export default createVuetify({
	theme: {
		defaultTheme: 'midnight',
		themes: { midnight }
	},
	defaults: {
		VBtn: { rounded: 'lg', class: 'text-none' },
		VCard: { rounded: 'xl' },
		VTextField: { variant: 'outlined', density: 'comfortable', color: 'primary' },
		VTextarea: { variant: 'outlined', density: 'comfortable', color: 'primary' },
		VSelect: { variant: 'outlined', density: 'comfortable', color: 'primary' },
		VFileInput: { variant: 'outlined', density: 'comfortable', color: 'primary' },
		VChip: { rounded: 'lg' },
		VTooltip: { location: 'bottom' }
	}
})
