const CACHE_NAME =
  "food-log-v3";

const ASSETS = [
  "./",
  "./index.html",
  "./style.css?v=3",
  "./app.js?v=3",
  "./manifest.json"
];


// 安裝時快取 App 本體
self.addEventListener(
  "install",
  event => {

    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then(cache =>
          cache.addAll(ASSETS)
        )
    );

    self.skipWaiting();
  }
);


// 更新時清掉舊快取
self.addEventListener(
  "activate",
  event => {

    event.waitUntil(
      caches
        .keys()
        .then(keys =>
          Promise.all(
            keys.map(key => {

              if (
                key !== CACHE_NAME
              ) {
                return caches.delete(
                  key
                );
              }

            })
          )
        )
    );

    self.clients.claim();
  }
);


// 網路請求
self.addEventListener(
  "fetch",
  event => {

    const request =
      event.request;

    if (
      request.method !== "GET"
    ) {
      return;
    }


    // 頁面本身：
    // 優先抓新版，沒網路就使用快取
    if (
      request.mode === "navigate"
    ) {

      event.respondWith(

        fetch(request)
          .then(response => {

            const copy =
              response.clone();

            caches
              .open(CACHE_NAME)
              .then(cache =>
                cache.put(
                  request,
                  copy
                )
              );

            return response;
          })

          .catch(() =>
            caches.match(
              "./index.html"
            )
          )

      );

      return;
    }


    // CSS / JS 等靜態檔案
    event.respondWith(

      caches
        .match(request)
        .then(cached => {

          if (cached) {
            return cached;
          }

          return fetch(request)
            .then(response => {

              const copy =
                response.clone();

              caches
                .open(CACHE_NAME)
                .then(cache =>
                  cache.put(
                    request,
                    copy
                  )
                );

              return response;
            });

        })

    );

  }
);
