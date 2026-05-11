const viewer = document.getElementById('viewer');
const urlInput = document.getElementById('urlInput');
const searchInput = document.getElementById('searchInput');
const proxyUrlInput = document.getElementById('proxyUrl');
const proxyTypeInput = document.getElementById('proxyType');
const bookmarksList = document.getElementById('bookmarksList');

const state = {
  currentUrl: '',
  bookmarks: JSON.parse(localStorage.getItem('bookmarks') || '[]'),
  proxyUrl: localStorage.getItem('proxy_url') || '',
  proxyType: localStorage.getItem('proxy_type') || 'http'
};

proxyUrlInput.value = state.proxyUrl;
proxyTypeInput.value = state.proxyType;

function persist() {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
  localStorage.setItem('proxy_url', state.proxyUrl);
  localStorage.setItem('proxy_type', state.proxyType);
}

function toProxyUrl(target) {
  const p = new URLSearchParams({
    url: target,
    proxy_url: state.proxyUrl,
    proxy_type: state.proxyType,
  });
  return `/proxy?${p.toString()}`;
}

function openUrl(target) {
  if (!target) return;
  state.currentUrl = target;
  urlInput.value = target;
  viewer.src = toProxyUrl(target);
}

function renderBookmarks() {
  bookmarksList.innerHTML = '';
  state.bookmarks.forEach((item, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = item;
    btn.onclick = () => openUrl(item);

    const del = document.createElement('button');
    del.textContent = '✕';
    del.onclick = () => {
      state.bookmarks.splice(idx, 1);
      persist();
      renderBookmarks();
    };

    li.append(btn, del);
    bookmarksList.append(li);
  });
}

document.getElementById('openBtn').onclick = () => openUrl(urlInput.value.trim());
document.getElementById('searchBtn').onclick = () => {
  const q = searchInput.value.trim();
  if (!q) return;
  openUrl(`https://duckduckgo.com/?q=${encodeURIComponent(q)}`);
};
document.getElementById('saveProxyBtn').onclick = () => {
  state.proxyUrl = proxyUrlInput.value.trim();
  state.proxyType = proxyTypeInput.value;
  persist();
  if (state.currentUrl) openUrl(state.currentUrl);
};
document.getElementById('addBookmarkBtn').onclick = () => {
  if (!state.currentUrl) return;
  if (!state.bookmarks.includes(state.currentUrl)) {
    state.bookmarks.unshift(state.currentUrl);
    persist();
    renderBookmarks();
  }
};

renderBookmarks();
openUrl('https://duckduckgo.com/');
