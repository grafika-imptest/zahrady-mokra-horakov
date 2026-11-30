# Zahrady Mokrá–Horákov — návrh prodejního webu (šablona Brave Development)

Prodejní web 6 rodinných domů SO.01–SO.06 v Mokré-Horákově (developer CROWS REAL ESTATE), nasazený do naší
upravené šablony Brave Development. Stav: **návrh pro klienta** (předání do 4. 12. 2026).

- Náhled: https://grafika-imptest.github.io/zahrady-mokra-horakov/
- Podklady pro kodéra: [docs/PRO-KODERA.md](docs/PRO-KODERA.md) (zdroj `project/PRO-KODERA.md`)
- Postupy šablony (mirror, vrstva úprav, kontroly): `README-sablona.md`

```
node tools/build.mjs && node tools/project.mjs && node tools/prune-uploads.mjs
node tools/serve.mjs 5390     # http://localhost:5390/zahrady-mokra-horakov/
```

Data projektu: `project/data.mjs` · generátor stránek: `tools/project.mjs` · obrázky: `project/make-assets.mjs` ·
video: `project/make-video.mjs`. Podklady klienta (`../podklady`) nejsou v repozitáři.
