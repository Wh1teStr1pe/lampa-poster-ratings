<div dir="rtl">

<h1><img src="../../assets/brand/wordmark.svg" alt="Ratemify עבור Lampa" width="290"></h1>

[![Line coverage](https://wh1testr1pe.github.io/ratemify/coverage/badge.svg)](https://wh1testr1pe.github.io/ratemify/coverage/)

[EN](../../README.md) · [RU](README.ru.md) · [UK](README.uk.md) · [BE](README.be.md) · [ZH](README.zh.md) · [PT](README.pt.md) · [BG](README.bg.md) · **HE** · [CS](README.cs.md) · [RO](README.ro.md) · [FR](README.fr.md) · [PL](README.pl.md) · [LT](README.lt.md) · [ES](README.es.md)

Lampa 3.x · Cardify

דירוגי IMDb,‏ Kinopoisk ו־TMDB בכרזות, בפיד, בעמודי סרטים וסדרות ובסרגל הטורנטים.

## הוראות התקנה

1. ב־Lampa פותחים את **הגדרות ← הרחבות**.
2. מדביקים את **הקישור ל־Stable**, מוסיפים את ההרחבה ומפעילים מחדש את Lampa.
3. בוחרים מקורות דרך **הגדרות ← Ratemify**.

```text
https://wh1testr1pe.github.io/ratemify/ratemify.js
```

כדי לעדכן את Ratemify בערוץ Stable, יש להפעיל מחדש את Lampa. אם התוסף הותקן באמצעות קישור ישן, יש להחליף אותו תחילה ברשומה הקיימת בקישור שלמעלה. ההגדרות, מטמון הדירוגים והשם המותאם אישית יישמרו.

[הוראות התקנה](https://wh1testr1pe.github.io/ratemify/?lang=he) · [Stable](https://github.com/Wh1teStr1pe/ratemify/releases/latest) · [יומן שינויים](https://wh1testr1pe.github.io/ratemify/CHANGELOG.md)

<details>
<summary>התנסות ב־Preview</summary>

גרסת Preview כוללת שינויים שנבדקו בענף main. יש להתקין ערוץ אחד בלבד.

```text
https://wh1testr1pe.github.io/ratemify/preview/ratemify.js
```

אם GitHub Pages אינו זמין, אפשר להוריד את ratemify.js מהמהדורה האחרונה של Stable.

</details>

## Ratemify בתוך Lampa

<div dir="ltr">

| סרטים בדירוג גבוה | תצוגת הקטלוג |
| --- | --- |
| ![סרטים בדירוג גבוה](../../assets/screenshots/he/catalog.webp) | ![תצוגת הקטלוג](../../assets/screenshots/he/grid.webp) |

| עמוד הסרט | עמוד הסרט עם Cardify |
| --- | --- |
| ![עמוד הסרט](../../assets/screenshots/he/standard.webp) | ![עמוד הסרט עם Cardify](../../assets/screenshots/he/cardify.webp) |

| פיד | הגדרות |
| --- | --- |
| ![פיד](../../assets/screenshots/he/feed.webp) | ![הגדרות](../../assets/screenshots/he/settings.webp) |

</div>

## הגדרות

**הצגת IMDb · הצגת Kinopoisk**

שפת ההגדרות נקבעת לפי Lampa ויש תמיכה ב־14 שפות. אפשר להפעיל בנפרד את IMDb ואת Kinopoisk.

**עדכון דירוגים דרך CUB**

טעינת דירוגים חסרים או ישנים של IMDb ו־KP. כיבוי האפשרות יגביל את המקורות ל־Lampa ולמטמון המקומי.

**ניקוי מטמון הדירוגים**

מחיקת הדירוגים מהזיכרון ומהאחסון. דירוגים שמוצגים במסך עשויים להיטען שוב מיד.

## פתרון בעיות

- חסר דירוג? יש לבדוק את המקור ואת העדכון דרך CUB. נדרש מזהה TMDB תקין. לפעמים CUB מחזיר רק דירוג אחד. בביקור הראשון דירוגים עשויים להופיע בזמן גלילה.
- כל מסך מספק ממוצע TMDB משלו. רק דירוגי IMDb ו־KP משותפים בין המסכים.
- אם מופיעים דירוגים כפולים, יש לכבות הרחבות דירוג אחרות ולהפעיל מחדש את Lampa.
- מידע מלא מתעדכן אחרי שבעה ימים ומידע חלקי או ריק אחרי יום. במקרה של שגיאת רשת הדירוגים נשמרים וניתן לנסות שוב אחרי חמש דקות.
- ב־Android בקשות עשויות להגיע ישירות ל־CUB גם עם שרת מתווך עבור TMDB.

[דיווח על בעיה](https://github.com/Wh1teStr1pe/ratemify/issues)

## פיתוח

יש להתקין את Git ואת mise ולשכפל את המאגר.

```sh
git clone https://github.com/Wh1teStr1pe/ratemify.git
cd ratemify
```

בתיקיית השורש של הפרויקט בודקים את mise.toml ומתקינים את כלי הפיתוח ואת כלי Git.

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run playwright install chromium
prek install
```

בניית ההרחבה לפני הבדיקות בדפדפן

```sh
bun run build
```

בדיקת טיפוסים ב־TypeScript

```sh
bun run typecheck
```

כל הבדיקות כולל Chromium

```sh
bun run test
```

בדיקות המאגר

```sh
prek run --all-files
```

[מוני אבחון במסוף WebView](../../docs/architecture/guides/testing.md#local-diagnostics)

```js
window.ratemifyMetrics()
```

## תיעוד הפרויקט

- [אבטחה ודיווח פרטי](../../SECURITY.md)
- [מהדורות וגרסאות](../../docs/delivery.md)
- [הנחיות לתרומה](../../AGENTS.md) · [כלי Git](../../docs/architecture/guides/tooling.md)
- [ארכיטקטורה](../../ARCHITECTURE.md) · [מטמון ומחזור חיי הבקשות](../../docs/architecture/guides/threading.md)
- [בדיקה בטלוויזיה](../../docs/architecture/guides/testing.md)

## רישיון

[MIT](../../LICENSE) · [הודעות צד שלישי](../../THIRD_PARTY_NOTICES.md)

</div>
