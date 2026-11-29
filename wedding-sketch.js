(function() {
  const sketch = document.querySelector('.sketch-options img[data-src]');

  if (sketch) {
    const observer = new IntersectionObserver(function(entries) {
      if (entries.some(function(entry) { return entry.isIntersecting; })) {
        sketch.src = sketch.dataset.src;
        observer.disconnect();
      }
    });
    observer.observe(sketch);
  }
})();
