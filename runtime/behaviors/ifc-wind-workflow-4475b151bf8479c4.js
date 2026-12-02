export default async function install(app) {
  const mount = app.getMount('wind-simulation-controls');
  mount.replaceChildren();
  mount.style.display = 'grid';
  mount.style.gap = 'var(--app-gap)';
  mount.style.minWidth = '0';
  let uploadedFile = null;

  const card = document.createElement('calcite-card');
  card.style.width = '100%';
  const description = document.createElement('p');
  description.textContent = 'Selecteer een IFC-model en leg vast waar het in de 3D-scene moet worden geplaatst.';
  description.style.margin = '0';
  description.style.color = 'var(--app-text-muted)';
  const uploadButton = document.createElement('calcite-button');
  uploadButton.textContent = 'IFC-model kiezen';
  uploadButton.setAttribute('icon-start', 'upload-to');
  uploadButton.setAttribute('width', 'full');
  const fileInput = document.createElement('input');
  fileInput.type = 'file'; fileInput.accept = '.ifc,application/x-step'; fileInput.style.display = 'none';
  const fileStatus = document.createElement('calcite-notice'); fileStatus.open = true; fileStatus.setAttribute('kind', 'info');
  const fileTitle = document.createElement('div'); fileTitle.slot = 'title'; fileTitle.textContent = 'Nog geen IFC-model geselecteerd';
  const fileMessage = document.createElement('div'); fileMessage.slot = 'message'; fileMessage.textContent = 'Ondersteund formaat: IFC (.ifc).'; fileStatus.append(fileTitle, fileMessage);

  const placementTitle = document.createElement('h4'); placementTitle.textContent = 'Plaatsing van het IFC-model'; placementTitle.style.margin = 'var(--app-gap) 0 0';
  const placementMode = document.createElement('calcite-segmented-control'); placementMode.setAttribute('scale', 'm'); placementMode.setAttribute('width', 'full'); placementMode.value = 'coordinates';
  [['coordinates', 'Coördinaten (RD)'], ['manual', 'Handmatig in kaart']].forEach(([value, label]) => { const item = document.createElement('calcite-segmented-control-item'); item.value = value; item.textContent = label; if (value === 'coordinates') item.checked = true; placementMode.append(item); });
  const fields = document.createElement('div'); fields.style.display = 'grid'; fields.style.gridTemplateColumns = '1fr 1fr'; fields.style.gap = '8px';
  const input = (label, value) => { const field = document.createElement('calcite-input-text'); field.setAttribute('label', label); field.value = value; field.inputMode = 'decimal'; return field; };
  const xInput = input('X (RD)', '177665'); const yInput = input('Y (RD)', '318347'); const zInput = input('Hoogte Z', '0'); const rotationInput = input('Rotatie (graden)', '0'); const scaleInput = input('Schaal', '1'); fields.append(xInput, yInput, zInput, rotationInput, scaleInput);
  const manualHint = document.createElement('calcite-notice'); manualHint.open = true; manualHint.setAttribute('kind', 'info'); manualHint.style.display = 'none'; const hintTitle = document.createElement('div'); hintTitle.slot = 'title'; hintTitle.textContent = 'Handmatige plaatsing'; const hintMessage = document.createElement('div'); hintMessage.slot = 'message'; hintMessage.textContent = 'Klik op een locatie in de 3D-scene om de RD-coördinaten vast te leggen.'; manualHint.append(hintTitle, hintMessage);
  const confirmButton = document.createElement('calcite-button'); confirmButton.textContent = 'Plaatsing bevestigen'; confirmButton.setAttribute('appearance', 'outline'); confirmButton.setAttribute('icon-start', 'check'); confirmButton.setAttribute('width', 'full');
  const placementStatus = document.createElement('calcite-notice'); placementStatus.open = true; placementStatus.setAttribute('kind', 'info'); const statusTitle = document.createElement('div'); statusTitle.slot = 'title'; statusTitle.textContent = 'Plaatsing nog niet bevestigd'; const statusMessage = document.createElement('div'); statusMessage.slot = 'message'; statusMessage.textContent = 'Vul coördinaten in of kies een locatie op de kaart.'; placementStatus.append(statusTitle, statusMessage);
  card.append(description, uploadButton, fileInput, fileStatus, placementTitle, placementMode, fields, manualHint, confirmButton, placementStatus); mount.append(card);

  const updateMode = (event) => { const manual = event.target.value === 'manual'; fields.style.display = manual ? 'none' : 'grid'; manualHint.style.display = manual ? 'block' : 'none'; };
  const capturePlacement = ({ event }) => { if (placementMode.value !== 'manual') return { state: 'ignored' }; const point = event.mapPoint; if (!point) return { state: 'no-map-point' }; xInput.value = Number(point.x).toFixed(2); yInput.value = Number(point.y).toFixed(2); zInput.value = Number(point.z ?? 0).toFixed(2); placementMode.value = 'coordinates'; fields.style.display = 'grid'; manualHint.style.display = 'none'; statusTitle.textContent = 'Plaatsingspunt vastgelegd'; statusMessage.textContent = `X ${xInput.value}, Y ${yInput.value}, Z ${zInput.value} (RD). Pas desgewenst rotatie en schaal aan.`; return { state: 'captured', x: Number(point.x), y: Number(point.y), z: Number(point.z ?? 0) }; };
  const confirmPlacement = () => { const placement = { x: Number(xInput.value), y: Number(yInput.value), z: Number(zInput.value), rotation: Number(rotationInput.value), scale: Number(scaleInput.value) }; if (!Object.values(placement).every(Number.isFinite) || placement.scale <= 0) { placementStatus.setAttribute('kind', 'danger'); statusTitle.textContent = 'Ongeldige plaatsing'; statusMessage.textContent = 'Gebruik geldige coördinaten, rotatie en een schaal groter dan nul.'; return { state: 'invalid-placement' }; } placementStatus.setAttribute('kind', 'success'); statusTitle.textContent = 'Plaatsing bevestigd'; statusMessage.textContent = `X ${placement.x}, Y ${placement.y}, Z ${placement.z}; rotatie ${placement.rotation}°; schaal ${placement.scale}.`; return { state: 'placement-ready', placement }; };
  const updateFile = async () => { uploadedFile = fileInput.files?.[0] ?? null; if (!uploadedFile) return; fileTitle.textContent = uploadedFile.name; fileStatus.setAttribute('kind', 'success'); fileMessage.textContent = `${(uploadedFile.size / 1048576).toFixed(2)} MB geselecteerd.`; const layer = Object.values(app.layers).find((candidate) => candidate?.title === '3D Upload'); if (!layer) return; try { await layer.load(); layer.visible = true; if (layer.parent) layer.parent.visible = true; const target = layer.fullExtent ?? layer.extent; if (target) await app.view.goTo(target, { duration: 900 }); } catch (_) { fileMessage.textContent = `${(uploadedFile.size / 1048576).toFixed(2)} MB geselecteerd. Inzoomen op de uploadlaag is nog niet beschikbaar.`; } };
  const placementAction = app.actions.register('capture-ifc-placement', capturePlacement); const confirmAction = app.actions.register('confirm-ifc-placement', confirmPlacement); const onUpload = () => fileInput.click(); const onConfirm = () => app.actions.invoke('confirm-ifc-placement');
  uploadButton.addEventListener('click', onUpload); fileInput.addEventListener('change', updateFile); placementMode.addEventListener('calciteSegmentedControlChange', updateMode); confirmButton.addEventListener('click', onConfirm);
  app.onCleanup(() => { placementAction.remove(); confirmAction.remove(); uploadButton.removeEventListener('click', onUpload); fileInput.removeEventListener('change', updateFile); placementMode.removeEventListener('calciteSegmentedControlChange', updateMode); confirmButton.removeEventListener('click', onConfirm); mount.replaceChildren(); });
}