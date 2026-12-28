# PATRON OL

3B şehir kurma ve işletme (tycoon) oyunu. Oyna: https://duygusalbilal-cyber.github.io/patron-ol/

- `engine/economy.cpp`: Temel işletme ekonomisi (C++17 → WebAssembly). Fiyat, gelir, müdür, araştırma, çevrimdışı kazanç ve yıldız hesapları burada.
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

## Holding ve il haritası

İl adını seçerek yatırım haritasını aç. İl başına üç arsa vardır. Konut, AVM ve gökdelen farklı sürelerde tamamlanır. 3B inceleme sonrasında il menüsünden merkeze dönebilirsin. Üretim sekmesinde bir çalışan alıp otomatik sevkiyatı açarak ilk satışını yapabilirsin.

- Bir holding dönemi 30 saniye oyun süresidir. Oyun kapalıyken holding taksitleri ve ücretler işlemez.
- Finans ekranında kredi, kurgu şirket hisseleri, satın almalar ve haberler bulunur. Üç ardışık ödenmemiş taksit yerel iflasa yol açar. Ana oyun ve aile geçmişi korunur.
- Dünya sekmesinde dış şubeler, lüks varlıklar ve holding büyütme seçenekleri bulunur.
- Aile yönetimi ve eğitim il değişince korunur. Yerel holding ve yatırımlar sıfırlanır. Devretmeden önce borç kapatılmalıdır.

### Coğrafi veri

[Natural Earth, Admin 1 states and provinces, 1:10m](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_1_states_provinces.geojson) verileri [kamu malıdır](https://www.naturalearthdata.com/about/terms-of-use/). İl geometrileri plaka koduna göre sıralanır. Boylam için yaklaşık 39° enlem ölçeği kullanılır. Sınırlar oyun için sadeleştirilmiştir. Merkez, yollar, nüfus ve yatırım arsaları simülasyondur. Gerçek sokak veya kadastro verisi kullanılmaz.

Harita oyunun içinde gelir. Yeniden üretmek için Shapely 2 kurulu ortamda `python scripts/iller.py ne_10m_admin_1_states_provinces.geojson` çalıştır. Oyun testleri için `node js/holding.test.mjs`, `node js/ihale.test.mjs` ve `node js/yatirim.test.mjs` kullan.
