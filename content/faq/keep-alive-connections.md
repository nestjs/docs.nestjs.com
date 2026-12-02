### Keep alive connections

When the application shuts down, Nest closes the HTTP server once the `onModuleDestroy()` and `beforeApplicationShutdown()` hooks have run: it stops accepting new connections, closes idle keep-alive connections, and waits for the requests in flight to finish. Once shutdown starts, responses carry `Connection: close`, so a kept-alive connection closes with its response.

A response that doesn't end on its own, such as a [Server-Sent Events](/http/server-sent-events) stream, keeps `app.close()` waiting until the client disconnects. If you want your application to always exit without waiting for these connections to end, enable the `forceCloseConnections` option when creating your NestJS application. It closes every open connection when the server closes, so requests still in flight fail.

> info **Hint** Most users don't need this option. The typical symptom that you do is an application that doesn't exit when you expect it to, usually with `app.enableShutdownHooks()` enabled, and most often during development when running with `--watch`.

#### Usage

In your `main.ts` file, enable the option when creating your NestJS application:

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    forceCloseConnections: true,
  });
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
```

> info **Note** The Express, Fastify, and Node adapters all implement the `forceCloseConnections` application option. With Fastify, this requires NestJS v12.1 or later. In earlier versions, pass Fastify's own `forceCloseConnections` server option to the `FastifyAdapter` constructor instead.

#### Rejecting requests during shutdown

To return `503 Service Unavailable` for the requests that reach the application while it shuts down, enable the `return503OnClosing` option. From the moment the shutdown starts, before any `onModuleDestroy()` hook is called, these requests get the 503 with a `Connection: close` header, so the client sends its next request on another connection, for example to another instance behind your load balancer. Requests in flight still finish.

```typescript
const app = await NestFactory.create(AppModule, {
  return503OnClosing: true,
});
```

With this option, a connection that had a request in flight stays open after its response, and `app.close()` can wait for it up to the server's `keepAliveTimeout`.
