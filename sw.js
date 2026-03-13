self.addEventListener("install", e => {
  e.waitUntil(
    caches.open("budgetbuddy").then(cache =>
      cache.addAll([
        "/",
        "/index.html",
        "/css/style.css",
        "/js/app.js",
        "/js/chart.js"
      ])
    )
  );
});