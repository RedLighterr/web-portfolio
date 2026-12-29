# PROGRESS.md

Proje ilerleme günlüğü. En yeni kayıt en üstte. Her task tamamlandığında buraya bir madde eklenir.

## 2026-12-29 — Onaylı tasarım GitHub Pages sürümünde koda geçti

Kullanıcı "başla" dedi; önce `../redlighterr.github.io` (statik sürüm). Bu repoda kod değişmedi, Faz 2 oradaki bileşenlerden uyarlanacak.
- 8 sayfa, TR + EN, açık/koyu tema; proje ve yazı detayları kendi adresinde. Form ve özel alan girişi yok (sunucu yok), telsiz fotoğrafı dosya bekliyor.
- **CV butonu**: hakkımda sayfasında `cv_tr.pdf` / `cv_en.pdf`. Kullanıcının CV'lerinden telefon numarası ve `tel:` bağlantısı dosyanın içinden silindi; test numaranın geri gelmesini engeller.
- **Geniş ekran**: menü, spektrum, blog bandı ve footer da 1280px'lik sütunda kalır; kenarlar boş.
- **Paylaşım görseli:** `og-tr.png` / `og-en.png` (1200×630, koyu telsiz ekranı), tasarım Artifact'te onaylandı; kök adres dahil bütün sayfalarda.
- **`sitemap.xml`** (derlemede sayfa listesinden üretilir) ve `robots.txt`.
- Hepsi yayında: https://redlighterr.github.io
- Lint, 41 test ve derleme geçti; gerçek tarayıcıda 320–1920px arası 12 genişlikte taşma ve konsol hatası yok, etkileşimler denendi.

## 2026-12-29 — Faz 1: tasarım içeriği CV'ye göre dolduruldu, tasarım tarayıcıda incelendi

Kullanıcının TR/EN CV'lerine göre [Artifact](https://claude.ai/artifact/2WrGreB9EbjLaKeJF798h3)'te ana sayfa, hakkımda ve projeler (12 ekran) güncellendi; koda bir şey geçmedi.
- **Hakkımda:** deneyim, eğitim, kulüp görevi, diller ve etkinlikler dolduruldu. CV'de olmayan etkinlik yılları (2025, 2025, 2023) GitHub commit tarihlerinden alındı, kullanıcı doğruladı.
- **Projeler:** Knoll ve QuadCore eklendi; ana sayfa listesinde Hastaneye Yetiş ile Sentor Ignition'ın yerini aldılar (ikisi de Projeler sayfasında duruyor).
- Telefon ve e-posta hiçbir ekrana yazılmadı.
- Tarayıcı kontrolü (320–1920px): hakkımda teknoloji tablosunun mobil taşması tasarımda düzeltildi. Menünün 640px'teki taşması duruyor (TODO Faz 2).

## 2026-12-29 — Faz 1: görsel kimlik onaylandı, public sayfa tasarımları onaylandı

Kullanıcı kararı: turuncu vurgu, normal gövde fontu, logo **MF** (MFY yerine). Kararlar `TODO.md` "Tasarım kararları"nda. Public sayfa tasarımlarını da onayladı, ama koda şimdilik geçilmemesini istedi; koda hiçbir şey geçmedi.
- [Artifact](https://claude.ai/artifact/2WrGreB9EbjLaKeJF798h3) "Site" sayfası: 8 public sayfa (ana sayfa, hakkımda, projeler, proje detayı, blog listesi, blog yazısı, iletişim, 404), her biri TR koyu / TR açık / EN açık masaüstü + TR koyu mobil = 32 ekran; ayrıca "Logo ve yazı". İlk demolar "Karşılaştırma" sayfasında duruyor.
- Ekranlar birbirine bağlı; proje ve blog filtreleri ile iletişim formu (hata ve gönderildi halleri) çalışıyor. Mobilde menü iki sıraya kaydırılmış, beş sinyal de görünür.
- İçerik herkese açık repolardan; bilinmeyenler köşeli parantezle boş bırakıldı (deneyim, üniversite, yıllar).
- Betikler, linkler, piksel font harfleri ve form/filtre davranışı Node'da denendi; tarayıcıda görsel kontrol yapılmadı.
- "MF LCD" font dosyaları (woff2) Artifact'e yüklü; adresleri ekranların `@font-face` satırlarında. Koda geçerken oradan alınır.

## 2026-12-29 — Faz 0: Keycloak

Keycloak 26.8.4 compose'a eklendi, giriş akışı frontend'den backend'e uçtan uca çalışıyor.
- **Realm (`apps/keycloak/realm-export/portfolio-realm.json`):** kayıt kapalı, kaba kuvvet koruması, en az 12 karakter şifre, TR + EN; roller `private-viewer` / `admin`; admin'e OTP zorunlu (özel `portfolio browser` akışı). `portfolio-web`: yalnızca code + PKCE, dar kapsamlı token. Ortama göre değişenler `${…}` yer tutucusu; repoda sır/kullanıcı yok.
- **Altyapı:** ayrı `keycloak` veritabanı (iki DB kullanıcısı birbirine kapalı), prod'da zayıf sırla açılmayan `entrypoint.sh`, nginx'te `/auth/` izin listesi (`keycloak-proxy.conf`), admin konsolu yalnızca `127.0.0.1:8081`.
- **Frontend:** `lib/auth.ts` (`keycloak-js` lazy; token bellekte, yenilemede sessiz SSO), `silent-check-sso.html/.js`, geçici `PrivateSkeletonPage` (kullanıcı adı, roller, çıkış). Public sayfalar keycloak-js indirmez.
- **Denemede çıkanlar:** Admin API `kc-admin-api` scope'u olmadan 401 veriyor; yerleşik `admin-cli` parolayla token verip OTP'yi atlatıyordu (kapatıldı); prod admin konsolu için master realm'e `frontendUrl` gerekiyor (KEYCLOAK.md §5 "İlk kurulum").
- **Tasarımdan sapma:** API 401'inde yeniden login yok (sonsuz döngü riski). Keycloak sırları backend `SecretRules` yerine Keycloak container'ında denetleniyor (backend bu sırları görmesin).
- **Doğrulama:** frontend lint/build + 44 test, backend 32 test; dev ve prod compose'da sıfırdan kurulumla 20 HTTP kontrolü (giriş, OTP, roller, reddedilen istekler, kilitlenme), nginx'te 18 kapalı yol, başsız tarayıcıda giriş/yenileme/çıkış/admin konsolu (CSP ihlali yok). Test ortamları silindi.

## 2026-12-29 — Faz 1: görsel kimlik ve karşılaştırma demoları

[Artifact: Portfolyo görsel kimlik demoları](https://claude.ai/artifact/2WrGreB9EbjLaKeJF798h3) — 9 ekran, hepsi TR. Koda hiçbir şey geçmedi.
- **Vurgu:** ana sayfa, tek renk ↔ turuncu vurgu, koyu + açık. **Gövde:** aynı blog yazısı, Inter ↔ piksel font, koyu + açık. **Logo ve yazı:** MFY monogramı, site simgesi, harf örnekleri, buton/link/aktif öğe.
- **Gezinme fikri:** menü spektrumun üstünde; her sayfa bantta kendi adını Mors koduyla gönderen bir sinyal, üçgen işaretçi seçili sayfada durur ve üstüne gelinen sayfaya kayar.
- **Piksel font önerisi:** `generate.mjs`'teki 5×7 font web fontuna çevrildi, eksik Türkçe harfler (`ç ğ ı ö ş Ç Ğ İ Ö Ş Ü`, ayrıca `â î û`) ve noktalama aynı ızgarada çizildi; 1, 2 ve 3 kat boylar, her biri yaklaşık 3 KB woff2.
- **Renkler:** `#1A2027` / `#E4EEF2` (13.9:1); turuncu demoda koyu `#F79A3B`, açıkta dolgu `#BF5D08`, link `#9C4F0B`.
- Tarayıcıda görsel kontrol yapılmadı; yükseklik/genişlikler hesapla, spektrum çizimi ve harfler ayrı görüntüyle kontrol edildi. Mobil ve EN sürümleri henüz tasarlanmadı.

## 2026-12-29 — Görsel yön notu: telsiz ekranı / piksel LCD

Kullanıcı isteği: tasarımlar GitHub profilindeki ([RedLighterr/RedLighterr](https://github.com/RedLighterr/RedLighterr)) telsiz ekranı görünümünde olacak. Not `TODO.md` "Faz 1 — Tasarım"a eklendi; kararlar "Tasarım kararları"na yazıldı: varsayılan tek renk (turuncu vurgu yok), light tema ters çevrilmiş LCD, başlık/menü piksel ve gövde normal font. Turuncu vurgulu ve piksel gövdeli sürümler tasarım aşamasında demo olarak da gösterilecek. Açık kalan: piksel fontun Türkçe harfleri. Kod ve `theme.css` değişmedi.

## 2026-10-17 — Faz 0: frontend ve backend iskeleti

Referans projeden (SDK-Infrastructure-Dashboard) uyarlanarak kuruldu. Keycloak servisi, prerender ve içerik modeli bu adımın dışında (TODO.md Faz 0 "Kalanlar"). Commit edilmedi.
- **Frontend (`apps/web`):** Vite 8 + React 19 + TS, oxlint, vitest; referanstaki sürümler. `theme.css` referans yapısında, turuncu/amber geçici rampa (hue 28; light'ta birincil `-700`, beyazda ≈ 5.4:1; dark'ta `-400` + koyu `--on-primary`), `--color-warning` sarıya (hue 46–48), `--color-danger` ayrı kırmızı rampaya ayrıldı; dashboard'a özgü kabuk/grafik token'ları alınmadı, `--page-max-w`/`--prose-max-w`/`--header-h` eklendi. Fontlar geçici olarak referans set (Fontsource). Özel router (`lib/routes.ts`: `matchRoute`/`pathFor`/`alternatePath`, dil öneki + slug doğrulama), `lib/location.ts` (referanstan), özel i18n (`lib/i18n.ts`: `useT()`, tr.json'dan türetilen tip güvenli anahtarlar, en.json eksik anahtarı derleme hatası, `preferredLocale` = nginx map'i ile aynı mantık), `public/theme-init.js` + `lib/theme.ts` (tek anahtar), `ThemeToggle`, `Logo` (geçici "MFY" SVG monogramı), `LanguageSwitch` (`lang` cookie), `Link`. Arayüz yalnızca geçici teknik kabuk (`SkeletonShell`, `SkeletonPage`, `NotFoundPage`); özel rotalarda içerik yok. Testler (36): themeAudit, breakpoints, touchCss (referanstan uyarlandı), i18n (anahtar/yer tutucu eşitliği, `preferredLocale`), routes (tüm sayfa × dil gidiş-dönüş, geçersiz slug), theme (theme-init anahtarı + index.html'deki yeri).
- **Bulgu:** Vite 4 KB altı asset'leri `data:` URI olarak gömüyordu (logo SVG'leri) → CSP `img-src 'self'` engellerdi; `build.assetsInlineLimit: 0`.
- **API erişimi:** dev'de Vite `/api/` proxy'si (`VITE_API_PROXY_TARGET`), prod'da nginx → her ortamda tek origin, backend'de CORS yok (referanstan farklı).
- **nginx:** CSP (engelleyen mod + Cloudflare Turnstile `script-src`/`frame-src`), `/` dil yönlendirmesi (`map`: `lang` cookie → `Accept-Language` → `en`), `absolute_redirect off` (ilk denemede yönlendirme container portuna, `http://localhost/tr/`'ye gidiyordu), `/api/` proxy, `/assets/` uzun önbellek, `theme-init.js` kısa önbellek.
- **Backend (`apps/src`):** .NET 9 (`global.json` → 9.0.318), `Security/KeycloakAuthentication.cs` (JwtBearer: issuer = public Authority, discovery iç ağ `MetadataAddress`, `aud = portfolio-api`, `MapInboundClaims = false`, rol claim'i `roles`; ayarlar seçenek kurulurken okunur), `Policies.cs` (fallback = giriş zorunlu, `Admin`, `PrivateViewer`), `SecretRules.cs` (prod: DB şifresi + `Keycloak:Authority`), `GET /api/health` (anonim, DB durumu bilgi), `GET /api/me` (giriş), boş `AppDbContext` (migration yok). EF Core 9.0.1/9.0.9 çakışması (Npgsql 9.0.4 ↔ Design 9.0.9, MSB3277) backend'de EF Core + Relational 9.0.9 sabitlenerek giderildi. `web-portfolio.sln`.
- **Testler (26, xUnit):** `ApiFactory` gerçek Keycloak yerine test anahtarıyla imzalı token (statik OIDC yapılandırması); geçerli token → kimlik + roller, yanlış audience / issuer / süresi geçmiş / yanlış imza / bozuk token → 401, girişsiz → 401, politika × rol tablosu, `SecretRules`.
- **Altyapı:** `docker-compose.dev.yml` / `docker-compose.yml` (db, backend, frontend; Keycloak env'leri hazır, servis sonraki adımda), `.env.example` (`POSTGRES_PASSWORD`, `PUBLIC_URL`), `.gitattributes` (LF), `.github/workflows/ci.yml`, `shared/api-types.ts` + `sync-types.mjs`.
- **Doğrulama:** frontend lint/test/build, backend build (0 uyarı)/test; Docker'da prod compose (ayrı proje adıyla): yönlendirmeler (tr/en/cookie/bot), CSP başlığı, nginx → `/api/health` (`database: true`), `/api/me` 401, zayıf DB şifresiyle backend'in açılmayı reddettiği; dev compose (geçici port override'ıyla, dashboard'ın dev ortamı aynı portlarda çalıştığı için): backend, Vite proxy, OpenAPI. Doğrulama ortamları silindi. Tarayıcıda görsel kontrol yapılamadı (eklenti bağlı değildi).

## 2026-10-17 — Açık kararlar turu (TODO 23–35)

Kullanıcıyla soru-cevap; 10 açık karar kapandı, kararlar `TODO.md` "Teknik kararlar"a taşındı ve dokümanlara işlendi (`MIMARI.md`, `KEYCLOAK.md`, `THEME.md`, `CLAUDE.md`). Commit edilmedi.
- Önerilenden farklı seçilenler ve etkileri: **`*_translations` tabloları** (jsonb yerine); **baştan proje bazlı NDA izni** → `project_access` tablosu, `ProjectAccess` politikası, `/admin/access` ekranı, salt okunur Keycloak servis hesabı (`portfolio-admin-cli`) ilk sürüme alındı; **public + özel WebGL demoları** → yeni §6a (sandbox'lı iframe, ayrı CSP, özel demoda imzalı URL + `auth_request`), `demos` tablosu; **Cloudflare Turnstile** → global CSP'ye tek dış kaynak; **Keycloakify** → `apps/keycloak/theme/`, theme.css senkronu, Node + Maven multi-stage build.
- Önerildiği gibi: özel router, özel i18n hook'u, sürekli çalışan prerender servisi, harici `theme-init.js`, `/` yönlendirmesi (`lang` cookie → `Accept-Language` → varsayılan `/en/`; önceki taslakta varsayılan `/tr/` idi).
- Açık kalanlar: font seti ve marka tonu (Faz 1 tasarım), hosting/TLS (Faz 4'e ertelendi).

## 2026-10-17 — Lisans: MIT → özel kod lisansı + içerik için CC BY-NC-ND 4.0

Kullanıcı isteği: kod değiştirilmeden kullanılırsa satılamasın ve kaynak belirtilsin; değiştirilirse satılabilsin ve değişiklikler istenen lisansla lisanslanabilsin. Bunu karşılayan standart açık kaynak lisansı olmadığı için özel metin yazıldı (OSI onaylı değil, GitHub "Other" olarak gösterir). Commit edilmedi.
- `LICENSE` — "Web Portfolio License 1.0": değiştirilmemiş kopya (yalnızca "önemsiz değişiklik" yapılmış hali dahil) ticari olmayan kullanım + görünür kaynak; değiştirilmiş sürüm ticari kullanılabilir, kaynak kodunda telif notu korunur. "Önemsiz değişiklik" (yeniden adlandırma, biçim, ayar/tema/içerik değişimi vb.) açıkça tanımlı; böylece değişken adı değiştirip satma açığı kapatıldı.
- `LICENSE-CONTENT` — kişisel içerik CC BY-NC-ND 4.0; özel alan içeriği tüm hakları saklı; ad/logo marka hakkı verilmez.
- `README.md` lisans bölümü güncellendi.

## 2026-10-17 — Proje temeli: dokümanlar ve kapsam kararları

Kullanıcıyla soru-cevap ile projenin temeli belirlendi; yalnızca dokümanlar oluşturuldu (kod iskeleti yok — kullanıcı kararı, sonraki adım [../TODO.md](../TODO.md) "Faz 0"). Commit edilmedi.
- **Temel:** web temeli ve klasör yapısı `C:\Users\mfurk\Unity Projects\SDK-Infrastructure-Dashboard` ile aynı (React 19 + TS + Vite 8, ASP.NET Core .NET 9, Postgres 17, oxlint/vitest, Docker Compose dev/prod, nginx + CSP, iki katmanlı `theme.css`, Fontsource, tema denetim testleri, CLAUDE/TODO/PROGRESS düzeni). Ek: Keycloak (`apps/keycloak/`), i18n, prerender hattı.
- **Kararlar:** Keycloak admin paneli + özel alanları korur (özel: detaylı CV/referanslar, NDA projeler, demo/build indirmeleri); Keycloak compose içinde, realm repoda JSON; backend .NET 9 + Postgres; tema yapısı aynı, marka turuncu/amber, fontlar daha kişisel bir set (seçim tasarımda); TR + EN; public bölümler hakkımda/CV, projeler, blog, iletişim formu; içerik DB + admin panel, SEO için build-time prerender + "Yayınla" ile yeniden prerender. Taşınan kurallar: commit kuralı, tasarım → Artifact onayı → kod, önce frontend, erişim kuralı (uyarlanmış).
- **Oluşturulan dosyalar:** `CLAUDE.md`, `TODO.md`, `README.md`, `docs/MIMARI.md`, `docs/KEYCLOAK.md`, `docs/THEME.md`, `docs/WORKFLOW.md`, `docs/PROGRESS.md`, `shared/README.md`, `.claude/agents/Explore.md` (ortak çekirdek + bu repoya Repo map), `.gitignore`.
