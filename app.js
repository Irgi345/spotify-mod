(function () {
  const STORAGE_KEY = 'aura_music_state_v1';

  // Default initial state matching screenshots (02:14 / 05:42 on Midnight Echoes)
  const defaultState = {
    currentTrackId: 'midnight-echoes',
    currentTime: 134, // 02:14
    duration: 342,    // 05:42
    buffered: 0.68,
    isPlaying: false,
    isFullScreen: false,
    volume: 0.78,
    isMuted: false,
    shuffle: true,
    repeatMode: 'all', // 'off' | 'all' | 'one'
    autoplaySimilar: true,
    activePage: 'home',
    activeFilterPill: 'Semua',
    providerFilter: 'ALL',
    defaultProvider: 'ALL',
    qualitySetting: 'HI-RES / AUDIUS',
    crossfadeSeconds: 4,
    userName: 'Aura',
    likedIds: ['midnight-echoes'],
    recentTrackIds: ['midnight-echoes', 'nocturne-vol2', 'ocean-drifts'],
    recentSearches: ['Midnight Echoes', 'Deep Focus 5+ Min', 'Ambient Night'],
    playlists: [
      { id: 'pl-1', name: 'Delicate Melantia', trackIds: ['midnight-echoes', 'nocturne-vol2', 'velvet-horizon'] },
      { id: 'pl-2', name: 'Delicate Melozala', trackIds: ['ocean-drifts', 'silent-pulse'] }
    ],
    queue: DEFAULT_TRACKS.map(t => t.id),
    queueIndex: 0,
    sleepTimerEnd: null,
    sleepTimerLabel: null,
    listeningMinutes: 184,
    deviceName: 'This Web Browser'
  };

  let state = loadState();
  let allTracks = [...DEFAULT_TRACKS, ...SOUNDFREELY_CATALOG];
  let currentLyricIndex = 0;
  let lyricManualScrollUntil = 0;
  let tickInterval = null;
  let sleepInterval = null;
  let searchDebounce = null;
  let historyStack = ['home'];
  let historyIndex = 0;
  let isScrubbing = false;

  const audio = document.getElementById('audioEngine');

  // DOM References
  const els = {
    sidebar: document.getElementById('sidebar'),
    pageContainer: document.getElementById('pageContainer'),
    headerTitle: document.getElementById('headerTitle'),
    headerSubtitleMobile: document.getElementById('headerSubtitleMobile'),
    desktopFullPlayer: document.getElementById('desktopFullPlayer'),
    mobileFullPlayer: document.getElementById('mobileFullPlayer'),
    topHeader: document.getElementById('topHeader'),
    bottomDock: document.getElementById('bottomDock'),
    mobileBottomNav: document.getElementById('mobileBottomNav'),
    desktopNav: document.getElementById('desktopNav'),

    // Desktop full player
    fpCoverImg: document.getElementById('fpCoverImg'),
    fpAmbientGlow: document.getElementById('fpAmbientGlow'),
    fpTrackTitle: document.getElementById('fpTrackTitle'),
    fpArtistName: document.getElementById('fpArtistName'),
    fpQualityBadge: document.getElementById('fpQualityBadge'),
    fpLikeBtn: document.getElementById('fpLikeBtn'),
    desktopLyricsScroll: document.getElementById('desktopLyricsScroll'),
    desktopLyricsThumb: document.getElementById('desktopLyricsThumb'),

    // Mobile full player
    mfpCoverImg: document.getElementById('mfpCoverImg'),
    mfpAmbientGlow: document.getElementById('mfpAmbientGlow'),
    mfpTrackTitle: document.getElementById('mfpTrackTitle'),
    mfpArtistName: document.getElementById('mfpArtistName'),
    mfpQualityBadge: document.getElementById('mfpQualityBadge'),
    mfpLikeBtn: document.getElementById('mfpLikeBtn'),
    mobileLyricsScroll: document.getElementById('mobileLyricsScroll'),
    mobileLyricsThumb: document.getElementById('mobileLyricsThumb'),

    // Desktop bottom bar
    dpCoverImg: document.getElementById('dpCoverImg'),
    dpTrackTitle: document.getElementById('dpTrackTitle'),
    dpArtistName: document.getElementById('dpArtistName'),
    dpLikeBtn: document.getElementById('dpLikeBtn'),
    dpPlayPauseBtn: document.getElementById('dpPlayPauseBtn'),
    dpPlayIcon: document.getElementById('dpPlayIcon'),
    dpPauseIcon: document.getElementById('dpPauseIcon'),
    dpShuffleBtn: document.getElementById('dpShuffleBtn'),
    dpPrevBtn: document.getElementById('dpPrevBtn'),
    dpNextBtn: document.getElementById('dpNextBtn'),
    dpRepeatBtn: document.getElementById('dpRepeatBtn'),
    dpRepeatBadge: document.getElementById('dpRepeatBadge'),
    dpCurrentTime: document.getElementById('dpCurrentTime'),
    dpTotalTime: document.getElementById('dpTotalTime'),
    dpSeekBar: document.getElementById('dpSeekBar'),
    dpSeekFill: document.getElementById('dpSeekFill'),
    dpSeekThumb: document.getElementById('dpSeekThumb'),
    dpBuffered: document.getElementById('dpBuffered'),
    dpSeekTooltip: document.getElementById('dpSeekTooltip'),
    dpMuteBtn: document.getElementById('dpMuteBtn'),
    dpVolumeBar: document.getElementById('dpVolumeBar'),
    dpVolumeFill: document.getElementById('dpVolumeFill'),
    dpVolumeThumb: document.getElementById('dpVolumeThumb'),

    // Mobile mini + controls
    mobileMiniPlayer: document.getElementById('mobileMiniPlayer'),
    miniProgressFill: document.getElementById('miniProgressFill'),
    miniCoverImg: document.getElementById('miniCoverImg'),
    miniTrackTitle: document.getElementById('miniTrackTitle'),
    miniArtistName: document.getElementById('miniArtistName'),
    miniLikeBtn: document.getElementById('miniLikeBtn'),
    miniPlayPauseBtn: document.getElementById('miniPlayPauseBtn'),
    miniPlayIcon: document.getElementById('miniPlayIcon'),
    miniPauseIcon: document.getElementById('miniPauseIcon'),

    mfpPlayPauseBtn: document.getElementById('mfpPlayPauseBtn'),
    mfpPlayIcon: document.getElementById('mfpPlayIcon'),
    mfpPauseIcon: document.getElementById('mfpPauseIcon'),
    mfpShuffleBtn: document.getElementById('mfpShuffleBtn'),
    mfpPrevBtn: document.getElementById('mfpPrevBtn'),
    mfpNextBtn: document.getElementById('mfpNextBtn'),
    mfpRepeatBtn: document.getElementById('mfpRepeatBtn'),
    mfpRepeatBadge: document.getElementById('mfpRepeatBadge'),
    mfpCurrentTime: document.getElementById('mfpCurrentTime'),
    mfpTotalTime: document.getElementById('mfpTotalTime'),
    mfpSeekBar: document.getElementById('mfpSeekBar'),
    mfpSeekFill: document.getElementById('mfpSeekFill'),
    mfpSeekThumb: document.getElementById('mfpSeekThumb'),
    mfpBuffered: document.getElementById('mfpBuffered'),
    mfpSeekTooltip: document.getElementById('mfpSeekTooltip'),

    // Drawer, Popover, Modal, Toast
    queueDrawer: document.getElementById('queueDrawer'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    queueListContainer: document.getElementById('queueListContainer'),
    queueCountLabel: document.getElementById('queueCountLabel'),
    autoplayToggle: document.getElementById('autoplayToggle'),
    contextPopover: document.getElementById('contextPopover'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    modalCard: document.getElementById('modalCard'),
    toastContainer: document.getElementById('toastContainer')
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      return { ...defaultState, ...parsed, isFullScreen: false };
    } catch {
      return { ...defaultState };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...state,
        isFullScreen: false
      }));
    } catch {}
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function getTrackById(id) {
    return allTracks.find(t => t.id === id) || allTracks[0];
  }

  function getCurrentTrack() {
    return getTrackById(state.currentTrackId);
  }

  // Global artwork fallback handler
  function applyImgFallback(imgEl, title = 'Midnight Echoes', subtitle = 'Aura & The Architects') {
    if (!imgEl) return;
    imgEl.onerror = function () {
      this.onerror = null;
      this.src = FALLBACK_POSTER_SVG(title, subtitle);
    };
  }

  // Toast notification
  function showToast(message) {
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = message;
    els.toastContainer.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.2s';
      setTimeout(() => div.remove(), 200);
    }, 2400);
  }

  // Navigation & History
  function navigateTo(page, pushHistory = true) {
    state.activePage = page;
    if (state.isFullScreen) {
      setFullScreen(false);
    }
    if (pushHistory && historyStack[historyIndex] !== page) {
      historyStack = historyStack.slice(0, historyIndex + 1);
      historyStack.push(page);
      historyIndex = historyStack.length - 1;
    }
    updateNavUI();
    renderCurrentPage();
    saveState();
  }

  function setFullScreen(open) {
    state.isFullScreen = open;
    els.desktopFullPlayer.classList.toggle('open', open);
    els.mobileFullPlayer.classList.toggle('open', open);
    els.desktopFullPlayer.setAttribute('aria-hidden', String(!open));
    els.mobileFullPlayer.setAttribute('aria-hidden', String(!open));
    if (open) {
      renderPlayerUI();
      renderLyrics(true);
    }
  }

  function updateNavUI() {
    document.querySelectorAll('[data-page]').forEach(btn => {
      if (btn.classList.contains('nav-item') || btn.classList.contains('mnav-item')) {
        btn.classList.toggle('active', btn.dataset.page === state.activePage);
      }
    });

    const titles = {
      home: 'Selamat Malam',
      search: 'Cari',
      library: 'Koleksi Kamu',
      profile: 'Profile',
      settings: 'Pengaturan'
    };
    els.headerTitle.textContent = titles[state.activePage] || 'Selamat Malam';
    els.headerSubtitleMobile.textContent = state.activePage === 'home' ? `Hai, ${state.userName}` : '';
  }

  // RENDER PAGES
  function renderCurrentPage() {
    switch (state.activePage) {
      case 'home':
        renderHomePage();
        break;
      case 'search':
        renderSearchPage();
        break;
      case 'library':
        renderLibraryPage();
        break;
      case 'profile':
        renderProfilePage();
        break;
      case 'settings':
        renderSettingsPage();
        break;
    }
    renderSidebarLists();
  }

  function renderSidebarLists() {
    const plContainer = document.getElementById('sidebarPlaylists');
    const kolContainer = document.getElementById('sidebarKoleksi');
    const likedCount = state.likedIds.length;

    plContainer.innerHTML = state.playlists.map(pl => `
      <button class="sidebar-link-btn" data-open-playlist="${pl.id}">
        ${pl.name}
        <span class="sidebar-link-sub">${pl.trackIds.length} lagu</span>
      </button>
    `).join('');

    kolContainer.innerHTML = `
      <button class="sidebar-link-btn" data-sidebar-filter="liked">
        Lagu Disukai
        <span class="sidebar-link-sub">${likedCount} tersimpan</span>
      </button>
      <button class="sidebar-link-btn" data-sidebar-filter="recent">
        Baru Diputar
        <span class="sidebar-link-sub">${state.recentTrackIds.length} trek</span>
      </button>
    `;

    plContainer.querySelectorAll('[data-open-playlist]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedPlaylistId = btn.dataset.openPlaylist;
        navigateTo('library');
      });
    });

    kolContainer.querySelectorAll('[data-sidebar-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.libraryTab = btn.dataset.sidebarFilter === 'liked' ? 'liked' : 'recent';
        navigateTo('library');
      });
    });
  }

  function renderHomePage() {
    let tracksToShow = [...DEFAULT_TRACKS];
    if (state.activeFilterPill === 'Musik') {
      tracksToShow = tracksToShow.filter(t => t.provider === 'AUDIUS');
    } else if (state.activeFilterPill === 'Durasi 5+ Menit') {
      tracksToShow = allTracks.filter(t => t.duration >= 300);
    } else if (state.activeFilterPill === 'Fokus') {
      tracksToShow = [SOUNDFREELY_CATALOG[0], DEFAULT_TRACKS[3], DEFAULT_TRACKS[0], ...tracksToShow];
    }

    const pills = ['Semua', 'Musik', 'Durasi 5+ Menit', 'Fokus'];

    els.pageContainer.innerHTML = `
      <div class="filter-pills">
        ${pills.map(p => `
          <button class="pill ${state.activeFilterPill === p ? 'active' : ''}" data-pill="${p}">${p}</button>
        `).join('')}
      </div>

      <section class="featured-banner">
        <img class="featured-bg" src="${CREATE_CUSTOM_COVER('featured')}" alt="Featured Long-Form" onerror="this.src='${FALLBACK_POSTER_SVG('Featured Long-Form', 'Curated 5+ minute tracks')}'"/>
        <div class="featured-overlay"></div>
        <div class="featured-content">
          <div>
            <h2 class="featured-title">Featured Long-Form</h2>
            <p class="featured-desc">Curated 5+ minute tracks</p>
          </div>
          <button class="play-circle-btn" id="bannerPlayBtn" title="Putar Featured Long-Form">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4"/>
            </svg>
          </button>
        </div>
      </section>

      <section class="quick-grid">
        ${QUICK_ACCESS_ITEMS.map(item => `
          <button class="quick-card" data-quick-id="${item.id}" data-track-id="${item.trackId || ''}" data-action="${item.action || ''}">
            <img class="quick-thumb" src="${item.cover}" alt="${item.title}" onerror="this.src='${FALLBACK_POSTER_SVG(item.title, 'Aura Music')}'"/>
            <span class="quick-card-title">${item.title}</span>
          </button>
        `).join('')}
      </section>

      <div class="section-header">
        <h3 class="section-title">Trending Sekarang</h3>
        <button class="section-more" id="seeAllTrendingBtn">Lihat Semua</button>
      </div>

      <section class="trending-grid" id="trendingGrid">
        ${tracksToShow.slice(0, 8).map(track => renderTrackCardHTML(track)).join('')}
      </section>
    `;

    // Event listeners
    els.pageContainer.querySelectorAll('[data-pill]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeFilterPill = btn.dataset.pill;
        renderHomePage();
      });
    });

    const bannerPlayBtn = document.getElementById('bannerPlayBtn');
    if (bannerPlayBtn) {
      bannerPlayBtn.addEventListener('click', () => {
        playTrack('sf-deep-focus-1', true);
      });
    }

    els.pageContainer.querySelectorAll('.quick-card').forEach(card => {
      card.addEventListener('click', () => {
        if (card.dataset.action === 'liked') {
          state.libraryTab = 'liked';
          navigateTo('library');
        } else if (card.dataset.trackId) {
          playTrack(card.dataset.trackId, true);
        }
      });
    });

    const seeAllBtn = document.getElementById('seeAllTrendingBtn');
    if (seeAllBtn) {
      seeAllBtn.addEventListener('click', () => {
        state.libraryTab = 'recent';
        navigateTo('library');
      });
    }

    bindTrackCards();
  }

  function renderTrackCardHTML(track) {
    return `
      <article class="track-card" data-play-track="${track.id}">
        <div class="track-card-art">
          <img src="${track.cover}" alt="${track.title}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER_SVG(track.title, track.artist)}'"/>
          <div class="card-play-overlay">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6 4 20 12 6 20 6 4"/>
            </svg>
          </div>
        </div>
        <div class="track-card-title">${track.title}</div>
        <div class="track-card-artist">${track.artist}</div>
      </article>
    `;
  }

  function bindTrackCards() {
    els.pageContainer.querySelectorAll('[data-play-track]').forEach(card => {
      card.addEventListener('click', () => {
        playTrack(card.dataset.playTrack, true);
      });
    });
  }

  // SEARCH PAGE
  function renderSearchPage() {
    els.pageContainer.innerHTML = `
      <div class="search-bar-wrap">
        <span class="search-icon-inside">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="11" cy="11" r="7"/>
            <line x1="20" y1="20" x2="16.2" y2="16.2"/>
          </svg>
        </span>
        <input type="text" id="searchInput" class="search-input" placeholder="Cari lagu, artis, atau sumber (Audius, Archive, SoundFreely)..." value="${state.lastSearchQuery || ''}"/>
      </div>

      <div class="filter-pills" id="searchProviderChips">
        ${['ALL:Semua', 'AUDIUS:Audius', 'INTERNET ARCHIVE:Internet Archive 5+ Min', 'SOUNDFREELY:SoundFreely'].map(item => {
          const [val, label] = item.split(':');
          return `<button class="pill ${state.providerFilter === val ? 'active' : ''}" data-provider-chip="${val}">${label}</button>`;
        }).join('')}
      </div>

      <div id="searchResultsArea"></div>
    `;

    const input = document.getElementById('searchInput');
    input.addEventListener('input', () => {
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        runSearch(input.value);
      }, 300);
    });

    els.pageContainer.querySelectorAll('[data-provider-chip]').forEach(chip => {
      chip.addEventListener('click', () => {
        state.providerFilter = chip.dataset.providerChip;
        els.pageContainer.querySelectorAll('[data-provider-chip]').forEach(c => {
          c.classList.toggle('active', c.dataset.providerChip === state.providerFilter);
        });
        runSearch(input.value);
      });
    });

    runSearch(state.lastSearchQuery || '');
  }

  async function runSearch(query) {
    state.lastSearchQuery = query;
    const area = document.getElementById('searchResultsArea');
    if (!area) return;

    if (!query || !query.trim()) {
      area.innerHTML = `
        <div class="section-header">
          <h3 class="section-title">Pencarian Terakhir</h3>
        </div>
        <div class="filter-pills" style="margin-bottom:24px">
          ${state.recentSearches.map(term => `<button class="pill" data-recent-search="${term}">${term}</button>`).join('')}
        </div>

        <div class="section-header">
          <h3 class="section-title">Jelajahi Kategori Monokrom</h3>
        </div>
        <div class="genre-grid">
          ${GENRE_CATEGORIES.map(g => `
            <button class="genre-card" data-genre-query="${g.query}">
              <span>${g.name}</span>
              <span style="font-size:11px;color:var(--text-muted);font-weight:500">24+ trek • 5+ mnt</span>
            </button>
          `).join('')}
        </div>
      `;

      area.querySelectorAll('[data-recent-search]').forEach(btn => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById('searchInput');
          if (inp) inp.value = btn.dataset.recentSearch;
          runSearch(btn.dataset.recentSearch);
        });
      });

      area.querySelectorAll('[data-genre-query]').forEach(btn => {
        btn.addEventListener('click', () => {
          const inp = document.getElementById('searchInput');
          if (inp) inp.value = btn.dataset.genreQuery;
          runSearch(btn.dataset.genreQuery);
        });
      });
      return;
    }

    area.innerHTML = `<div style="padding:20px 0;color:var(--text-secondary);font-size:13px">Mencari di Audius, Internet Archive & SoundFreely...</div>`;

    const results = await window.musicProviderHub.unifiedSearch(query, state.providerFilter);
    // Merge new tracks into local pool
    results.forEach(t => {
      if (!allTracks.find(existing => existing.id === t.id)) {
        allTracks.push(t);
      }
    });

    if (query.trim().length >= 2 && !state.recentSearches.includes(query.trim())) {
      state.recentSearches = [query.trim(), ...state.recentSearches].slice(0, 6);
      saveState();
    }

    area.innerHTML = `
      <div class="section-header">
        <h3 class="section-title">Hasil untuk "${query}" (${results.length})</h3>
      </div>
      <div class="trending-grid">
        ${results.map(t => renderTrackCardHTML(t)).join('')}
      </div>
    `;
    bindTrackCards();
  }

  // LIBRARY PAGE
  function renderLibraryPage() {
    const activeTab = state.libraryTab || 'liked';
    let list = [];

    if (activeTab === 'liked') {
      list = state.likedIds.map(id => getTrackById(id)).filter(Boolean);
    } else if (activeTab === 'recent') {
      list = state.recentTrackIds.map(id => getTrackById(id)).filter(Boolean);
    } else if (activeTab === 'playlists') {
      const selectedPl = state.playlists.find(p => p.id === state.selectedPlaylistId) || state.playlists[0];
      list = selectedPl ? selectedPl.trackIds.map(id => getTrackById(id)).filter(Boolean) : [];
    }

    els.pageContainer.innerHTML = `
      <div class="lib-header-row">
        <div class="lib-tabs">
          <button class="pill ${activeTab === 'liked' ? 'active' : ''}" data-lib-tab="liked">Lagu Disukai</button>
          <button class="pill ${activeTab === 'playlists' ? 'active' : ''}" data-lib-tab="playlists">Playlist Saya</button>
          <button class="pill ${activeTab === 'recent' ? 'active' : ''}" data-lib-tab="recent">Baru Diputar</button>
        </div>
        <button class="btn-emerald" id="newPlaylistBtn">+ Buat Playlist Baru</button>
      </div>

      ${activeTab === 'playlists' ? `
        <div class="filter-pills" style="margin-bottom:16px">
          ${state.playlists.map(pl => `
            <button class="pill ${state.selectedPlaylistId === pl.id ? 'active' : ''}" data-select-pl="${pl.id}">
              ${pl.name} (${pl.trackIds.length})
            </button>
          `).join('')}
        </div>
      ` : ''}

      <table class="track-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Judul</th>
            <th>Provider</th>
            <th style="text-align:right">Durasi</th>
            <th style="text-align:right">Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${list.length ? list.map((t, i) => `
            <tr>
              <td style="color:var(--text-muted);font-variant-numeric:tabular-nums">${String(i + 1).padStart(2, '0')}</td>
              <td>
                <div style="display:flex;align-items:center;gap:12px;cursor:pointer" data-play-row="${t.id}">
                  <img class="table-cover" src="${t.cover}" alt="${t.title}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER_SVG(t.title, t.artist)}'"/>
                  <div>
                    <div style="font-weight:600;color:#fff">${t.title}</div>
                    <div style="font-size:12px;color:var(--text-secondary)">${t.artist}</div>
                  </div>
                </div>
              </td>
              <td><span class="quality-badge">${t.provider || 'SOUNDFREELY'}</span></td>
              <td style="text-align:right;font-variant-numeric:tabular-nums;color:var(--text-secondary)">${formatTime(t.duration)}</td>
              <td style="text-align:right">
                <button class="icon-btn" data-remove-lib="${t.id}" title="Hapus dari daftar">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14H6L5 6"/>
                  </svg>
                </button>
              </td>
            </tr>
          `).join('') : `<tr><td colspan="5" style="text-align:center;padding:32px;color:var(--text-muted)">Belum ada lagu di kategori ini.</td></tr>`}
        </tbody>
      </table>
    `;

    els.pageContainer.querySelectorAll('[data-lib-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.libraryTab = btn.dataset.libTab;
        renderLibraryPage();
      });
    });

    els.pageContainer.querySelectorAll('[data-select-pl]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedPlaylistId = btn.dataset.selectPl;
        renderLibraryPage();
      });
    });

    const newPlBtn = document.getElementById('newPlaylistBtn');
    if (newPlBtn) {
      newPlBtn.addEventListener('click', openNewPlaylistModal);
    }

    els.pageContainer.querySelectorAll('[data-play-row]').forEach(el => {
      el.addEventListener('click', () => playTrack(el.dataset.playRow, true));
    });

    els.pageContainer.querySelectorAll('[data-remove-lib]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removeLib;
        if (activeTab === 'liked') {
          state.likedIds = state.likedIds.filter(x => x !== id);
        } else if (activeTab === 'recent') {
          state.recentTrackIds = state.recentTrackIds.filter(x => x !== id);
        }
        saveState();
        renderLibraryPage();
        updateLikeButtons();
        showToast('Dihapus dari koleksi');
      });
    });
  }

  function openNewPlaylistModal() {
    els.modalCard.innerHTML = `
      <h3 class="modal-title">Buat Playlist Baru</h3>
      <input type="text" id="newPlaylistNameInput" class="modal-input" placeholder="Nama playlist..." />
      <div class="modal-actions">
        <button class="btn-secondary" id="cancelModalBtn">Batal</button>
        <button class="btn-emerald" id="confirmModalBtn">Simpan</button>
      </div>
    `;
    els.modalBackdrop.classList.add('open');
    const input = document.getElementById('newPlaylistNameInput');
    input.focus();

    document.getElementById('cancelModalBtn').onclick = () => els.modalBackdrop.classList.remove('open');
    document.getElementById('confirmModalBtn').onclick = () => {
      const name = input.value.trim() || 'Playlist Baru';
      state.playlists.push({
        id: 'pl-' + Date.now(),
        name,
        trackIds: [state.currentTrackId]
      });
      saveState();
      els.modalBackdrop.classList.remove('open');
      renderLibraryPage();
      renderSidebarLists();
      showToast(`Playlist "${name}" dibuat`);
    };
  }

  // PROFILE PAGE
  function renderProfilePage() {
    const topTracks = DEFAULT_TRACKS.slice(0, 5);
    els.pageContainer.innerHTML = `
      <div style="display:flex;align-items:center;gap:18px;margin-bottom:12px">
        <img src="${CREATE_CUSTOM_COVER('avatar')}" alt="${state.userName}" style="width:76px;height:76px;border-radius:50%;border:1px solid var(--border-hairline)"/>
        <div>
          <h2 style="font-size:24px;font-weight:700">${state.userName}</h2>
          <p style="font-size:13px;color:var(--text-secondary);margin:4px 0 10px">Pendengar Premium • Monokrom Audio Engine</p>
          <button class="btn-secondary" id="editProfileBtn">Edit Nama</button>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">${state.likedIds.length}</div>
          <div class="stat-label">Total Lagu Disukai</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.playlists.length}</div>
          <div class="stat-label">Playlist Dibuat</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">${state.listeningMinutes}</div>
          <div class="stat-label">Menit Mendengarkan</div>
        </div>
      </div>

      <div class="section-header">
        <h3 class="section-title">Top Tracks Minggu Ini</h3>
      </div>
      <table class="track-table">
        <thead>
          <tr><th>#</th><th>Judul</th><th style="text-align:right">Durasi</th></tr>
        </thead>
        <tbody>
          ${topTracks.map((t, idx) => `
            <tr data-play-row="${t.id}" style="cursor:pointer">
              <td style="color:var(--text-muted)">${idx + 1}</td>
              <td>
                <div style="display:flex;align-items:center;gap:12px">
                  <img class="table-cover" src="${t.cover}" alt="${t.title}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER_SVG(t.title, t.artist)}'"/>
                  <div>
                    <div style="font-weight:600;color:#fff">${t.title}</div>
                    <div style="font-size:12px;color:var(--text-secondary)">${t.artist}</div>
                  </div>
                </div>
              </td>
              <td style="text-align:right;font-variant-numeric:tabular-nums;color:var(--text-secondary)">${formatTime(t.duration)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    document.getElementById('editProfileBtn').onclick = () => {
      const newName = prompt('Masukkan nama profil baru:', state.userName);
      if (newName && newName.trim()) {
        state.userName = newName.trim();
        document.getElementById('sidebarUserName').textContent = state.userName;
        saveState();
        renderProfilePage();
        showToast('Nama profil diperbarui');
      }
    };

    els.pageContainer.querySelectorAll('[data-play-row]').forEach(el => {
      el.addEventListener('click', () => playTrack(el.dataset.playRow, true));
    });
  }

  // SETTINGS PAGE
  function renderSettingsPage() {
    els.pageContainer.innerHTML = `
      <div class="settings-group">
        <div class="setting-row">
          <div>
            <div class="setting-title">Provider Audio Default</div>
            <div class="setting-desc">Pilih sumber streaming utama (Audius, Internet Archive 5+ Min, SoundFreely)</div>
          </div>
          <select class="select-input" id="settingProvider">
            <option value="ALL" ${state.defaultProvider === 'ALL' ? 'selected' : ''}>Semua Provider</option>
            <option value="AUDIUS" ${state.defaultProvider === 'AUDIUS' ? 'selected' : ''}>Audius API</option>
            <option value="INTERNET ARCHIVE" ${state.defaultProvider === 'INTERNET ARCHIVE' ? 'selected' : ''}>Internet Archive 5+ Min</option>
            <option value="SOUNDFREELY" ${state.defaultProvider === 'SOUNDFREELY' ? 'selected' : ''}>SoundFreely</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <div class="setting-title">Kualitas Streaming</div>
            <div class="setting-desc">Badge kualitas audio pada layar pemutar penuh</div>
          </div>
          <select class="select-input" id="settingQuality">
            <option value="HI-RES / AUDIUS" ${state.qualitySetting === 'HI-RES / AUDIUS' ? 'selected' : ''}>HI-RES / AUDIUS</option>
            <option value="ARCHIVE LOSSLESS" ${state.qualitySetting === 'ARCHIVE LOSSLESS' ? 'selected' : ''}>ARCHIVE LOSSLESS</option>
            <option value="LOSSLESS 24-BIT" ${state.qualitySetting === 'LOSSLESS 24-BIT' ? 'selected' : ''}>LOSSLESS 24-BIT</option>
          </select>
        </div>

        <div class="setting-row">
          <div>
            <div class="setting-title">Autoplay Lagu Serupa</div>
            <div class="setting-desc">Lanjutkan memutar trek serupa saat antrean selesai</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="settingAutoplay" ${state.autoplaySimilar ? 'checked' : ''}/>
            <span class="slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div>
            <div class="setting-title">Crossfade / Fade-out (Detik)</div>
            <div class="setting-desc">Transisi halus saat perpindahan atau akhir lagu</div>
          </div>
          <select class="select-input" id="settingCrossfade">
            ${[0, 2, 4, 6, 8, 12].map(s => `<option value="${s}" ${state.crossfadeSeconds === s ? 'selected' : ''}>${s} detik</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="settings-group">
        <div class="setting-row">
          <div>
            <div class="setting-title">Reset Data Lokal</div>
            <div class="setting-desc">Hapus lagu disukai, playlist, dan pengaturan di localStorage</div>
          </div>
          <button class="btn-secondary" id="resetLocalDataBtn" style="color:#F87171;border-color:#451a1a">Reset Data Lokal</button>
        </div>
      </div>
    `;

    document.getElementById('settingProvider').onchange = (e) => {
      state.defaultProvider = e.target.value;
      saveState();
      showToast(`Provider default: ${e.target.value}`);
    };

    document.getElementById('settingQuality').onchange = (e) => {
      state.qualitySetting = e.target.value;
      saveState();
      renderPlayerUI();
      showToast(`Kualitas: ${e.target.value}`);
    };

    document.getElementById('settingAutoplay').onchange = (e) => {
      state.autoplaySimilar = e.target.checked;
      els.autoplayToggle.checked = state.autoplaySimilar;
      saveState();
    };

    document.getElementById('settingCrossfade').onchange = (e) => {
      state.crossfadeSeconds = Number(e.target.value);
      saveState();
    };

    document.getElementById('resetLocalDataBtn').onclick = () => {
      localStorage.removeItem(STORAGE_KEY);
      state = { ...defaultState };
      allTracks = [...DEFAULT_TRACKS, ...SOUNDFREELY_CATALOG];
      updateNavUI();
      renderCurrentPage();
      renderPlayerUI();
      renderLyrics(true);
      showToast('Data lokal berhasil di-reset');
    };
  }

  // PLAYER ENGINE & UI SYNC
  function playTrack(trackId, openFullScreen = false) {
    const track = getTrackById(trackId);
    if (!track) return;

    state.currentTrackId = track.id;
    state.duration = track.duration || 300;
    state.currentTime = 0;
    state.buffered = 0.12;

    // Update queue index
    let qIdx = state.queue.indexOf(track.id);
    if (qIdx === -1) {
      state.queue.push(track.id);
      qIdx = state.queue.length - 1;
    }
    state.queueIndex = qIdx;

    // Recent history
    state.recentTrackIds = [track.id, ...state.recentTrackIds.filter(id => id !== track.id)].slice(0, 12);

    // Load audio
    loadAudioSource(track);
    startPlayback();

    if (openFullScreen) {
      setFullScreen(true);
    }

    renderPlayerUI();
    renderLyrics(true);
    renderQueueDrawerList();
    updateMediaSession();
    saveState();
  }

  function loadAudioSource(track) {
    audio.src = track.audioUrl;
    audio.volume = state.isMuted ? 0 : state.volume;
    audio.preload = 'metadata';
    audio.onerror = () => {
      // Fallback silently to secondary SoundHelix stream if provider stream fails
      if (!audio.src.includes('SoundHelix-Song-1')) {
        audio.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3';
      }
    };
  }

  function startPlayback() {
    state.isPlaying = true;
    audio.play().catch(() => {
      // Browser autoplay policy or simulated mode
    });
    startClock();
    updatePlayPauseIcons();
  }

  function pausePlayback() {
    state.isPlaying = false;
    audio.pause();
    stopClock();
    updatePlayPauseIcons();
  }

  function togglePlayPause() {
    if (state.isPlaying) {
      pausePlayback();
    } else {
      const track = getCurrentTrack();
      if (!audio.src || audio.src === window.location.href) {
        loadAudioSource(track);
      }
      // Ensure initial screenshot position 02:14 is preserved on first play if untouched
      if (state.currentTime >= 134 && audio.currentTime === 0 && audio.readyState < 1) {
        // Play with virtual sync fallback if audio doesn't start at 134s
      }
      startPlayback();
    }
  }

  function startClock() {
    stopClock();
    tickInterval = setInterval(() => {
      if (!state.isPlaying) return;

      // Sync from HTML5 audio if actually playing real duration, else advance virtual clock smoothly
      if (!audio.paused && audio.readyState >= 2 && isFinite(audio.duration) && audio.duration > 0) {
        // Use real audio currentTime; if track is Midnight Echoes and user hasn't scrubbed, keep high precision
        state.currentTime = audio.currentTime;
      } else {
        state.currentTime += 0.25;
      }

      if (state.currentTime >= state.duration) {
        handleTrackEnd();
      } else {
        state.buffered = Math.min(1, Math.max(state.buffered, (state.currentTime / state.duration) + 0.22));
        updateProgressUI();
        updateSyncedLyrics();
      }
    }, 250);
  }

  function stopClock() {
    if (tickInterval) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
  }

  function handleTrackEnd() {
    if (state.repeatMode === 'one') {
      state.currentTime = 0;
      audio.currentTime = 0;
      startPlayback();
      updateProgressUI();
      updateSyncedLyrics();
      return;
    }
    playNextTrack();
  }

  function playNextTrack() {
    if (!state.queue.length) return;
    if (state.shuffle) {
      const randomIdx = Math.floor(Math.random() * state.queue.length);
      state.queueIndex = randomIdx;
    } else {
      state.queueIndex = (state.queueIndex + 1) % state.queue.length;
    }
    const nextId = state.queue[state.queueIndex] || allTracks[0].id;
    playTrack(nextId, state.isFullScreen);
  }

  function playPreviousTrack() {
    if (state.currentTime > 3) {
      seekToTime(0);
      return;
    }
    if (!state.queue.length) return;
    state.queueIndex = (state.queueIndex - 1 + state.queue.length) % state.queue.length;
    const prevId = state.queue[state.queueIndex] || allTracks[0].id;
    playTrack(prevId, state.isFullScreen);
  }

  function seekToTime(sec) {
    state.currentTime = Math.max(0, Math.min(state.duration, sec));
    if (isFinite(audio.duration) && audio.duration > 0) {
      try { audio.currentTime = Math.min(audio.currentTime, state.currentTime); } catch {}
    }
    updateProgressUI();
    updateSyncedLyrics(true);
  }

  function renderPlayerUI() {
    const track = getCurrentTrack();
    const quality = state.qualitySetting || track.quality || 'HI-RES / AUDIUS';

    // Cover & ambient
    applyImgFallback(els.fpCoverImg, track.title, track.artist);
    applyImgFallback(els.mfpCoverImg, track.title, track.artist);
    applyImgFallback(els.dpCoverImg, track.title, track.artist);
    applyImgFallback(els.miniCoverImg, track.title, track.artist);

    els.fpCoverImg.src = track.cover;
    els.fpAmbientGlow.style.backgroundImage = `url("${track.cover}")`;
    els.mfpCoverImg.src = track.cover;
    els.mfpAmbientGlow.style.backgroundImage = `url("${track.cover}")`;

    // Titles & artists
    els.fpTrackTitle.textContent = track.title;
    els.fpArtistName.textContent = track.artist;
    els.mfpTrackTitle.textContent = track.title;
    els.mfpArtistName.textContent = track.artist;
    els.dpTrackTitle.textContent = track.title;
    els.dpArtistName.textContent = track.artist;
    els.miniTrackTitle.textContent = `${track.title} •`;
    els.miniArtistName.textContent = track.artist;
    els.dpCoverImg.src = track.cover;
    els.miniCoverImg.src = track.cover;

    // Quality badge
    els.fpQualityBadge.textContent = quality;
    els.mfpQualityBadge.textContent = quality;

    // Context labels
    const contextLabel = track.provider === 'INTERNET ARCHIVE' ? 'PLAYING FROM INTERNET ARCHIVE' : 'Now Playing';
    document.getElementById('fpContextLabel').textContent = contextLabel;
    document.getElementById('mfpContextLabel').textContent = contextLabel.toUpperCase();

    updateLikeButtons();
    updatePlayPauseIcons();
    updateShuffleRepeatUI();
    updateVolumeUI();
    updateProgressUI();
  }

  function updateLikeButtons() {
    const isLiked = state.likedIds.includes(state.currentTrackId);
    [els.fpLikeBtn, els.mfpLikeBtn, els.dpLikeBtn, els.miniLikeBtn].forEach(btn => {
      if (btn) btn.classList.toggle('liked', isLiked);
    });
  }

  function updatePlayPauseIcons() {
    // When isPlaying is false, show Pause in reference screenshots or dynamic?
    // Dynamic icons: show Play when paused, Pause when playing
    const playDisplay = state.isPlaying ? 'none' : 'inline';
    const pauseDisplay = state.isPlaying ? 'inline' : 'none';

    els.dpPlayIcon.style.display = playDisplay;
    els.dpPauseIcon.style.display = pauseDisplay;
    els.mfpPlayIcon.style.display = playDisplay;
    els.mfpPauseIcon.style.display = pauseDisplay;
    els.miniPlayIcon.style.display = playDisplay;
    els.miniPauseIcon.style.display = pauseDisplay;
  }

  function updateShuffleRepeatUI() {
    [els.dpShuffleBtn, els.mfpShuffleBtn].forEach(btn => {
      if (btn) btn.classList.toggle('active', state.shuffle);
    });

    [els.dpRepeatBtn, els.mfpRepeatBtn].forEach(btn => {
      if (!btn) return;
      btn.classList.toggle('active', state.repeatMode !== 'off');
      btn.classList.toggle('mode-one', state.repeatMode === 'one');
    });
  }

  function updateVolumeUI() {
    const pct = state.isMuted ? 0 : Math.round(state.volume * 100);
    els.dpVolumeFill.style.width = `${pct}%`;
    els.dpVolumeThumb.style.left = `${pct}%`;

    const volHigh = document.getElementById('volIconHigh');
    const volLow = document.getElementById('volIconLow');
    const volMuted = document.getElementById('volIconMuted');

    if (state.isMuted || pct === 0) {
      volHigh.style.display = 'none';
      volLow.style.display = 'none';
      volMuted.style.display = 'inline';
    } else if (pct < 45) {
      volHigh.style.display = 'none';
      volLow.style.display = 'inline';
      volMuted.style.display = 'none';
    } else {
      volHigh.style.display = 'inline';
      volLow.style.display = 'none';
      volMuted.style.display = 'none';
    }
  }

  function updateProgressUI() {
    const cur = Math.max(0, Math.min(state.duration, state.currentTime));
    const pct = state.duration > 0 ? (cur / state.duration) * 100 : 0;
    const bufPct = Math.min(100, Math.max(pct, state.buffered * 100));

    const curStr = formatTime(cur);
    const totStr = formatTime(state.duration);

    els.dpCurrentTime.textContent = curStr;
    els.dpTotalTime.textContent = totStr;
    els.mfpCurrentTime.textContent = curStr;
    els.mfpTotalTime.textContent = totStr;
    els.miniProgressFill.style.width = `${pct}%`;

    // Desktop bar
    els.dpSeekFill.style.width = `${pct}%`;
    els.dpSeekThumb.style.left = `${pct}%`;
    els.dpBuffered.style.width = `${bufPct}%`;

    // Mobile bar
    els.mfpSeekFill.style.width = `${pct}%`;
    els.mfpSeekThumb.style.left = `${pct}%`;
    els.mfpBuffered.style.width = `${bufPct}%`;
  }

  // LYRICS RENDERING & AUTO-SCROLL
  function renderLyrics(forceScroll = false) {
    const track = getCurrentTrack();
    const lyrics = track.lyrics && track.lyrics.length ? track.lyrics : GENERIC_LYRICS(track.title, track.artist);

    const html = lyrics.map((line, idx) => `
      <div class="lyric-line ${idx === currentLyricIndex ? 'active' : ''}" data-lyric-time="${line.time}" data-lyric-idx="${idx}">
        ${line.text}
      </div>
    `).join('');

    els.desktopLyricsScroll.innerHTML = html;
    els.mobileLyricsScroll.innerHTML = html;

    bindLyricClicks();
    updateSyncedLyrics(forceScroll);
  }

  function bindLyricClicks() {
    document.querySelectorAll('[data-lyric-time]').forEach(el => {
      el.addEventListener('click', () => {
        const sec = Number(el.dataset.lyricTime);
        seekToTime(sec);
        if (!state.isPlaying) togglePlayPause();
      });
    });
  }

  function updateSyncedLyrics(forceScroll = false) {
    const track = getCurrentTrack();
    const lyrics = track.lyrics && track.lyrics.length ? track.lyrics : GENERIC_LYRICS(track.title, track.artist);

    let activeIdx = 0;
    for (let i = 0; i < lyrics.length; i++) {
      if (state.currentTime >= lyrics[i].time) {
        activeIdx = i;
      }
    }

    if (activeIdx !== currentLyricIndex || forceScroll) {
      currentLyricIndex = activeIdx;
      document.querySelectorAll('.lyric-line').forEach(el => {
        const isAct = Number(el.dataset.lyricIdx) === currentLyricIndex;
        el.classList.toggle('active', isAct);
      });

      if (Date.now() > lyricManualScrollUntil || forceScroll) {
        scrollActiveLyricIntoView(els.desktopLyricsScroll, currentLyricIndex);
        scrollActiveLyricIntoView(els.mobileLyricsScroll, currentLyricIndex);
      }
    }
  }

  function scrollActiveLyricIntoView(container, idx) {
    if (!container) return;
    const activeEl = container.querySelector(`[data-lyric-idx="${idx}"]`);
    if (!activeEl) return;
    const targetTop = activeEl.offsetTop - container.clientHeight * 0.36;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }

  // QUEUE DRAWER
  function renderQueueDrawerList() {
    els.queueCountLabel.textContent = `${state.queue.length} trek dalam antrean`;
    els.autoplayToggle.checked = state.autoplaySimilar;

    els.queueListContainer.innerHTML = state.queue.map((id, idx) => {
      const t = getTrackById(id);
      if (!t) return '';
      const isCur = t.id === state.currentTrackId;
      return `
        <div class="queue-item ${isCur ? 'current' : ''}" data-queue-idx="${idx}" data-queue-track="${t.id}">
          <img class="queue-item-cover" src="${t.cover}" alt="${t.title}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER_SVG(t.title, t.artist)}'"/>
          <div class="queue-item-info">
            <div class="queue-item-title">${t.title}</div>
            <div class="queue-item-artist">${t.artist} • ${formatTime(t.duration)}</div>
          </div>
          <span class="quality-badge">${t.provider || 'AUDIUS'}</span>
        </div>
      `;
    }).join('');

    els.queueListContainer.querySelectorAll('[data-queue-track]').forEach(el => {
      el.addEventListener('click', () => {
        state.queueIndex = Number(el.dataset.queueIdx);
        playTrack(el.dataset.queueTrack, state.isFullScreen);
        toggleQueueDrawer(false);
      });
    });
  }

  function toggleQueueDrawer(open) {
    const isOpen = typeof open === 'boolean' ? open : !els.queueDrawer.classList.contains('open');
    els.queueDrawer.classList.toggle('open', isOpen);
    els.drawerBackdrop.classList.toggle('open', isOpen);
    if (isOpen) renderQueueDrawerList();
  }

  // POPOVER HELPERS (Device Picker, Sleep Timer, More Options)
  function openPopover(anchorEl, contentHTML) {
    els.contextPopover.innerHTML = contentHTML;
    els.contextPopover.classList.add('open');
    const rect = anchorEl.getBoundingClientRect();
    const popW = 230;
    let left = rect.right - popW;
    if (left < 12) left = 12;
    let top = rect.bottom + 8;
    if (top + 220 > window.innerHeight) {
      top = Math.max(12, rect.top - 220);
    }
    els.contextPopover.style.left = `${left}px`;
    els.contextPopover.style.top = `${top}px`;
  }

  function closePopover() {
    els.contextPopover.classList.remove('open');
  }

  function openDevicePopover(anchorEl) {
    openPopover(anchorEl, `
      <div class="popover-header">Pilih Perangkat Output</div>
      <button class="popover-item" data-device="This Web Browser">
        <span>This Web Browser</span>
        <span style="color:var(--emerald);font-size:11px">● Aktif</span>
      </button>
      <button class="popover-item" data-device="Studio Monitors (AirPlay)">
        <span>Studio Monitors (AirPlay)</span>
        <span style="color:var(--text-muted);font-size:11px">Siap</span>
      </button>
      <button class="popover-item" data-device="Living Room Speaker">
        <span>Living Room Speaker</span>
        <span style="color:var(--text-muted);font-size:11px">Siap</span>
      </button>
      <button class="popover-item" data-device="Headphones (Wired DAC)">
        <span>Headphones (Wired DAC)</span>
        <span style="color:var(--text-muted);font-size:11px">Siap</span>
      </button>
    `);
    els.contextPopover.querySelectorAll('[data-device]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.deviceName = btn.dataset.device;
        saveState();
        showToast(`Audio dipindahkan ke ${state.deviceName}`);
        closePopover();
      });
    });
  }

  function openSleepPopover(anchorEl) {
    openPopover(anchorEl, `
      <div class="popover-header">Sleep Timer</div>
      ${[5, 15, 30, 60].map(m => `
        <button class="popover-item" data-sleep-min="${m}">
          <span>${m} Menit</span>
          <span style="color:var(--text-muted);font-size:11px">Fade-out halus</span>
        </button>
      `).join('')}
      <button class="popover-item" data-sleep-end="true">
        <span>Akhir Lagu Ini</span>
        <span style="color:var(--emerald);font-size:11px">End Track</span>
      </button>
      <button class="popover-item" data-sleep-cancel="true">
        <span>Matikan Timer</span>
      </button>
    `);

    els.contextPopover.querySelectorAll('[data-sleep-min]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mins = Number(btn.dataset.sleepMin);
        startSleepTimer(mins * 60, `${mins} Menit`);
        closePopover();
      });
    });

    const endBtn = els.contextPopover.querySelector('[data-sleep-end]');
    if (endBtn) {
      endBtn.onclick = () => {
        startSleepTimer(null, 'Akhir Lagu');
        closePopover();
      };
    }
    const cancelBtn = els.contextPopover.querySelector('[data-sleep-cancel]');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        clearSleepTimer();
        showToast('Sleep timer dimatikan');
        closePopover();
      };
    }
  }

  function startSleepTimer(seconds, label) {
    clearSleepTimer();
    state.sleepTimerEnd = seconds ? Date.now() + seconds * 1000 : null;
    state.sleepTimerLabel = label;
    showToast(`Sleep timer: ${label}`);

    if (seconds) {
      sleepInterval = setInterval(() => {
        const rem = Math.round((state.sleepTimerEnd - Date.now()) / 1000);
        if (rem <= 0) {
          // Smooth fade-out
          const origVol = audio.volume;
          let v = origVol;
          const fade = setInterval(() => {
            v = Math.max(0, v - 0.08);
            audio.volume = v;
            if (v <= 0) {
              clearInterval(fade);
              pausePlayback();
              audio.volume = state.volume;
              clearSleepTimer();
              showToast('Sleep timer selesai — pemutaran dijeda');
            }
          }, 180);
        }
      }, 1000);
    }
  }

  function clearSleepTimer() {
    if (sleepInterval) clearInterval(sleepInterval);
    sleepInterval = null;
    state.sleepTimerEnd = null;
    state.sleepTimerLabel = null;
  }

  function openMoreOptionsPopover(anchorEl) {
    const track = getCurrentTrack();
    openPopover(anchorEl, `
      <div class="popover-header">${track.title}</div>
      <button class="popover-item" id="popAddQueue">Tambah ke Antrean</button>
      <button class="popover-item" id="popViewArtist">Lihat Artis (${track.artist})</button>
      <button class="popover-item" id="popViewAlbum">Lihat Album (${track.album || 'Single'})</button>
      <button class="popover-item" id="popAddToPlaylist">Simpan ke Playlist...</button>
      <button class="popover-item" id="popTrackInfo">Info Trek (Provider & Durasi)</button>
    `);

    document.getElementById('popAddQueue').onclick = () => {
      state.queue.push(track.id);
      renderQueueDrawerList();
      showToast(`"${track.title}" ditambahkan ke antrean`);
      closePopover();
    };
    document.getElementById('popViewArtist').onclick = () => {
      state.lastSearchQuery = track.artist;
      navigateTo('search');
      closePopover();
    };
    document.getElementById('popViewAlbum').onclick = () => {
      state.lastSearchQuery = track.album || track.title;
      navigateTo('search');
      closePopover();
    };
    document.getElementById('popAddToPlaylist').onclick = () => {
      if (state.playlists.length) {
        state.playlists[0].trackIds.push(track.id);
        saveState();
        showToast(`Ditambahkan ke playlist "${state.playlists[0].name}"`);
      } else {
        state.playlists.push({ id: 'pl-' + Date.now(), name: 'Playlist Favorit', trackIds: [track.id] });
        saveState();
        showToast('Playlist Favorit dibuat & lagu disimpan');
      }
      closePopover();
    };
    document.getElementById('popTrackInfo').onclick = () => {
      showToast(`${track.title} • ${track.provider} • ${formatTime(track.duration)} • ${state.qualitySetting}`);
      closePopover();
    };
  }

  // SEEK BAR & VOLUME DRAG HANDLERS
  function bindSeekBar(containerEl, fillEl, thumbEl, tooltipEl) {
    if (!containerEl) return;

    function updateFromClientX(clientX, commit = false) {
      const rect = containerEl.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const sec = ratio * state.duration;
      fillEl.style.width = `${ratio * 100}%`;
      thumbEl.style.left = `${ratio * 100}%`;
      tooltipEl.style.left = `${ratio * 100}%`;
      tooltipEl.textContent = formatTime(sec);
      if (commit) {
        seekToTime(sec);
      }
    }

    containerEl.addEventListener('mousemove', (e) => {
      updateFromClientX(e.clientX, false);
    });

    containerEl.addEventListener('mousedown', (e) => {
      isScrubbing = true;
      containerEl.classList.add('scrubbing');
      updateFromClientX(e.clientX, false);

      const onMove = (ev) => {
        if (!isScrubbing) return;
        updateFromClientX(ev.clientX, false);
      };
      const onUp = (ev) => {
        if (!isScrubbing) return;
        isScrubbing = false;
        containerEl.classList.remove('scrubbing');
        updateFromClientX(ev.clientX, true);
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });

    // Touch support
    containerEl.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      updateFromClientX(touch.clientX, false);
    }, { passive: true });

    containerEl.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      updateFromClientX(touch.clientX, false);
    }, { passive: true });

    containerEl.addEventListener('touchend', (e) => {
      const touch = e.changedTouches[0];
      if (touch) updateFromClientX(touch.clientX, true);
    });
  }

  function bindVolumeBar() {
    const bar = els.dpVolumeBar;
    if (!bar) return;

    function setVolFromX(clientX) {
      const rect = bar.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      state.volume = ratio;
      state.isMuted = ratio === 0;
      audio.volume = state.isMuted ? 0 : state.volume;
      updateVolumeUI();
      saveState();
    }

    bar.addEventListener('mousedown', (e) => {
      setVolFromX(e.clientX);
      const onMove = (ev) => setVolFromX(ev.clientX);
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  // MEDIA SESSION API
  function updateMediaSession() {
    if (!('mediaSession' in navigator)) return;
    const track = getCurrentTrack();
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: track.album || 'Aura Music',
      artwork: [
        { src: track.cover, sizes: '512x512', type: 'image/svg+xml' }
      ]
    });

    navigator.mediaSession.setActionHandler('play', () => startPlayback());
    navigator.mediaSession.setActionHandler('pause', () => pausePlayback());
    navigator.mediaSession.setActionHandler('previoustrack', () => playPreviousTrack());
    navigator.mediaSession.setActionHandler('nexttrack', () => playNextTrack());
    navigator.mediaSession.setActionHandler('seekbackward', () => seekToTime(state.currentTime - 5));
    navigator.mediaSession.setActionHandler('seekforward', () => seekToTime(state.currentTime + 5));
  }

  // EVENT BINDINGS
  function bindGlobalEvents() {
    // Avatars
    const avatarUrl = CREATE_CUSTOM_COVER('avatar');
    document.getElementById('sidebarAvatar').src = avatarUrl;
    document.getElementById('headerAvatar').src = avatarUrl;
    document.getElementById('sidebarUserName').textContent = state.userName;

    // Navigation clicks
    document.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.page));
    });

    // Sidebar collapse
    document.getElementById('sidebarCollapseBtn').addEventListener('click', () => {
      els.sidebar.classList.toggle('collapsed');
    });

    // Header shortcuts
    document.getElementById('headerSearchShortcut').addEventListener('click', () => navigateTo('search'));
    document.getElementById('headerNotifBtn').addEventListener('click', () => {
      showToast('Tidak ada notifikasi baru — semua trek telah tersinkronisasi');
    });

    // History back / forward
    const goBack = () => {
      if (historyIndex > 0) {
        historyIndex--;
        navigateTo(historyStack[historyIndex], false);
      }
    };
    const goForward = () => {
      if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        navigateTo(historyStack[historyIndex], false);
      }
    };
    document.getElementById('navBackBtn').addEventListener('click', goBack);
    document.getElementById('navForwardBtn').addEventListener('click', goForward);
    document.getElementById('fpBackBtn').addEventListener('click', goBack);
    document.getElementById('fpForwardBtn').addEventListener('click', goForward);

    // Collapse / Expand full screen
    document.getElementById('fpCollapseBtn').addEventListener('click', () => setFullScreen(false));
    document.getElementById('mfpCollapseBtn').addEventListener('click', () => setFullScreen(false));
    document.getElementById('dpExpandBtn').addEventListener('click', () => setFullScreen(true));
    document.getElementById('dpLyricsToggleBtn').addEventListener('click', () => setFullScreen(true));

    // Mobile mini player open full
    document.getElementById('mobileMiniOpenFull').addEventListener('click', () => setFullScreen(true));

    // Play / Pause buttons
    [els.dpPlayPauseBtn, els.mfpPlayPauseBtn, els.miniPlayPauseBtn].forEach(btn => {
      if (btn) btn.addEventListener('click', togglePlayPause);
    });

    // Prev / Next
    [els.dpPrevBtn, els.mfpPrevBtn].forEach(b => b.addEventListener('click', playPreviousTrack));
    [els.dpNextBtn, els.mfpNextBtn].forEach(b => b.addEventListener('click', playNextTrack));

    // Shuffle
    [els.dpShuffleBtn, els.mfpShuffleBtn].forEach(btn => {
      btn.addEventListener('click', () => {
        state.shuffle = !state.shuffle;
        updateShuffleRepeatUI();
        showToast(`Acak: ${state.shuffle ? 'Aktif' : 'Nonaktif'}`);
        saveState();
      });
    });

    // Repeat (Off -> All -> One)
    [els.dpRepeatBtn, els.mfpRepeatBtn].forEach(btn => {
      btn.addEventListener('click', () => {
        const order = ['off', 'all', 'one'];
        const next = order[(order.indexOf(state.repeatMode) + 1) % order.length];
        state.repeatMode = next;
        updateShuffleRepeatUI();
        const labels = { off: 'Repeat Off', all: 'Repeat All', one: 'Repeat One' };
        showToast(labels[next]);
        saveState();
      });
    });

    // Like buttons
    [els.fpLikeBtn, els.mfpLikeBtn, els.dpLikeBtn, els.miniLikeBtn].forEach(btn => {
      btn.addEventListener('click', () => {
        const id = state.currentTrackId;
        if (state.likedIds.includes(id)) {
          state.likedIds = state.likedIds.filter(x => x !== id);
          showToast('Dihapus dari Lagu Disukai');
        } else {
          state.likedIds.push(id);
          showToast('Disimpan ke Lagu Disukai');
        }
        updateLikeButtons();
        saveState();
      });
    });

    // Volume mute
    els.dpMuteBtn.addEventListener('click', () => {
      state.isMuted = !state.isMuted;
      audio.volume = state.isMuted ? 0 : state.volume;
      updateVolumeUI();
      saveState();
    });

    // Queue drawers
    const toggleQ = () => toggleQueueDrawer();
    document.getElementById('fpQueueBtn').addEventListener('click', toggleQ);
    document.getElementById('mfpQueueBtn').addEventListener('click', toggleQ);
    document.getElementById('dpQueueBtn').addEventListener('click', toggleQ);
    document.getElementById('closeQueueDrawerBtn').addEventListener('click', () => toggleQueueDrawer(false));
    els.drawerBackdrop.addEventListener('click', () => toggleQueueDrawer(false));

    els.autoplayToggle.addEventListener('change', (e) => {
      state.autoplaySimilar = e.target.checked;
      saveState();
      showToast(`Autoplay Similar Tracks: ${state.autoplaySimilar ? 'Aktif' : 'Nonaktif'}`);
    });

    // Share buttons
    const shareCurrent = async () => {
      const track = getCurrentTrack();
      const text = `${track.title} — ${track.artist} (Aura Music)`;
      try {
        await navigator.clipboard.writeText(text);
      } catch {}
      showToast(`Tautan lagu "${track.title}" disalin ke clipboard`);
    };
    document.getElementById('fpShareBtn').addEventListener('click', shareCurrent);
    document.getElementById('mfpShareBtn').addEventListener('click', shareCurrent);

    // Device Picker
    document.getElementById('fpDeviceBtn').addEventListener('click', (e) => openDevicePopover(e.currentTarget));
    document.getElementById('mfpDeviceBtn').addEventListener('click', (e) => openDevicePopover(e.currentTarget));

    // Sleep Timer
    document.getElementById('fpSleepBtn').addEventListener('click', (e) => openSleepPopover(e.currentTarget));
    document.getElementById('mfpSleepBtn').addEventListener('click', (e) => openSleepPopover(e.currentTarget));

    // More Options
    document.getElementById('fpMoreBtn').addEventListener('click', (e) => openMoreOptionsPopover(e.currentTarget));
    document.getElementById('mfpMoreBtn').addEventListener('click', (e) => openMoreOptionsPopover(e.currentTarget));

    // Clickable Track Title / Artist in player
    [els.fpTrackTitle, els.mfpTrackTitle].forEach(el => {
      el.addEventListener('click', () => {
        const t = getCurrentTrack();
        state.lastSearchQuery = t.album || t.title;
        navigateTo('search');
      });
    });
    [els.fpArtistName, els.mfpArtistName].forEach(el => {
      el.addEventListener('click', () => {
        const t = getCurrentTrack();
        state.lastSearchQuery = t.artist;
        navigateTo('search');
      });
    });

    // Close popover on outside click
    document.addEventListener('click', (e) => {
      if (!els.contextPopover.contains(e.target) && !e.target.closest('.icon-btn')) {
        closePopover();
      }
    });

    // Manual lyrics scroll detection
    [els.desktopLyricsScroll, els.mobileLyricsScroll].forEach(sc => {
      if (!sc) return;
      sc.addEventListener('wheel', () => {
        lyricManualScrollUntil = Date.now() + 4000;
      }, { passive: true });
      sc.addEventListener('scroll', () => {
        // Update thin custom scrollbar thumb
        const maxScroll = Math.max(1, sc.scrollHeight - sc.clientHeight);
        const ratio = sc.scrollTop / maxScroll;
        const trackH = sc.clientHeight;
        const thumbH = 90;
        const topPos = ratio * Math.max(0, trackH - thumbH);
        if (sc === els.desktopLyricsScroll && els.desktopLyricsThumb) {
          els.desktopLyricsThumb.style.transform = `translateY(${topPos}px)`;
        } else if (sc === els.mobileLyricsScroll && els.mobileLyricsThumb) {
          els.mobileLyricsThumb.style.transform = `translateY(${topPos * 0.45}px)`;
        }
      }, { passive: true });
    });

    // Audio timeupdate / progress / ended
    audio.addEventListener('loadedmetadata', () => {
      if (isFinite(audio.duration) && audio.duration > 0 && state.currentTime < 10) {
        state.duration = Math.round(audio.duration);
        updateProgressUI();
      }
    });
    audio.addEventListener('progress', () => {
      if (audio.buffered.length > 0 && audio.duration > 0) {
        state.buffered = audio.buffered.end(audio.buffered.length - 1) / audio.duration;
        updateProgressUI();
      }
    });
    audio.addEventListener('ended', handleTrackEnd);

    // Seek bars
    bindSeekBar(els.dpSeekBar, els.dpSeekFill, els.dpSeekThumb, els.dpSeekTooltip);
    bindSeekBar(els.mfpSeekBar, els.mfpSeekFill, els.mfpSeekThumb, els.mfpSeekTooltip);
    bindVolumeBar();

    // Keyboard shortcuts: Space, ArrowLeft/Right, M
    window.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        seekToTime(state.currentTime + 5);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        seekToTime(state.currentTime - 5);
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        state.isMuted = !state.isMuted;
        audio.volume = state.isMuted ? 0 : state.volume;
        updateVolumeUI();
      } else if (e.key === 'Escape') {
        if (els.queueDrawer.classList.contains('open')) toggleQueueDrawer(false);
        else if (els.modalBackdrop.classList.contains('open')) els.modalBackdrop.classList.remove('open');
        else if (state.isFullScreen) setFullScreen(false);
      }
    });
  }

  // INIT
  function init() {
    bindGlobalEvents();
    updateNavUI();
    renderCurrentPage();
    renderPlayerUI();
    renderLyrics(true);
    renderQueueDrawerList();
    updateMediaSession();
  }

  document.addEventListener('DOMContentLoaded', init);
})();