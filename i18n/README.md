# Languages

The site is written in Chinese. Every other language is a folder of files here; no page or rule needs
to change to add one. Today: Chinese (`/`) and English (`/en/`).

## Files

| File | What it holds |
| --- | --- |
| `languages.js` | The list of languages (code, name, address) and the pages that have versions |
| `en/site.json` | Home page, header, footer, privacy policy, terms |
| `en/account.json` | Member pages |
| `en/pr.json` | PR assessment, occupation search, reports |
| `en/library.json`, `en/cases.json` | Law library, textbook, visa guide, cases |
| `en/data.json` | Descriptions that come from data files |
| `en/services.json` | Messages from our own servers |
| `en/background-template.txt` | The personal background file people download |

Each entry is `"text in the site": "translation"`.

- `{0}`, `{1}` stand for values such as numbers. Keep them; the order may change.
- `{0|month|months}` picks the word by the number in `{0}`. List one form, then all others.
- A key like `nav:找职业` applies only inside the page area marked `data-text="nav"`. It is used where the
  short form differs from the normal wording. Translate the part after the colon.

E-mails are in `member-api/mail.json`. AI reasons: `reasonLanguage` in `member-api/engine/pr-analysis.mjs`.

## Changing wording

Edit the JSON file, then run `node tools/i18n/build.mjs` and commit. The files in `/en/` are generated,
so do not edit them by hand.

## After changing Chinese text or code

```
cd tools/i18n && npm install        # first time only
node tools/i18n/check.mjs --update  # adds new text as "" and drops unused text
                                    # fill in the "" entries
node tools/i18n/check.mjs           # must report nothing missing
node tools/i18n/build.mjs           # writes /en/... and sitemap.xml; stops on missing text
```

Text without a translation is shown in Chinese, never hidden. On a page, `window.untranslated` lists it.
Phrases that only exist once code joins several pieces go in `tools/i18n/phrases.json`.

## Adding a language, for example Vietnamese

1. Add `{code:'vi',path:'/vi',name:'Tiếng Việt',og:'vi_VN'}` to `languages.js`, in the form of the lines there.
2. Run `node tools/i18n/check.mjs --update`. It creates `i18n/vi/*.json` with every text and `""`.
3. Translate the files (`en/` next to it helps), and add `vi/background-template.txt`.
4. Run the check and the build. `/vi/...`, the language links and the sitemap are made for you.
5. Add `vi` to `member-api/mail.json` and to `reasonLanguage`.
6. If words are long, check the header; `html:not(:lang(zh))` rules in `home.css` already apply.

The rules that decide an assessment always run on the Chinese text, so a translation cannot change a result.
The law library shows the official English law in every language except Chinese.

### Sitemap revision dates

Commit `tools/i18n/page-revisions.json` together with `sitemap.xml` after a successful build. The initial 24 pages were checked against the content and structured data updates in 6d4e246, c5beb3c and 0c03628 on 2026-12-28. The builder keeps each page’s UTC date until its text, links, images or structured data change. Keep the revision file across builds. When migrating an existing page with older content, verify its actual revision date before publishing. Run `node tools/i18n/seo-check.mjs` to catch stale entries.
