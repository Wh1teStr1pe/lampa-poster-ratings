<h1><img src="../../assets/brand/wordmark.svg" alt="适用于 Lampa 的 Ratemify" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · **ZH** · [PT](README.pt.md) · [BG](README.bg.md) · [HE](README.he.md) · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

在海报、动态、影视详情页和种子侧栏中查看 IMDb、Kinopoisk 和 TMDB 评分。

## 安装方法

1. 在 Lampa 中打开**设置 → 扩展**。
2. 粘贴 **Stable 链接**，添加扩展后重启 Lampa。
3. 在**设置 → Ratemify** 中选择评分来源。

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

重启 Lampa 即可更新 Stable 渠道的 Ratemify。如果安装时使用的是旧链接，请先在现有扩展条目中将其替换为上方的链接。设置、评分缓存和自定义名称都会保留。

[安装](https://wh1testr1pe.github.io/ratemify/?lang=zh) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [更新日志](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>试用 Preview</summary>

Preview 包含 main 分支中经过测试的更改。请只安装一个版本。

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

若无法访问 GitHub Pages，请从最新的 Stable 发行版下载 ratemify.js。

</details>

## Lampa 中的 Ratemify

| 高分电影 | 海报网格 |
| --- | --- |
| ![高分电影](../../assets/screenshots/zh/catalog.webp) | ![海报网格](../../assets/screenshots/zh/grid.webp) |

| 电影详情 | 使用 Cardify 的详情页 |
| --- | --- |
| ![电影详情](../../assets/screenshots/zh/standard.webp) | ![使用 Cardify 的详情页](../../assets/screenshots/zh/cardify.webp) |

| 动态 | 设置 |
| --- | --- |
| ![动态](../../assets/screenshots/zh/feed.webp) | ![设置](../../assets/screenshots/zh/settings.webp) |

## 设置

**显示 IMDb · 显示 Kinopoisk**

设置跟随 Lampa 的界面语言（支持 14 种语言）。可分别开关 IMDb 和 Kinopoisk 评分。

**通过 CUB 更新评分**

获取缺失或过期的 IMDb 和 KP 评分。关闭后仅使用 Lampa 和本地缓存中的数据。

**清除评分缓存**

从内存和设备存储中清除评分，当前可见的影片可能会立即重新加载。

## 常见问题

- 缺少评分？请检查来源和 CUB 更新设置。查询需要有效的 TMDB ID。CUB 有时只返回一个评分。首次浏览时，评分可能会在滚动过程中显示。
- 各页面分别提供 TMDB 平均分。只有 IMDb 和 KP 评分会跨页面共享。
- 评分重复时，请禁用其他评分插件并重启 Lampa。
- 完整结果七天后更新，部分或空结果一天后更新。网络出错后保留已有评分，五分钟后可重试。
- 在 Android 上，即使配置了 TMDB 代理，请求仍可能直接发送到 CUB。

[报告问题](https://github.com/Wh1teStr1pe/ratemify/issues)

## 开发

安装 Git 和 mise，然后克隆仓库。

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

在项目根目录检查 mise.toml，安装工具和 Git 钩子。

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

运行浏览器测试前构建插件

```sh
bun run build
```

检查 TypeScript 类型

```sh
bun run typecheck
```

运行全部测试（包括 Chromium）

```sh
bun run test
```

运行仓库检查

```sh
prek run --all-files
```

[在 WebView 控制台中查看诊断计数器](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## 项目文档

- [安全策略与私密报告](../../SECURITY.md)
- [发布与版本管理](../../docs/delivery.md)
- [贡献指南](../../AGENTS.md) · [Git 钩子](../../docs/architecture/guides/tooling.md)
- [架构](../../ARCHITECTURE.md) · [缓存与请求生命周期](../../docs/architecture/guides/threading.md)
- [电视测试](../../docs/architecture/guides/testing.md)

## 许可证

[MIT](../../LICENSE) · [第三方声明](../../THIRD_PARTY_NOTICES.md)
