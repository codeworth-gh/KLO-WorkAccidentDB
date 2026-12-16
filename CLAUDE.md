# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Kav LaOved's **Work Accident Database** — a Play Framework 3 (Scala 3, JDK 21, Pekko) web app backed by PostgreSQL via Slick. It has a public site (Hebrew/RTL UI) that shows work accidents, safety warrants, safety-violation sanctions and business entities, plus an authenticated back office (`/bkofc/...`) where staff edit data, import data and generate reports.

## Commands

Use the bundled sbt launcher (`./sbt`, which wraps `sbt-dist/bin/sbt`). A system `sbt` also works.

```bash
./sbt run                 # dev server on http://localhost:9000 (applies evolutions on first request)
./sbt compile
./sbt test                # ScalaTest + scalatestplus-play
./sbt "testOnly controllers.InformationalSpec"
./sbt dist                # production zip in target/universal/, deployed with scripts/
```

The tests in `test/` are plain unit specs (`PlaySpec` with no app). They need no database. Starting the full app in a test (e.g. `GuiceOneAppPerTest`) requires a running Postgres and also starts the scheduled scraping actors.

## Local setup

- PostgreSQL must be running. The DB URL, user and password are set under `slick.dbs.default` in `conf/application.conf`. Several alternative DB names are kept there as comments; switch between them by commenting and uncommenting.
- Schema changes go in Play evolutions: add the next numbered file in `conf/evolutions/default/` (`N.sql` with `-- !Ups` / `-- !Downs`), and update the matching Slick `Table` class in `app/dataaccess/TableClasses.scala`. Many read paths use SQL **views** defined in evolutions (e.g. `injured_worker_summary`), so check the evolutions before changing a query.
- In production, `conf/server.conf` includes `application.conf` and overrides the secret, the allowed hosts and the mailer. `scripts/deploy.sh` carries `server.conf` and `logback.xml` over from the previous deployment. The mailer is mocked in dev (`play.mailer.mock = yes`).
- `var/` (`klo.dataProductFolder`) holds generated downloadable files such as `safetyWarrants.ods`. It is not tracked in git.

## Architecture

The layers are `app/controllers` → `app/dataaccess` (DAOs) → Slick tables → Postgres, and `app/models` holds the domain case classes.

- **Controllers** are split by area. `PublicCtrl` serves the whole public site. `UserCtrl`, `WorkAccidentCtrl`, `BusinessEntityCtrl`, `HelperTableCtrl`, `ReportsCtrl` and `DataImportCtrl` serve the back office. `HomeCtrl` serves the JS reverse routes (`/routes/fe` → `feRoutes`, `/routes/be` → `beRoutes`) and some admin endpoints. All routes are in `conf/routes`.
- **Auth** uses Deadbolt (`app/security`). The logged-in user's id is stored in the session under `DeadboltHandler.USER_ID_SESSION_KEY`. Back-office actions are wrapped in `deadbolt.SubjectPresent()()`. There are no roles; `User.isAdmin` is a plain flag. `LocalAction` restricts an action to loopback requests, and is used for the `/local/api/...` maintenance endpoints (scraping triggers, enrichment).
- **DAOs**: there is one DAO per aggregate (`WorkAccidentDAO`, `SafetyWarrantDAO`, `BusinessEntityDAO`, …). Every Slick table mapping is in `TableClasses.scala`, and row-level DTOs that differ from the models are in `Dtos.scala`. `IdNameDAOs.scala` provides generic CRUD for the small lookup ("helper") tables: regions, industries, citizenships, injury causes and relations to accident.
- **Background work** is done by Pekko actors in `app/actors`, bound by name in `modules/ActorBinder` and scheduled in `modules/TasksModule`, which is eagerly bound and schedules relative to local midnight:
  - `WarrantScrapingActor` and `SafetyViolationSanctionScrapingActor` scrape data.gov.il CKAN `datastore_search` endpoints (configured under `scraper.*`) using `JsonScraper`.
  - `DataProductsActor` regenerates the downloadable ODS files, refreshes the temporal views and builds the **periodical report**, a multi-table ODS built with fastods, requested via `ReportsCtrl`.
  - `ImportDataActor` handles bulk CSV/ODS imports, and `EntityMergeActor` merges duplicate business entities.
  - Long-running jobs report progress through `models.LongRunningProcessMonitor`, which the UI polls by id (e.g. `/bkofc/reports/status/:id`).
- **Views** are Twirl templates. `views/publicside/*` render the public site, `views/backoffice/*` and `views/users/*` the back office, and `views/comps/*` are reusable fragments (`bform/` holds Bootstrap form rows, `svg/` holds icons). `views.Helpers` is auto-imported into every template (see `build.sbt`). The page shells are `views/templates/frontEndBase` and `backEndBase`.
- **Frontend assets**: SCSS in `app/assets/css` is compiled by sbt-sassify, and plain JS in `app/assets/js` calls the backend through `Playjax.js` and the JS reverse routers. Bootstrap 5, jQuery, D3 and SweetAlert come from WebJars.
- **Configuration under `klo.*`** includes the business-entity name stop-words used to match and merge entities, and the sanction hierarchy (a text block where `+` lines are issuing authorities and the lines under them are sanction types).
- User-facing strings are in Hebrew in `conf/messages` (the only language is `en`, but its values are Hebrew). The UI uses feminine-form Hebrew.
