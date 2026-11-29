(function() {
  const drawings = document.querySelectorAll('.sketch-options img[data-src], .monogram-badge');

  if (drawings.length) {
    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (!entry.isIntersecting) return;
        if (entry.target.dataset.src) {
          entry.target.src = entry.target.dataset.src;
        } else {
          entry.target.classList.add('is-drawing');
        }
        observer.unobserve(entry.target);
      });
    });
    drawings.forEach(function(drawing) { observer.observe(drawing); });
  }
})();
