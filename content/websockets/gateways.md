### Gateways

Most of the concepts discussed elsewhere in this documentation, such as dependency injection, decorators, exception filters, pipes, guards, and interceptors, apply equally to gateways. Wherever possible, Nest abstracts implementation details so that the same components can run across HTTP-based platforms, WebSockets, and microservices. This section covers the aspects of Nest that are specific to WebSockets.

> info **Hint** For a complete chat backend with authenticated sockets, rooms and message history, follow [Build a real-time chat backend in Node.js](/tutorials/realtime-chat).

In Nest, a gateway is a class annotated with the `@WebSocketGateway()` decorator. Gateways are platform-agnostic, so they work with any WebSockets library once an adapter exists for it. Nest supports two WebSocket platforms out of the box: [socket.io](https://github.com/socketio/socket.io) and [ws](https://github.com/websockets/ws). Choose the one that best suits your needs. You can also build your own adapter by following the [adapters guide](/websockets/adapter).

<figure><img class="illustrative-image" src="/assets/Gateways_1.png" /></figure>

> info **Hint** Gateways are [providers](/providers): they can inject dependencies through the class constructor, and other classes (providers and controllers) can inject them.

#### Installation

To start building WebSockets-based applications, first install the required package:

```bash
@@filename()
$ npm i --save @nestjs/websockets @nestjs/platform-socket.io
@@switch
$ npm i --save @nestjs/websockets @nestjs/platform-socket.io
```

The command above installs the **socket.io** platform, which Nest uses by default. To use **ws** instead, install `@nestjs/platform-ws` and register `WsAdapter` as described in the [adapters guide](/websockets/adapter#ws-library).

> info **Hint** Unless stated otherwise, the examples in this documentation use socket.io. The table in the next section lists the main differences between the two platforms.

#### Choosing a platform

Gateways, guards, pipes, interceptors, and exception filters work the same way on both platforms, but the wire protocol and some features differ:

<table>
  <tr>
    <th></th>
    <th>socket.io</th>
    <th>ws</th>
  </tr>
  <tr>
    <td>Package</td>
    <td><code>@nestjs/platform-socket.io</code> (default)</td>
    <td><code>@nestjs/platform-ws</code></td>
  </tr>
  <tr>
    <td>Adapter</td>
    <td><code>IoAdapter</code></td>
    <td><code>WsAdapter</code>, registered with <code>app.useWebSocketAdapter()</code></td>
  </tr>
  <tr>
    <td>Namespaces</td>
    <td>Supported</td>
    <td>Not supported (setting <code>namespace</code> throws an error). Use different <code>path</code> values instead</td>
  </tr>
  <tr>
    <td>Acknowledgments</td>
    <td>Supported (acknowledgment callback, <code>@Ack()</code>)</td>
    <td>Not supported</td>
  </tr>
  <tr>
    <td>Message format sent by the client</td>
    <td><code>socket.emit('events', data)</code></td>
    <td>JSON string: <code>{{ '{' }} "event": "events", "data": ... {{ '}' }}</code></td>
  </tr>
  <tr>
    <td>Returning a plain object from a handler (e.g., <code>return data</code>)</td>
    <td>Delivered only as an acknowledgment, so the client receives it only if it passes an acknowledgment callback</td>
    <td>Sent to the client as a JSON message, as is, without an <code>event</code>/<code>data</code> envelope. No acknowledgment callback is needed</td>
  </tr>
  <tr>
    <td>Sending an event from a handler</td>
    <td>Return <code>{{ '{' }} event, data {{ '}' }}</code> (see <a href="/websockets/gateways#multiple-responses">Multiple responses</a>)</td>
    <td>Return <code>{{ '{' }} event, data {{ '}' }}</code></td>
  </tr>
  <tr>
    <td>Errors thrown in a handler</td>
    <td>Emitted as an <code>exception</code> event, which the client must listen for</td>
    <td>Sent as a JSON string: <code>{{ '{' }} "event": "exception", "data": ... {{ '}' }}</code></td>
  </tr>
</table>

#### Overview

By default, each gateway listens on the same port as the **HTTP server**. To use a different port, pass it as the first argument to the decorator, e.g., `@WebSocketGateway(80)`, where `80` is the chosen port number. With socket.io, you can also set the [namespace](https://socket.io/docs/v4/namespaces/) used by the gateway:

```typescript
@WebSocketGateway(80, { namespace: 'events' })
```

> warning **Warning** Gateways are not instantiated until they are referenced in the providers array of an existing module.

The second argument of the `@WebSocketGateway()` decorator passes any supported [server option](https://socket.io/docs/v4/server-options/) to the socket server constructor. If you don't need a custom port, pass the options object as the only argument.

```typescript
@WebSocketGateway(81, { transports: ['websocket'] })
```

The gateway is now listening, but it doesn't subscribe to any incoming messages yet. Let's create a handler that subscribes to `events` messages and responds to the client with the same data.

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(@MessageBody() data: string): string {
  return data;
}
@@switch
@Bind(MessageBody())
@SubscribeMessage('events')
handleEvent(data) {
  return data;
}
```

> info **Hint** The `@SubscribeMessage()` and `@MessageBody()` decorators are imported from the `@nestjs/websockets` package.

> warning **Warning** With socket.io, a plain returned value such as `data` above is delivered to the client only as an **acknowledgment**, so the client receives it only if it passes an acknowledgment callback (see below). To emit a named event back to the client instead, return `{{ '{' }} event, data {{ '}' }}` as described in [Multiple responses](#multiple-responses).
>
> With the built-in `WsAdapter`, returning a plain object sends that object to the client as a JSON message. To include an event name, explicitly return an object such as `{{ '{' }} event: 'reply', data {{ '}' }}`.

Once the gateway is created, register it in a module.

```typescript
@@filename(events.module)
import { Module } from '@nestjs/common';
import { EventsGateway } from './events.gateway.js';

@Module({
  providers: [EventsGateway]
})
export class EventsModule {}
```

You can also pass a property key to the `@MessageBody()` decorator to extract that property from the incoming message body:

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(@MessageBody('id') id: number): number {
  // id === messageBody.id
  return id;
}
@@switch
@Bind(MessageBody('id'))
@SubscribeMessage('events')
handleEvent(id) {
  // id === messageBody.id
  return id;
}
```

If you prefer not to use decorators, the following code is functionally equivalent:

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(client: Socket, data: string): string {
  return data;
}
@@switch
@SubscribeMessage('events')
handleEvent(client, data) {
  return data;
}
```

In the example above, the `handleEvent()` method takes two arguments. The first is a platform-specific [socket instance](https://socket.io/docs/v4/server-api/#socket), and the second is the data received from the client. This approach isn't recommended, because it requires mocking the `socket` instance in each unit test.

When the `events` message is received, the handler sends an acknowledgment with the same data that was sent over the network. You can also emit messages with a library-specific API, e.g., the `client.emit()` method. To access the connected socket instance, use the `@ConnectedSocket()` decorator.

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(
  @MessageBody() data: string,
  @ConnectedSocket() client: Socket,
): string {
  return data;
}
@@switch
@Bind(MessageBody(), ConnectedSocket())
@SubscribeMessage('events')
handleEvent(data, client) {
  return data;
}
```

> info **Hint** The `@ConnectedSocket()` decorator is imported from the `@nestjs/websockets` package.

However, messages you emit directly through the socket bypass interceptors, which only see the handler's return value. If you don't want to respond to the client, omit the `return` statement (or return `null` or `undefined`). Other falsy values, such as `false` or `0`, are still sent as a response.

When a client emits the message as follows, the `handleEvent()` method is executed:

```typescript
socket.emit('events', { name: 'Nest' });
```

To receive the response sent by the handler above, the client must attach a corresponding acknowledgment callback:

```typescript
socket.emit('events', { name: 'Nest' }, (data) => console.log(data));
```

> info **Hint** Acknowledgments are a socket.io feature. Native WebSocket clients, and therefore the `ws` platform, don't support them. Use [multiple responses](#multiple-responses) instead.

Returning a value from a message handler implicitly sends an acknowledgment, but advanced scenarios often require direct control over the acknowledgment callback.

The `@Ack()` parameter decorator (socket.io only) injects the `ack` callback function directly into a message handler. When you use it, Nest doesn't send an acknowledgment based on the return value, so you must call `ack()` yourself. Without the decorator, the callback is passed as the third argument of the method.

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(
  @MessageBody() data: string,
  @Ack() ack: (response: { status: string; data: string }) => void,
) {
  ack({ status: 'received', data });
}
@@switch
@Bind(MessageBody(), Ack())
@SubscribeMessage('events')
handleEvent(data, ack) {
  ack({ status: 'received', data });
}
```

#### Multiple responses

The acknowledgment is dispatched only once, and native WebSocket implementations don't support it. To work around these limitations, return an object with two properties: `event`, the name of the emitted event, and `data`, the payload to forward to the client. This format works on both socket.io and ws.

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
handleEvent(@MessageBody() data: unknown): WsResponse<unknown> {
  const event = 'events';
  return { event, data };
}
@@switch
@Bind(MessageBody())
@SubscribeMessage('events')
handleEvent(data) {
  const event = 'events';
  return { event, data };
}
```

> info **Hint** The `WsResponse` interface is imported from the `@nestjs/websockets` package.

> warning **Warning** If your `data` field relies on `ClassSerializerInterceptor`, return a class instance that implements `WsResponse`, because the interceptor ignores plain JavaScript object responses.

To receive the incoming response(s), the client must add another event listener.

```typescript
// socket.io
socket.on('events', (data) => console.log(data));

// ws (native WebSocket)
socket.addEventListener('message', (message) => {
  const { event, data } = JSON.parse(message.data);
  console.log(event, data);
});
```

#### Asynchronous responses

Message handlers can respond either synchronously or **asynchronously**, so `async` methods are supported. A message handler can also return an `Observable`, in which case each emitted value is sent to the client until the stream completes.

```typescript
@@filename(events.gateway)
@SubscribeMessage('events')
onEvent(@MessageBody() data: unknown): Observable<WsResponse<number>> {
  const event = 'events';
  const response = [1, 2, 3];

  return from(response).pipe(
    map(data => ({ event, data })),
  );
}
@@switch
@Bind(MessageBody())
@SubscribeMessage('events')
onEvent(data) {
  const event = 'events';
  const response = [1, 2, 3];

  return from(response).pipe(
    map(data => ({ event, data })),
  );
}
```

In the example above, the message handler responds **3 times** (once for each item in the array).

#### Lifecycle hooks

Gateways support three lifecycle hooks. Each has a corresponding interface, described in the following table:

<table>
  <tr>
    <td>
      <code>OnGatewayInit</code>
    </td>
    <td>
      Requires the <code>afterInit()</code> method, which receives the library-specific server instance as an argument.
    </td>
  </tr>
  <tr>
    <td>
      <code>OnGatewayConnection</code>
    </td>
    <td>
      Requires the <code>handleConnection()</code> method, which receives the library-specific client socket instance as
      its first argument.
    </td>
  </tr>
  <tr>
    <td>
      <code>OnGatewayDisconnect</code>
    </td>
    <td>
      Requires the <code>handleDisconnect()</code> method, which receives the library-specific client socket instance as
      its first argument.
    </td>
  </tr>
</table>

> info **Hint** Each lifecycle interface is exposed from the `@nestjs/websockets` package.

> warning **Warning** Nest doesn't wait for an async `handleConnection()` to finish before it handles the client's messages, so the hook isn't a gate: messages that arrive before it disconnects the client are still handled. To check each message, bind [guards](/websockets/guards) to the message handlers. To reject a client before any of its messages are handled, use connection-level middleware instead: socket.io's `server.use()` in `afterInit()`, or, with `WsAdapter`, a `verifyClient` function in the `@WebSocketGateway()` options.

> warning **Warning** Nest doesn't wait for an async `afterInit()` either: clients can connect while it is still running. Register connection checks in it synchronously, and do any asynchronous setup they need in `onModuleInit()`, which Nest awaits before it accepts clients. For a request-scoped or transient gateway, `afterInit()` runs before any instance exists, so it can only use its `server` argument: the fields and injected providers of the gateway are `undefined`.

#### Server and Namespace

Occasionally, you may need direct access to the native, **platform-specific** server instance. Nest passes it as an argument to the `afterInit()` method (`OnGatewayInit` interface). Alternatively, use the `@WebSocketServer()` decorator.

```typescript
@WebSocketServer()
server: Server;
```

You can also retrieve the corresponding namespace (socket.io only):

```typescript
@WebSocketGateway({ namespace: 'my-namespace' })
export class EventsGateway {
  @WebSocketServer()
  namespace: Namespace;
}
```

The `@WebSocketServer()` decorator injects a server instance based on the metadata stored by the `@WebSocketGateway()` decorator. If you pass the `namespace` option to `@WebSocketGateway()`, `@WebSocketServer()` injects a `Namespace` instance instead of a `Server` instance.

> warning **Notice** The `@WebSocketServer()` decorator is imported from the `@nestjs/websockets` package.

Nest assigns the server instance to this property once it's ready to use.

<app-banner-enterprise></app-banner-enterprise>

#### Request-scoped gateways

Starting with NestJS v12, gateways support [request-scoped](/fundamentals/injection-scopes) providers. Nest creates a new instance of every request-scoped dependency per connected socket. That instance lives as long as the connection does, so it can safely hold per-connection state.

Inject the socket itself with the `REQUEST` token, the same way you inject the HTTP request into a request-scoped HTTP provider:

```typescript
@@filename(connection-state.service)
import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Socket } from 'socket.io';

@Injectable({ scope: Scope.REQUEST })
export class ConnectionStateService {
  private sequence = 0;

  constructor(@Inject(REQUEST) private readonly client: Socket) {}

  next() {
    return { clientId: this.client.id, sequence: ++this.sequence };
  }
}
```

The gateway then injects it like any other provider:

```typescript
@@filename(events.gateway)
@WebSocketGateway()
export class EventsGateway {
  constructor(private readonly connectionState: ConnectionStateService) {}

  handleConnection(client: Socket) {
    client.emit('connected', this.connectionState.next());
  }

  @SubscribeMessage('state')
  onState() {
    return { event: 'state', data: this.connectionState.next() };
  }
}
```

Because the scope is tied to the connection rather than to a single message, the `sequence` counter above increments across every message received on that socket, while a second client gets its own independent instance. Nest tears the request-scoped instances down when the socket disconnects.

> warning **Notice** As with HTTP, request-scoped providers add per-connection instantiation overhead. Use the default singleton scope unless you need per-connection state.

#### Example

A working example is available in the [02-gateways sample](https://github.com/nestjs/nest/tree/master/sample/02-gateways). For the `ws` platform, see the [16-gateways-ws sample](https://github.com/nestjs/nest/tree/master/sample/16-gateways-ws).