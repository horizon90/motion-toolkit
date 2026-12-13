import { layout, prepare } from 'https://esm.sh/@chenglou/pretext'

async function initialisePretext() {
	await document.fonts.ready
	const prepared = new Map()

	for (const element of document.querySelectorAll('[data-pretext]')) {
		prepared.set(element, prepare(element.textContent, getComputedStyle(element).font))
	}

	const relayout = () => {
		for (const [element, handle] of prepared) {
			const { height } = layout(
				handle,
				element.clientWidth,
				parseFloat(getComputedStyle(element).lineHeight),
			)
			element.style.height = `${height}px`
		}
	}

	new ResizeObserver(relayout).observe(document.body)
	relayout()
}

initialisePretext()
