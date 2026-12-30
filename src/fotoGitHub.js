// src/fotoGitHub.js
const GITHUB_USER = 'SEU_USUARIO';
const GITHUB_REPO = 'SEU_REPO';
const GITHUB_BRANCH = 'main'; // ou master
const FOTOS_PATH = 'fotos'; // ajuste se estiver em public/fotos ou assets/fotos

export function normalizarSlugFoto(valor = '') {
  return valor
    .toString()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getUrlsFotoGitHub(nomeOuChave) {
  const limpo = nomeOuChave.trim().replace(/\.(jpg|jpeg|png|webp)$/i, '');
  const slug = normalizarSlugFoto(limpo);
  const exts = ['jpg', 'jpeg', 'png', 'webp'];

  return exts.map(
    (ext) =>
      `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${FOTOS_PATH}/${slug}.${ext}`
  );
}
