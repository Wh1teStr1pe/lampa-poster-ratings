<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify pour Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · **FR** · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

Consultez les notes IMDb, Kinopoisk et TMDB sur les affiches, dans le fil, sur les fiches et dans le volet des torrents.

## Installation

1. Dans Lampa, ouvrez **Paramètres → Extensions**.
2. Collez **l’URL Stable**, ajoutez l’extension et relancez Lampa.
3. Choisissez vos sources dans **Paramètres → Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

Pour mettre à jour Ratemify sur le canal Stable, redémarrez Lampa. Si vous avez installé l’extension avec un ancien lien, remplacez-le par le lien ci-dessus avant de redémarrer. Vos réglages, les notes en cache et le nom personnalisé seront conservés.

[Installation](https://wh1testr1pe.github.io/ratemify/?lang=fr) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [Historique](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>Essayer Preview</summary>

Preview suit les changements testés de la branche main. Installez un seul canal.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

Si GitHub Pages est indisponible, téléchargez ratemify.js depuis la dernière version Stable.

</details>

## Ratemify dans Lampa

| Films les mieux notés | Grille du catalogue |
| --- | --- |
| ![Films les mieux notés](../../assets/screenshots/fr/catalog.webp) | ![Grille du catalogue](../../assets/screenshots/fr/grid.webp) |

| Fiche du film | Fiche avec Cardify |
| --- | --- |
| ![Fiche du film](../../assets/screenshots/fr/standard.webp) | ![Fiche avec Cardify](../../assets/screenshots/fr/cardify.webp) |

| Fil | Paramètres |
| --- | --- |
| ![Fil](../../assets/screenshots/fr/feed.webp) | ![Paramètres](../../assets/screenshots/fr/settings.webp) |

## Paramètres

**Afficher IMDb · Afficher Kinopoisk**

Les paramètres sont disponibles dans 14 langues et suivent la langue de Lampa. Vous pouvez afficher séparément les notes IMDb et Kinopoisk.

**Actualiser les notes via CUB**

Récupère les notes IMDb et KP manquantes ou périmées. Désactivez cette option pour utiliser uniquement Lampa et le cache local.

**Vider le cache des notes**

Efface les notes en mémoire et sur l’appareil. Les titres visibles peuvent les recharger immédiatement.

## Dépannage

- Une note manque ? Vérifiez la source et la mise à jour via CUB. Un identifiant TMDB valide est requis. CUB peut renvoyer une seule note. Au premier affichage, les notes peuvent apparaître lors du défilement.
- Chaque écran fournit sa propre moyenne TMDB. Seules les notes IMDb et KP sont partagées.
- Si les notes apparaissent en double, désactivez les autres extensions de notation et relancez Lampa.
- Les résultats complets sont actualisés après sept jours, les résultats partiels ou vides après un jour. En cas de panne réseau, les notes sont conservées et un nouvel essai est possible après cinq minutes.
- Sous Android, les requêtes peuvent atteindre directement CUB même avec un proxy TMDB.

[Signaler un problème](https://github.com/Wh1teStr1pe/ratemify/issues)

## Développement

Installez Git et mise, puis clonez le dépôt.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

Vérifiez mise.toml à la racine du projet et installez les outils et les hooks Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

Compiler avant les tests dans le navigateur

```sh
bun run build
```

Vérifier les types TypeScript

```sh
bun run typecheck
```

Lancer tous les tests, y compris Chromium

```sh
bun run test
```

Vérifier le dépôt

```sh
prek run --all-files
```

[Compteurs de diagnostic dans la console WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## Documentation du projet

- [Sécurité et signalement privé](../../SECURITY.md)
- [Publications et versions](../../docs/delivery.md)
- [Contribuer](../../AGENTS.md) · [Hooks Git](../../docs/architecture/guides/tooling.md)
- [Architecture](../../ARCHITECTURE.md) · [Cache et cycle de vie des requêtes](../../docs/architecture/guides/threading.md)
- [Tests sur téléviseur](../../docs/architecture/guides/testing.md)

## Licence

[MIT](../../LICENSE) · [Avis de tiers](../../THIRD_PARTY_NOTICES.md)
