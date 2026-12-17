(() => {
  const frame = document.getElementById('estudio');
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== location.origin ||
        event.data?.kind !== 'avatar-resize' || !Number.isFinite(event.data.height)) return;
    frame.height = Math.max(480, Math.min(4000, Math.ceil(event.data.height) + 12));
  });
})();
