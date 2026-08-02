# DevOps DataFrame

A structured knowledge source for becoming a DevOps engineer, built for the Malaga job market.
DevOps DataFrame is a single-page, dependency-free web app that lays out a full DevOps / SRE /
platform-engineering curriculum as an interactive constellation of things you **build**. Open any
star and it assembles a complete teaching prompt for your own AI (Claude, ChatGPT, or Claude Code),
which then runs the build session as your professor.

There are no theory lessons. Every star ends with something running, committed, and demonstrable.

## Highlights

- **Navigable galaxy** of 68 stars across 12 constellations, from Linux, shell, and Git through
  containers, CI/CD, Terraform and Ansible, AWS, Kubernetes and GitOps, observability and SRE,
  DevSecOps, platform engineering, and a capstone.
- **Learn by building, in two sizes.** 59 **labs** are scoped to a single afternoon (2-3 hours) and
  end with something working. 8 **projects** plus the capstone are multi-session builds, each
  specified to ship as a standalone, production-ready repository.
- **Targeted at Malaga.** The stack tracks what local job ads actually ask for: Kubernetes (EKS/AKS,
  with an OpenShift lab for the banking and consultancy world), Terraform and Ansible, AWS first with
  Azure a strong second, GitHub Actions / GitLab CI / Jenkins, Prometheus + Grafana + Loki or ELK,
  Vault and pipeline scanning, Bash and Python. Stars marked `JOB` are there specifically because of
  local hiring signal.
- **Five gated skill levels** — a pre-hire ladder (Initiate → Apprentice → Journeyman → Specialist →
  Candidate). Each level unlocks when the previous one's exit project is complete. Inside a level,
  topics run as interleaved threads so you alternate subjects instead of grinding one: IaC weaves
  through CI/CD, and Kubernetes starts while you are still building on AWS.
- **AI as the professor.** Every star builds a full, structured prompt: a build-first teaching
  persona, an AI-leverage module, professional-standards enforcement, cost and safety rules,
  objectives, a hands-on brief, and a definition of done. Copy it, or open Claude/ChatGPT in one click.
- **Portfolio-first.** Eight projects plus a capstone, each specified to ship as a standalone,
  production-grade repository (README, architecture diagram, runbook, tests, CI/CD, clean history).
- **Progress tracking.** Completion, in-progress state, per-star checklists and notes are saved in
  your browser. Export to a file or share a progress link.
- **Design.** A monochrome ink star-chart with an animated starfield. No build step, no dependencies,
  no backend, no tracking. Respects reduced-motion.

## The path

| Level | Constellations | Exit |
|---|---|---|
| Initiate | Launchpad · Git & Engineering Workflow · Linux, Shell & Networking | Project: Ship a Real Server |
| Apprentice | Containers · CI/CD & Delivery · Infrastructure as Code | Project: The Golden Pipeline |
| Journeyman | Cloud (AWS First) · Kubernetes & GitOps | Project: Production Kubernetes Platform |
| Specialist | Observability & SRE · DevSecOps & Secrets · Platform Engineering & AI Ops | Project: Internal Developer Platform |
| Candidate | Capstone & Getting Hired | Capstone + the Malaga job hunt |

## Run locally

It is a static site. Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

**Option A - deploy from a branch (simplest):**

1. Push this repository to GitHub.
2. Settings -> Pages -> Build and deployment -> Source: "Deploy from a branch".
3. Branch: `main`, folder: `/ (root)`. Save.

The included `.nojekyll` file ensures the site is served as-is.

**Option B - GitHub Actions:** the workflow in `.github/workflows/deploy.yml` publishes the site on
every push to `main`. Enable it under Settings -> Pages -> Source: "GitHub Actions".

## Project structure

```
index.html          markup and load order
css/styles.css      design system and layout
js/curriculum.js    curriculum data (phases and stars)
js/template.js      the standard build-first professor prompt template + assembler
js/store.js         progress persistence (localStorage, export/import, link)
js/starfield.js     animated background
js/graph.js         galaxy rendering, pan/zoom, lock/unlock state
js/panel.js         star detail panel
js/app.js           HUD, legend, search, menu, startup
```

## Editing the curriculum

Everything lives in `js/curriculum.js`. A star looks like this:

```js
{ id:"k8s-lab", phase:"k8s", title:"Your First Cluster, Locally", kind:"lab",
  off:[-260,-40], prereq:["aws-core"], est:"2-3 hrs", badges:["market"],
  goal:"...", obj:["..."], ai:{ t:"...", p:"...", v:"..." },
  body:"...", dod:[["...","std"]], res:[["name","docs","https://..."]], iq:["..."] }
```

- `kind` is `orientation`, `lab` (one afternoon), `project` (multi-session, portfolio), or `capstone`.
  Labs get the single-sitting rules in the prompt; projects get the portfolio-repo rules.
- `prereq` drives the whole graph: layout, unlocking, and level gating. A prereq must never point at a
  star in a later phase.
- `badges` are `ai`, `emerging`, `standards`, and `market` (local hiring signal).
- `off` only seeds left-to-right ordering; positions are computed by the layered layout in `graph.js`.

## License

MIT. See [LICENSE](LICENSE).
