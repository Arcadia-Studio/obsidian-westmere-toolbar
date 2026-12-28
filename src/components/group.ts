export function addGroup(container: HTMLElement, label: string, buttons: HTMLElement[]): HTMLElement {
	const group = container.createDiv({ cls: 'westmere-group' });

	const buttonsRow = group.createDiv({ cls: 'westmere-group-buttons' });
	for (const btn of buttons) {
		buttonsRow.appendChild(btn);
	}

	group.createDiv({ cls: 'westmere-group-label', text: label });

	container.createDiv({ cls: 'westmere-group-separator' });

	return group;
}
