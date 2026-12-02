export default async function install(app) {
  const mount = app.getMount('scene-bookmark-carousel');
  mount.replaceChildren();
  mount.style.minWidth = '0';
  const slides = app.map.presentation?.slides?.toArray?.() ?? [];
  if (!slides.length) {
    const notice = document.createElement('calcite-notice'); notice.open = true; notice.setAttribute('kind', 'info');
    const title = document.createElement('div'); title.slot = 'title'; title.textContent = 'Geen bookmarks beschikbaar';
    const message = document.createElement('div'); message.slot = 'message'; message.textContent = 'Voeg slides toe aan de webscene om ze hier als carrousel te tonen.';
    notice.append(title, message); mount.append(notice); return;
  }
  const root = document.createElement('div');
  root.style.display = 'grid'; root.style.gridTemplateColumns = 'auto minmax(0, 1fr) auto'; root.style.alignItems = 'center'; root.style.gap = '8px'; root.style.minWidth = '0';
  const previous = document.createElement('calcite-action'); previous.setAttribute('icon', 'chevron-left'); previous.setAttribute('text', 'Vorige bookmark'); previous.setAttribute('text-enabled', '');
  const next = document.createElement('calcite-action'); next.setAttribute('icon', 'chevron-right'); next.setAttribute('text', 'Volgende bookmark'); next.setAttribute('text-enabled', '');
  const rail = document.createElement('div'); rail.style.display = 'flex'; rail.style.gap = '10px'; rail.style.overflowX = 'auto'; rail.style.scrollSnapType = 'x mandatory'; rail.style.padding = '4px 2px'; rail.style.minWidth = '0';
  let activeIndex = 0;
  const cards = [];
  const activate = async (index) => {
    activeIndex = (index + slides.length) % slides.length;
    const slide = slides[activeIndex];
    cards.forEach((card, cardIndex) => { card.setAttribute('appearance', cardIndex === activeIndex ? 'solid' : 'outline'); });
    cards[activeIndex]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    try { await slide.applyTo(app.view, { duration: 900 }); } catch (error) { app.reportError(error); }
  };
  slides.forEach((slide, index) => {
    const card = document.createElement('calcite-button'); card.setAttribute('appearance', index === 0 ? 'solid' : 'outline'); card.setAttribute('width', 'auto'); card.style.flex = '0 0 180px'; card.style.minHeight = '96px'; card.style.scrollSnapAlign = 'center';
    const title = String(slide.title ?? `Bookmark ${index + 1}`); const description = String(slide.description ?? 'Ga naar deze opgeslagen weergave.');
    card.setAttribute('title', description); card.textContent = title;
    const thumbnailUrl = slide.thumbnail?.url;
    if (thumbnailUrl) { const image = document.createElement('img'); image.src = thumbnailUrl; image.alt = ''; image.style.display = 'block'; image.style.width = '100%'; image.style.height = '52px'; image.style.objectFit = 'cover'; image.style.marginBottom = '5px'; card.prepend(image); }
    const onClick = () => activate(index); card.addEventListener('click', onClick); app.onCleanup(() => card.removeEventListener('click', onClick));
    cards.push(card); rail.append(card);
  });
  const onPrevious = () => activate(activeIndex - 1); const onNext = () => activate(activeIndex + 1);
  previous.addEventListener('click', onPrevious); next.addEventListener('click', onNext); app.onCleanup(() => { previous.removeEventListener('click', onPrevious); next.removeEventListener('click', onNext); mount.replaceChildren(); });
  root.append(previous, rail, next); mount.append(root);
}