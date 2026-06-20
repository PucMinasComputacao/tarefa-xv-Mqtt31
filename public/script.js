/**
 * script.js — RealMusic.Online
 */

// ─── Favoritos ───────────────────────────────────────────────────────────────

function getFavoritosKey() {
  const dados = sessionStorage.getItem('usuarioCorrente');
  const usuario = dados ? JSON.parse(dados) : null;
  return usuario ? `favoritos_${usuario.id}` : null;
}

function getFavoritos() {
  const key = getFavoritosKey();
  if (!key) return [];
  return JSON.parse(localStorage.getItem(key) || '[]').map(Number);
}

function isFavorito(id) {
  return getFavoritos().includes(Number(id));
}

function toggleFavorito(id) {
  const dados = sessionStorage.getItem('usuarioCorrente');
  const usuario = dados ? JSON.parse(dados) : null;
  if (!usuario) {
    alert('Você precisa estar logado para favoritar um gênero.\nClique em "Entrar" no menu.');
    return false;
  }
  const key = `favoritos_${usuario.id}`;
  let favs = JSON.parse(localStorage.getItem(key) || '[]').map(Number);
  if (favs.includes(Number(id))) {
    favs = favs.filter(f => f !== Number(id));
  } else {
    favs.push(Number(id));
  }
  localStorage.setItem(key, JSON.stringify(favs));
  return true;
}

// ─── UI de Login ─────────────────────────────────────────────────────────────

function atualizarUILogin() {
  const dados = sessionStorage.getItem('usuarioCorrente');
  const usuario = dados ? JSON.parse(dados) : null;
  const btnEntrar   = document.getElementById('btnEntrar');
  const infoUsuario = document.getElementById('infoUsuario');
  const nomeUsuario = document.getElementById('nomeUsuario');
  if (!btnEntrar) return;
  if (usuario) {
    btnEntrar.style.display   = 'none';
    infoUsuario.style.display = 'flex';
    if (nomeUsuario) nomeUsuario.textContent = usuario.nome;
  } else {
    btnEntrar.style.display   = 'inline-block';
    infoUsuario.style.display = 'none';
  }
}

function logoutUser() {
  sessionStorage.removeItem('usuarioCorrente');
  window.location.href = '/modulos/login/index.html';
}

// ─── Carrossel ───────────────────────────────────────────────────────────────

async function montarCarrossel() {
  const inner      = document.getElementById('carouselInner');
  const indicators = document.getElementById('carouselIndicators');
  if (!inner) return;

  const res     = await fetch('/generos');
  const generos = await res.json();
  const destaques = generos.filter(g => g.destaque);

  destaques.forEach((genero, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.bsTarget  = '#carouselGeneros';
    btn.dataset.bsSlideTo = idx;
    btn.setAttribute('aria-label', `Slide ${idx + 1}`);
    if (idx === 0) { btn.classList.add('active'); btn.setAttribute('aria-current', 'true'); }
    indicators.appendChild(btn);

    const item = document.createElement('div');
    item.className = `carousel-item${idx === 0 ? ' active' : ''}`;
    item.innerHTML = `
      <div class="slide-bg" style="background-image:url('${genero.imagem_principal}')">
        <div class="slide-overlay"></div>
        <div class="slide-caption">
          <span class="slide-tag">${genero.decada}</span>
          <h2>${genero.nome}</h2>
          <p>${genero.descricao}</p>
          <a href="detalhe.html?id=${genero.id}" class="btn-slide">Explorar gênero →</a>
        </div>
      </div>`;
    inner.appendChild(item);
  });
}

// ─── Cards ───────────────────────────────────────────────────────────────────

async function montarCards() {
  const container = document.getElementById('listaGeneros');
  if (!container) return;

  const [resG, resM] = await Promise.all([fetch('/generos'), fetch('/musicas')]);
  const generos = await resG.json();
  const musicas = await resM.json();

  generos.forEach(genero => {
    const qtd = musicas.filter(m => m.generoId === genero.id).length;
    const fav = isFavorito(genero.id);

    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-lg-4';
    col.innerHTML = `
      <div class="genero-card" id="card-${genero.id}">
        <a href="detalhe.html?id=${genero.id}" class="card-thumb">
          <img src="${genero.imagem_principal}" alt="${genero.nome}" loading="lazy">
          <span class="card-badge">${genero.decada}</span>
        </a>
        <div class="card-info">
          <div class="card-meta-row">
            <span>🎵 ${qtd} músicas</span>
            <span>🥁 ${genero.bpm}</span>
          </div>
          <h3><a href="detalhe.html?id=${genero.id}">${genero.nome}</a></h3>
          <p>${genero.descricao}</p>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <a href="detalhe.html?id=${genero.id}" class="btn-card">Ver músicas</a>
            <button class="btn-favorito ${fav ? 'favoritado' : ''}" data-id="${genero.id}">
              ${fav ? '⭐ Favoritado' : '☆ Favoritar'}
            </button>
          </div>
        </div>
      </div>`;
    container.appendChild(col);
  });

  container.addEventListener('click', e => {
    const btn = e.target.closest('.btn-favorito');
    if (!btn) return;
    const id = parseInt(btn.dataset.id);
    const ok = toggleFavorito(id);
    if (ok) {
      const agora = isFavorito(id);
      btn.textContent = agora ? '⭐ Favoritado' : '☆ Favoritar';
      btn.classList.toggle('favoritado', agora);
    }
  });
}

// ─── Detalhe ─────────────────────────────────────────────────────────────────

async function montarDetalhe() {
  const id   = parseInt(new URLSearchParams(window.location.search).get('id'));
  const wrap = document.getElementById('detalheWrap');

  const resG = await fetch(`/generos/${id}`);
  if (!resG.ok) {
    if (wrap) wrap.innerHTML = `<p style="padding:40px;color:red;">Gênero não encontrado.</p>`;
    return;
  }
  const genero  = await resG.json();
  const resM    = await fetch(`/musicas?generoId=${id}`);
  const musicas = await resM.json();

  document.title = `${genero.nome} — RealMusic.Online`;

  const hero = document.getElementById('detalheHero');
  if (hero) {
    hero.style.backgroundImage = `url('${genero.imagem_principal}')`;
    document.getElementById('heroNome').textContent = genero.nome;
    document.getElementById('heroSub').textContent  = `${genero.origem} · ${genero.decada}`;
  }

  const info = document.getElementById('detalheInfo');
  if (info) {
    info.innerHTML = `
      <div class="detalhe-grid">
        <div class="detalhe-texto">
          <h2>Sobre o gênero</h2>
          <p class="detalhe-lead">${genero.descricao}</p>
          <p>${genero.conteudo}</p>
        </div>
        <aside class="detalhe-ficha">
          <h3>Ficha Técnica</h3>
          <ul>
            <li><strong>Origem</strong><span>${genero.origem}</span></li>
            <li><strong>Época</strong><span>${genero.decada}</span></li>
            <li><strong>Instrumentos</strong><span>${genero.instrumentos}</span></li>
            <li><strong>BPM Médio</strong><span>${genero.bpm}</span></li>
            <li><strong>Humor</strong><span>${genero.humor}</span></li>
            <li><strong>Músicas</strong><span>${musicas.length} clássicos</span></li>
          </ul>
        </aside>
      </div>`;
  }

  const musicasEl = document.getElementById('detalheMusicas');
  if (musicasEl) {
    musicasEl.innerHTML = `<h2 class="musicas-titulo">Clássicos do ${genero.nome}</h2>
      <div class="row g-4" id="listaMusicas"></div>`;
    const lista = document.getElementById('listaMusicas');
    musicas.forEach(m => {
      const col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-lg-3';
      col.innerHTML = `
        <div class="musica-card">
          <div class="musica-thumb"><img src="${m.imagem}" alt="${m.nome}" loading="lazy"></div>
          <div class="musica-body">
            <span class="musica-artista">${m.artista}</span>
            <h4>${m.nome}</h4>
            <p>${m.descricao}</p>
          </div>
        </div>`;
      lista.appendChild(col);
    });
  }
}

// ─── Favoritos Page ──────────────────────────────────────────────────────────

async function montarFavoritos() {
  const container  = document.getElementById('listaFavoritos');
  const msgVazio   = document.getElementById('msgVazio');
  const tituloUser = document.getElementById('tituloUsuario');
  if (!container) return;

  const dados   = sessionStorage.getItem('usuarioCorrente');
  const usuario = dados ? JSON.parse(dados) : null;

  if (!usuario) {
    window.location.href = '/modulos/login/index.html';
    return;
  }

  if (tituloUser) tituloUser.textContent = `Favoritos de ${usuario.nome}`;

  const key = `favoritos_${usuario.id}`;
  const ids = JSON.parse(localStorage.getItem(key) || '[]').map(Number);

  if (ids.length === 0) {
    if (msgVazio) msgVazio.style.display = 'block';
    return;
  }

  const [resG, resM] = await Promise.all([fetch('/generos'), fetch('/musicas')]);
  const generos = await resG.json();
  const musicas = await resM.json();
  const favs    = generos.filter(g => ids.includes(Number(g.id)));

  favs.forEach(genero => {
    const qtd = musicas.filter(m => m.generoId === genero.id).length;
    const col = document.createElement('div');
    col.className = 'col-12 col-sm-6 col-lg-4';
    col.innerHTML = `
      <div class="genero-card">
        <a href="detalhe.html?id=${genero.id}" class="card-thumb">
          <img src="${genero.imagem_principal}" alt="${genero.nome}" loading="lazy">
          <span class="card-badge">${genero.decada}</span>
        </a>
        <div class="card-info">
          <div class="card-meta-row">
            <span>🎵 ${qtd} músicas</span>
            <span>🥁 ${genero.bpm}</span>
          </div>
          <h3><a href="detalhe.html?id=${genero.id}">${genero.nome}</a></h3>
          <p>${genero.descricao}</p>
          <div style="display:flex;gap:8px;">
            <a href="detalhe.html?id=${genero.id}" class="btn-card">Ver músicas</a>
            <button class="btn-favorito favoritado" data-id="${genero.id}">⭐ Favoritado</button>
          </div>
        </div>
      </div>`;
    container.appendChild(col);
  });

  container.addEventListener('click', e => {
    const btn = e.target.closest('.btn-favorito');
    if (!btn) return;
    const id  = parseInt(btn.dataset.id);
    let favList = JSON.parse(localStorage.getItem(key) || '[]').map(Number);
    favList = favList.filter(f => f !== id);
    localStorage.setItem(key, JSON.stringify(favList));
    btn.closest('.col-12').remove();
    if (container.children.length === 0 && msgVazio) msgVazio.style.display = 'block';
  });
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  atualizarUILogin();

  const page = document.body.dataset.page;
  if (page === 'index')     { await montarCarrossel(); await montarCards(); }
  if (page === 'detalhe')   { await montarDetalhe(); }
  if (page === 'favoritos') { await montarFavoritos(); }
});