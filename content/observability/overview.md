### Overview

[NestJS Observe](https://www.observe.nestjs.com/ 'NestJS Observe') is the official, auto-instrumented application performance monitoring (APM) and observability platform for NestJS applications. Install the SDK, add an API key, and your application starts streaming requests, background jobs, errors, logs, and traces to your dashboard - no manual span wiring, no collector to run, no schema to design, no dashboards to build by hand.

> info **Hint** This chapter covers how to instrument a NestJS application with the `@nestjs/observe` SDK and what that instrumentation gives you. If you're looking for the dashboard itself, go to [observe.nestjs.com](https://www.observe.nestjs.com/ 'NestJS Observe'), or open the [live demo](https://www.observe-demo.nestjs.com/dashboard 'NestJS Observe live demo') - the full dashboard over a busy service's data, with no signup and nothing to install.

#### How it differs from a generic Node.js APM

Generic Node.js APM agents attach to the HTTP server and the database driver and leave everything in between as a black box. NestJS Observe is built around Nest's own request lifecycle - controllers, guards, interceptors, pipes, resolvers, queue consumers - so telemetry is expressed in the vocabulary you wrote the code in: `OrdersService.recalculate`, not `POST /orders`. That is also why it can show time spent per NestJS **class and method**, not only per route, and why a trace waterfall from an unmodified application already reads like a call graph.

The SDK attaches to the framework through the `instrument` application option of `NestFactory.create()` (available since `@nestjs/core` v11.1.4), so it sees every controller, provider, resolver, and queue consumer as Nest wires them - no process-wide patching, and nothing to import before the rest of your code.

It isn't a replacement for OpenTelemetry: Observe covers the Nest services in your system, whether that's all of your backend or part of it, on its own or beside the OpenTelemetry you already have, and services written in other languages share its traces through OpenTelemetry. See [OpenTelemetry](/observability/opentelemetry#running-beside-opentelemetry).

#### What it offers

Once the SDK is running, every plan - including the free tier - gives you:

- **Request monitoring** for HTTP, GraphQL, gRPC, and `@nestjs/microservices` transports: throughput, latency (average and p95), failure rate per operation, and a detail page for every single execution.
- **Distributed tracing** with a waterfall of every span a request ran, self-time ranking to find where the time actually went, and correlation across services once a trace id is propagated (see [Distributed tracing](/observability/distributed-tracing)).
- **Error monitoring** with the stack trace, the source lines around the failing frame, and server-side grouping of occurrences into defects.
- **Jobs** - queue consumers and cron runs (for example, BullMQ) get the same treatment as requests, plus queue wait time and retry attempts.
- **Services** - a per-class, per-method breakdown of own time vs. total time across your application.
- **Runtime profiling** - CPU, memory, event loop delay and utilization, and garbage collection, sampled from inside the process and compared per instance.
- **Releases** - every request and job records the version that served it, and each release gets a verdict: whether the deploy made things worse, and which queries, outbound calls, and methods behave differently since (see [Releases and their verdicts](/observability/dashboard#releases-and-their-verdicts)).
- **Custom metrics** - counters, gauges, and summaries reported from your own code.
- **Frontend monitoring** - a browser SDK, `@nestjs/observe-browser`, records your web frontend's page views with their Web Vitals, its JavaScript errors, and its calls to your API, and a page view shares one trace with the Nest requests it caused (see [The web frontend](/observability/dashboard#the-web-frontend)).
- **Users** - per-user activity, grouped into the actions they actually performed, when your application reports a user identifier.
- **Issues** - project-scoped tracking for the work your telemetry turns up, with an incident record, a check of whether a release fixed the error, and verification against the pre-incident baseline once you resolve one.
- **Built-in alerts** - an email when an error Observe has never seen appears, and, for an application that runs around the clock, when its error rate turns unusual or it goes quiet.
- **Copy agent prompt** - one click turns a failed request, slow job, or failing trace into a self-contained prompt for a coding agent.

Paid plans add **logs streaming** (correlated to traces, with redaction on by default), **alert rules** (thresholds, anomaly detection, absence detection, Slack/webhook/email channels, and a starter set for every application), **[production rules](/observability/production-rules)** checked against every kept trace, public **[status pages](/observability/dashboard#status-pages)**, a **[Slack channel](/observability/dashboard#a-projects-slack-channel)** per project for alerts, new errors, bad releases, and a weekly digest, a **[GitHub connection](/observability/dashboard#pull-requests-and-github)** that lists the pull requests in each release, tells an open pull request what its changes do in production, and comments again once a fix is live, an **[editor extension](/observability/dashboard#production-numbers-in-your-editor)** that shows production numbers above your methods, team management with an audit log, and an **MCP server** so an MCP-compatible agent can query your telemetry, judge its own deploys, and set up a new service (see [MCP server](/observability/mcp-server)). The higher tiers add **SSO** and **SLOs** with error budgets and burn-rate alerts.

#### How it is organized

NestJS Observe organizes your telemetry in three layers:

- A **team** is a collection of users. Every project belongs to exactly one team, and team membership is how you grant someone access to more than one project at a time. Subscriptions are managed per team.
- A **project** is a collection of applications that ship together, typically one per product or environment (e.g. `storefront-production`, `storefront-staging`). Projects are what alerts, issues, SLOs, and API keys are scoped to.
- An **application** is a single NestJS service - a REST API, a worker, a microservice - instrumented with the SDK and reporting into a project. A project usually has more than one application (a web API and the queue workers behind it, for example), so you can see them as one system while still filtering down to either.

<figure><img src="https://www.observe.nestjs.com/docs/overview/projects.webp" alt="Projects overview" /></figure>

Every project member has one of three access levels - **Read**, **Write**, or **Admin** - controlling whether they can view telemetry, create alert rules, applications, and API keys, or manage members and spend controls.

#### Subscribing

Sign up at [observe.nestjs.com](https://www.observe.nestjs.com/ 'NestJS Observe'). The **Free** plan needs no payment details and already includes error monitoring, distributed tracing, and auto-instrumentation, so you can instrument an application and see real traces before deciding whether you need more.

Usage is metered in **Observability Events (OEs)** - one per request, background job run, error, log entry, or trace span your applications report. Events add up rather than merge: a request that ran through three of your own methods, wrote two log lines, and raised one error is seven events. A page view from the [browser SDK](/observability/dashboard#the-web-frontend) counts as five. The agent's own database-query and outbound-HTTP spans don't count, because they are detail about a method span that is already counted. Your plan sets a monthly allowance of included events, a retention window, and which features are unlocked:

| Plan       | Included events / month | Retention  | Logs & alerts | SSO & SLOs |
| ---------- | ----------------------: | ---------- | ------------- | ---------- |
| Free       |                    300k | 3 days     | ✗             | ✗          |
| Pro        |                     25M | 30 days    | ✓             | ✗          |
| Scale      |                    200M | 90 days    | ✓             | ✓          |
| Enterprise |              Negotiated | Negotiated | ✓             | ✓          |

Free keeps recording requests, jobs, and errors past its allowance, and gives up detail in stages instead:

- **A paced day.** Once your applications send 30,000 events in one UTC day (a tenth of the month's allowance), most trace waterfalls pause until 00:00 UTC, so one noisy day can't spend the month. The spans held back don't count toward the allowance.
- **Reduced ingest, past 300k events.** Charts stay live, but most traces arrive without their spans.
- **Refused, at 600k events.** At twice the allowance, the collector answers new telemetry with a `429` until the next period. It's dropped, not queued.

While a day is paced or ingest is reduced, server errors, failed jobs, and anything slower than 1 second keep their full traces. Pro and Scale allow overage instead of a hard stop, billed per additional million events, so a busy month doesn't mean lost telemetry.

On plans that keep data longer than 7 days, the span tree of an execution that was both fast and successful (under 1 second, no 5xx, no failed job) is dropped after 7 days; slow and failed ones keep their waterfall for the full retention window. The executions themselves, and every percentile, error rate, and SLO, are kept for the whole window. Annual billing is discounted against the monthly price. For current prices, seat counts, and overage rates, see the [pricing page](https://www.observe.nestjs.com/ 'NestJS Observe').

To upgrade, open **Billing → Manage subscription** for the team that owns your projects. From the same area, the **Usage** page tracks your Observability Events against the allowance, broken down by project, and lets you set **quota notifications** (up to five thresholds, e.g. 50%, 80%, 100%) to get an email when usage crosses one.

> info **Hint** Ingestion volume is controllable without a redeploy through per-project **spend controls**: trace-coherent span sampling, a per-minute rate cap, and drop filters for known-noisy traffic like `/health*`. Sampling always keeps server errors and slow traces. The rate cap is a ceiling for runaway volume: a batch refused over it is lost whole, errors included. You can also stop telemetry from being generated at all on the SDK side - see [Ignoring noisy operations](/observability/sdk#ignoring-noisy-operations).

On Pro and Scale, **Billing → Spend controls** also caps what overage can cost. **Spike protection** (on by default on Pro, and for the first month on Scale) pauses overage when usage surges and this month's overage, at today's pace, would come to $50 or more. A **monthly overage budget** pauses it once the month's overage reaches the amount you set; a budget of $0 collects nothing past the included events. While overage is paused, server errors, failed jobs, and runtime and custom metrics keep flowing, unbilled; everything else past the included events is dropped, not billed, until the 1st, or until you resume, change the budget, or upgrade. SDK 0.3.13 and later switch to sending only what a pause keeps while it lasts.

#### First project

The quickest way to a first project starts in your terminal. Run `npx @nestjs/observe link` in your project's directory and approve the code it prints at [observe.nestjs.com/link](https://www.observe.nestjs.com/link 'Link a project to NestJS Observe'), signing up first if you don't have an account. Approving creates the project and the application if you don't have them yet and issues an API key, which the command writes into the project's `.env`. If the application doesn't use the [SDK](/observability/sdk) yet, the command also installs it and wires it in - see [Linking from the terminal](/observability/sdk#linking-from-the-terminal). A project generated by `nest new` with Observe offers this step right after installation.

Starting from the dashboard instead, a new account is offered a short **setup guide** that walks through the real pages - it highlights *Create Project*, then takes you into the new project to add an application and an API key, and finishes on the banner that waits for your first event. The same steps by hand:

1. **Create a project** and give it a name.
2. **Add an application** to it. An application needs nothing beyond a name - the routes it serves, the jobs it processes, and the metrics it reports are all discovered from the telemetry the SDK sends.
3. **Generate an API key** from the project's **API Keys** page. Each key has a name (one for local development, one for CI, one for production) and an optional expiration date. The key pair (`appKey` and `appSecret`) is shown once, at creation, so copy it into your secrets store right away. Keys are scoped to a project: every application whose telemetry should land in that project uses the same key.
4. **Instrument your application** by following the [SDK](/observability/sdk) chapter. Telemetry starts appearing within moments of your application receiving traffic.

> info **Hint** If you're setting up with a coding agent, use the **Copy setup prompt** button in the dialog that shows a new key's secret. It combines the install command, the three code edits, and the credentials into one prompt. An agent connected to the [MCP server](/observability/mcp-server#setting-up-a-service) can create the application and the key itself.

<figure><img src="https://www.observe.nestjs.com/docs/applications/api-keys.webp" alt="API keys" /></figure>

> warning **Warning** Treat `appKey` and `appSecret` like any other credential: read them from environment variables or a secrets manager, never commit them to source control. You can revoke a key from the same page at any time; applications still using it can no longer send telemetry.

#### Performance overhead

The SDK adds very little to a request: about a tenth of a millisecond to the median latency of a typical endpoint, and a few microseconds of CPU per traced call. Spans are recorded on the thread that serves the request; every `flushInterval` that thread serializes the batch, and a worker thread compresses and sends it. Measured in October 2026 against the same Nest 12 application without the SDK, on Express, Node 24 and an Apple M1 Pro:

| Endpoint with                             | 1 traced call   | 9 traced calls | 102 traced calls |
| ----------------------------------------- | --------------- | -------------- | ---------------- |
| Median latency added at 150 requests/s    | +0.10 ms        | +0.09 ms       | +0.45 ms         |
| CPU added per request, process fully busy | +9 µs           | +29 µs         | +115 µs          |
| CPU added at 150 requests/s               | +3.5% of a core | +4% of a core  | +10% of a core   |

The nine calls are a guard, an interceptor, a pipe, a controller, a service and two repositories; the 102 are a service calling another provider in a loop. As a rule of thumb, the CPU cost is about 8 µs per request plus 1-2.5 µs per traced call, and at light load a request that takes 10 ms gets about 1% slower. Memory grows by about 11 MB at boot and 32-64 MB under load, and an idle process spends 0.3-0.6% of one core on the SDK, almost all of it on the worker thread.

For scale, the throughput other Node.js agents lose in third-party benchmarks on near-empty endpoints works out to 45 µs per request for Sentry, 130 µs for Datadog and 200 µs for New Relic ([NodeSource](https://benchmark.nodesource.com/ 'NodeSource Node.js benchmarks')), and 31-77 µs for OpenTelemetry ([Platformatic](https://blog.platformatic.dev/the-hidden-cost-of-context 'The hidden cost of context')). Worked out the same way, the SDK adds 7 µs on the one-call endpoint and 20 µs on the nine-call one. Machines, and what each agent records, differ, so read this as a direction rather than a ranking.

> info **Hint** The benchmark and its full results are in the [SDK repository](https://github.com/nestjs/observe/blob/master/bench/README.md 'NestJS Observe SDK benchmark'). Run `npm run bench` in a clone to reproduce them on your own hardware in about 8 minutes.

#### Where to go next

- [SDK](/observability/sdk) - installation, the three-line quick start, and every configuration option.
- [Manual instrumentation](/observability/manual-instrumentation) - custom spans, handled errors, request-scoped attributes, and custom metrics.
- [Distributed tracing](/observability/distributed-tracing) - propagating a trace id across HTTP, gRPC, microservice transports, and GraphQL.
- [Error monitoring](/observability/error-monitoring) - what gets captured, source context, grouping errors into defects, and getting from an error to a verified fix.
- [Dashboard](/observability/dashboard) - what each view shows once telemetry is flowing, how alerts, SLOs, and issues build on it, and how it reaches Slack, GitHub, and your editor.
- [Production rules](/observability/production-rules) - writing down what a request or job may do, checked on every kept trace.
- [MCP server](/observability/mcp-server) - querying your telemetry from Claude Code, Cursor, VS Code, or your own agent.
