# Saray Kumarhanesi 🏛️

Osmanlı temalı, tamamen **sanal kredi** ile oynanan tarayıcı tabanlı mini kumarhane. Gerçek para veya banka entegrasyonu yoktur — tüm bakiye ve işlemler yalnızca cihazındaki tarayıcıda (`localStorage`) tutulur.

## Oyunlar

- 🎡 **Sultan Ruleti** — Avrupa ruleti (renk, çift/tek, yarım, tek sayı bahisleri)
- 🎰 **Hazine Makinesi** — 3 çarklı slot makinesi
- 🃏 **Yirmi Bir** — krupiyeye karşı klasik blackjack
- 🎲 **Sultan Zarı** — iki zar toplamına bahis
- 🀄 **Kervan Kağıdı** — sıradaki kağıt yüksek mi alçak mı, zincir bozulmadan nakit çek
- 💎 **Define Avı** — mayın tarlası tarzı, kareleri aç ve istediğin an nakit çek

## Ekonomi

- Kasadan periyodik olarak ücretsiz kredi çekilebilir ("Kasadan Kredi Çek")
- Krediler banka bölümüne yatırılıp güvenceye alınabilir
- **Kapalıçarşı**'dan kredi ile kozmetik eşyalar (unvan, masa örtüsü, kart sırtı, çerçeve, kazanma efekti) satın alınabilir — bunlar oyun avantajı sağlamaz, yalnızca görünümü değiştirir

## Yerelde çalıştırma

```bash
cd web
python3 -m http.server 8765
```

Sonra tarayıcıda `http://localhost:8765/index.html` adresini aç.

iPhone'da Safari ile aynı adrese gidip **Paylaş → Ana Ekrana Ekle** ile tam ekran, uygulama gibi çalışan bir PWA olarak kurabilirsin (App Store gerekmez).

## Terminal sürümü

Projenin ilk terminal tabanlı Python rulet oyunu [roulette_game.py](roulette_game.py) ve testleri [test_roulette_game.py](test_roulette_game.py) dosyalarında hâlâ mevcut.
