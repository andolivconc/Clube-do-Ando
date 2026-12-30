const GITHUB_OWNER = 'SEU_USUARIO_OU_ORG';
const GITHUB_REPO = 'SEU_REPO_DE_FOTOS';
const GITHUB_BRANCH = 'main';

export function normalizarSlugFoto(valor = '') {
  return String(valor || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9._/-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function converterGithubBlobParaRaw(url) {
  return url.replace(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i,
    'https://raw.githubusercontent.com/$1/$2/$3/$4'
  );
}

export function getUrlsFotoGitHub(srcOrSlug = '') {
  if (!srcOrSlug) return [];

  const rawInput = String(srcOrSlug).trim();

  if (/^https?:\/\//i.test(rawInput)) {
    const converted = converterGithubBlobParaRaw(rawInput);
    return converted !== rawInput ? [converted, rawInput] : [rawInput];
  }

  const cleanPath = rawInput.replace(/^\/+/, '');
  const slug = normalizarSlugFoto(cleanPath);
  const candidates = [];

  const addVariants = (path) => {
    if (!path) return;
    candidates.push(
      `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${path}`,
      `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/${path}`
    );
  };

  addVariants(cleanPath);
  if (!cleanPath.includes('.')) {
    ['jpg', 'jpeg', 'png', 'webp'].forEach((ext) => {
      addVariants(`${slug}.${ext}`);
      addVariants(`fotos/${slug}.${ext}`);
    });
  }

  return [...new Set(candidates)];
}
