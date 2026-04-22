 const KEY = '1cf50e6248dc270629e802686245c2c8';
const BASE = 'https://api.themoviedb.org/3';

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// جلب الأفلام للرئيسية
async function refreshHome() {
    const rows = [
        { label: "الأكثر شهرة", url: `${BASE}/trending/all/week?api_key=${KEY}&language=ar` },
        { label: "أفلام خيال علمي", url: `${BASE}/discover/movie?api_key=${KEY}&with_genres=878&language=ar` },
        { label: "مسلسلات حصرية", url: `${BASE}/discover/tv?api_key=${KEY}&with_networks=213&language=ar` }
    ];

    const container = document.getElementById('content-rows');
    container.innerHTML = '';

    for (let row of rows) {
        const res = await fetch(row.url);
        const data = await res.json();
        
        const rowEl = document.createElement('div');
        rowEl.innerHTML = `<h2 class="row-title">${row.label}</h2>`;
        const scroll = document.createElement('div');
        scroll.classList.add('posters-container');

        data.results.forEach(item => {
            if (!item.poster_path) return;
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `<img src="https://image.tmdb.org/t/p/w500${item.poster_path}">`;
            card.onclick = () => openViewer(item.id, item.title ? 'movie' : 'tv', item.title || item.name);
            scroll.appendChild(card);
        });
        rowEl.appendChild(scroll);
        container.appendChild(rowEl);
    }
    setupHero();
}

async function setupHero() {
    const res = await fetch(`${BASE}/trending/all/day?api_key=${KEY}`);
    const data = await res.json();
    const movie = data.results[0];
    const hero = document.getElementById('hero');
    hero.style.background = `url(https://image.tmdb.org/t/p/original${movie.backdrop_path})`;
}

// --- نظام المشاهدة الاحترافي ---
function openViewer(id, type, name) {
    const page = document.getElementById('viewing-page');
    page.classList.remove('hidden');
    document.getElementById('viewing-title').innerText = name;
    
    // سيرفر vidsrc.to يدعم الترجمة العربية CC
    const server = type === 'movie' 
        ? `https://vidsrc.to/embed/movie/${id}` 
        : `https://vidsrc.to/embed/tv/${id}/1/1`;
    
    document.getElementById('main-player').src = server;

    if (type === 'tv') {
        document.getElementById('series-ui').classList.remove('hidden');
        loadSeasons(id);
    } else {
        document.getElementById('series-ui').classList.add('hidden');
    }
}

async function loadSeasons(id) {
    const res = await fetch(`${BASE}/tv/${id}?api_key=${KEY}&language=ar`);
    const data = await res.json();
    const bar = document.getElementById('seasons-bar');
    bar.innerHTML = data.seasons.filter(s => s.season_number > 0).map(s => 
        `<button class="season-btn" onclick="loadEpisodes(${id}, ${s.season_number})">الموسم ${s.season_number}</button>`
    ).join('');
    bar.firstChild?.click();
}

async function loadEpisodes(tvId, sNum) {
    const res = await fetch(`${BASE}/tv/${tvId}/season/${sNum}?api_key=${KEY}&language=ar`);
    const data = await res.json();
    const grid = document.getElementById('episodes-grid');
    grid.innerHTML = data.episodes.map(ep => 
        `<div class="ep-btn" onclick="playEp(${tvId}, ${sNum}, ${ep.episode_number})">${ep.episode_number}</div>`
    ).join('');
}

function playEp(id, s, e) {
    document.getElementById('main-player').src = `https://vidsrc.to/embed/tv/${id}/${s}/${e}`;
}

function closeViewer() {
    document.getElementById('viewing-page').classList.add('hidden');
    document.getElementById('main-player').src = '';
}

refreshHome();