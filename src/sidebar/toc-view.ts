import { ItemView, WorkspaceLeaf, MarkdownView, setIcon, debounce } from 'obsidian';
import type { WestmerePluginInterface } from '../types';
import { VIEW_TYPE_TOC } from '../types';

export class WestmereTOCView extends ItemView {
	plugin: WestmerePluginInterface;
	private debouncedRender: () => void;

	constructor(leaf: WorkspaceLeaf, plugin: WestmerePluginInterface) {
		super(leaf);
		this.plugin = plugin;
		this.debouncedRender = debounce(() => this.renderTOC(), 300, true);
	}

	getViewType(): string { return VIEW_TYPE_TOC; }
	getDisplayText(): string { return 'Table of contents'; }
	getIcon(): string { return 'list-tree'; }

	async onOpen(): Promise<void> {
		await super.onOpen();
		this.containerEl.addClass('westmere-toc-container');
		this.renderTOC();

		this.registerEvent(
			this.app.workspace.on('active-leaf-change', () => this.debouncedRender())
		);
		this.registerEvent(
			this.app.metadataCache.on('changed', () => this.debouncedRender())
		);
		this.registerEvent(
			this.app.workspace.on('editor-change', () => this.debouncedRender())
		);
	}

	/**
	 * The note to outline. Clicking inside this sidebar view makes it the active
	 * leaf, so fall back to the most recent leaf in the main area.
	 */
	private getTargetView(): MarkdownView | null {
		const active = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (active) return active;
		const recent = this.app.workspace.getMostRecentLeaf();
		return recent?.view instanceof MarkdownView ? recent.view : null;
	}

	renderTOC(): void {
		const content = this.contentEl;
		content.empty();

		const activeView = this.getTargetView();
		if (!activeView || !activeView.file) {
			const empty = content.createDiv({ cls: 'westmere-toc-empty' });
			const iconContainer = empty.createDiv({ cls: 'westmere-toc-empty-icon' });
			setIcon(iconContainer, 'file-text');
			empty.createDiv({ text: 'Open a document to see its outline', cls: 'westmere-toc-empty-text' });
			return;
		}

		// Header
		const header = content.createDiv({ cls: 'westmere-toc-header' });
		const titleRow = header.createDiv({ cls: 'westmere-toc-title-row' });
		const iconEl = titleRow.createSpan({ cls: 'westmere-toc-header-icon' });
		setIcon(iconEl, 'list-tree');
		titleRow.createSpan({ text: 'Contents', cls: 'westmere-toc-title' });

		header.createDiv({
			text: activeView.file.basename,
			cls: 'westmere-toc-filename'
		});

		const cache = this.app.metadataCache.getFileCache(activeView.file);
		if (!cache?.headings || cache.headings.length === 0) {
			const empty = content.createDiv({ cls: 'westmere-toc-empty' });
			empty.createDiv({ text: 'No headings in this document', cls: 'westmere-toc-empty-text' });
			return;
		}

		const editor = activeView.editor;
		const cursorLine = editor.getCursor().line;

		const list = content.createDiv({ cls: 'westmere-toc-list' });

		for (let i = 0; i < cache.headings.length; i++) {
			const heading = cache.headings[i];
			const nextLine = i + 1 < cache.headings.length
				? cache.headings[i + 1].position.start.line
				: Infinity;

			const isActive = cursorLine >= heading.position.start.line && cursorLine < nextLine;

			const item = list.createDiv({
				cls: `westmere-toc-item westmere-toc-level-${heading.level}${isActive ? ' westmere-toc-active' : ''}`,
			});

			const bullet = item.createSpan({ cls: 'westmere-toc-bullet' });
			bullet.textContent = heading.level <= 2 ? '\u25CF' : '\u25CB';

			item.createSpan({ text: heading.heading, cls: 'westmere-toc-text' });

			item.addEventListener('click', () => {
				const line = heading.position.start.line;
				this.app.workspace.setActiveLeaf(activeView.leaf, { focus: true });
				editor.setCursor(line, 0);
				editor.scrollIntoView(
					{ from: { line, ch: 0 }, to: { line, ch: 0 } },
					true
				);
				this.renderTOC();
			});
		}
	}

	async onClose(): Promise<void> {
		await Promise.resolve();
	}
}
