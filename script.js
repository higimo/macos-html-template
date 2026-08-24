// ============================================================
//  СОСТОЯНИЕ
// ============================================================
let state = {
	selectedFileId: null,
	openFolders: new Set(['f1', 'f2']),

	toggleFolder: function (folderId) {
		if (state.openFolders.has(folderId)) {
			state.openFolders.delete(folderId);
		} else {
			state.openFolders.add(folderId);
		}
		render();
	}
};

// ============================================================
//  ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================================
function generateId() {
	return Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
}

function getFileById(fileId) {
	for (const folder of data.folders) {
		for (const file of folder.files) {
			if (file.id === fileId) return file;
		}
	}
	return null;
}

function getFolderByFileId(fileId) {
	for (const folder of data.folders) {
		for (const file of folder.files) {
			if (file.id === fileId) return folder;
		}
	}
	return null;
}

function getFolderById(folderId) {
	return data.folders.find(f => f.id === folderId);
}

// ============================================================
//  РЕНДЕРИНГ
// ============================================================
function render() {
	const list = document.getElementById('folderList');
	list.innerHTML = '';

	for (const folder of data.folders) {
		const isOpen = state.openFolders.has(folder.id);
		const folderDiv = document.createElement('div');
		folderDiv.className = 'folder-item';
		folderDiv.dataset.folderId = folder.id;

		const label = document.createElement('div');
		label.className = 'folder-label';
		const chevronSymbol = isOpen ? '▾' : '▸';
		label.innerHTML = `
			<span class="chevron ${isOpen ? 'open' : ''}">${chevronSymbol}</span>
			<span class="folder-name">${folder.name}</span>
		`;

		label.addEventListener('click', () => {
			state.toggleFolder(folder.id);
		});

		folderDiv.appendChild(label);

		const fileList = document.createElement('div');
		fileList.className = `file-list ${isOpen ? 'open' : ''}`;

		for (const file of folder.files) {
			const fileDiv = document.createElement('div');
			fileDiv.className = `file-item ${state.selectedFileId === file.id ? 'active' : ''}`;
			fileDiv.dataset.fileId = file.id;

			// Только имя файла, без дополнительных элементов
			fileDiv.innerHTML = `
				<span class="file-name">${escapeHtml(file.name)}</span>
			`;

			fileDiv.addEventListener('click', () => {
				selectFile(file.id);
			});

			fileList.appendChild(fileDiv);
		}

		folderDiv.appendChild(fileList);
		list.appendChild(folderDiv);
	}

	if (state.selectedFileId) {
		const file = getFileById(state.selectedFileId);
		if (file) {
			showContent(file);
		} else {
			showEmptyState();
		}
	} else {
		showEmptyState();
	}
}

// ============================================================
//  ДЕЙСТВИЯ
// ============================================================


function selectFile(fileId) {
	state.selectedFileId = fileId;
	const file = getFileById(fileId);
	if (file) {
		const folder = getFolderByFileId(fileId);
		if (folder) {
			state.openFolders.add(folder.id);
		}
		showContent(file);
	}
	render();
}

function showContent(file) {
	const empty = document.getElementById('emptyState');
	const view = document.getElementById('contentView');
	empty.style.display = 'none';
	view.style.display = 'flex';

	document.getElementById('contentTitle').textContent = file.name;

	const ts = Date.now();
	const dateObj = new Date(ts);
	const dateStr = dateObj.toLocaleDateString('ru-RU', {
		day: '2-digit',
		month: 'long',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit'
	});
	document.getElementById('contentDate').textContent = dateStr;

	const lines = file.content.split('\n').filter(l => l.trim() !== '');
	let html = '';
	for (const line of lines) {
		const trimmed = line.trim();
		if (trimmed.startsWith('#')) {
			const headerMatch = trimmed.match(/^(#{1,6})\s*?(.*)/);
			const level = Math.min(headerMatch[1].length, 6);
			const headerText = headerMatch[2].trim();
			html += `<h${level}>${escapeHtml(headerText)}</h${level}>`;
		} else if (trimmed.startsWith('- [ ] ')) {
			const taskMatch = trimmed.match(/^- \[ \] (.*)/);
			console.log(taskMatch)
			const taskText = taskMatch[1].trim();
			html += `<p><input type="checkbox" /> ${escapeHtml(taskText)}</p>`;
		} else {
			html += `<p>${escapeHtml(line)}</p>`;
		}
	}
	document.getElementById('contentBody').innerHTML = html;
}

function showEmptyState() {
	document.getElementById('emptyState').style.display = 'flex';
	document.getElementById('contentView').style.display = 'none';
}

// ============================================================
//  УТИЛИТЫ
// ============================================================
function escapeHtml(text) {
	const div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}

// ============================================================
//  ИНИЦИАЛИЗАЦИЯ
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
	if (data.folders.length > 0 && data.folders[0].files.length > 0) {
		state.selectedFileId = data.folders[0].files[0].id;
	}
	render();
});
