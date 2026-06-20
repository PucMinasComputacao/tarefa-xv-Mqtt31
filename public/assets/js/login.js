/**
 * login.js — Módulo de Login
 * Gerencia autenticação via JSON Server + sessionStorage
 */

let usuarios = [];

// Carrega usuários do JSON Server e inicializa o módulo
async function initLoginApp() {
  try {
    const res = await fetch('/usuarios');
    usuarios = await res.json();
  } catch (e) {
    // Fallback local caso o JSON Server não esteja rodando
    usuarios = [
      { id: 1, nome: 'Administrador', login: 'admin', senha: '123', email: 'admin@realmusic.com' },
      { id: 2, nome: 'Usuário',       login: 'user',  senha: '123', email: 'user@realmusic.com'  }
    ];
  }
  atualizarUI();
}

// Retorna o usuário logado (ou null)
function getUsuarioCorrente() {
  const dados = sessionStorage.getItem('usuarioCorrente');
  return dados ? JSON.parse(dados) : null;
}

// Tenta fazer login; retorna true se ok, false se inválido
function loginUser(login, senha) {
  const usuario = usuarios.find(u => u.login === login && u.senha === senha);
  if (!usuario) return false;

  const usuarioCorrente = {
    id:    usuario.id,
    nome:  usuario.nome,
    login: usuario.login,
    senha: usuario.senha,
    email: usuario.email
  };
  sessionStorage.setItem('usuarioCorrente', JSON.stringify(usuarioCorrente));
  return true;
}

// Faz logout e redireciona para o formulário de login
function logoutUser() {
  sessionStorage.removeItem('usuarioCorrente');
  window.location.href = '/modulos/login/index.html';
}

// Atualiza a área de login no header (Entrar / Olá, nome | Sair)
function atualizarUI() {
  const usuario = getUsuarioCorrente();
  const btnEntrar    = document.getElementById('btnEntrar');
  const infoUsuario  = document.getElementById('infoUsuario');
  const nomeUsuario  = document.getElementById('nomeUsuario');

  if (!btnEntrar) return; // Não está na home

  if (usuario) {
    btnEntrar.style.display   = 'none';
    infoUsuario.style.display = 'flex';
    nomeUsuario.textContent   = usuario.nome;
  } else {
    btnEntrar.style.display   = 'inline-block';
    infoUsuario.style.display = 'none';
  }
}

// Inicializa ao carregar a página
document.addEventListener('DOMContentLoaded', initLoginApp);