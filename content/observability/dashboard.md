### Dashboard

Once an application is instrumented and sending data, its project dashboard fills in automatically, with no queries to write and no dashboards to build. This chapter covers what each view shows, how the views relate to each other, and how the features built on top of the telemetry (release verdicts, the GitHub connection, status pages, alerts, the Slack channel, SLOs, issues, the editor extension, and the agent handoff) fit together. For the full reference, see the [NestJS Observe documentation](https://www.observe.nestjs.com/documentation 'NestJS Observe documentation').

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/dashboard.webp" alt="Project dashboard" /></figure>

> info **Hint** Every view described below can be clicked through in the [live demo](https://www.observe-demo.nestjs.com/dashboard 'NestJS Observe live demo'), which runs the dashboard over a generated dataset from a busy service: realistic request volumes, traces with waterfalls, errors, jobs, and alerts. It needs no account and runs entirely in your browser.

#### How the views nest

Almost every telemetry view belongs to one of three levels, and you move between them by clicking through:

1. **Analytics** - the list view. Every route, job, span, or metric your applications reported in the selected window, aggregated: throughput, latency, failure rate. This is where you notice something.
2. **Operation** - one route (`GET /orders/:id`), one job name, one span name. The same numbers over time, plus the list of individual executions behind them. This is where you confirm the shape of a problem: constant or spiky, everywhere or one release.
3. **Execution** - a single request, a single job run, a single span invocation. Its exact duration, status, user, tags, the error it raised, the waterfall of everything it did, and the logs it wrote. This is where you diagnose.

Aggregates tell you _that_ something is wrong and how much it matters; a single execution tells you _why_. Every view shares one control bar (a time range and an optional application filter), and everything on the page follows it.

#### Telemetry views

| View        | What it shows                                                                                                                                                                                                                                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Requests** | Every HTTP, GraphQL, gRPC, microservice and WebSocket gateway request, broken down by operation. A request detail page compares the call against the route's own baseline ("slower than 95% of calls") and, when the process was struggling, states by how much host pressure slowed this operation.                                          |
| **Services** | Time spent per NestJS **class and method**, split into own time (with everything awaited subtracted out) and total time. Only instrumented classes appear, so a short list means low coverage, not low traffic.                                                                                               |
| **Errors**   | Every unhandled error, grouped by operation, with the failure leading the page: class, message, stack trace, and source code. The **Group into defects** switch collapses occurrences with the same class and stack shape into one fingerprinted group with first/last seen and the release that introduced it. See [Error monitoring](/observability/error-monitoring). |
| **Jobs**     | Background work - queue consumers, cron runs - with queue wait time, attempt number, and failure reason alongside duration and failure rate.                                                                                                                                                                    |
| **Spans**    | Analytics over the custom spans your code creates with [`TracerService.createSpan()`](/observability/manual-instrumentation), across every route that calls them - "how slow is `OrdersService.recalculate` everywhere", rather than "how slow is this one endpoint". The spans the SDK records on its own are read in each execution's waterfall instead. |
| **Traces**   | The waterfall for a trace id, across every service that shares it - see [Distributed tracing](/observability/distributed-tracing).                                                                                                                                                                              |
| **Users**    | Per-user activity when `getUserId` is configured: failure rate per user, calls grouped into the actions they performed, a replay of each action, and the paths between them. A **Group by customer** switch rolls identities up by email domain.                                                                 |
| **Custom**   | Counters, gauges, and summaries reported through [`TracerService`](/observability/manual-instrumentation#custom-metrics), grouped by metric name and labels.                                                                                                                                                             |
| **Releases** | Each `serviceVersion` compared against the one before it - error rate, latency, and throughput side by side - with a verdict on whether the deploy made things worse or changed what the code does. See [Releases and their verdicts](/observability/dashboard#releases-and-their-verdicts). |
| **Logs**     | Everything your services logged (with `forwardLogs` on), correlated to the traces they ran in. On an execution page, each line is placed on the trace's clock next to the span that was in flight.                                                                                                               |
| **Profiler** | CPU, memory, event loop delay and utilization, and garbage collection per application, with per-instance comparison when an application runs on more than one node. Click a spike on the Memory or Event loop delay chart to see which operations ran at that moment, ranked by deviation from their baseline.   |
| **Frontend** | What the browser SDK reports from your web frontend: page views, Web Vitals, and JavaScript errors, with the API calls each page waited on. See [The web frontend](/observability/dashboard#the-web-frontend). |
| **Rules**    | [Production rules](/observability/production-rules): what a request or job may do, checked against every kept trace, with the traces that broke each rule and the release they came from. Paid plans. |

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/services.webp" alt="Services view" /></figure>

#### Queries, outbound calls, and captured requests

In a trace's waterfall, a database query or an outbound HTTP request is a row of its own under the method that made it: an icon, the operation (`SELECT orders`, `POST api.stripe.com`), and the statement or URL beside it, visible without hovering. The row's caret opens the full statement laid out by clause, with its placeholders highlighted and a copy button. Values never appear, because the agent removes them before anything is sent. The spans table beneath lists only your application's methods; the agent's query spans are left out and their time counts as the calling method's own, so the table still answers "which of my methods took the time". The **Services** page follows the same rule: drivers (`pg`, `mysql2`, `mongodb`, `http`) are not listed as classes, and a query's wait counts as the own time of the method that ran it.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/sql.webp" alt="A query opened in the waterfall" /></figure>

When the agent kept a request's own inputs (because it failed, or ran past the [`slowerThanMs`](/observability/sdk#capturing-failed-and-slow-requests) threshold you configured), the request's **Details** card has two extra folded rows, *Request headers* and *Request body*. A request with nothing captured has no such rows.

#### The service map

A project's **Activity → Map** page shows how its applications, queues, and databases talk to each other. Applications and queues run left to right in call order, and the databases and external services each one depends on hang beneath it. A line's thickness and the speed of the traffic along it show volume. Soft red marks an error rate above 1%, full red above 5%, and teal means healthy. Hover over any node to isolate what it touches, and click it for its numbers: for a database, the statements the time went to; for an application, what it calls and what calls it, with a link to its requests.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/map.webp" alt="Service map" /></figure>

The map needs no configuration and collects nothing new. Databases and external hosts come from the agent's [query and outbound-HTTP spans](/observability/sdk#database-queries-and-outbound-http), queues from the jobs an application works, and the dashed lines between applications from executions that share a [trace id](/observability/distributed-tracing). Each application gets one database node per driver, so two services on Postgres usually show as two databases, since nothing on the wire says they share one. An external host, by contrast, is a single node shared by every caller, up to the eight busiest per application.

An application with no lines at all is almost always running an SDK older than `0.3.0`, which does not report queries or outbound calls.

> info **Hint** Links between applications are inferred from the most recent requests rather than counted over the whole window. Read a dashed line as "this calls that", not as an exact total.

#### The web frontend

The backend is half of what a user waits for. The browser SDK, `@nestjs/observe-browser`, reports the other half into the same project, on every plan: each page view with its Web Vitals, the page's `fetch` and XHR calls, and its JavaScript errors, resolved to your source through uploaded source maps. It has adapters for Angular, React, Next.js, and Vue.

<figure><img src="https://www.observe.nestjs.com/docs/frontend/overview.webp" alt="Frontend view" /></figure>

A frontend reports into a **browser application**, created on the project's **Applications** page with the origins its pages are served from. Its public key goes into the bundle. Once page views arrive, they show up across the dashboard:

- **Frontend** shows page views, each Web Vital at p75 with its rating, a 0-100 Performance Score, JavaScript errors per 1,000 page views, crash-free sessions, and the routes most worth fixing.
- **Errors** and **Spans** list the frontend's errors and custom spans beside the backend's, or either source alone.
- **Releases** judges each browser release against the one before it, as it does for a service.
- A **trace** that a page started leads with the page view, and each request to your Nest API sits under the call that made it. See [From the browser](/observability/distributed-tracing#from-the-browser).

Because the page and the API share a trace, three views connect them. A route's drawer follows a slow largest paint into the Nest operation it waited on. The Frontend page ranks the clicks whose API calls cost the backend the most server time. A Nest endpoint's page lists the frontend pages that call it, which is worth reading before you change its controller.

A page view counts as 5 Observability Events, and a JavaScript error or a custom span as 1. The `fetch` and XHR calls inside a page view are free. For setup, sampling, privacy, and source maps, see [Frontend monitoring](https://www.observe.nestjs.com/documentation/frontend 'NestJS Observe frontend monitoring').

#### Releases and their verdicts

The **Releases** view lists every `serviceVersion` your applications reported. Open one and it leads with a **verdict**: whether the deploy made things worse, and whether anything behaves differently since, in one word and one sentence.

- **Regression** - server errors (5xx) rose across the release boundary by more than noise.
- **Changed** - server errors didn't rise, but the release does something new: an error group first seen in it, a route that went quiet, or a change in what the code calls.
- **Clean** - none of that. The sentence says what was compared, so a clean verdict over too little telemetry doesn't read as more than it is.
- **Not enough data** - too few requests either side to judge.

Under the verdict is the evidence it rests on: the error groups first seen in the release, the routes that served steadily before the boundary and nothing after (requests are never sampled, so a route that went quiet really stopped), the outbound hosts, query shapes, and methods only one side of the boundary called, and caveats to read first - sampled spans, or a rolling deploy whose numbers describe a mix of versions.

**What changed in the code** then lists the queries, outbound calls, and methods whose behavior moved by more than noise: **New** or **Gone**, a statement made **44×** more often per request - a new N+1 usually reads exactly like this, long before it moves a p95 - or a method whose own time is **7.6× slower**. A call the release added, or now makes more often, offers **Pin as a rule**, which starts a [production rule](/observability/production-rules) that names the next release to break it. None of this collects anything extra: it reads the same request rows and per-method telemetry as the rest of the dashboard. An agent gets the same verdict over the [MCP server](/observability/mcp-server) with `get_release_verdict`.

#### Pull requests and GitHub

On paid plans, a project's Admin can connect it to GitHub from the project's **Settings**: install the NestJS Observe app, then pick the repositories that hold the project's code. Observe matches a release to its pull requests by commit, so the version an application reports has to be the commit, or end with it: `9fceb02` and `1.42.0+9fceb02` both work, and `1.42.0` alone doesn't. The SDK usually reports the commit on its own - see [Authenticating and identifying the application](/observability/sdk#authenticating-and-identifying-the-application).

The connection does four things:

- **Pull requests in each release.** A release lists the pull requests it shipped, with their numbers, titles, and authors: on the **Releases** page, on an error's panel for the release it was first seen in, on an issue's incident record, and on an alert that started right after a release. The list is every pull request merged into the same branch since the release before. It is a place to start looking, not a verdict on which one caused an error.
- **Fix checks.** Put the address of an error's or an issue's page in a pull request's description, or the issue's key as `Observe: STO-042`. After the change is merged and deployed, Observe comments on the pull request with what production says: **Fixed**, **Not fixed**, or **Not enough data**. It answers **Fixed** once the releases with the change have served enough requests for the error to have happened at least five times at its old rate, and never sooner than 30 minutes after the change went live. It keeps watching for 7 days, and comments again if the error returns.
- **Comments about a bad release.** When a release makes production clearly worse, its pull requests get a comment naming the routes that got worse and by how much, even when they link no error. For a service, that means a route's server errors or average response time at least doubled against the 24 hours before the release, on the release's own requests, and it lasted. A release that does well gets no comment, and you can switch these comments off in the project's settings. The same news can go to the project's [Slack channel](/observability/dashboard#a-projects-slack-channel), which has a switch of its own.
- **What an open pull request changes.** While a pull request is open, a comment says what the methods and routes it changes do in production, so its reviewer knows which lines matter most. This one needs a step in your CI, described below.

<figure><img src="https://www.observe.nestjs.com/docs/github/fixed-comment.webp" alt="A pull request comment saying the error is fixed in production" /></figure>

The comment on an open pull request leads with the share of the project's requests that the changed routes serve. A table then lists each changed method and route, busiest first, with its traffic for each of the last whole days, its response time, and its errors. An [SLO](/observability/dashboard#slos) on a changed route is named too, and comes first, in a warning, when a quarter or less of its error budget is left or its alert is firing. A pull request gets one comment, and new commits update it. When nothing it changes has production data, there is no comment.

<figure><img src="https://www.observe.nestjs.com/docs/github/pull-request-impact-comment.webp" alt="A pull request comment saying what share of production requests the changed routes serve" /></figure>

Your code is read in your own CI, not by Observe, so this comment needs a GitHub Actions workflow. Connect the repository first, then add `.github/workflows/observe.yml`:

```yaml
name: Observe
on: pull_request

permissions:
  contents: read
  id-token: write

concurrency:
  group: observe-{{ '${{' }} github.event.pull_request.number {{ '}}' }}
  cancel-in-progress: true

jobs:
  impact:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 2
      - uses: nestjs/observe-action@v1
```

There is no key to store. With `id-token: write`, GitHub tells Observe which repository and pull request the run belongs to, and it gives no access to your code. The step sends the names of the changed classes and methods, their route paths, and whether each is changed, new, or removed. It sends no code, file names, or commit messages, and it never fails your build.

A change is a method's own code or decorators, or its controller's path. Code that calls a changed method doesn't count, so the comment doesn't list the routes that reach it. When some traces weren't kept, method lines say "at least" and leave out the average, while routes are always counted in full. Pull requests from forks get no comment.

The app asks GitHub for one permission, reading and writing pull requests. Error messages and user data are never posted. On a public repository, a fix check says only the result, and comments about a bad release or about what an open pull request changes aren't posted unless an Admin turns full details on for that repository. See [GitHub](https://www.observe.nestjs.com/documentation/github 'NestJS Observe GitHub documentation') for monorepo folders, what is stored, and what to check when a comment is missing.

#### Status pages

On Pro and above, an application can have a public **status page**: its availability and p95 response time for each day your plan keeps, up to 90, at an address you can hand to the people who use it. On the **Applications** list, click the broadcast icon on the application's row, or choose **Status page** from its menu, and switch it on - Write or Admin access is enough. Withdraw it from the same place; publishing it again brings back the same address. **Show response times** is on by default; with it off, the page shows availability alone.

<figure><img src="https://www.observe.nestjs.com/docs/applications/status-page.webp" alt="Status page" /></figure>

Availability is the share of requests that didn't fail with a server error (5xx); client errors (4xx) don't count against it. A day is **Operational** at 99.5% or more, shows **Elevated errors** from 95%, and **Major errors** below that; a day with fewer than 20 requests shows its figure without a state. The page never shows how much traffic the application gets, and it never calls an application down for something Observe did: a day with no requests recorded says exactly that, and a day when overage collection was paused is marked partially recorded and left out of the figures. The page refreshes every minute and stays out of search engines.

#### Handing a failure to a coding agent

Reading a trace tells you what happened. The next step is always the same: find that code and change it. The **Copy agent prompt** button does that handoff in one click. It copies the entire page as a self-contained markdown prompt, ready to paste into Claude Code, Cursor, or any other tool that has your repository open.

The button appears only where there is something to investigate: a request or job that failed or ran slower than 95% of its peers, or a trace containing an error. The prompt carries the task framing, the operation context, the error with its trimmed stack trace and source lines (paths rewritten relative to your project root, so `src/orders/orders.service.ts:35` rather than `/var/app/current/dist/orders/orders.service.js:35`), how the call compares to the operation's average and p95, the top spans by self time, up to 40 log lines chosen errors-first, and closing instructions asking the agent to explain the root cause from the code and propose a fix as a diff with tests.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/copy-agent-prompt.webp" alt="Copy agent prompt" /></figure>

For an agent that needs to keep asking questions (follow a trace into its logs, check whether an error is still firing), connect it to the [MCP server](/observability/mcp-server) instead.

#### Production numbers in your editor

On paid plans, **NestJS Observe** for VS Code, WebStorm, and IntelliJ IDEA shows the same numbers above the code they describe. A route handler gets a line with its requests an hour, p95, and server errors. A method of a service, a repository, or any other class the SDK instruments gets its calls an hour, average duration, and errors. Hover a method's name for more: p50, client errors, the p95 of the period before, recent errors, and the slowest query. Click a line to open its page in the dashboard.

<figure><img src="https://www.observe.nestjs.com/docs/editor/hover.webp" alt="Requests and p95 above each route in VS Code" /></figure>

In VS Code, install it from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=nestjs.observe 'NestJS Observe for VS Code'), or from a terminal:

```bash
$ code --install-extension nestjs.observe
```

Then open your service's folder and run **NestJS Observe: Sign In** from the Command Palette.

In WebStorm, or IntelliJ IDEA with JavaScript support (2025.3 or newer), install it from [JetBrains Marketplace](https://plugins.jetbrains.com/plugin/37477-nestjs-observe 'NestJS Observe for JetBrains IDEs'), or search for it under **Settings | Plugins | Marketplace**. Open your service's folder, trust the project if the IDE asks, and choose **Tools | NestJS Observe | Sign In**. The hover keeps the documentation the IDE already shows and adds the numbers below it.

<figure><img src="https://www.observe.nestjs.com/docs/editor/webstorm-hover.webp" alt="Requests and p95 above each route in WebStorm, with a hover open on one of them" /></figure>

In either editor, your browser asks you to approve read-only access, and your application is found by name. **Observe** in the status bar switches the time range between 1 hour, 24 hours, and 7 days.

Your code never leaves your machine: no code, file names, folder names, or values are sent. The open file is read locally, and what is sent is the names of its classes, the paths its routes may have, the method you hover with its class and route, and the project, application, and time range you chose. A method with no line has no data in the time range, or its calls weren't recorded, so a missing line never means the method is unused. See [Editor extension](https://www.observe.nestjs.com/documentation/editor 'NestJS Observe editor extension') for everything it sends and for what to check when numbers are missing.

#### Alerts

Alerts notify you when your telemetry crosses a threshold you care about, so you don't find out from a customer. A rule watches one metric from one of these families:

| Family  | Metrics                                         | Scoped to                                           |
| ------- | ----------------------------------------------- | --------------------------------------------------- |
| Request | Error rate, p95 latency, avg latency, throughput | An application, and optionally one route + method   |
| Job     | Job failure rate, job throughput, p95 queue wait | An application, and optionally one job name + queue |
| Absence | Telemetry silence, job silence                  | An application, or one job name + queue             |
| Logs    | Matching log lines                              | A pattern, and optionally levels + logger context   |
| Errors  | New error groups                                | An application, or the whole project                |
| Runtime | Event loop delay, CPU usage, memory usage       | An application (sampled per process)                |
| Custom  | Any custom metric your application reports      | A metric name, and optionally one label             |
| SLO     | SLO burn rate                                   | The SLO itself                                      |
| Production rules | Production rule violations              | One rule, or every rule in a project or application |

**Error rate** counts server errors (5xx) alone. A 4xx is the client's - a crawler's 404, an expired session's 401, a failed validation - so it never trips an error-rate rule, though it still shows on the Requests and Errors views.

Every rule runs in one of two modes: a **fixed threshold** ("error rate above 5%"), or **anomaly detection**, which fires when the metric deviates from its own recent baseline by more than a sensitivity you set. Anomaly mode is often the better choice for runtime metrics: a fixed CPU threshold that's right for one service is wrong for the next, but "unlike its own recent baseline" applies to both.

Two families depend directly on SDK instrumentation:

- **Absence detection.** A **Telemetry silence** rule watches the runtime heartbeat the SDK's `runtimeMetrics` sampler emits even when the application is otherwise idle, and fires once it has been silent longer than a tolerance you set (2 minutes to 7 days). A **Job silence** rule does the same for one named job, e.g., a cron that didn't run. The same mechanism gives you both lightweight uptime monitoring without an external probe and cron monitoring. A scope that has never reported anything doesn't fire: "not yet integrated" isn't "down".
- **Log-pattern alerts** count log lines containing a substring within the window ("alert me when `payment declined` appears more than 10 times in 15 minutes"), and require `forwardLogs` to be on.

A rule can notify through **email**, **Slack** (the [project's channel](/observability/dashboard#a-projects-slack-channel), or an incoming webhook of its own), a generic **webhook**, an **in-app** notification, or by **creating an issue** pre-filled with the rule's severity and scope. Rules can carry a recurring mute schedule for quiet hours, and every state transition (OK → Firing → Resolved) is recorded with per-channel delivery status.

<figure><img src="https://www.observe.nestjs.com/docs/alerts/create-alert.webp" alt="Create alert" /></figure>

**Starter alerts.** A paid plan doesn't start empty. When it begins, and whenever an application is added to a project it pays for, each application gets two rules that email the account's owner and show in-app:

- **Unusual error rate** - an anomaly rule on the error rate over 15 minutes. It never fires on a baseline too thin to judge, and waits for 20 requests and 5 more server errors than the application usually has, so a single failed request isn't an alert.
- **Went quiet** - a telemetry silence rule with a 15-minute tolerance, added once the application has reported around the clock for a week, so a laptop that sleeps overnight doesn't page anyone.

They are ordinary rules: edit their channels or thresholds, switch them off, or delete them. On Free, which has no alert rules, the same two are watched for you: an application that runs around the clock is checked for an unusual error rate and for going quiet, with at most one alert email per account every 30 days.

**New errors.** A *new error groups* rule fires when an error Observe has never seen before appears. It counts unhandled failures only: a group whose first occurrence answered with a 5xx, or failed on an entry point with no HTTP status (an RPC handler, a gateway message). An error your code threw on purpose, such as a `NotFoundException` or a failed validation, still appears in the Errors view but doesn't count as a new bug. Every plan, Free included, also gets a built-in **new-error email** without creating a rule: one email per project listing the new errors, at most six a day. Each person can switch it off under **Settings → New error emails**.

#### A project's Slack channel

On paid plans, a project's Admin can connect it to a Slack channel with **Add to Slack** in the project's **Settings**. You pick the channel on Slack's own page, so there is no webhook address to copy. Four switches choose what gets posted, and all four start on:

| Switch            | When it posts                                                                            | What it says                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Alerts**        | An alert rule of the project fires, and again when it recovers                           | The rule, its severity, the value that crossed the line, and where, with the release that went live in the two hours before, if any  |
| **New errors**    | An error the project hasn't reported before, checked every five minutes                  | The error's type and message, the application, and its version                                                                       |
| **Bad releases**  | A release made production clearly worse, at the earliest half an hour after it went live | Each route that got worse, with its errors or response time before and after, and the release's pull requests if GitHub is connected |
| **Weekly digest** | Monday at 07:00 UTC, if the project had traffic or new issues                            | Requests, error rate, p95 latency, and new issues against the week before, with the slowest operations and your SLOs' error budgets  |

Every message links to the alert, error, release, or project it is about. The channel stays quiet by design: one message lists up to five new errors, a project gets at most six such messages in 24 hours, and an error already covered by a *new error groups* rule that posts to the channel isn't announced twice. A rule with a Slack webhook of its own posts only there, and a muted rule posts nothing.

Some weeks the digest, in Slack and by email, also names one thing **worth fixing**: a route that makes the same database query, or the same outgoing HTTP call, again and again in each request, which is often an N+1. It says how many times the call runs and how much of the request that takes, and links to a request that shows it. The line appears only when the route is busy and at least 80% of the traces checked show the pattern, so most weeks there is none.

A release counts as bad by the rules behind the [comments about a bad release](/observability/dashboard#pull-requests-and-github) on GitHub, but the Slack message doesn't need GitHub. Your application only has to report a version that changes with each deploy, and any text will do: `1.42.0` is fine. A release is judged by its first three hours, or until the next one goes live, and only if the channel was connected before it. A slow dependency or an outage in those hours can look the same, so treat the message as a reason to look.

The app asks Slack for one permission: posting to the channel you pick. It can't read messages, files, or the member list. See [Slack](https://www.observe.nestjs.com/documentation/slack 'NestJS Observe Slack documentation') for changing or disconnecting the channel.

#### SLOs

SLOs turn "error rate above 5%" into "we promised 99.9% and we're spending the budget too fast". They're objectives over telemetry you already collect, so no new instrumentation is required. An SLO is built from three layered concepts:

- **SLI (service level indicator)**: a ratio of good events to total events over a window, measuring availability (requests without an unhandled error), latency (requests under a threshold you set), or job success.
- **Objective**: the SLI plus a target percentage (90-99.999%) over a rolling compliance window of 7, 14, 28, or 30 days.
- **Error budget**: how much room you have to miss the target (`1 − target`), and **burn rate**, how fast that budget is being spent. A burn rate of 1.0 spends it exactly on schedule; 14.4 means a 28-day budget would be gone in about two days.

An SLO can also be declared next to the handler it covers, with [`@Objective()`](/observability/sdk#declaring-objectives-in-code), so it is reviewed and versioned with the route. A burn-rate alert is a regular alert rule pointed at an SLO instead of a raw metric. Typical starting points are a fast-burn rule (1 hour window, 14.4×), a slow-burn rule (6 hours, 6×), and a trickle rule (3 days, 1×). A compliance window can't exceed how long your plan retains telemetry.

#### Issues

Issues are lightweight, project-scoped tracking for the work that comes out of your telemetry, such as a recurring error worth fixing or a latency regression to investigate. Create them by hand from any execution page, promote an error group into one, or let a firing alert open one automatically. An issue links to the request, error, job, or trace it came from, so anyone opening it later has the telemetry in context, not only a description of it.

Every issue linked to telemetry opens with its **incident record**: what it was about (the error class, route, or job, and the alert rule that raised it), when it started and ended, the release it came in with, who it reached - users, and the customer companies behind their email domains - and the release that fixed it, on one timeline. **Copy summary** puts the whole record on your clipboard as plain text, for the postmortem, the status update, or the note to a customer.

<figure><img src="https://www.observe.nestjs.com/docs/issues/incident-record.webp" alt="Incident record" /></figure>

An issue promoted from an error group also answers **Did a release fix this?** Pick a release, and the answer is judged on that release's own requests, on the routes the error failed on, against how often it failed there before: **Fixed**, **Not fixed**, **Too early to tell**, or **Not enough data**. It shows the error groups first seen in the release on the same routes too, because a fix that only moved where the error is thrown gives it a new fingerprint. The counts come from request rows, which are never sampled, so the answer is there as soon as the release has served enough of those routes. An agent asks the same question with `verify_fix`. With [GitHub connected](/observability/dashboard#pull-requests-and-github), a pull request that links the error or the issue gets the answer as a comment once it is merged and deployed.

When you mark an issue resolved and it names something measurable (an operation, an alert rule's scope), the dashboard watches that operation's telemetry against its pre-incident baseline and tells you whether the fix held. It moves the issue to **Verifying**, then either closes it on its own or moves it back to **Open** with the reading that broke it. After 7 days with nothing conclusive - usually too little traffic to judge - it says so with **Unverified**, and you close the issue by hand. If you name the release the fix shipped in (your `serviceVersion`), verification waits until that release shows up in telemetry.

#### A worked path through the dashboard

The views are designed to be used in order. A typical investigation:

1. An alert fires, or the **Requests** chart shows p95 climbing.
2. Sort the route list by duration or failure rate to find which operation moved.
3. Open the operation. Is it constant or spiky? Did it start at a deploy? Check **Releases**, the release's verdict, and the pull requests it shipped.
4. Open a single execution from the tail of the distribution, e.g., one the baseline card calls _slower than 95% of calls_.
5. Read the **waterfall**: which span holds the self time?
6. If it failed, read the **error card** - stack trace and the source lines around the throw.
7. Check the **logs** for that trace, hovering lines to line them up with the spans.
8. **Copy the agent prompt** and hand the whole thing to a coding agent, or open an **issue** linked to the execution so whoever picks it up starts where you stopped.

The same path is available to an agent over the [MCP server](/observability/mcp-server), one tool per step, when you'd rather ask questions than click through views.
