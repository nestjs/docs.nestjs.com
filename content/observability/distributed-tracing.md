### Distributed tracing

A **trace** is everything your applications recorded under a single trace id: the request or job that started it, and every span underneath. Within a single service this is automatic. The SDK generates a trace id when work starts, and every span underneath, including ones you add manually with [`TracerService`](/observability/manual-instrumentation), inherits it.

Across services, it depends on the channel. HTTP calls and queue jobs carry the trace id on their own, and so do the built-in microservice transports on a recent enough `@nestjs/microservices` (12.0.4 for TCP and Redis, 12.3.3 for NATS, Kafka, RabbitMQ, MQTT 5, and gRPC). On earlier versions, the trace id needs forwarding. A single user action that touches more than one service (an API call that fans out to a gRPC service, or a message sent to another application over a microservice transport) shows up as **one trace** in your dashboard only if every service involved uses the same trace id. Otherwise, each service mints its own via `traceIdGenerator`, and the action shows up as several disconnected traces, one per service.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/service-flow.webp" alt="Trace correlation across services" /></figure>

Where forwarding is needed, it is application code, not a dashboard setting, and the pattern is always the same: the caller puts its current trace id on whatever channel the protocol has, and the callee's `traceIdGenerator` reads it back out. This page shows how for each transport.

#### Reading the current trace id

To forward a trace id downstream, a service first reads the one it's currently running under. `TracerService.currentTraceId()` returns it:

```typescript
@@filename(orders.service)
import { Injectable } from '@nestjs/common';
import { TracerService } from '@nestjs/observe';

@Injectable()
export class OrdersService {
  constructor(private readonly tracerService: TracerService) {}

  async report(orderId: string) {
    const traceId = this.tracerService.currentTraceId();
    // ...forward traceId to the next service
  }
}
```

It reads from the same context store as `getAttribute()`/`setAttribute()`, and returns `null` outside a traced context. If your code can run outside a trace, such as a startup hook, check for `null` before setting a header.

#### HTTP to HTTP

HTTP propagation is automatic in both directions. On the way in, the default `traceIdGenerator` adopts a well-formed `x-request-id` header and otherwise mints a time-ordered UUID (v7). On the way out, the SDK adds the current trace id as `x-request-id` to outbound requests that don't already carry one, so a call from one instrumented service to another lands in the same trace with no application code.

Outbound propagation covers `fetch` and `undici`, including the [HTTP client](/application/http-client), on every supported Node version, and clients built on `node:http` (axios, got, `@nestjs/axios`) on Node 22.12 and later, the first release that lets a header be added after the request object is created. To limit which hosts receive the header, or switch it off, see [`outgoing.http.propagateTraceId`](/observability/sdk#database-queries-and-outbound-http).

On an older Node version with an axios-based client, register a request interceptor once to forward the id yourself:

```typescript
@@filename(orders.module)
@Module({
  imports: [HttpModule],
})
export class OrdersModule implements OnModuleInit {
  constructor(
    private readonly httpService: HttpService,
    private readonly tracerService: TracerService,
  ) {}

  onModuleInit() {
    this.httpService.axiosRef.interceptors.request.use((config) => {
      config.headers['x-request-id'] = this.tracerService.currentTraceId();
      return config;
    });
  }
}
```

> info **Hint** Many reverse proxies and load balancers (nginx, Envoy, AWS ALB) can set `x-request-id` on every inbound request. When they do, the trace id in your dashboard matches the request id in your proxy's access logs. With the [`openTelemetry`](/observability/opentelemetry#running-beside-opentelemetry) option on, a W3C `traceparent` takes precedence over an `x-request-id` that names a different trace.

#### OpenTelemetry and W3C Trace Context

Services instrumented with OpenTelemetry pass the trace on in the W3C `traceparent` header rather than in `x-request-id`. With the `openTelemetry` option on, the SDK reads `traceparent` on the way in, and the trace id it names becomes the request's trace id. On the way out, it sends `traceparent` beside `x-request-id`. A Nest service then joins the traces the services around it share, whatever language they're written in. See [Running beside OpenTelemetry](/observability/opentelemetry#running-beside-opentelemetry).

#### From the browser

A trace can also start in the browser. A page running the browser SDK, `@nestjs/observe-browser`, sends its page view's trace id with its calls to your API, in the W3C `traceparent` header with an `observe` member in `tracestate`. From `@nestjs/observe` 0.3.30, the default `traceIdGenerator` reports a request under that trace, ahead of `x-request-id`, so the page view and the Nest requests it caused are one trace. Nothing else sends that member, so an application that never runs the browser SDK names its requests exactly as before.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/browser-trace.webp" alt="A page view's trace, with the Nest request under the call that made it" /></figure>

What it takes depends on where the API is served from:

- **Same origin** - the frontend and the API are served from one origin: nothing to configure.
- **Another origin** - list the API's origin in the browser SDK's `tracePropagationTargets`, and let your API's CORS configuration accept the `traceparent` and `tracestate` request headers.
- **A `traceIdGenerator` of your own** replaces the default, and this adoption with it.

See [Frontend monitoring](https://www.observe.nestjs.com/documentation/frontend#joining-the-trace 'Joining the trace') for the browser side, and [The web frontend](/observability/dashboard#the-web-frontend) for what the dashboard does with the joined trace.

#### gRPC

gRPC has no headers, only metadata. On `@nestjs/microservices` 12.3.3 or later, the trace id travels in it on its own: the SDK adds the current trace id as `x-request-id` metadata to every call made through a `ClientGrpc` registered as a provider (e.g., with `ClientsModule`), and the default `traceIdGenerator` of the gRPC service adopts it, so no application code is needed. Metadata you pass to a call yourself wins: an `x-request-id` in it is the one the service adopts. With the [`openTelemetry`](/observability/opentelemetry#running-beside-opentelemetry) option on, the metadata carries a W3C `traceparent` too, so a gRPC server instrumented with OpenTelemetry, in any language, continues the trace.

On earlier versions, the caller attaches the trace id as metadata, and the gRPC service overrides `traceIdGenerator` to read it back out, since the default generator doesn't read gRPC metadata there:

```typescript
@@filename(caller)
import { Metadata } from '@grpc/grpc-js';

const metadata = new Metadata();
const traceId = this.tracerService.currentTraceId();
if (traceId) {
  metadata.set('x-request-id', traceId);
}
this.heroesService.findOne({ id: 1 }, metadata);
```

```typescript
@@filename(app.module)
import { randomUUID } from 'node:crypto';

// gRPC service - passed to createObserveModule(), not forRoot()
export const { ObserveModule, ObserveInstrument } = createObserveModule({
  traceIdGenerator: (call: any) => {
    const inbound = call.metadata?.get?.('x-request-id')?.[0];
    return typeof inbound === 'string' && inbound.length > 0
      ? inbound
      : randomUUID(); // no id was propagated - this call started its own trace
  },
});
```

See the [gRPC](/microservices/grpc) chapter for how metadata is read and written on both sides of a call.

#### TCP, Redis, NATS, and other microservice transports

Every built-in microservice transport carries the trace id on its own, once both services run a recent enough `@nestjs/microservices`, with `@nestjs/observe` 0.3.0 or later:

| Transport  | From `@nestjs/microservices`               | The trace id travels                 |
| ---------- | ------------------------------------------ | ------------------------------------ |
| TCP, Redis | 12.0.4                                     | inside the packet                    |
| NATS       | 12.3.3                                     | as a message header                  |
| Kafka      | 12.3.3                                     | as a record header                   |
| RabbitMQ   | 12.3.3                                     | in the message's `headers` property  |
| MQTT       | 12.3.3, over MQTT 5 (`protocolVersion: 5`) | as a user property                   |
| gRPC       | 12.3.3                                     | as call metadata (see [gRPC](#grpc)) |

The SDK attaches the current trace id, as `x-request-id`, to every packet sent through a `ClientProxy` registered as a provider (e.g., with `ClientsModule`), and the default `traceIdGenerator` on the receiving side adopts it, so no application code is needed. On the transports that carry it as a header, a header of the same name that your code sets itself, on a record builder or in the client's `headers` or `userProperties` option, wins over the SDK's. Because the id is a plain `x-request-id` header there, a service that isn't written with Nest can read it, or send one to a Nest service. With the [`openTelemetry`](/observability/opentelemetry#running-beside-opentelemetry) option on, a W3C `traceparent` travels beside it the same way, so such a service instrumented with OpenTelemetry, in any language, continues the trace.

On an earlier `@nestjs/microservices`, and over MQTT 3.1.1, which has no user properties, the trace id doesn't travel on its own, and each service starts its own trace. If you can't upgrade, forward the id in a header the transport does carry (`NatsRecordBuilder#setHeaders()`, `RmqRecordBuilder#setOptions({{ '{' }} headers {{ '}' }})`, a Kafka message's `headers`), and override `traceIdGenerator` to read it back from the context the transport hands it:

```typescript
@@filename(app.module)
import { randomUUID } from 'node:crypto';

// receiving service, over NATS
export const { ObserveModule, ObserveInstrument } = createObserveModule({
  traceIdGenerator: (ctx: any) =>
    ctx.getHeaders?.()?.get('x-request-id') || randomUUID(),
});
```

The generator receives the transport's context object, so the same code works for request-response (`send()`) and event-based (`emit()`) messages. A custom transport carries the id like the built-in ones when its client sends a packet's `metadata` along with it, and its context returns that from a `getMetadata()` method: the default generator adopts an `x-request-id` from there.

> warning **Warning** The same `traceIdGenerator` is called with HTTP requests and RPC contexts alike. In a [hybrid application](/faq/hybrid-application) that serves both HTTP and a microservice transport, write the generator defensively: check for `headers` first, then fall back to the transport's context.

#### GraphQL

No extra configuration is needed when the GraphQL server sits behind the same service's HTTP layer. It joins whatever trace the HTTP agent already opened for that request, which may itself have been propagated via `x-request-id` as described above. Only operations with no enclosing HTTP trace, such as a subscription over a raw WebSocket, need separate handling, and there's currently no built-in propagation hook for that case.

#### Queue jobs (BullMQ and Bull)

Queue propagation is automatic. When a job is added from inside a traced operation (a request handler, an RPC handler, another job), the SDK stamps the current trace id onto the job's options, and the processor that picks the job up runs under that id instead of minting its own. The request and every job it enqueued render as one trace, with no application code involved:

```typescript
@@filename(orders.controller)
@Post()
async create(@Body() dto: CreateOrderDto) {
  const order = await this.ordersService.create(dto);
  // The job inherits this request's trace id
  await this.ordersQueue.add('send-confirmation', { orderId: order.id });
  return order;
}
```

This works the same way for `@nestjs/bullmq` and `@nestjs/bull`, for `add()` and `addBulk()`, and whether the worker runs in the same process as the producer or in a separate service: the id travels through Redis with the job. A retried job keeps the id it was enqueued with, so every attempt lands in the same trace.

Two cases deliberately start a trace of their own:

- **Repeatable jobs and `@nestjs/schedule` handlers.** A schedule outlives the operation that registered it, so each firing is its own trace rather than part of an ever-growing trace attached to whichever request set the schedule up.
- **Jobs added outside any traced operation**, e.g., from a bootstrap hook or a plain script. There is no trace to inherit.

> info **Hint** The trace id is stored under the `observeTraceId` job option. To attach a job to a trace the SDK did not see (e.g., one enqueued by a non-Nest producer), set that option yourself when adding the job.

With the [`openTelemetry`](/observability/opentelemetry#running-beside-opentelemetry) option on, from `@nestjs/observe` 0.3.23, a job also carries the W3C trace context it was added in, under the `observeTraceparent` job option, and the processor runs in it. An OpenTelemetry SDK in the process that runs the job then continues the request's trace: the job's spans in your OpenTelemetry backend, and the services the job calls, are in the same trace as the request, as the job is in Observe. With BullMQ's own OpenTelemetry add-on, [`bullmq-otel`](https://www.npmjs.com/package/bullmq-otel), on the queue and the worker, the processor runs in the consumer span the add-on opens, a span of the same trace, and from `@nestjs/observe` 0.3.24 the job's spans nest under it.

> warning **Warning** Trace inheritance for jobs requires `@nestjs/observe` 0.3.0 or later on **both** the service that adds the job and the service that processes it. With an older producer, jobs carry no id and each run opens its own trace, as before.

#### What a trace looks like in the dashboard

Once services agree on a trace id, the trace detail page renders every execution that ran under it, across services, requests, and jobs, as one waterfall: nesting depth as indentation, duration as bar length, and horizontal position as when the span ran. When reading it, keep the following in mind:

- **Self time** is the number that matters. A span's duration minus the time its children account for is the time the span spent in its own code. Ranking by total duration always puts the controller at the top (it contains everything); ranking by self time surfaces the repository call that actually burned the time. Every execution page carries a spans table sorted this way.
- **Overlapping children are flagged.** When a span's children sum to more than the span's own duration, they ran concurrently (`Promise.all`, a parallel fan-out) and the row says so.
- **Failing spans are marked**, and the execution page leads with an error card for the first span that threw - class, message, the trimmed stack trace with the throwing frame marked, and the source lines around it when [`sourceContext`](/observability/sdk#error-source-context) is on.
- **Logs sit on the trace's clock.** With `forwardLogs` enabled, each line is placed at its offset from the start of the trace and labeled with the span that was in flight when it was written; hovering a line marks that instant on the waterfall.

<figure><img src="https://www.observe.nestjs.com/docs/telemetry/traces.webp" alt="Trace waterfall" /></figure>

From any failed or unusually slow execution, the **Copy agent prompt** button packages the whole page (context, error, stack trace with source, top spans by self time, and logs) as a self-contained markdown prompt for a coding agent. See [Dashboard](/observability/dashboard#handing-a-failure-to-a-coding-agent).
