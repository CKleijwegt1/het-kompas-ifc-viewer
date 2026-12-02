export default async function install(app) {
  const mount = app.getMount('het-kompas-logo');
  mount.replaceChildren();
  mount.style.display = 'flex';
  mount.style.alignItems = 'center';
  mount.style.height = '100%';
  const image = document.createElement('img');
  image.src = 'https://esrinederland.maps.arcgis.com/sharing/rest/content/items/56e52948a72847ea9b0af3833c93b662/data';
  image.alt = 'Het Kompas';
  image.style.display = 'block';
  image.style.height = '62px';
  image.style.width = 'auto';
  image.style.maxWidth = '300px';
  image.style.objectFit = 'contain';
  const fallback = document.createElement('span');
  fallback.textContent = 'HET KOMPAS';
  fallback.style.fontFamily = 'Georgia, Times New Roman, serif';
  fallback.style.fontWeight = '700';
  fallback.style.fontSize = '24px';
  fallback.style.letterSpacing = '0.08em';
  fallback.style.color = 'var(--app-text)';
  fallback.style.display = 'none';
  image.addEventListener('error', () => { image.style.display = 'none'; fallback.style.display = 'inline'; });
  mount.append(image, fallback);
  app.onCleanup(() => { mount.replaceChildren(); });
}