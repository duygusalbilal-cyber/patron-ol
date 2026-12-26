# PATRON OL

3B şehir kurma ve işletme (tycoon) oyunu. Oyna: https://duygusalbilal-cyber.github.io/patron-ol/

- `engine/economy.cpp`: Oyunun bütün ekonomisi (C++17 → WebAssembly). Fiyat, gelir, müdür, araştırma, çevrimdışı kazanç ve yıldız hesapları burada.
- `engine/test.cpp`: Motorun sınamaları ve ilerleme süresi ölçümü.
- `engine/textures.cpp`: Asfalt, taş, çim, kum, tuğla, su ve bulut dokularını cihazda üreten C++ kodu.
- `js/vehicles.js`: Gemiler, arabalar, otobüs ve yayalar.
- `js/nature.js`: Deniz, gökyüzü, bulutlar, ağaçlar, çim ve martılar.
- `js/ultra.js`: Ultra High görüntü (süper örnekleme, köşe gölgesi, yumuşak ve hareketli gölgeler, yansıma, ışık parlaması). Yalnızca bu ayar seçilince indirilir.
- `js/world.js`: Three.js ile 3B şehir (trafik, yayalar, deniz, gece-gündüz, kamera).
- `js/buildings.js`: 12 binanın kademeli modelleri. `js/build.js`: geometri birleştirici.
- `js/main.js`, `js/data.js`, `css/game.css`: arayüz, görevler, metinler.

## Derleme

    clang++ --target=wasm32 -std=c++17 -O2 -nostdlib -ffreestanding -fvisibility=hidden \
      -Wl,--no-entry -Wl,--export-dynamic -o economy.wasm engine/economy.cpp

`textures.wasm` da aynı komutla (`-O3`) `engine/textures.cpp` dosyasından derlenir.

`main` dalına gönderilen her değişiklikte GitHub Actions motoru sınar, derler ve siteyi yayınlar.

Modeller: Quaternius ve Kenney (CC0). Three.js (MIT) `vendor/` içindedir.
