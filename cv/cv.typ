// Curriculum vitae. Build: typst compile --root . --font-path cv/fonts --ignore-system-fonts cv/cv.typ static/cv.pdf
// Papers, talks, positions and education come from data/. Everything else is typed below.
#let profile = toml("/data/profile.toml")
#let papers = toml("/data/papers.toml").papers
#let talks = csv("/data/talks.csv", row-type: dictionary).rev() // newest first
#let updated = "December 2026"

// The look follows Awesome CV by Byungjin Park (https://github.com/posquit0/Awesome-CV):
// thin and bold name, section titles with three coloured letters and a rule, Source Sans text.
#let accent = rgb("#2440d4")
#let dark = rgb("#333333")
#let grey = rgb("#5d5d5d")
#let light = rgb("#767676")
#let plain(c) = if c.has("text") { c.text } else if c.has("children") { c.children.map(plain).join() } else { " " }
#let years-width = 1.9cm
#let gutter = 0.3cm
#let caps(size: 8.5pt, fill: light, body) = text(size, fill: fill, smallcaps(body))
#let icon(name, size: 0.85em) = {
  let svg = read("/themes/two-colour/assets/icons/" + name + ".svg").replace("currentColor", dark.to-hex())
  if not svg.contains("fill=") { svg = svg.replace("<svg", "<svg fill=\"" + dark.to-hex() + "\"") }
  box(baseline: 0.1em, image(bytes(svg), format: "svg", height: size))
}

#set document(title: "Curriculum Vitae: " + profile.name, author: profile.name)
#set page(
  paper: "a4",
  margin: (x: 1.9cm, top: 1.6cm, bottom: 1.9cm),
  footer: context grid(
    columns: (1fr, auto, 1fr),
    align: (left, center, right),
    caps(updated), caps[#profile.name #h(0.4em)·#h(0.4em) Curriculum Vitae], caps(counter(page).display()),
  ),
)
#set text(font: "Source Sans 3", size: 10pt, fill: dark, lang: "en", fallback: false)
#set par(leading: 0.55em, spacing: 0.7em)
#show link: it => underline(stroke: 0.5pt + luma(75%), offset: 2pt, it)
#show heading.where(level: 1): it => {
  let title = plain(it.body)
  block(above: 1.4em, below: 0.8em, sticky: true, grid(
    columns: (auto, 1fr), column-gutter: 0.15cm, align: bottom,
    text(15pt, weight: 700, { text(fill: accent, title.slice(0, 3)); title.slice(3) }),
    line(length: 100%, stroke: 0.7pt + dark),
  ))
}

// One entry of the CV: years on the left, text on the right.
#let row(years, body) = grid(columns: (years-width, 1fr), column-gutter: gutter, text(fill: grey, years), body)
// A position or degree: what in bold, where below it, years on the right.
#let post(years, body, detail: none) = {
  let cut = body.position(", ")
  block(breakable: false, spacing: 0.95em, grid(
    columns: (1fr, auto), column-gutter: gutter, row-gutter: 0.5em,
    strong(body.slice(0, cut)), text(9pt, fill: accent, style: "italic", years),
    text(fill: grey, { body.slice(cut + 2); if detail != none { linebreak(); text(9pt, detail) } }),
  ))
}
#let column(body) = body
#set list(marker: text(fill: grey, "•"), indent: 0.3cm, body-indent: 0.25cm)
#let detail(body) = text(fill: grey, body)
#let dash(s) = s.replace("-", "–")
#let entry = counter("paper")
#let numbered(body) = {
  entry.step()
  grid(columns: (0.8cm, 1fr), context [#entry.display().], body)
}

// Papers on this site are linked at the address the CV is built for: --input site=https://...
#let site = sys.inputs.at("site", default: profile.website)
#let full(url) = if url.starts-with("/") { site + url } else { url }
// Turns [label](url) inside a data field into a link.
#let linked(s) = {
  let rest = s
  while true {
    let m = rest.match(regex("\[([^\]]+)\]\(([^)]+)\)"))
    if m == none { break }
    rest.slice(0, m.start)
    link(full(m.captures.at(1)), m.captures.at(0))
    rest = rest.slice(m.end)
  }
  rest
}

#let paper(p) = {
  let title = if "url" in p { link(full(p.url), p.title) } else { p.title }
  strong(title)
  if "with" in p [ (with #p.with.join(", ", last: " and "))]
  if "venue" in p [, #emph(p.venue)]
  if "publisher" in p [, #p.publisher]
  if "year" in p [, #p.year]
  if "volume" in p [, vol.~#p.volume]
  if "pages" in p [, pp.~#dash(p.pages)]
  if "status" in p [. #p.status, #emph(p.status_venue)]
  if "previous_title" in p [ (previous title: “#p.previous_title”)]
  if "note" in p { linebreak(); detail(linked(p.note)) }
}
#let of(section) = papers.filter(p => p.section == section)

#let names = profile.name.split(" ")
#align(center)[
  #set par(spacing: 0.75em)
  #text(30pt, font: "Roboto")[#text(weight: 100, names.first()) #text(weight: 700, names.slice(1).join(" "))]

  #caps(size: 10pt, fill: accent)[#profile.role, #profile.university, #profile.lab]

  #text(9pt, fill: light, style: "italic")[#profile.street, #profile.office, #profile.city, #profile.country]

  #{
    set text(9pt)
    show underline: it => it.body
    let contact(name, url, label) = box[#icon(name) #link(url, label)]
    (
      contact("telephone-fill", "tel:" + profile.phone.replace(" ", ""), profile.phone),
      contact("envelope-fill", "mailto:" + profile.work_email, profile.work_email),
      contact("envelope-fill", "mailto:" + profile.email, profile.email),
      contact("house-fill", profile.website, profile.website.trim("https://", at: start)),
    ).join[#h(0.6em)|#h(0.6em)]
    parbreak()
    profile.profiles.map(p => link(p.url, icon(p.icon, size: 11pt))).join(h(1em))
  }
]

= Positions
#for p in profile.positions { post(p.years, p.text) }

= Academic Memberships
#row[2017–][Member of the Industrial Economics Committee of the German Economic Association (Industrieökonomischer Ausschuss, Verein für Socialpolitik)]

= Entrepreneurship and Advising
#row[2014–][Co-Founder, Scientific Advisor and Member of the Board, #link("https://solvencyanalytics.com/")[SolvencyAnalytics AG] (fintech/regtech, Zurich/Budapest)]

= Education
#for e in profile.education { post(e.years, e.text, detail: e.at("detail", default: none)) }

= Research Interests
#column[
Microeconomics, Theoretical and Empirical Industrial Organization, Auction Theory and Econometrics, Platforms and Intermediaries, Information Design, Personalized Pricing, Artificial Intelligence and Competition Policy, Big Data, Search, Computational Economics and Finance, Insurance Economics
]

= Publications in Refereed Journals
#for p in of("journal") { numbered(paper(p)) }

= Handbook Chapters
#for p in of("handbook") { numbered(paper(p)) }

= Working Papers
#for p in of("working") { numbered(paper(p)) }

= Work in Progress
#for p in of("progress") { numbered(paper(p)) }

= Grants and Awards
- Agence Nationale de la Recherche (ANR), project THINMARKETS: Thin Markets, Platforms, and Auctions, 2026–2030 (EUR 249 700 total funding, principal investigator, with Régis Renault and Xavier Lambin, CY Cergy Paris Université and ESSEC Business School)
- The Paris Seine Initiative Ambition Call SMCECON project, 2020–2024 (EUR 396 000 grant, co-investigator)
- Labex MME-DII Chaire d’Excellence, Cergy Paris Université, 2019–2023 (EUR 40 000 grant, sole recipient)
- Funding by the “Deutsche Forschungsgemeinschaft” through “Sonderforschungsbereich Transregio 15” (Governance and The Efficiency of Economic Systems)
- Swiss National Science Foundation Grant PBBE1-121057 for Young Researchers
- NET Institute Summer Research Grant 2008 (#link("https://www.netinst.org")[www.netinst.org]), Informational Hold-Up and Open Source Software Development

= Seminars, Conferences, Panel Discussions, Research Visits
#let kinds = (seminar: "Seminars", conference: "Conferences", panel: "Panel discussions", visit: "Research visits")
#for t in talks { assert(t.kind in kinds, message: "Unknown kind in data/talks.csv: " + t.kind) }
#for year in talks.map(t => t.year).dedup() {
  row(year, for (kind, label) in kinds {
    let items = talks.filter(t => t.year == year and t.kind == kind)
    if items.len() > 0 {
      par[#strong(label): #items.map(t => t.event + if t.detail != "" { " (" + t.detail + ")" }).join("; ")]
    }
  })
}

= Teaching
#row[2026][Challenge Data (undergraduate course, in French, with Stefania Marcassa, CY Cergy Paris Université)]
#row[2026–][#link("https://cours.cyu.fr/course/view.php?id=3083")[Business Economics] (undergraduate course, in English, with Peter Vida, CY Cergy Paris Université)]
#row[2026–][#link("https://e-campus.sciencespo-saintgermainenlaye.fr/course/view.php?id=1254")[Méthodes Politiques Économiques 2] (in French, Sciences Po Saint-Germain-en-Laye)]
#row[2025–][#link("https://e-campus.sciencespo-saintgermainenlaye.fr/course/view.php?id=1012")[Industrial Organization] (in English, Sciences Po Saint-Germain-en-Laye)]
#row[2025–][#link("https://e-campus.sciencespo-saintgermainenlaye.fr/course/view.php?id=1164")[Méthodes et enjeux de la micro-économie] (in French, Sciences Po Saint-Germain-en-Laye)]
#row[2023–][Online Microeconomics for Exchange Students (undergraduate course, in English)]
#row[2019–][Microeconomics (undergraduate course, in English)]
#row[2019–][Empirical Industrial Organization (Masters/PhD course, in English)]
#row[2018–2019][Industrial Economics (undergraduate course, in English)]
#row[2018–2019][Python for Finance and the Analysis of Big Data (graduate course, in English)]
#row[2015–2017][Introduction to Microeconomics (undergraduate, Mikroökonomik A, in German, lecturer)]
#row[2009–2014][Trade Mechanisms (graduate, in English, lecturer)]
#row[2009–2014][Advanced Microeconomics I (graduate, in English, lecturer)]
#row[2005, 2007][Theory of Informational Asymmetries (TA)]
#row[2004–2007][Doing Economics with the Computer (in English, lecturer, course included chapter on Artificial Neural Networks)]
#row[2006][Welfare Economics (TA)]
#row[2005][Game Theory (TA)]
#row[2004][Intermediate Microeconomics (TA)]
#row[2003][Theory of the Firm (TA)]
#row[2003][Principles Microeconomics (TA)]

= Current PhD Supervision
- Yuxuan Xu (thesis supervisor), PhD in Economics, ESSEC Business School and CY Cergy Paris Université, ongoing

= Dissertations Advised (PhD and Habilitation)
- Dennis Rickert (coordinator and member of jury), Habilitation à Diriger des Recherches (HDR) at CY Cergy Paris Université, September 2025, position: Associate Professor at MINES ParisTech PSL Research University
- Martin Vernay (committee president), PhD at CY Cergy Paris Université, January 2025, position: RBB Economics
- Daniel Herrera (rapporteur), Habilitation à Diriger des Recherches (HDR) at Université Paris Dauphine-PSL, May 2024, position: Associate Professor at Université Paris Dauphine-PSL
- Huiyun Ding (member of jury, committee president), PhD at CY Cergy Paris Université, September 2023, initial placement: IESEG School of Business
- Sven Heim (member of jury), Habilitation à Diriger des Recherches (HDR) at Université Paris–Panthéon–Assas, 2022, position: Associate Professor at MINES ParisTech PSL Research University
- Peng Xue (external reviewer), PhD at University of Melbourne, March 2020, initial placement: Australian Road Research Board
- Bert Willekens, PhD at KU Leuven, September 2014, initial placement: post-doctoral fellowship at KU Leuven

= Advanced Doctoral Courses
#row[2007][Asset Pricing under Asymmetric Information, Markus K. Brunnermeier, Study Center Gerzensee]
#row[2006][Advanced Market Design, Paul Milgrom, Study Center Gerzensee]
#row[2005][Political Economics and Economic Development, Daron Acemoglu, Study Center Gerzensee]
#row[2005][Cooperative Game Theory, Eric Maskin, Study Center Gerzensee]

= Refereeing
#column[
Review of Economic Studies, Management Science, International Economic Review, International Journal of Industrial Organization, Economic Journal, American Economic Journal: Microeconomics, Journal of Industrial Economics, Scandinavian Journal of Economics, B.E. Journal of Theoretical Economics, Journal of Economics & Management Strategy, Journal of Institutional and Theoretical Economics, Review of Network Economics, Swiss Journal of Economics and Statistics, Decisions in Economics and Finance, B.E. Journal of Economic Analysis and Policy, Financial Markets and Portfolio Management, Journal of Urban Economics, German Economic Review, Journal of Mathematical Economics
]

= Committees and Organization
- Member of various recruiting committees, CY Cergy Paris Université, 2023–
- Member of various tenure committees and external evaluator for tenure-track pre-evaluation committees, CY Cergy Paris Université and MINES Paris, PSL University, 2020–
- Member of the scientific committee of Paris IO Day 2026 (with Marie-Laure Allain, Philippe Gagnepain, Daniel Herrera, and Régis Renault)
- Co-organizer of Paris IO Day 2024 (with Philippe Gagnepain, Daniel Herrera, and Régis Renault)
- Organizer of the Empirical Industrial Organization Workshop with a Focus on Auctions and Price Discrimination (July 2024)
- Organizer of the Symposium in honor of Winand Emons on the occasion of his retirement (2023)
- Co-organizer of the Economic Analysis, Econometrics and Finance (AEEF) Seminar and the Theoretical and Applied Economics Seminar at THEMA, CY Cergy Paris Université (2019–)
- Co-organizer of the Conference on “Auctions and Informational Economics: Theory and Econometrics” in Memory of Artyom Shneyerov in Paris (with Mark Satterthwaite, Robert Porter, Vadim Marmer, and Pai Xu, December 2018)
- Organizer of the Decision, Interaction, and Markets seminar at Université Paris Dauphine (2017–2019)
- Co-organizer of MaCCI IO Day (November 2016, May 2017)
- Co-organizer of the Workshop on Consumer Search (November 2014, with Martin Peitz and Chengsi Wang)
- Co-organizer of the Young Researchers Workshop SFB TR 15 in Bonn (April 2013), Munich (November 2013), Mannheim (April 2014), Berlin (October 2014), and Bonn (April 2015)
- Co-organizer of the conference Swiss IO Day in Bern (May 11, 2007, with Winand Emons, Armin Schmutzler, and Lucy White)

= Work Experience
#row[2003–2008][Research and Teaching Assistant, Department of Economics, Economic Theory, University of Bern]
#row[2000–2002][Junior Assistant, Department of Economics, Economic Theory, University of Bern]
#row[1999–2002][Software Developer, SHS Engineering AG, Bern (part-time and summer job)]
#row[1998–2001][Software Developer, Computer Sciences Department, University of Bern (part-time and summer job)]

= Software Development Skills
#column[
Matlab (Matlab Code, MEX-extension file development with C and Fortran), Stata, Eviews, Maple, Mathematica

Assembler (Intel x86 and Motorola 68000), awk, Basic (GFA Basic, Visual Basic, VB for Applications, ASP VBScript), C/C++, EViews, Fortran, HTML, Java, JavaScript, JSP, Julia (contribution to Julia standard library), Perl, PHP, PL/SQL, Python, Shell Script

MS-DOS, MS-Windows, Unix (AIX, Linux, Solaris)
]

= Personal Data
#row[Citizenship][Swiss, Hungarian]
#row[Languages][native: German, Hungarian; fluent: English, French; basic: Russian, Spanish]
