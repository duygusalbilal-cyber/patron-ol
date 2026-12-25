# PATRON OL

3B şehir kurma ve işletme (tycoon) oyunu. Oyna: https://duygusalbilal-cyber.github.io/patron-ol/

- `engine/economy.cpp`: Oyunun bütün ekonomisi (C++17 → WebAssembly). Fiyat, gelir, müdür, araştırma, çevrimdışı kazanç ve yıldız hesapları burada.
- `engine/test.cpp`: Motorun sınamaları ve ilerleme süresi ölçümü.
- `js/world.js`: Three.js ile 3B şehir (trafik, yayalar, deniz, gece-gündüz, kamera).
- `js/buildings.js`: 12 binanın kademeli modelleri. `js/build.js`: geometri birleştirici.
- `js/main.js`, `js/data.js`, `css/game.css`: arayüz, görevler, metinler.

## Derleme

    clang++ --target=wasm32 -std=c++17 -O2 -nostdlib -ffreestanding -fvisibility=hidden \
      -Wl,--no-entry -Wl,--export-dynamic -o economy.wasm engine/economy.cpp

`main` dalına gönderilen her değişiklikte GitHub Actions motoru sınar, derler ve siteyi yayınlar.

Modeller: Quaternius ve Kenney (CC0). Three.js (MIT) `vendor/` içindedir.
