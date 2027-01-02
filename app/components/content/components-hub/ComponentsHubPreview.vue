<script setup lang="ts">
/**
 * A drawing of a component, for its card on the components hub. They're simple
 * shapes rather than the live reference components, since a Dialog, a Popover or
 * a Tooltip can't sit open inside a card, and that many live components would load their
 * code on the hub just for a picture.
 *
 * Every shape takes its color from a class below, which reads the docs' color
 * tokens, so the drawings follow light and dark mode, and system colors with
 * forced colors. The card hides the drawing from assistive technologies, since
 * its name and sentence already say what the component is.
 */
defineProps<{
	/** The component to draw, named as its folder in content/docs/3.components/. */
	name: string;
}>();

// Three rows of options, in a Checkbox Group, a Radio Group or a list.
const rows = [36, 60, 84];

// The OTP Input's six cells: where each one starts.
const cells = [36, 65, 94, 123, 152, 181];

// The Tag Group's tags, in two rows: where each starts, how wide it is, and its row.
const tags = [
	{ x: 44, width: 64, y: 30 },
	{ x: 114, width: 82, y: 30 },
	{ x: 44, width: 82, y: 66 },
	{ x: 132, width: 64, y: 66 },
];
</script>

<template>
	<svg class="hub-preview" viewBox="0 0 240 120" focusable="false" :data-preview="name">
		<!-- Button: a primary button beside a secondary one. -->
		<g v-if="name === 'button'">
			<rect class="accent" x="52" y="44" width="72" height="32" rx="8" />
			<rect class="on-accent" x="68" y="57" width="40" height="6" rx="3" />
			<rect class="paper" x="132" y="44" width="56" height="32" rx="8" />
			<rect class="text" x="146" y="57" width="28" height="6" rx="3" />
		</g>

		<!-- Field: a label, its control and a hint. -->
		<g v-else-if="name === 'field'">
			<rect class="text" x="60" y="26" width="48" height="6" rx="3" />
			<rect class="paper" x="60" y="40" width="120" height="30" rx="6" />
			<rect class="line" x="70" y="52" width="56" height="6" rx="3" />
			<rect class="line" x="60" y="80" width="88" height="5" rx="2.5" />
		</g>

		<!-- Form: a summary of two errors, a field and the button that sends it. -->
		<g v-else-if="name === 'form'">
			<rect class="paper" x="60" y="10" width="120" height="38" rx="6" />
			<rect class="text" x="70" y="18" width="60" height="6" rx="3" />
			<rect class="accent" x="70" y="30" width="48" height="4" rx="2" />
			<rect class="accent" x="70" y="38" width="64" height="4" rx="2" />
			<rect class="text" x="60" y="56" width="36" height="5" rx="2.5" />
			<rect class="paper" x="60" y="65" width="120" height="20" rx="5" />
			<rect class="accent" x="60" y="93" width="52" height="18" rx="5" />
			<rect class="on-accent" x="71" y="99.5" width="30" height="5" rx="2.5" />
		</g>

		<!-- Input: a focused input with a caret after its text. -->
		<g v-else-if="name === 'input'">
			<rect class="ring" x="36" y="40" width="168" height="40" rx="9" />
			<rect class="paper" x="40" y="44" width="160" height="32" rx="6" />
			<rect class="text" x="52" y="57" width="60" height="6" rx="3" />
			<rect class="accent" x="116" y="52" width="1.5" height="16" />
		</g>

		<!-- Number Input: a number between a minus and a plus. -->
		<g v-else-if="name === 'number-input'">
			<rect class="paper" x="40" y="44" width="160" height="32" rx="6" />
			<path class="stroke-accent" d="M52 60 h10 M178 60 h10 M183 55 v10" />
			<rect class="text" x="76" y="57" width="36" height="6" rx="3" />
		</g>

		<!-- Textarea: lines of text and a resize grip. -->
		<g v-else-if="name === 'textarea'">
			<rect class="paper" x="50" y="22" width="140" height="76" rx="6" />
			<rect class="text" x="62" y="36" width="104" height="5" rx="2.5" />
			<rect class="text" x="62" y="48" width="112" height="5" rx="2.5" />
			<rect class="text" x="62" y="60" width="72" height="5" rx="2.5" />
			<path class="stroke" d="M176 92 L184 84 M180 92 L184 88" />
		</g>

		<!-- OTP Input: a focused row of cells, with half a code and a caret after it. -->
		<g v-else-if="name === 'otp-input'">
			<rect class="ring" x="32" y="42" width="176" height="36" rx="9" />
			<rect v-for="x in cells" :key="x" class="paper" :x="x" y="46" width="23" height="28" rx="5" />
			<rect
				v-for="x in cells.slice(0, 3)"
				:key="`digit-${x}`"
				class="text"
				:x="x + 8"
				y="55"
				width="7"
				height="10"
				rx="2"
			/>
			<rect class="accent" x="133.5" y="52" width="1.5" height="16" />
		</g>

		<!-- Checkbox: checked, with its label. -->
		<g v-else-if="name === 'checkbox'">
			<rect class="accent" x="76" y="48" width="24" height="24" rx="5" />
			<path class="check" d="M82 60 l5 5 l8 -9" />
			<rect class="text" x="110" y="57" width="56" height="6" rx="3" />
		</g>

		<!-- Checkbox Group: three options, two of them checked. -->
		<g v-else-if="name === 'checkbox-group'">
			<g v-for="(y, index) in rows" :key="y">
				<rect
					:class="index === 1 ? 'paper' : 'accent'"
					x="78"
					:y="y - 9"
					width="18"
					height="18"
					rx="4"
				/>
				<path v-if="index !== 1" class="check" :d="`M82 ${y} l3.5 3.5 l6 -7`" />
				<rect class="text" x="106" :y="y - 3" :width="[64, 48, 56][index]" height="6" rx="3" />
			</g>
		</g>

		<!-- Radio Group: three options, the middle one picked. -->
		<g v-else-if="name === 'radio-group'">
			<g v-for="(y, index) in rows" :key="y">
				<circle :class="index === 1 ? 'paper-accent' : 'paper'" cx="87" :cy="y" r="9" />
				<circle v-if="index === 1" class="accent" cx="87" :cy="y" r="4.5" />
				<rect class="text" x="106" :y="y - 3" :width="[56, 64, 48][index]" height="6" rx="3" />
			</g>
		</g>

		<!-- Switch: on, with its label. -->
		<g v-else-if="name === 'switch'">
			<rect class="accent" x="71" y="46" width="48" height="28" rx="14" />
			<circle class="on-accent" cx="105" cy="60" r="10" />
			<rect class="text" x="129" y="57" width="40" height="6" rx="3" />
		</g>

		<!-- Select: its trigger, and the list open below it, with an option highlighted. -->
		<g v-else-if="name === 'select'">
			<rect class="paper" x="64" y="14" width="112" height="28" rx="6" />
			<rect class="text" x="74" y="25" width="48" height="6" rx="3" />
			<path class="stroke" d="M156 25 l5 5 l5 -5" />
			<rect class="paper" x="64" y="48" width="112" height="60" rx="6" />
			<rect class="tint" x="68" y="70" width="104" height="18" rx="4" />
			<rect class="line" x="78" y="57" width="56" height="5" rx="2.5" />
			<rect class="text" x="78" y="76.5" width="64" height="5" rx="2.5" />
			<rect class="line" x="78" y="95" width="44" height="5" rx="2.5" />
		</g>

		<!-- Combobox: a focused input, and the suggestions its text matches. -->
		<g v-else-if="name === 'combobox'">
			<rect class="ring" x="60" y="10" width="120" height="36" rx="9" />
			<rect class="paper" x="64" y="14" width="112" height="28" rx="6" />
			<rect class="text" x="74" y="25" width="28" height="6" rx="3" />
			<rect class="accent" x="105" y="20" width="1.5" height="16" />
			<rect class="paper" x="64" y="52" width="112" height="44" rx="6" />
			<rect class="tint" x="68" y="56" width="104" height="18" rx="4" />
			<rect class="accent" x="78" y="62.5" width="24" height="5" rx="2.5" />
			<rect class="text" x="102" y="62.5" width="36" height="5" rx="2.5" />
			<rect class="accent" x="78" y="81" width="24" height="5" rx="2.5" />
			<rect class="line" x="102" y="81" width="24" height="5" rx="2.5" />
		</g>

		<!-- Calendar: a month's title between its two buttons, and weeks of days with a range picked. -->
		<g v-else-if="name === 'calendar'">
			<rect class="paper" x="66" y="8" width="108" height="104" rx="8" />
			<path class="stroke" d="M80 19 l-4 4 l4 4" />
			<rect class="text" x="98" y="20" width="44" height="6" rx="3" />
			<path class="stroke" d="M160 19 l4 4 l-4 4" />
			<rect class="tint-accent" x="88" y="69" width="46" height="14" rx="4" />
			<g v-for="(y, week) in [40, 58, 76, 94]" :key="y">
				<circle
					v-for="(x, day) in [79, 95, 111, 127, 143, 159]"
					:key="x"
					:class="week === 2 && day > 0 && day < 4 ? 'accent' : 'line'"
					:cx="x"
					:cy="y"
					r="3.5"
				/>
			</g>
		</g>

		<!-- Date Picker: a date with its button and the line under it, and the calendar open with a day picked. -->
		<g v-else-if="name === 'date-picker'">
			<rect class="paper" x="52" y="8" width="136" height="26" rx="6" />
			<rect class="text" x="62" y="18" width="52" height="6" rx="3" />
			<rect class="stroke-accent" x="168" y="15" width="12" height="12" rx="2.5" />
			<path class="stroke-accent" d="M168 19.5 h12 M171.5 13 v3 M176.5 13 v3" />
			<rect class="line" x="52" y="40" width="76" height="4" rx="2" />
			<rect class="paper" x="92" y="50" width="96" height="62" rx="6" />
			<g v-for="(y, week) in [64, 81, 98]" :key="y">
				<circle
					v-for="(x, day) in [106, 123, 140, 157, 174]"
					:key="x"
					:class="week === 1 && day === 2 ? 'accent' : 'line'"
					:cx="x"
					:cy="y"
					:r="week === 1 && day === 2 ? 5.5 : 3.5"
				/>
			</g>
		</g>

		<!-- Time Picker: a time with its button, and the list open with the time picked and one taken. -->
		<g v-else-if="name === 'time-picker'">
			<rect class="paper" x="52" y="8" width="136" height="26" rx="6" />
			<rect class="text" x="62" y="18" width="40" height="6" rx="3" />
			<circle class="stroke-accent" cx="174" cy="21" r="6" />
			<path class="stroke-accent" d="M174 17.5 v3.5 l2.5 1.5" />
			<rect class="paper" x="52" y="40" width="136" height="72" rx="6" />
			<rect class="line" x="62" y="49" width="40" height="6" rx="3" />
			<rect class="text" x="62" y="65" width="40" height="6" rx="3" />
			<path class="stroke-accent" d="m169 68 3.5 3.5 6 -7" />
			<rect class="line" x="62" y="81" width="40" height="6" rx="3" />
			<rect class="line" x="134" y="82" width="44" height="4" rx="2" />
			<rect class="line" x="62" y="97" width="40" height="6" rx="3" />
		</g>

		<!-- Color Picker: a hex field over its panel, with the square and the hue track. -->
		<g v-else-if="name === 'color-picker'">
			<rect class="paper" x="52" y="8" width="136" height="26" rx="6" />
			<rect class="accent" x="59" y="14" width="14" height="14" rx="3" />
			<rect class="text" x="82" y="18" width="46" height="6" rx="3" />
			<rect class="line" x="52" y="40" width="64" height="4" rx="2" />
			<rect class="paper" x="52" y="50" width="104" height="62" rx="6" />
			<rect class="tint-accent" x="60" y="58" width="68" height="46" rx="3" />
			<circle class="stroke-accent" cx="108" cy="72" r="5" />
			<rect class="line" x="136" y="58" width="12" height="46" rx="3" />
			<rect class="accent" x="134" y="76" width="16" height="5" rx="2.5" />
		</g>

		<!-- File Upload: the area to drop files on, over a file on its way. -->
		<g v-else-if="name === 'file-upload'">
			<rect
				class="stroke-accent"
				x="52"
				y="12"
				width="136"
				height="54"
				rx="6"
				stroke-dasharray="6 5"
			/>
			<path class="stroke-accent" d="M120 48 v-18 M112 37 l8 -8 8 8 M108 48 v6 h24 v-6" />
			<rect class="paper" x="52" y="76" width="136" height="32" rx="6" />
			<rect class="tint-accent" x="59" y="83" width="18" height="18" rx="4" />
			<rect class="text" x="85" y="84" width="44" height="6" rx="3" />
			<rect class="line" x="85" y="96" width="82" height="4" rx="2" />
			<rect class="accent" x="85" y="96" width="50" height="4" rx="2" />
			<path class="stroke" d="M174 82 l6 6 M180 82 l-6 6" />
		</g>

		<!-- Tag: a label with its remove button. -->
		<g v-else-if="name === 'tag'">
			<rect class="tint-accent" x="72" y="46" width="96" height="28" rx="14" />
			<rect class="accent" x="86" y="57" width="44" height="6" rx="3" />
			<path class="stroke-accent" d="M146 56 l8 8 M154 56 l-8 8" />
		</g>

		<!-- Tag Group: tags wrapping onto a second row. -->
		<g v-else-if="name === 'tag-group'">
			<g v-for="tag in tags" :key="`${tag.x},${tag.y}`">
				<rect class="tint-accent" :x="tag.x" :y="tag.y" :width="tag.width" height="24" rx="12" />
				<rect
					class="accent"
					:x="tag.x + 11"
					:y="tag.y + 9.5"
					:width="tag.width - 36"
					height="5"
					rx="2.5"
				/>
				<path
					class="stroke-accent"
					:d="`M${tag.x + tag.width - 17} ${tag.y + 9} l6 6 m0 -6 l-6 6`"
				/>
			</g>
		</g>

		<!-- Toggle Group: three items in a row, with the first one on. -->
		<g v-else-if="name === 'toggle-group'">
			<rect class="accent" x="36" y="44" width="52" height="32" rx="8" />
			<rect class="on-accent" x="48" y="57" width="28" height="6" rx="3" />
			<rect class="paper" x="94" y="44" width="52" height="32" rx="8" />
			<rect class="text" x="106" y="57" width="28" height="6" rx="3" />
			<rect class="paper" x="152" y="44" width="52" height="32" rx="8" />
			<rect class="text" x="164" y="57" width="28" height="6" rx="3" />
		</g>

		<!-- Field Group: a select, an input and a button, joined into one bar. -->
		<g v-else-if="name === 'field-group'">
			<path class="paper" d="M84 44 h-48 a8 8 0 0 0 -8 8 v16 a8 8 0 0 0 8 8 h48 z" />
			<rect class="text" x="40" y="57" width="20" height="6" rx="3" />
			<path class="stroke" d="M67 58 l4 4 l4 -4" />
			<rect class="paper" x="84" y="44" width="72" height="32" />
			<rect class="line" x="96" y="57" width="36" height="6" rx="3" />
			<path class="accent" d="M156 44 h48 a8 8 0 0 1 8 8 v16 a8 8 0 0 1 -8 8 h-48 z" />
			<rect class="on-accent" x="168" y="57" width="32" height="6" rx="3" />
		</g>

		<!-- Toolbar: two tools and two toggles with a separator between them, and focus on the first. -->
		<g v-else-if="name === 'toolbar'">
			<rect class="paper" x="24" y="44" width="40" height="32" rx="8" />
			<rect class="text" x="34" y="57" width="20" height="6" rx="3" />
			<rect class="stroke" x="20" y="40" width="48" height="40" rx="11" />
			<rect class="paper" x="72" y="44" width="40" height="32" rx="8" />
			<rect class="text" x="82" y="57" width="20" height="6" rx="3" />
			<path class="stroke" d="M120 44 v32" />
			<rect class="accent" x="128" y="44" width="40" height="32" rx="8" />
			<rect class="on-accent" x="138" y="57" width="20" height="6" rx="3" />
			<rect class="paper" x="176" y="44" width="40" height="32" rx="8" />
			<rect class="text" x="186" y="57" width="20" height="6" rx="3" />
		</g>

		<!-- Dialog: a modal over a dimmed page, with its title, text and actions. -->
		<g v-else-if="name === 'dialog'">
			<rect class="line" x="20" y="16" width="80" height="6" rx="3" />
			<rect class="line" x="20" y="32" width="200" height="5" rx="2.5" />
			<rect class="line" x="20" y="44" width="180" height="5" rx="2.5" />
			<rect class="line" x="20" y="56" width="196" height="5" rx="2.5" />
			<rect class="line" x="20" y="68" width="150" height="5" rx="2.5" />
			<rect class="backdrop" width="240" height="120" />
			<rect class="paper" x="60" y="20" width="120" height="80" rx="8" />
			<rect class="text" x="72" y="32" width="56" height="7" rx="3.5" />
			<path class="stroke" d="M162 32 l7 7 m0 -7 l-7 7" />
			<rect class="line" x="72" y="47" width="92" height="5" rx="2.5" />
			<rect class="line" x="72" y="57" width="76" height="5" rx="2.5" />
			<rect class="paper" x="98" y="76" width="34" height="14" rx="4" />
			<rect class="accent" x="136" y="76" width="34" height="14" rx="4" />
		</g>

		<!-- Confirm Dialog: a question with a mark, over a dimmed page, and focus on its safe button. -->
		<g v-else-if="name === 'confirm-dialog'">
			<rect class="line" x="20" y="16" width="80" height="6" rx="3" />
			<rect class="line" x="20" y="32" width="200" height="5" rx="2.5" />
			<rect class="line" x="20" y="44" width="180" height="5" rx="2.5" />
			<rect class="line" x="20" y="100" width="150" height="5" rx="2.5" />
			<rect class="backdrop" width="240" height="120" />
			<rect class="paper" x="54" y="26" width="132" height="68" rx="8" />
			<rect class="text" x="66" y="38" width="62" height="7" rx="3.5" />
			<path class="stroke" d="M133 39.5 a3 3 0 1 1 4 2.8 q-1.2 .6 -1.2 1.7 m0 2.2 v.2" />
			<rect class="line" x="66" y="53" width="100" height="5" rx="2.5" />
			<rect class="paper" x="78" y="70" width="46" height="14" rx="4" />
			<rect class="stroke" x="75.5" y="67.5" width="51" height="19" rx="6" />
			<rect class="accent" x="132" y="70" width="42" height="14" rx="4" />
		</g>

		<!-- Drawer: a panel on the end edge, at full height, with the page dimmed behind it. -->
		<g v-else-if="name === 'drawer'">
			<rect class="line" x="20" y="16" width="80" height="6" rx="3" />
			<rect class="line" x="20" y="32" width="200" height="5" rx="2.5" />
			<rect class="line" x="20" y="44" width="180" height="5" rx="2.5" />
			<rect class="line" x="20" y="56" width="196" height="5" rx="2.5" />
			<rect class="line" x="20" y="68" width="150" height="5" rx="2.5" />
			<rect class="backdrop" width="240" height="120" />
			<rect class="paper" x="136" y="-1" width="105" height="122" />
			<rect class="text" x="148" y="14" width="48" height="7" rx="3.5" />
			<path class="stroke" d="M218 14 l7 7 m0 -7 l-7 7" />
			<rect class="line" x="148" y="34" width="76" height="5" rx="2.5" />
			<rect class="line" x="148" y="46" width="60" height="5" rx="2.5" />
			<rect class="line" x="148" y="58" width="70" height="5" rx="2.5" />
			<rect class="paper" x="148" y="94" width="34" height="14" rx="4" />
			<rect class="accent" x="190" y="94" width="34" height="14" rx="4" />
		</g>

		<!-- Popover: a panel open above the button that opened it, pointing at it. -->
		<g v-else-if="name === 'popover'">
			<rect class="paper" x="52" y="14" width="136" height="48" rx="8" />
			<path class="paper" d="M68 61.5 L76 69.5 L84 61.5" />
			<rect class="cover" x="68.5" y="59" width="15" height="3.5" />
			<rect class="text" x="64" y="26" width="60" height="6" rx="3" />
			<rect class="line" x="64" y="39" width="108" height="5" rx="2.5" />
			<rect class="line" x="64" y="49" width="84" height="5" rx="2.5" />
			<rect class="paper" x="52" y="76" width="48" height="26" rx="6" />
			<rect class="text" x="62" y="86.5" width="28" height="5" rx="2.5" />
		</g>

		<!-- Tooltip: a short hint above an icon-only button. -->
		<g v-else-if="name === 'tooltip'">
			<rect class="inverted" x="76" y="24" width="88" height="28" rx="6" />
			<path class="inverted" d="M113 51.5 L120 58.5 L127 51.5 Z" />
			<rect class="on-inverted" x="88" y="35.5" width="64" height="5" rx="2.5" />
			<rect class="paper" x="104" y="66" width="32" height="32" rx="8" />
			<circle class="stroke" cx="120" cy="82" r="6" />
		</g>

		<!-- Dropdown Menu: a "more" button, and the actions it opened below it, with a separator. -->
		<g v-else-if="name === 'dropdown-menu'">
			<rect class="paper" x="64" y="10" width="28" height="28" rx="6" />
			<circle class="text" cx="71" cy="24" r="2" />
			<circle class="text" cx="78" cy="24" r="2" />
			<circle class="text" cx="85" cy="24" r="2" />
			<rect class="paper" x="64" y="44" width="112" height="66" rx="6" />
			<rect class="tint" x="68" y="48" width="104" height="18" rx="4" />
			<circle class="stroke" cx="80" cy="57" r="4" />
			<rect class="text" x="90" y="54.5" width="48" height="5" rx="2.5" />
			<circle class="stroke" cx="80" cy="75" r="4" />
			<rect class="line" x="90" y="72.5" width="56" height="5" rx="2.5" />
			<rect class="line" x="68" y="86" width="104" height="1.5" />
			<circle class="stroke" cx="80" cy="98" r="4" />
			<rect class="line" x="90" y="95.5" width="40" height="5" rx="2.5" />
		</g>

		<!-- Context Menu: a list with a marked row, and the menu open at the pointer over it. -->
		<g v-else-if="name === 'context-menu'">
			<rect class="paper" x="32" y="12" width="176" height="96" rx="6" />
			<rect class="line" x="46" y="25" width="64" height="5" rx="2.5" />
			<rect class="stroke-accent" x="36" y="38" width="168" height="24" rx="4" />
			<rect class="text" x="46" y="47.5" width="48" height="5" rx="2.5" />
			<rect class="line" x="46" y="70" width="56" height="5" rx="2.5" />
			<rect class="line" x="46" y="92" width="40" height="5" rx="2.5" />
			<rect class="paper" x="112" y="50" width="84" height="62" rx="6" />
			<rect class="tint" x="116" y="54" width="76" height="18" rx="4" />
			<rect class="text" x="124" y="60.5" width="40" height="5" rx="2.5" />
			<rect class="line" x="124" y="78.5" width="52" height="5" rx="2.5" />
			<rect class="line" x="116" y="91" width="76" height="1.5" />
			<rect class="line" x="124" y="99.5" width="34" height="5" rx="2.5" />
		</g>

		<!-- Command Palette: a text field over a dimmed page, and the first match highlighted under it. -->
		<g v-else-if="name === 'command-palette'">
			<rect class="line" x="20" y="16" width="80" height="6" rx="3" />
			<rect class="line" x="20" y="32" width="200" height="5" rx="2.5" />
			<rect class="line" x="20" y="68" width="150" height="5" rx="2.5" />
			<rect class="line" x="20" y="104" width="180" height="5" rx="2.5" />
			<rect class="backdrop" width="240" height="120" />
			<rect class="paper" x="50" y="12" width="140" height="92" rx="8" />
			<rect class="text" x="62" y="24" width="28" height="6" rx="3" />
			<rect class="accent" x="93" y="19" width="1.5" height="16" />
			<rect class="line" x="50" y="41" width="140" height="1.5" />
			<rect class="tint-accent" x="56" y="48" width="128" height="18" rx="4" />
			<rect class="accent" x="66" y="54.5" width="56" height="5" rx="2.5" />
			<rect class="accent" x="160" y="54.5" width="14" height="5" rx="2.5" />
			<rect class="text" x="66" y="73.5" width="44" height="5" rx="2.5" />
			<rect class="line" x="160" y="73.5" width="14" height="5" rx="2.5" />
			<rect class="text" x="66" y="88.5" width="64" height="5" rx="2.5" />
		</g>

		<!-- Link: an underlined link in a paragraph. -->
		<g v-else-if="name === 'link'">
			<rect class="line" x="52" y="38" width="136" height="5" rx="2.5" />
			<rect class="line" x="52" y="57" width="36" height="5" rx="2.5" />
			<rect class="accent" x="96" y="56" width="56" height="7" rx="3.5" />
			<rect class="accent" x="96" y="67" width="56" height="2" />
			<rect class="line" x="160" y="57" width="28" height="5" rx="2.5" />
			<rect class="line" x="52" y="80" width="92" height="5" rx="2.5" />
		</g>

		<!-- Breadcrumb: two steps and the current page, with a chevron before all but the first. -->
		<g v-else-if="name === 'breadcrumb'">
			<rect class="accent" x="36" y="57" width="36" height="6" rx="3" />
			<path class="stroke" d="M82 55l5 5l-5 5" />
			<rect class="accent" x="97" y="57" width="44" height="6" rx="3" />
			<path class="stroke" d="M151 55l5 5l-5 5" />
			<rect class="text" x="166" y="56" width="38" height="8" rx="4" />
		</g>

		<!-- Navbar: a page with its bar at the top, which has the brand, two links, a search and an action. -->
		<g v-else-if="name === 'navbar'">
			<rect class="paper" x="28" y="16" width="184" height="88" rx="8" />
			<circle class="accent" cx="42" cy="32" r="5" />
			<rect class="text" x="56" y="29" width="22" height="6" rx="3" />
			<rect class="line" x="84" y="29" width="22" height="6" rx="3" />
			<rect class="line" x="116" y="25" width="50" height="14" rx="4" />
			<rect class="accent" x="174" y="25" width="28" height="14" rx="4" />
			<rect class="line" x="28" y="47" width="184" height="1.5" />
			<rect class="text" x="44" y="62" width="64" height="6" rx="3" />
			<rect class="line" x="44" y="76" width="152" height="5" rx="2.5" />
			<rect class="line" x="44" y="88" width="112" height="5" rx="2.5" />
		</g>

		<!-- App layout: a frame with a bar across the top, a sidebar at the start, the page and an end panel. -->
		<g v-else-if="name === 'app-layout'">
			<rect class="paper" x="28" y="12" width="184" height="96" rx="8" />
			<circle class="accent" cx="42" cy="24" r="4" />
			<rect class="text" x="52" y="21" width="24" height="6" rx="3" />
			<rect class="line" x="176" y="21" width="24" height="6" rx="3" />
			<rect class="line" x="28" y="36" width="184" height="1.5" />
			<rect class="line" x="76" y="36" width="1.5" height="72" />
			<rect class="tint" x="34" y="44" width="36" height="12" rx="3" />
			<rect class="text" x="40" y="47.5" width="22" height="5" rx="2.5" />
			<rect class="line" x="40" y="65" width="26" height="5" rx="2.5" />
			<rect class="line" x="40" y="79" width="20" height="5" rx="2.5" />
			<rect class="text" x="88" y="48" width="40" height="7" rx="3.5" />
			<rect class="line" x="88" y="65" width="62" height="5" rx="2.5" />
			<rect class="line" x="88" y="77" width="54" height="5" rx="2.5" />
			<rect class="line" x="88" y="89" width="58" height="5" rx="2.5" />
			<rect class="line" x="164" y="36" width="1.5" height="72" />
			<rect class="line" x="174" y="49" width="28" height="5" rx="2.5" />
			<rect class="line" x="174" y="61" width="22" height="5" rx="2.5" />
		</g>

		<!-- Navigation menu: a row of a section and two links, with the section open under it. -->
		<g v-else-if="name === 'navigation-menu'">
			<rect class="text" x="44" y="24" width="36" height="6" rx="3" />
			<path class="stroke" d="M86 25l4 4l4 -4" />
			<rect class="accent" x="44" y="36" width="36" height="3" />
			<rect class="line" x="116" y="24" width="30" height="6" rx="3" />
			<rect class="line" x="166" y="24" width="30" height="6" rx="3" />
			<rect class="paper" x="36" y="48" width="112" height="54" rx="6" />
			<rect class="accent" x="44" y="58" width="3" height="10" />
			<rect class="text" x="54" y="60" width="52" height="6" rx="3" />
			<rect class="line" x="54" y="80" width="68" height="6" rx="3" />
		</g>

		<!-- Hamburger menu: three bars and the word beside them, with the focus ring around both. -->
		<g v-else-if="name === 'hamburger-menu'">
			<rect class="stroke" x="62" y="36" width="116" height="48" rx="10" />
			<rect class="accent" x="78" y="48" width="32" height="4" rx="2" />
			<rect class="accent" x="78" y="58" width="32" height="4" rx="2" />
			<rect class="accent" x="78" y="68" width="32" height="4" rx="2" />
			<rect class="text" x="122" y="56" width="40" height="8" rx="4" />
		</g>

		<!-- Tabs: three tabs over their line, the first one open, and its panel. -->
		<g v-else-if="name === 'tabs'">
			<rect class="text" x="56" y="30" width="28" height="6" rx="3" />
			<rect class="line" x="104" y="30" width="32" height="6" rx="3" />
			<rect class="line" x="156" y="30" width="28" height="6" rx="3" />
			<rect class="line" x="44" y="46" width="152" height="1.5" />
			<rect class="accent" x="44" y="45" width="52" height="3" />
			<rect class="paper" x="44" y="58" width="152" height="46" rx="6" />
			<rect class="text" x="56" y="70" width="72" height="5" rx="2.5" />
			<rect class="line" x="56" y="84" width="112" height="5" rx="2.5" />
		</g>

		<!-- Accordion: three sections with a line between them, the first one open. -->
		<g v-else-if="name === 'accordion'">
			<rect class="paper" x="52" y="12" width="136" height="96" rx="8" />
			<rect class="text" x="64" y="24" width="64" height="6" rx="3" />
			<path class="stroke" d="M167 29.5 l5 -5 l5 5" />
			<rect class="line" x="64" y="39" width="104" height="5" rx="2.5" />
			<rect class="line" x="64" y="49" width="80" height="5" rx="2.5" />
			<rect class="line" x="52" y="62" width="136" height="1.5" />
			<rect class="text" x="64" y="71" width="76" height="6" rx="3" />
			<path class="stroke" d="M167 71.5 l5 5 l5 -5" />
			<rect class="line" x="52" y="85" width="136" height="1.5" />
			<rect class="text" x="64" y="94" width="52" height="6" rx="3" />
			<path class="stroke" d="M167 94.5 l5 5 l5 -5" />
		</g>

		<!-- Tree View: an open branch with its items, one of them selected, and a closed branch. -->
		<g v-else-if="name === 'tree-view'">
			<rect class="paper" x="52" y="12" width="136" height="96" rx="8" />
			<path class="stroke" d="M65 26.5 l4 4 l4 -4" />
			<rect class="text" x="80" y="25" width="56" height="6" rx="3" />
			<rect class="line" x="68.5" y="38" width="1" height="42" />
			<rect class="line" x="94" y="43" width="64" height="5" rx="2.5" />
			<rect class="tint" x="76" y="55" width="104" height="17" rx="3" />
			<rect class="accent" x="76" y="55" width="3" height="17" rx="1.5" />
			<rect class="text" x="94" y="60.5" width="48" height="6" rx="3" />
			<path class="stroke" d="M67 85 l4 4 l-4 4" />
			<rect class="text" x="80" y="86" width="40" height="6" rx="3" />
		</g>

		<!-- Sidebar: a panel of icons and labels beside the page, with the second item current. -->
		<g v-else-if="name === 'sidebar'">
			<rect class="paper" x="40" y="12" width="160" height="96" rx="8" />
			<rect class="line" x="104" y="12" width="1" height="96" />
			<rect class="stroke" x="50" y="22" width="7" height="7" rx="2" />
			<rect class="text" x="64" y="22.5" width="28" height="6" rx="3" />
			<rect class="tint" x="45" y="37" width="54" height="17" rx="3" />
			<rect class="accent" x="45" y="37" width="3" height="17" rx="1.5" />
			<rect class="stroke" x="52" y="42" width="7" height="7" rx="2" />
			<rect class="text" x="66" y="42.5" width="26" height="6" rx="3" />
			<rect class="stroke" x="50" y="63" width="7" height="7" rx="2" />
			<rect class="line" x="64" y="64" width="30" height="5" rx="2.5" />
			<rect class="stroke" x="50" y="83" width="7" height="7" rx="2" />
			<rect class="line" x="64" y="84" width="22" height="5" rx="2.5" />
			<rect class="text" x="118" y="28" width="44" height="7" rx="3.5" />
			<rect class="line" x="118" y="46" width="68" height="5" rx="2.5" />
			<rect class="line" x="118" y="58" width="58" height="5" rx="2.5" />
			<rect class="line" x="118" y="70" width="64" height="5" rx="2.5" />
		</g>

		<!-- Pagination: an arrow at each end, two pages, the current one and an ellipsis. -->
		<g v-else-if="name === 'pagination'">
			<path class="stroke" d="M40 54 l-6 6 l6 6" />
			<rect class="paper" x="56" y="47" width="26" height="26" rx="6" />
			<rect class="text" x="64" y="57" width="10" height="6" rx="3" />
			<rect class="accent" x="90" y="47" width="26" height="26" rx="6" />
			<rect class="on-accent" x="98" y="57" width="10" height="6" rx="3" />
			<rect class="paper" x="124" y="47" width="26" height="26" rx="6" />
			<rect class="text" x="132" y="57" width="10" height="6" rx="3" />
			<circle class="text" cx="165" cy="60" r="2" />
			<circle class="text" cx="173" cy="60" r="2" />
			<circle class="text" cx="181" cy="60" r="2" />
			<path class="stroke" d="M200 54 l6 6 l-6 6" />
		</g>

		<!-- Stepper: three marks on a line. One is done, one is current and one is still to do. -->
		<g v-else-if="name === 'stepper'">
			<path class="stroke" d="M70 50 h32 M138 50 h32" />
			<circle class="accent" cx="52" cy="50" r="12" />
			<path class="check" d="M46.5 50.5 l4 4 l7 -8" />
			<circle class="paper-accent" cx="120" cy="50" r="12" />
			<circle class="ring" cx="120" cy="50" r="11" />
			<rect class="text" x="116" y="47" width="8" height="6" rx="3" />
			<circle class="paper" cx="188" cy="50" r="12" />
			<rect class="line" x="184" y="47" width="8" height="6" rx="3" />
			<rect class="line" x="36" y="74" width="32" height="5" rx="2.5" />
			<rect class="text" x="98" y="73" width="44" height="7" rx="3.5" />
			<rect class="line" x="172" y="74" width="32" height="5" rx="2.5" />
		</g>

		<!-- Spinner: a track, and the arc that turns around it. -->
		<g v-else-if="name === 'spinner'">
			<circle class="track" cx="120" cy="60" r="22" />
			<path class="arc" d="M120 38 A22 22 0 0 1 142 60" />
		</g>

		<!-- Avatar: a photo, initials with a status, and a team's square with an icon. -->
		<g v-else-if="name === 'avatar'">
			<circle class="tint-accent" cx="64" cy="60" r="22" />
			<circle class="accent" cx="64" cy="53" r="7" />
			<path class="accent" d="M50.5 74 A13.5 11 0 0 1 77.5 74 A20 20 0 0 1 50.5 74 Z" />
			<circle class="paper" cx="120" cy="60" r="22" />
			<path class="stroke" d="M109 67 L114.5 53 L120 67 M111 62.5 H118 M125 53 V67 H132" />
			<circle class="cover" cx="136" cy="76" r="8" />
			<circle class="accent" cx="136" cy="76" r="5.5" />
			<rect class="paper" x="154" y="38" width="44" height="44" rx="8" />
			<rect class="line" x="165" y="49" width="9" height="9" rx="2" />
			<rect class="line" x="178" y="49" width="9" height="9" rx="2" />
			<rect class="line" x="165" y="62" width="9" height="9" rx="2" />
			<rect class="line" x="178" y="62" width="9" height="9" rx="2" />
		</g>

		<!-- Avatar Group: three overlapping faces, the first on top, and the count of the rest. -->
		<g v-else-if="name === 'avatar-group'">
			<rect class="paper" x="138" y="40" width="54" height="40" rx="20" />
			<path
				class="stroke"
				d="M164 60 H172 M168 56 V64 M178 55 H183 L180.5 59 A3 3 0 1 1 177.5 63"
			/>
			<circle class="cover" cx="128" cy="60" r="23" />
			<circle class="paper" cx="128" cy="60" r="20" />
			<circle class="line" cx="128" cy="54" r="6" />
			<path class="line" d="M116 72 A12 9 0 0 1 140 72 A17 17 0 0 1 116 72 Z" />
			<circle class="cover" cx="98" cy="60" r="23" />
			<circle class="paper" cx="98" cy="60" r="20" />
			<circle class="line" cx="98" cy="54" r="6" />
			<path class="line" d="M86 72 A12 9 0 0 1 110 72 A17 17 0 0 1 86 72 Z" />
			<circle class="cover" cx="68" cy="60" r="23" />
			<circle class="tint-accent" cx="68" cy="60" r="20" />
			<circle class="accent" cx="68" cy="54" r="6" />
			<path class="accent" d="M56 72 A12 9 0 0 1 80 72 A17 17 0 0 1 56 72 Z" />
		</g>

		<!-- Progress: a label and a count, above a track that's partly filled. -->
		<g v-else-if="name === 'progress'">
			<rect class="text" x="50" y="42" width="56" height="6" rx="3" />
			<rect class="line" x="162" y="42" width="28" height="6" rx="3" />
			<rect class="paper" x="50" y="60" width="140" height="12" rx="6" />
			<rect class="accent" x="50" y="60" width="84" height="12" rx="6" />
		</g>

		<!-- Slider: a label and a value, above a range with two thumbs. -->
		<g v-else-if="name === 'slider'">
			<rect class="text" x="50" y="36" width="42" height="6" rx="3" />
			<rect class="line" x="150" y="36" width="40" height="6" rx="3" />
			<rect class="paper" x="50" y="60" width="140" height="8" rx="4" />
			<rect class="accent" x="82" y="60" width="70" height="8" rx="4" />
			<circle class="accent" cx="82" cy="64" r="9" />
			<circle class="accent" cx="152" cy="64" r="9" />
		</g>

		<!-- Page Hero: a short line, a title, a sentence and two buttons, beside an image. -->
		<g v-else-if="name === 'page-hero'">
			<rect class="accent" x="28" y="26" width="24" height="5" rx="2.5" />
			<rect class="text" x="28" y="38" width="84" height="8" rx="4" />
			<rect class="text" x="28" y="50" width="60" height="8" rx="4" />
			<rect class="line" x="28" y="66" width="76" height="5" rx="2.5" />
			<rect class="accent" x="28" y="80" width="38" height="14" rx="4" />
			<rect class="paper" x="72" y="80" width="34" height="14" rx="4" />
			<rect class="tint-accent" x="128" y="22" width="84" height="76" rx="6" />
			<circle class="accent" cx="170" cy="60" r="14" />
		</g>

		<!-- Splitter: two panels with lines of text, and a line with a grip between them. -->
		<g v-else-if="name === 'splitter'">
			<rect class="paper" x="40" y="18" width="160" height="84" rx="6" />
			<rect class="text" x="52" y="32" width="34" height="5" rx="2.5" />
			<rect class="line" x="52" y="46" width="28" height="5" rx="2.5" />
			<rect class="line" x="52" y="60" width="34" height="5" rx="2.5" />
			<rect class="text" x="118" y="32" width="50" height="5" rx="2.5" />
			<rect class="line" x="118" y="46" width="70" height="5" rx="2.5" />
			<rect class="line" x="118" y="60" width="62" height="5" rx="2.5" />
			<rect class="line" x="118" y="74" width="66" height="5" rx="2.5" />
			<path class="stroke-accent" d="M102 18 V102" />
			<rect class="accent" x="98" y="46" width="8" height="28" rx="4" />
		</g>

		<!-- Alert: an icon, a heading, a message and an action, in the page between lines of text. -->
		<g v-else-if="name === 'alert'">
			<rect class="line" x="36" y="14" width="120" height="5" rx="2.5" />
			<rect class="tint-accent" x="36" y="30" width="168" height="60" rx="6" />
			<path class="stroke-accent" d="M54 40 l9 15 h-18 Z M54 46 v3" />
			<rect class="text" x="72" y="42" width="80" height="6" rx="3" />
			<rect class="line" x="72" y="54" width="104" height="5" rx="2.5" />
			<rect class="paper" x="72" y="67" width="36" height="14" rx="4" />
			<path class="stroke" d="M186 41 l7 7 m0 -7 l-7 7" />
			<rect class="line" x="36" y="101" width="152" height="5" rx="2.5" />
		</g>

		<!-- Skeleton: a circle beside two lines of text, above a block. -->
		<g v-else-if="name === 'skeleton'">
			<circle class="line" cx="66" cy="36" r="14" />
			<rect class="line" x="90" y="26" width="100" height="7" rx="3.5" />
			<rect class="line" x="90" y="40" width="60" height="7" rx="3.5" />
			<rect class="line" x="52" y="62" width="138" height="38" rx="6" />
		</g>

		<!-- Empty State: a folder, a heading, a line of text and an action, centered. -->
		<g v-else-if="name === 'empty-state'">
			<path class="stroke" d="M106 20 h9 l4 5 h15 v17 h-28 Z" />
			<rect class="text" x="86" y="54" width="68" height="6" rx="3" />
			<rect class="line" x="72" y="67" width="96" height="5" rx="2.5" />
			<rect class="accent" x="98" y="82" width="44" height="16" rx="5" />
		</g>

		<!-- Placeholder: a dashed box with a label in the middle, above two lines of real text. -->
		<g v-else-if="name === 'placeholder'">
			<rect class="stroke" x="52" y="18" width="136" height="58" rx="6" stroke-dasharray="5 5" />
			<rect class="accent" x="94" y="44" width="52" height="6" rx="3" />
			<rect class="text" x="52" y="87" width="88" height="6" rx="3" />
			<rect class="line" x="52" y="99" width="136" height="5" rx="2.5" />
		</g>

		<!-- Toast: two short messages stacked in the corner, each with an icon and a close button. -->
		<g v-else-if="name === 'toast'">
			<rect class="line" x="20" y="18" width="92" height="5" rx="2.5" />
			<rect class="line" x="20" y="30" width="72" height="5" rx="2.5" />
			<rect class="paper" x="76" y="44" width="148" height="28" rx="6" />
			<circle class="stroke" cx="90" cy="58" r="5" />
			<rect class="text" x="102" y="55.5" width="72" height="5" rx="2.5" />
			<path class="stroke" d="M206 54 L214 62 M214 54 L206 62" />
			<rect class="paper" x="76" y="78" width="148" height="28" rx="6" />
			<circle class="stroke" cx="90" cy="92" r="5" />
			<rect class="text" x="102" y="89.5" width="56" height="5" rx="2.5" />
			<rect class="tint-accent" x="166" y="85" width="30" height="14" rx="4" />
			<path class="stroke" d="M206 88 L214 96 M214 88 L206 96" />
		</g>

		<!-- Badge: a heading's text with a count after it, and a status in a softer badge. -->
		<g v-else-if="name === 'badge'">
			<rect class="text" x="66" y="37" width="72" height="8" rx="4" />
			<circle class="accent" cx="160" cy="41" r="13" />
			<rect class="on-accent" x="155" y="38.5" width="10" height="5" rx="2.5" />
			<rect class="line" x="66" y="77" width="44" height="6" rx="3" />
			<rect class="tint-accent" x="120" y="68" width="54" height="24" rx="12" />
			<rect class="accent" x="132" y="77.5" width="30" height="5" rx="2.5" />
		</g>

		<!-- Chip: a count on the corner of a square button, and a dot on the edge of a round one. -->
		<g v-else-if="name === 'chip'">
			<rect class="paper" x="56" y="36" width="48" height="48" rx="8" />
			<rect class="line" x="71" y="51" width="18" height="18" rx="4" />
			<circle class="cover" cx="101" cy="39" r="15" />
			<circle class="accent" cx="101" cy="39" r="12" />
			<rect class="on-accent" x="96" y="36.5" width="10" height="5" rx="2.5" />
			<circle class="paper" cx="162" cy="60" r="24" />
			<circle class="line" cx="162" cy="60" r="9" />
			<circle class="cover" cx="179" cy="43" r="10" />
			<circle class="accent" cx="179" cy="43" r="7" />
		</g>

		<!-- Card: a container with media, a title and text. -->
		<g v-else-if="name === 'card'">
			<rect class="paper" x="72" y="14" width="96" height="92" rx="8" />
			<rect class="tint-accent" x="80" y="22" width="80" height="36" rx="4" />
			<rect class="text" x="80" y="68" width="56" height="6" rx="3" />
			<rect class="line" x="80" y="81" width="80" height="5" rx="2.5" />
			<rect class="line" x="80" y="92" width="64" height="5" rx="2.5" />
		</g>

		<!-- List: three rows, each with a picture and two lines, and a bar beside the current one. -->
		<g v-else-if="name === 'list'">
			<circle class="tint" cx="58" cy="26" r="9" />
			<rect class="text" x="76" y="19" width="52" height="5" rx="2.5" />
			<rect class="line" x="76" y="29" width="96" height="5" rx="2.5" />
			<rect class="accent" x="36" y="47" width="3" height="26" rx="1.5" />
			<circle class="tint-accent" cx="58" cy="60" r="9" />
			<rect class="text" x="76" y="53" width="64" height="5" rx="2.5" />
			<rect class="line" x="76" y="63" width="116" height="5" rx="2.5" />
			<circle class="tint" cx="58" cy="94" r="9" />
			<rect class="text" x="76" y="87" width="44" height="5" rx="2.5" />
			<rect class="line" x="76" y="97" width="84" height="5" rx="2.5" />
		</g>

		<!-- Carousel: a heading and two buttons, over a slide and the edge of the next one. -->
		<g v-else-if="name === 'carousel'">
			<rect class="text" x="44" y="22" width="56" height="6" rx="3" />
			<rect class="paper" x="152" y="14" width="22" height="22" rx="6" />
			<path class="stroke" d="M165 20.5 160.5 25 165 29.5" />
			<rect class="paper" x="180" y="14" width="22" height="22" rx="6" />
			<path class="stroke" d="M189 20.5 193.5 25 189 29.5" />
			<rect class="tint-accent" x="44" y="46" width="124" height="60" rx="6" />
			<path class="tint" d="M182 46 H202 V106 H182 A6 6 0 0 1 176 100 V52 A6 6 0 0 1 182 46 Z" />
		</g>

		<!-- Chat Message: a message with its avatar and its author, and the reader's own on the other side. -->
		<g v-else-if="name === 'chat-message'">
			<circle class="tint-accent" cx="50" cy="26" r="10" />
			<rect class="text" x="68" y="17" width="40" height="6" rx="3" />
			<rect class="paper" x="68" y="29" width="104" height="36" rx="8" />
			<rect class="line" x="78" y="39" width="84" height="5" rx="2.5" />
			<rect class="line" x="78" y="50" width="56" height="5" rx="2.5" />
			<rect class="text" x="180" y="73" width="22" height="6" rx="3" />
			<rect class="tint-accent" x="118" y="85" width="84" height="22" rx="8" />
			<rect class="line" x="128" y="93.5" width="64" height="5" rx="2.5" />
		</g>

		<!-- Table: headers with a sort arrow, and three rows, one of them selected. -->
		<g v-else-if="name === 'table'">
			<rect class="paper" x="36" y="14" width="168" height="92" rx="8" />
			<rect class="tint" x="37" y="60" width="166" height="22" />
			<rect class="line" x="36" y="36" width="168" height="1.5" />
			<rect class="text" x="66" y="22" width="32" height="6" rx="3" />
			<path class="stroke-accent" d="M104 27 107.5 23.5 111 27" />
			<rect class="text" x="152" y="22" width="40" height="6" rx="3" />
			<rect class="paper" x="46" y="43" width="11" height="11" rx="3" />
			<rect class="line" x="66" y="46" width="52" height="5" rx="2.5" />
			<rect class="line" x="168" y="46" width="24" height="5" rx="2.5" />
			<rect class="accent" x="46" y="65.5" width="11" height="11" rx="3" />
			<rect class="text" x="66" y="68.5" width="40" height="5" rx="2.5" />
			<rect class="text" x="160" y="68.5" width="32" height="5" rx="2.5" />
			<rect class="paper" x="46" y="88" width="11" height="11" rx="3" />
			<rect class="line" x="66" y="91" width="46" height="5" rx="2.5" />
			<rect class="line" x="172" y="91" width="20" height="5" rx="2.5" />
		</g>
	</svg>
</template>

<style scoped>
.hub-preview {
	display: block;
	width: 100%;
	height: 100%;
}

/* The docs' color tokens, so the drawings follow light and dark mode. */
.paper {
	fill: var(--ui-bg);
	stroke: var(--ui-border-accented);
	stroke-width: 1.5;
}
.paper-accent {
	fill: var(--ui-bg);
	stroke: var(--ui-primary);
	stroke-width: 1.5;
}
.cover {
	fill: var(--ui-bg);
}
.text {
	fill: var(--ui-text-dimmed);
}
.line {
	fill: var(--ui-border-accented);
}
.accent {
	fill: var(--ui-primary);
}
.on-accent {
	fill: var(--ui-bg);
}
.tint {
	fill: color-mix(in srgb, var(--ui-primary) 14%, var(--ui-bg));
}
.tint-accent {
	fill: color-mix(in srgb, var(--ui-primary) 14%, var(--ui-bg));
	stroke: color-mix(in srgb, var(--ui-primary) 40%, var(--ui-bg));
	stroke-width: 1;
}
.inverted {
	fill: var(--ui-bg-inverted);
}
.on-inverted {
	fill: var(--ui-bg-accented);
}
.backdrop {
	fill: var(--ui-bg-inverted);
	fill-opacity: 0.14;
}
.ring {
	fill: none;
	stroke: var(--ui-primary);
	stroke-width: 2;
}
.stroke,
.stroke-accent,
.check,
.track,
.arc {
	fill: none;
	stroke-linecap: round;
	stroke-linejoin: round;
}
.stroke {
	stroke: var(--ui-text-dimmed);
	stroke-width: 2;
}
.stroke-accent {
	stroke: var(--ui-primary);
	stroke-width: 2;
}
.check {
	stroke: var(--ui-bg);
	stroke-width: 2.5;
}
.track {
	stroke: var(--ui-border-accented);
	stroke-width: 5;
}
.arc {
	stroke: var(--ui-primary);
	stroke-width: 5;
}

/* With forced colors, the browser leaves SVG fills alone, so a drawing could vanish
   into the background. The shapes take the system's colors instead: outlines and
   text in CanvasText, and what's picked or on in Highlight. */
@media (forced-colors: active) {
	.hub-preview {
		forced-color-adjust: none;
	}
	.paper,
	.paper-accent,
	.cover,
	.tint,
	.tint-accent,
	.on-inverted {
		fill: Canvas;
	}
	.paper,
	.tint-accent {
		stroke: CanvasText;
	}
	.text,
	.line,
	.inverted {
		fill: CanvasText;
	}
	.accent {
		fill: Highlight;
	}
	.on-accent {
		fill: HighlightText;
	}
	.check {
		stroke: HighlightText;
	}
	/* The highlighted option keeps its place with an outline, since its tint is gone. */
	.tint {
		stroke: Highlight;
		stroke-width: 2;
	}
	.paper-accent,
	.ring,
	.stroke-accent,
	.arc {
		stroke: Highlight;
	}
	.stroke,
	.track {
		stroke: CanvasText;
	}
	.backdrop {
		fill: none;
	}
}
</style>
