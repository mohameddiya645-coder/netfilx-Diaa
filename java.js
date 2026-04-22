 const KEY = '1cf50e6248dc270629e802686245c2c8';
const BASE = 'https://api.themoviedb.org/3';

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

// --- البحث الذكي المتقدم (باللغة الأصلية) ---
async function advancedSearch(query) {
    const resBox = document.getElementById('search-results');
    if (query.trim().length < 2) { 
        resBox.classList.add('hidden'); 
        return; 
    }

    // لغة البحث en-US
    const res = await fetch(`${BASE}/search/multi?api_key=${KEY}&query=${query}&language=en-US`);
    const data = await res.json();
    
    resBox.innerHTML = '';
    resBox.classList.remove('hidden');

    data.results.slice(0, 7).forEach(item => {
        if (!item.poster_path) return;
        const title = item.title || item.name;
        const date = item.release_date || item.first_air_date || 'N/A';
        
        const div = document.createElement('div');
        div.className = 'search-item';
        div.innerHTML = `
            <img src="https://image.tmdb.org/t/p/w92${item.poster_path}" alt="poster">
            <div class="search-item-info">
                <h4>${title}</h4>
                <span>${date.split('-')[0]}</span>
            </div>
        `;
        div.onclick = () => {
            openViewer(item.id, item.title ? 'movie' : 'tv', title);
            resBox.classList.add('hidden');
            document.getElementById('search-in').value = '';
        };
        resBox.appendChild(div);
    });
}

// --- تحميل الأقسام وتصفيتها ---
async function loadSection(type) {
    const grid = document.getElementById('content-grid');
    const title = document.getElementById('section-title');
    grid.innerHTML = '<h3 style="text-align:center; width:100%;">Loading...</h3>';
    
    let url = `${BASE}/trending/all/week?api_key=${KEY}&language=en-US`;

    // تصفير الأزرار
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));

    if(type === 'movie') {
        url = `${BASE}/movie/popular?api_key=${KEY}&language=en-US`;
        title.innerText = "Popular Movies";
        document.getElementById('btn-movie').classList.add('active');
    } else if(type === 'tv') {
        url = `${BASE}/tv/popular?api_key=${KEY}&language=en-US`;
        title.innerText = "Popular TV Shows";
        document.getElementById('btn-tv').classList.add('active');
    } else {
        title.innerText = "Trending Now";
        document.getElementById('btn-home').classList.add('active');
    }

    const res = await fetch(url);
    const data = await res.json();
    
    grid.innerHTML = data.results.map(item => `
        <div class="card" onclick="openViewer(${item.id}, '${item.title ? 'movie' : 'tv'}', '${(item.title || item.name).replace(/'/g, "\\'")}')">
            <img src="https://image.tmdb.org/t/p/w500${item.poster_path}" loading="lazy">
        </div>
    `).join('');
    
    // إغلاق القائمة الجانبية بعد اختيار القسم (إذا كانت مفتوحة)
    if(document.getElementById('sidebar').classList.contains('active')) {
        toggleSidebar();
    }
}

// --- نظام المشاهدة المنفصل ---
function openViewer(id, type, name) {
    const page = document.getElementById('viewing-page');
    page.classList.remove('hidden');
    document.getElementById('viewing-title').innerText = name;
    
    const src = type === 'movie' 
        ? `https://vidsrc.to/embed/movie/${id}` 
        : `https://vidsrc.to/embed/tv/${id}/1/1`;
    
    document.getElementById('main-player').src = src;

    if(type === 'tv') {
        document.getElementById('series-ui').classList.remove('hidden');
        loadSeasons(id);
    } else {
        document.getElementById('series-ui').classList.add('hidden');
    }
}

// --- جلب وتنسيق المواسم والحلقات باللغة الأصلية ---
async function loadSeasons(id) {
    const res = await fetch(`${BASE}/tv/${id}?api_key=${KEY}&language=en-US`);
    const data = await res.json();
    const bar = document.getElementById('seasons-bar');
    bar.innerHTML = data.seasons.filter(s => s.season_number > 0).map(s => 
        `<button class="season-btn" onclick="loadEpisodes(${id}, ${s.season_number}, this)">Season ${s.season_number}</button>`
    ).join('');
    
    if(bar.firstChild) bar.firstChild.click();
}

async function loadEpisodes(tvId, sNum, btnElement) {
    // تمييز الموسم المختار
    if(btnElement) {
        document.querySelectorAll('.season-btn').forEach(btn => btn.classList.remove('active'));
        btnElement.classList.add('active');
    }

    const res = await fetch(`${BASE}/tv/${tvId}/season/${sNum}?api_key=${KEY}&language=en-US`);
    const data = await res.json();
    const grid = document.getElementById('episodes-grid');
    grid.innerHTML = data.episodes.map(ep => 
        `<div class="ep-btn" onclick="playEp(${tvId}, ${sNum}, ${ep.episode_number})">Episode ${ep.episode_number}</div>`
    ).join('');
}

function playEp(id, s, e) {
    document.getElementById('main-player').src = `https://vidsrc.to/embed/tv/${id}/${s}/${e}`;
}

function closeViewer() {
    document.getElementById('viewing-page').classList.add('hidden');
    document.getElementById('main-player').src = '';
    document.getElementById('search-results').classList.add('hidden');
}

// تشغيل الواجهة عند فتح الموقع
loadSection('all');