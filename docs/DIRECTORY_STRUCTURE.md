# SkillSync Project Directory Structure

A clean, modular architecture separating frontend views, PHP backend endpoints, database migrations, automated tests, and documentation.

```
SkillSync/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Automated GitHub Actions Jest & PHP lint pipeline
├── assets/
│   ├── css/
│   │   ├── interface.css          # Unified obsidian/light tokens & shared components
│   │   ├── jobs.css               # Job Explorer layout and card styles
│   │   ├── landing_hero.css       # Homepage hero and sample comparison styles
│   │   ├── motion.css             # Workspace dialog & radial score motion
│   │   ├── utilities.css          # Compiled local Tailwind CSS utilities
│   │   ├── utilities.input.css    # Tailwind CSS source entry
│   │   └── workspace.css          # Workspace console layout styles
│   ├── favicon.svg                # Application SVG icon
│   └── js/
│       ├── discovery.js           # Job Explorer UI controller
│       ├── landing_hero.js        # Homepage sample role picker controller
│       └── modules/               # Focused standalone browser modules
├── backend/                       # Core PHP 8.2 backend service layer
│   ├── api.php                    # ATS resume evaluation proxy
│   ├── authenticity.php           # Resume credibility audit endpoint
│   ├── bootstrap.php              # Security headers, auth verification & rate limiter
│   ├── coverletter.php            # Tailored cover letter generator endpoint
│   ├── interview.php              # Mock interview generator & evaluator endpoint
│   ├── jobs.php                   # Live job aggregation feed endpoint
│   ├── match_engine.php           # Deterministic skill extraction & ATS scoring engine
│   ├── ocr.php                    # Multimodal vision OCR endpoint
│   ├── salary.php                 # Salary benchmarking endpoint
│   ├── scrape.php                 # SSRF-protected job posting web scraper
│   ├── speedrun.php               # Fast-track match endpoint
│   ├── tailor.php                 # Resume bullet improvement endpoint
│   └── vault.php                  # Multi-document vault CRUD endpoint
├── database/                      # Database schemas and seed data
│   ├── schema.sql                 # PostgreSQL tables, indexes, and RLS policies
│   └── seed.sql                   # Sample test records for local database development
├── docs/                          # Technical documentation suite
├── examples/                      # Sample resume & job posting fixtures
├── tests/                         # Automated Jest unit tests & PHP engine checks
├── app.html                       # ATS application workspace console
├── index.html                     # Landing page & sample comparison showcase
├── jobs.html                      # Free Tech Job Discovery explorer
├── config.js                      # Client-side Supabase configuration
├── script.js                      # Main ATS application controller
├── *.php                          # Root-level compatibility forwarders -> backend/*.php
├── schema.sql                     # Root SQL schema copy
├── Dockerfile                     # Container definition with PHP 8.2 & Apache
├── docker-compose.yml             # Multi-container orchestration definition
├── package.json                   # Node.js dependencies, scripts, and metadata
└── README.md                      # Project overview and quickstart instructions
```

## Maintenance Guidelines
- **Adding an API endpoint**: Implement logic in `backend/<endpoint>.php` and create a root forwarder if direct root access is needed.
- **Frontend Utilities**: Add focused helper scripts to `assets/js/modules/` and wire matching unit tests under `tests/`.
- **Database Migrations**: Keep schema changes synchronized between `database/schema.sql` and `schema.sql`.
- **Testing & CSS**: Run `npm run build:css` after editing utility classes and `npm test -- --runInBand` before committing.
