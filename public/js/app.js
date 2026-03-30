/**
 * CifraFácil - Frontend App
 * Conecta com API Python/SQLite
 */

// Estado global
let allCifras = [];
let currentUser = null;

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    loadDestaques();
    loadGeneros();
    loadAllCifras();
    setupSearch();
});

// Verifica se usuário está logado
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (token && user) {
        currentUser = JSON.parse(user);
    }
}

// Setup das buscas
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    const mobileSearchInput = document.getElementById('mobileSearchInput');
    
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch(searchInput.value);
            }
        });
    }
    
    if (mobileSearchInput) {
        mobileSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch(mobileSearchInput.value);
            }
        });
    }
}

// Realiza busca
async function performSearch(query) {
    if (!query.trim()) {
        loadAllCifras();
        return;
    }
    
    showLoading('allCifrasGrid');
    
    try {
        const response = await fetch(`/api/cifras?search=${encodeURIComponent(query)}`);
        const cifras = await response.json();
        allCifras = cifras;
        renderAllCifras();
        
        // Scroll para a seção
        document.getElementById('allCifras').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Erro na busca:', error);
    }
}

// Carrega cifras em destaque
async function loadDestaques() {
    showLoading('trendingGrid');
    
    try {
        const response = await fetch('/api/destaques');
        const cifras = await response.json();
        renderTrending(cifras);
    } catch (error) {
        console.error('Erro ao carregar destaques:', error);
        document.getElementById('trendingGrid').innerHTML = `
            <div class="col-span-full text-center py-12 text-gray-400">
                <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
                <p>Erro ao carregar cifras. Tente novamente.</p>
            </div>
        `;
    }
}

// Carrega gêneros
async function loadGeneros() {
    showLoading('genresGrid');
    
    try {
        const response = await fetch('/api/generos');
        const generos = await response.json();
        renderGenres(generos);
        
        // Popula filtro
        const filter = document.getElementById('genreFilter');
        if (filter) {
            generos.forEach(g => {
                const option = document.createElement('option');
                option.value = g;
                option.textContent = g;
                filter.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar gêneros:', error);
    }
}

// Carrega todas as cifras
async function loadAllCifras(genero = null) {
    showLoading('allCifrasGrid');
    
    try {
        let url = '/api/cifras';
        if (genero && genero !== 'todos') {
            url += `?genero=${encodeURIComponent(genero)}`;
        }
        
        const response = await fetch(url);
        allCifras = await response.json();
        renderAllCifras();
    } catch (error) {
        console.error('Erro ao carregar cifras:', error);
    }
}

// Renderiza trending
function renderTrending(cifras) {
    const grid = document.getElementById('trendingGrid');
    
    if (cifras.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-12 text-gray-400">
                <p>Nenhuma cifra encontrada</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = cifras.map((cifra, index) => `
        <div class="card-hover bg-white/5 rounded-xl overflow-hidden border border-white/10 cursor-pointer group" 
             onclick="showCifraDetail(${cifra.id})">
            <div class="relative aspect-square overflow-hidden">
                <img src="${cifra.capa || `https://via.placeholder.com/300x300/e94560/ffffff?text=${encodeURIComponent(cifra.titulo.substring(0,2))}`}" 
                     alt="${cifra.titulo}" 
                     class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                <div class="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent"></div>
                <div class="absolute top-3 left-3">
                    <span class="bg-primary/90 text-white text-xs font-bold px-2 py-1 rounded-full">
                        #${index + 1}
                    </span>
                </div>
                <div class="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div class="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg">
                        <i class="fas fa-play text-white text-sm"></i>
                    </div>
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-semibold text-white mb-1 truncate">${cifra.titulo}</h3>
                <p class="text-sm text-gray-400 truncate">${cifra.artista}</p>
                <div class="flex items-center justify-between mt-3">
                    <span class="text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">${cifra.genero}</span>
                    <span class="text-xs text-gray-500"><i class="fas fa-eye mr-1"></i>${cifra.visualizacoes}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Renderiza gêneros
function renderGenres(generos) {
    const grid = document.getElementById('genresGrid');
    
    const genreIcons = {
        'Samba': 'fa-drum',
        'Pagode': 'fa-music',
        'MPB': 'fa-guitar',
        'Rock': 'fa-bolt',
        'Pop': 'fa-star',
        'Sertanejo': 'fa-hat-cowboy',
        'Forró': 'fa-dancers',
        'Gospel': 'fa-church',
        'Outros': 'fa-headphones'
    };
    
    const genreColors = {
        'Samba': 'from-red-500 to-orange-500',
        'Pagode': 'from-green-500 to-teal-500',
        'MPB': 'from-blue-500 to-indigo-500',
        'Rock': 'from-purple-500 to-pink-500',
        'Pop': 'from-pink-500 to-rose-500',
        'Sertanejo': 'from-yellow-500 to-orange-500',
        'Forró': 'from-cyan-500 to-blue-500',
        'Gospel': 'from-indigo-500 to-purple-500',
        'Outros': 'from-gray-500 to-slate-500'
    };
    
    grid.innerHTML = generos.map(genero => `
        <div class="card-hover bg-gradient-to-br ${genreColors[genero] || 'from-primary to-accent'} rounded-xl p-6 cursor-pointer text-center group"
             onclick="filterByGenre('${genero}')">
            <div class="w-12 h-12 mx-auto bg-white/20 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <i class="fas ${genreIcons[genero] || 'fa-music'} text-white text-xl"></i>
            </div>
            <h3 class="font-semibold text-white">${genero}</h3>
        </div>
    `).join('');
}

// Renderiza todas as cifras
function renderAllCifras() {
    const grid = document.getElementById('allCifrasGrid');
    
    if (allCifras.length === 0) {
        grid.innerHTML = `
            <div class="col-span-full text-center py-12 text-gray-400">
                <i class="fas fa-search text-4xl mb-4"></i>
                <p>Nenhuma cifra encontrada</p>
            </div>
        `;
        return;
    }
    
    grid.innerHTML = allCifras.map(cifra => `
        <div class="card-hover bg-white/5 rounded-xl overflow-hidden border border-white/10 cursor-pointer group" 
             onclick="showCifraDetail(${cifra.id})">
            <div class="relative aspect-square overflow-hidden">
                <img src="${cifra.capa || `https://via.placeholder.com/300x300/667eea/ffffff?text=${encodeURIComponent(cifra.titulo.substring(0,2))}`}" 
                     alt="${cifra.titulo}" 
                     class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500">
                <div class="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent"></div>
                <div class="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div class="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg">
                        <i class="fas fa-play text-white text-sm"></i>
                    </div>
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-semibold text-white mb-1 truncate">${cifra.titulo}</h3>
                <p class="text-sm text-gray-400 truncate">${cifra.artista}</p>
                <div class="flex items-center justify-between mt-3">
                    <span class="text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">${cifra.genero}</span>
                    <span class="text-xs text-gray-500"><i class="fas fa-heart mr-1"></i>${cifra.favoritos}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Mostra detalhes da cifra
async function showCifraDetail(cifraId) {
    const content = document.getElementById('cifraContent');
    content.innerHTML = `
        <div class="flex justify-center py-12">
            <i class="fas fa-spinner fa-spin text-3xl text-primary"></i>
        </div>
    `;
    
    // Esconde outras seções
    document.getElementById('hero').classList.add('hidden');
    document.getElementById('trending').classList.add('hidden');
    document.getElementById('genres').classList.add('hidden');
    document.getElementById('allCifras').classList.add('hidden');
    document.getElementById('tunerSection').classList.add('hidden');
    
    // Mostra detalhe
    document.getElementById('cifraDetail').classList.remove('hidden');
    window.scrollTo(0, 0);
    
    try {
        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
        
        const response = await fetch(`/api/cifras/${cifraId}`, { headers });
        const cifra = await response.json();
        
        if (response.ok) {
            renderCifraDetail(cifra);
        } else {
            content.innerHTML = `
                <div class="text-center py-12 text-gray-400">
                    <i class="fas fa-exclamation-circle text-4xl mb-4"></i>
                    <p>Cifra não encontrada</p>
                </div>
            `;
        }
    } catch (error) {
        console.error('Erro ao carregar cifra:', error);
        content.innerHTML = `
            <div class="text-center py-12 text-gray-400">
                <p>Erro ao carregar cifra</p>
            </div>
        `;
    }
}

// Renderiza detalhes da cifra
function renderCifraDetail(cifra) {
    const content = document.getElementById('cifraContent');
    
    // Processa acordes
    const acordes = cifra.acordes || [];
    const acordesHtml = acordes.length > 0 
        ? acordes.map(a => `<span class="inline-block bg-primary/20 text-primary px-3 py-1 rounded-full text-sm mr-2 mb-2">${a}</span>`).join('')
        : '';
    
    // Processa texto da cifra (destaca acordes)
    let cifraTexto = cifra.cifra || '';
    // Destaca acordes entre colchetes ou maiúsculos no início da linha
    cifraTexto = cifraTexto.replace(/\[([\w#\/]+)\]/g, '<span class="chord-highlight">[$1]</span>');
    
    // Botão de favorito
    const favButton = currentUser 
        ? `<button onclick="toggleFavorite(${cifra.id})" id="favBtn" class="flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${cifra.is_favorite ? 'bg-pink-500 border-pink-500 text-white' : 'border-gray-600 hover:border-pink-500'}">
             <i class="fas fa-heart"></i> ${cifra.is_favorite ? 'Favoritado' : 'Favoritar'}
           </button>`
        : `<a href="login.html" class="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-600 hover:border-pink-500 transition-all">
             <i class="fas fa-heart"></i> Login para favoritar
           </a>`;
    
    content.innerHTML = `
        <div class="flex flex-col md:flex-row gap-8">
            <!-- Capa -->
            <div class="md:w-1/3">
                <img src="${cifra.capa || `https://via.placeholder.com/400x400/e94560/ffffff?text=${encodeURIComponent(cifra.titulo.substring(0,2))}`}" 
                     alt="${cifra.titulo}" 
                     class="w-full aspect-square object-cover rounded-2xl shadow-2xl">
            </div>
            
            <!-- Info -->
            <div class="md:w-2/3">
                <div class="flex items-start justify-between mb-4">
                    <div>
                        <h1 class="font-display text-3xl md:text-4xl font-bold mb-2">${cifra.titulo}</h1>
                        <p class="text-xl text-gray-400">${cifra.artista}</p>
                    </div>
                    ${favButton}
                </div>
                
                <div class="flex flex-wrap gap-4 mb-6 text-sm text-gray-400">
                    <span class="flex items-center gap-1"><i class="fas fa-music text-primary"></i> ${cifra.genero}</span>
                    ${cifra.album ? `<span class="flex items-center gap-1"><i class="fas fa-compact-disc"></i> ${cifra.album}</span>` : ''}
                    ${cifra.ano ? `<span class="flex items-center gap-1"><i class="fas fa-calendar"></i> ${cifra.ano}</span>` : ''}
                    <span class="flex items-center gap-1"><i class="fas fa-eye"></i> ${cifra.visualizacoes} views</span>
                    <span class="flex items-center gap-1"><i class="fas fa-heart text-pink-500"></i> ${cifra.favoritos}</span>
                </div>
                
                ${acordesHtml ? `
                    <div class="mb-6">
                        <h3 class="text-sm font-semibold text-gray-400 mb-2 uppercase tracking-wider">Acordes</h3>
                        <div>${acordesHtml}</div>
                    </div>
                ` : ''}
            </div>
        </div>
        
        <!-- Cifra -->
        <div class="mt-8 pt-8 border-t border-white/10">
            <div class="flex items-center justify-between mb-4">
                <h3 class="text-lg font-semibold">Cifra</h3>
                <div class="flex gap-2">
                    <button onclick="transpose(1)" class="px-3 py-1 bg-white/5 rounded-lg hover:bg-white/10 text-sm">+1</button>
                    <button onclick="transpose(-1)" class="px-3 py-1 bg-white/5 rounded-lg hover:bg-white/10 text-sm">-1</button>
                </div>
            </div>
            <pre id="cifraTexto" class="font-mono text-lg leading-relaxed whitespace-pre-wrap overflow-x-auto">${cifraTexto}</pre>
        </div>
    `;
}

// Toggle favorito
async function toggleFavorite(cifraId) {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    try {
        const response = await fetch(`/api/cifras/${cifraId}/favorite`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        const data = await response.json();
        
        if (response.ok) {
            const btn = document.getElementById('favBtn');
            if (data.is_favorite) {
                btn.classList.add('bg-pink-500', 'border-pink-500', 'text-white');
                btn.classList.remove('border-gray-600');
                btn.innerHTML = '<i class="fas fa-heart"></i> Favoritado';
            } else {
                btn.classList.remove('bg-pink-500', 'border-pink-500', 'text-white');
                btn.classList.add('border-gray-600');
                btn.innerHTML = '<i class="fas fa-heart"></i> Favoritar';
            }
        }
    } catch (error) {
        console.error('Erro ao favoritar:', error);
    }
}

// Transposição (placeholder)
let currentTranspose = 0;
function transpose(semitones) {
    currentTranspose += semitones;
    // Implementação real viria aqui
    alert(`Transposição: ${currentTranspose > 0 ? '+' : ''}${currentTranspose} semitons`);
}

// Filtro por gênero
function filterByGenre(genero) {
    const filter = document.getElementById('genreFilter');
    if (filter) {
        filter.value = genero || 'todos';
    }
    loadAllCifras(genero);
    document.getElementById('allCifras').scrollIntoView({ behavior: 'smooth' });
}

// Navegação
function showHome() {
    document.getElementById('hero').classList.remove('hidden');
    document.getElementById('trending').classList.remove('hidden');
    document.getElementById('genres').classList.remove('hidden');
    document.getElementById('allCifras').classList.remove('hidden');
    document.getElementById('cifraDetail').classList.add('hidden');
    document.getElementById('tunerSection').classList.add('hidden');
    window.scrollTo(0, 0);
}

function showTrending() {
    showHome();
    document.getElementById('trending').scrollIntoView({ behavior: 'smooth' });
}

function showGenres() {
    showHome();
    document.getElementById('genres').scrollIntoView({ behavior: 'smooth' });
}

function showAllCifras() {
    showHome();
    document.getElementById('allCifras').scrollIntoView({ behavior: 'smooth' });
}

function showTuner() {
    document.getElementById('hero').classList.add('hidden');
    document.getElementById('trending').classList.add('hidden');
    document.getElementById('genres').classList.add('hidden');
    document.getElementById('allCifras').classList.add('hidden');
    document.getElementById('cifraDetail').classList.add('hidden');
    document.getElementById('tunerSection').classList.remove('hidden');
    window.scrollTo(0, 0);
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    menu.classList.toggle('hidden');
}

function startTuner() {
    alert('Afinador em desenvolvimento! 🎸');
}

// Loading helper
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
            <div class="col-span-full flex justify-center py-12">
                <i class="fas fa-spinner fa-spin text-3xl text-primary"></i>
            </div>
        `;
    }
}
