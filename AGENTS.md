# Andras Niedermayer's academic website and CV

A Hugo site with its own small theme, and a CV in Typst. Both read the same data files.
It replaces https://andras.niedermayer.ch, so the existing paths must keep working:
`/research`, `/cv`, `/teaching`, `/teaching/past-courses`, `/conferencesworkshops`, `/software` and its three subpages.

## Rules

- Never invent facts, links or bibliographic details. If something is missing, leave it out and ask.
- `resume_p.odt` is private source material. It is in `.gitignore`; never commit it.
- The past Empirical Industrial Organization courses have no material link on purpose. Do not add one.
- `static/cv.pdf` and `public/` are build output and are not committed.
- Hugo and Typst versions are pinned in `scripts/install-tools.sh`, with checksums. Change version and checksum together, and use the same versions locally.

## Structure

| Path | What it is |
| --- | --- |
| `data/papers.toml` | All papers: research page, homepage ("Papers under revision") and CV |
| `data/talks.csv` | Seminars, conferences, panels and research visits: CV only |
| `data/profile.toml` | Contact details, positions, education: website and CV |
| `cv/cv.typ` | The CV. Teaching, grants, refereeing and so on are typed here |
| `content/` | Pages in Markdown. `_index.md` holds the homepage's research interests and event |
| `themes/two-colour/` | Templates, CSS, fonts and the homepage figure |
| `static/papers/` | PDFs of the papers |
| `cv/fonts/` | Source Sans 3 and Roboto for Typst. The CV follows the look of Awesome CV; `accent` in `cv/cv.typ` is its colour |
| `themes/two-colour/assets/icons/` | Icons for the website and the CV. `icon` in `data/profile.toml` is the file name |

Research interests appear twice: in `content/_index.md` and in `cv/cv.typ`.

## Build

```sh
typst compile --root . --font-path cv/fonts --ignore-system-fonts cv/cv.typ static/cv.pdf
hugo server        # preview at http://localhost:1313
hugo --gc --minify # full build into public/
```

Build the CV first, because Hugo copies `static/cv.pdf` to `/cv.pdf`.

## Live preview

`./preview` starts `hugo server` and `typst watch` together; Ctrl+C stops both. PowerShell runs `preview.ps1`, Linux and GitHub Codespaces run `preview`: keep them in step.
The website is at http://localhost:1313. Only in the preview, its CV page also shows the PDF and reloads after each change.
With the Tinymist extension, VS Code shows the CV beside the code while you type; `.vscode/settings.json` gives it the fonts.

`.devcontainer/devcontainer.json` sets up GitHub Codespaces: it runs `scripts/install-tools.sh` once and `./preview` each time the codespace opens.

## Publish

The repository is public: https://github.com/afniedermayer/afniedermayer.github.io. GitHub Actions builds and deploys after each push:

| Branch | Address |
| --- | --- |
| `main` | https://afniedermayer.github.io/ |
| `staging` | https://afniedermayer.github.io/staging/ |

Browser tabs of the staging version start with "Staging:". Try a change on `staging`, then merge `staging` into `main`. Each run builds both branches, each with its own versions of Hugo and Typst.
If `staging` does not build, a push to `main` still deploys, without `/staging/`.
Links must work below `/staging/` too: use `relURL`, `RelPermalink` or `_partials/url.html` in templates, never a fixed `/path`.

If a push starts no run, use "Run workflow" on the Actions page; if that keeps happening, disable and enable Actions in the repository settings (this helped on 2026-12-28).

Search engines are asked to stay away (`noindex`) from every address except `website` in `data/profile.toml`.
When that domain is connected in the Pages settings, the next build of `main` allows indexing by itself; `staging` stays hidden.

## Add a paper

Add a `[[papers]]` block to `data/papers.toml`. Papers appear in file order within their section.

```toml
[[papers]]
section = "working"            # journal, handbook, working or progress
title = "Title of the Paper"
themes = ["Pricing", "Search"]    # for the research map; the first is the main theme
with = ["Coauthor One"]        # leave out if single-authored
year = 2026
url = "https://..."            # the title links here
```

Paper PDFs are in `static/papers/` and are linked as `url = "/papers/name.pdf"`. To publish a new version, replace the file
and keep its name, so that existing links keep working.

Optional fields: `venue`, `volume` ("23(2)"), `pages` ("59-71"), `publisher`, `previous_title`,
`status` with `status_venue`, `links` (a list of `{ label, url }`), `note` (Markdown links allowed),
`abstract`, and `figure`. The abstract is folded away on the research page. Copy it from the paper, never write one.
A paper with a `status` is also listed on the homepage. When it is published, change `section` to
`"journal"`, fill in `venue`, `volume` and `pages`, and delete `status` and `status_venue`.

## Add a talk

Add a line at the bottom of `data/talks.csv`: `year,kind,event,detail`. The file runs from oldest to newest;
the CV reverses the order.
`kind` is `seminar`, `conference`, `panel` or `visit`. `detail` is shown in parentheses and may be empty,
but keep the comma. Quote a field that contains a comma.

```csv
2026,seminar,University of Somewhere,
2026,visit,University of Somewhere,1 week in May
```

Then update the date (`updated`) in `cv/cv.typ` and rebuild the CV.

## The homepage figure

`featured` in the front matter of `content/_index.md` names the figure shown on the homepage: one of the `figure` names in `data/papers.toml`.
An unknown name stops the build with the list of possible names. Without the line, the homepage has no figure.

`themes/two-colour/assets/js/panic-figure.js` solves the two-period model behind Figure 2 of
"Rational panic purchases are caused by low and uncertain future prices". The parameters are illustrative.
They were chosen so that demand minus supply falls in the early-purchase quantity at every tax rate
on the slider, which makes the equilibrium unique. Check this again if you change a parameter.

## Light and dark mode

The default is the visitor's device setting. The menu behind the sun, moon or half circle offers light, dark and device. Light and dark add a class of that name to `<html>` and are kept in the visitor's browser; device removes both.
The script is in `baseof.html`. Write colours that differ as `light-dark(light, dark)` in `site.css`, and check both modes.

## The research map

The Research page starts with a map of the papers by theme, closed by default. It is built from `themes` in `data/papers.toml`:
the list at the top of the file sets the themes and their order, and each paper names one or two of them.
The build warns about a paper without themes and fails on a theme that is not in the list. The deployment treats warnings as errors, so both stop it.
Titles are small until the visitor selects the paper or one of its themes; a click on an enlarged title goes to its entry. With all titles small, the two columns have the same height; the themes stay in place when titles grow.
The colours are `--map-1`, `--map-2` and so on in `site.css`; a new theme needs one more.

## Interactive figures on the research page

`figure = "name"` in a paper's block adds `_partials/name-figure.html` below its abstract and loads `assets/js/name-figure.js`.
The homepage uses the same files. Each partial has three parts, which the homepage puts in two columns: the text, `.figure`, and the table with the hint.
`_partials/figure-title.html` and `_partials/figure-source.html` adapt the heading and name the paper on the homepage.
Colours are shared by all figures: demand or buyer `--demand` (blue), supply or seller `--supply` (orange), dashed lines for the
case without the change.
Figures use only the four colours of the panic purchases paper (`--demand`, `--supply`, `--stock`, `--price`) and grey or black. `--map-3` and `--map-5` are for the research map only.

`assets/js/ease.js` gives the figures their ease-in-out transition (0.4 seconds): `ease([sliders], figure, text)` draws the figure for slider values between the old and the new one,
and shows the new numbers at once. It must load before the figure scripts. Without it (`rental-figure.js`), the transition is in `site.css`. With reduced motion there is none.

The other figures follow their papers as well. The comment at the top of each script names the equations and what to check when a parameter changes:

- `fees-figure.js`: Figures 1 and 2 of the transaction fees paper, for any truncation point.
- `ratings-figure.js`: Proposition 3 of the ratings paper, with four states of the economy. The higher moments are held constant, as in the paper;
  without that, a higher variance can also make the agency stricter.
- `critical-line-figure.js`: the critical line algorithm for five assets with lower bounds of 0. It gives the same turning points as `cla.jl` in
  https://github.com/afniedermayer/CLA.jl, continued to negative λ for the lower part of the minimum volatility frontier (dashed).
  The dots are coloured by the asset that enters (filled) or leaves (hollow) as λ falls. The slider is λ, from the last to the first turning point.
- `rental-figure.js`: a simulation of the rental markets model. It pauses when it is out of view and does not start by itself if the visitor prefers reduced motion.

`foreclosure-figure.js` solves the equilibrium of Propositions 3 to 5 of "Foreclosure Auctions" with illustrative parameters.
It assumes that brokers who would not buy at the judgment amount do not bid above it;
without that, the upper end of the bunching range needs another indifference condition. The conditions they must satisfy are at the top of the file. Check them again if you change a parameter.

## The Master Mind game

`app: mastermind` in the front matter of `content/software/master-mind-solver.md` adds `_partials/mastermind.html` above the text and loads
`assets/js/mastermind.js` on that page only. It is a translation of the Java applet in https://github.com/afniedermayer/MasterMind.
The solver always checks all 2,401 questions; it needs 4.74 guesses on average and never more than 6. Check this again if you change it.
