import type { WestmerePluginInterface, EditorContext } from '../types';
import { FONT_COLORS, BACKGROUND_COLORS } from '../types';
import { positionDropdown, closeDropdowns } from './dropdown';
import { applyFontColor, applyBackgroundColor } from '../features/editor-commands';
import { setIcon } from 'obsidian';

export function addColorButton(
	plugin: WestmerePluginInterface,
	group: HTMLElement,
	type: 'font-color' | 'bg-color',
	iconName: string,
	tooltip: string,
	currentColor: string,
	ctx: EditorContext
): void {
	const wrapper = createDiv({ cls: 'westmere-dropdown-wrapper' });

	const btnEl = wrapper.createEl('button', { cls: 'westmere-btn westmere-color-btn' });
	btnEl.setAttribute('title', tooltip);

	const iconSpan = btnEl.createSpan({ cls: 'westmere-color-icon' });
	setIcon(iconSpan, iconName);

	const bar = btnEl.createSpan({ cls: 'westmere-color-bar' });
	bar.style.setProperty('--westmere-color-bar-bg', currentColor === 'transparent' ? '#ccc' : currentColor);

	const arrow = btnEl.createSpan({ cls: 'westmere-dropdown-arrow' });
	setIcon(arrow, 'chevron-down');

	btnEl.addEventListener('click', (e) => {
		e.preventDefault();
		e.stopPropagation();
		openColorDropdown(plugin, wrapper, type, ctx);
	});

	(group.querySelector('.westmere-group-buttons') ?? group).appendChild(wrapper);
}

function openColorDropdown(
	plugin: WestmerePluginInterface,
	wrapper: HTMLElement,
	type: 'font-color' | 'bg-color',
	ctx: EditorContext
): void {
	closeDropdowns(plugin);

	const dropdown = createDiv({ cls: 'westmere-dropdown-menu' });

	dropdown.createDiv({
		cls: 'westmere-dropdown-title',
		text: type === 'font-color' ? 'Font color' : 'Background color',
	});

	const colors = type === 'font-color' ? FONT_COLORS : BACKGROUND_COLORS;
	const grid = dropdown.createDiv({ cls: 'westmere-color-grid' });

	for (const color of colors) {
		const swatch = grid.createEl('button', { cls: 'westmere-color-swatch' });
		if (color === 'transparent') {
			swatch.textContent = '\u2715';
			swatch.addClass('westmere-color-swatch-transparent');
		} else {
			swatch.style.setProperty('--westmere-swatch-bg', color);
		}
		swatch.setAttribute('title', color);
		swatch.addEventListener('click', (e) => {
			e.preventDefault();
			e.stopPropagation();
			if (type === 'font-color') {
				applyFontColor(plugin, ctx.editor, color);
			} else {
				applyBackgroundColor(plugin, ctx.editor, color);
			}
			closeDropdowns(plugin);
			plugin.updateToolbar();
		});
	}

	positionDropdown(plugin, dropdown, wrapper);
}
