export interface NavItem {
  title: string;
  path?: string;
  externalUrl?: string;
  icon?: string;
  isNew?: boolean;
  isOpened?: boolean;
  isPending?: boolean;
  children?: NavItem[];
}

/**
 * Ordered chapter tree rendered by the sidebar. It doubles as the reading order
 * used to derive the prev/next links at the bottom of every article, so both stay
 * in sync by construction.
 */
export const NAV_ITEMS: NavItem[] = [
  {
    title: 'Introduction',
    isOpened: false,
    path: '/',
  },
  {
    title: 'Overview',
    isOpened: true,
    children: [
      { title: 'First steps', path: '/first-steps' },
      { title: 'Controllers', path: '/controllers' },
      { title: 'Providers', path: '/providers' },
      { title: 'Modules', path: '/modules' },
      { title: 'Middleware', path: '/middleware' },
      { title: 'Exception filters', path: '/exception-filters' },
      { title: 'Pipes', path: '/pipes' },
      { title: 'Guards', path: '/guards' },
      { title: 'Interceptors', path: '/interceptors' },
      { title: 'Custom decorators', path: '/custom-decorators' },
    ],
  },
  {
    title: 'Fundamentals',
    isOpened: false,
    children: [
      { title: 'Custom providers', path: '/fundamentals/custom-providers' },
      {
        title: 'Asynchronous providers',
        path: '/fundamentals/async-providers',
      },
      {
        title: 'Dynamic modules',
        path: '/fundamentals/dynamic-modules',
      },
      {
        title: 'Injection scopes',
        path: '/fundamentals/injection-scopes',
      },
      {
        title: 'Circular dependency',
        path: '/fundamentals/circular-dependency',
      },
      {
        title: 'Module reference',
        path: '/fundamentals/module-ref',
      },
      {
        title: 'Lazy-loading modules',
        path: '/fundamentals/lazy-loading-modules',
      },
      {
        title: 'Execution context',
        path: '/fundamentals/execution-context',
      },
      {
        title: 'Lifecycle events',
        path: '/fundamentals/lifecycle-events',
      },
      {
        title: 'Discovery service',
        path: '/fundamentals/discovery-service',
      },
      {
        title: 'Platform agnosticism',
        path: '/fundamentals/platform-agnosticism',
      },
      { title: 'Testing', path: '/fundamentals/testing' },
      { title: 'Advanced concepts', path: '/fundamentals/advanced' },
    ],
  },
  {
    title: 'Application',
    isOpened: false,
    children: [
      { title: 'Configuration', path: '/application/configuration' },
      { title: 'Validation', path: '/application/validation' },
      { title: 'Serialization', path: '/application/serialization' },
      { title: 'Logging', path: '/application/logger' },
      { title: 'Events', path: '/application/events' },
      { title: 'Task scheduling', path: '/application/task-scheduling' },
      { title: 'Queues', path: '/application/queues' },
      { title: 'HTTP client', path: '/application/http-client' },
      { title: 'Internationalization', path: '/application/i18n' },
      { title: 'Mail', path: '/application/mail' },
      { title: 'File storage', path: '/application/file-storage' },
    ],
  },
  {
    title: 'Data',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/data/overview' },
      { title: 'TypeORM', path: '/data/typeorm' },
      { title: 'Drizzle', path: '/data/drizzle' },
      { title: 'MongoDB', path: '/data/mongodb' },
      { title: 'Prisma', path: '/data/prisma' },
      { title: 'MikroORM', path: '/data/mikroorm' },
      { title: 'Sequelize', path: '/data/sequelize' },
      { title: 'Caching', path: '/data/caching' },
    ],
  },
  {
    title: 'Security',
    isOpened: false,
    children: [
      { title: 'Authentication', path: '/security/authentication' },
      { title: 'Authorization', path: '/security/authorization' },
      {
        title: 'Encryption and Hashing',
        path: '/security/encryption-and-hashing',
      },
      { title: 'Security headers', path: '/security/helmet' },
      { title: 'CORS', path: '/security/cors' },
      { title: 'CSRF Protection', path: '/security/csrf' },
      { title: 'Rate limiting', path: '/security/rate-limiting' },
    ],
  },
  {
    title: 'HTTP',
    isOpened: false,
    children: [
      { title: 'Versioning', path: '/http/versioning' },
      { title: 'Cookies', path: '/http/cookies' },
      { title: 'Session', path: '/http/session' },
      { title: 'File upload and streaming', path: '/http/file-upload' },
      { title: 'Compression', path: '/http/compression' },
      { title: 'Streaming responses', path: '/http/streaming-responses' },
      { title: 'Server-Sent Events', path: '/http/server-sent-events' },
      { title: 'Model-View-Controller', path: '/http/mvc' },
      { title: 'HTTP adapters', path: '/http/performance' },
      { title: 'Webhooks', path: '/http/webhooks' },
    ],
  },
  {
    title: 'Observability',
    isNew: true,
    isOpened: false,
    children: [
      { title: 'Overview', path: '/observability/overview' },
      { title: 'SDK', path: '/observability/sdk' },
      {
        title: 'Manual instrumentation',
        path: '/observability/manual-instrumentation',
      },
      {
        title: 'Distributed tracing',
        path: '/observability/distributed-tracing',
      },
      {
        title: 'Error monitoring',
        path: '/observability/error-monitoring',
      },
      { title: 'Dashboard', path: '/observability/dashboard' },
      {
        title: 'Production rules',
        path: '/observability/production-rules',
      },
      { title: 'MCP server', path: '/observability/mcp-server' },
      { title: 'OpenTelemetry', path: '/observability/opentelemetry' },
      {
        title: 'Choosing an APM',
        path: '/observability/choosing-an-apm',
      },
    ],
  },
  {
    title: 'Reliability',
    isOpened: false,
    children: [
      { title: 'Resilience', path: '/reliability/resilience' },
      { title: 'Idempotency keys', path: '/reliability/idempotency' },
      { title: 'Transactional outbox', path: '/reliability/outbox' },
      { title: 'Durable workflows', path: '/reliability/workflows' },
      { title: 'Distributed locks', path: '/reliability/locks' },
      { title: 'Health checks', path: '/reliability/terminus' },
    ],
  },
  {
    title: 'Tutorials',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/tutorials/overview' },
      {
        title: 'REST API with JWT authentication',
        path: '/tutorials/rest-api-jwt-authentication',
      },
      { title: 'Google login', path: '/tutorials/google-login' },
      { title: 'MongoDB CRUD API', path: '/tutorials/mongodb-crud-api' },
      { title: 'GraphQL API', path: '/tutorials/graphql-api' },
      { title: 'E-commerce backend', path: '/tutorials/ecommerce-backend' },
      { title: 'Multi-tenant SaaS backend', path: '/tutorials/multi-tenant-saas' },
      { title: 'Project-management API', path: '/tutorials/project-management-api' },
      { title: 'Real-time chat backend', path: '/tutorials/realtime-chat' },
      { title: 'Booking system', path: '/tutorials/booking-system' },
      { title: 'Emails and background jobs', path: '/tutorials/background-jobs' },
      { title: 'File upload service', path: '/tutorials/file-uploads' },
      { title: 'Payments with webhooks', path: '/tutorials/payments-webhooks' },
      { title: 'AI chat backend', path: '/tutorials/ai-chat-backend' },
      { title: 'MCP server', path: '/tutorials/mcp-server' },
      { title: 'Microservices with RabbitMQ', path: '/tutorials/microservices-rabbitmq' },
    ],
  },
  {
    title: 'GraphQL',
    isOpened: false,
    children: [
      { title: 'Quick start', path: '/graphql/quick-start' },
      { title: 'Resolvers', path: '/graphql/resolvers' },
      { title: 'Mutations', path: '/graphql/mutations' },
      { title: 'Subscriptions', path: '/graphql/subscriptions' },
      { title: 'Scalars', path: '/graphql/scalars' },
      { title: 'Directives', path: '/graphql/directives' },
      { title: 'Interfaces', path: '/graphql/interfaces' },
      { title: 'Unions and Enums', path: '/graphql/unions-and-enums' },
      { title: 'Field middleware', path: '/graphql/field-middleware' },
      { title: 'Mapped types', path: '/graphql/mapped-types' },
      { title: 'Plugins', path: '/graphql/plugins' },
      { title: 'Complexity', path: '/graphql/complexity' },
      { title: 'Extensions', path: '/graphql/extensions' },
      { title: 'CLI Plugin', path: '/graphql/cli-plugin' },
      { title: 'Generating SDL', path: '/graphql/generating-sdl' },
      { title: 'Sharing models', path: '/graphql/sharing-models' },
      {
        title: 'Other features',
        path: '/graphql/other-features',
      },
      { title: 'Federation', path: '/graphql/federation' },
    ],
  },
  {
    title: 'WebSockets',
    isOpened: false,
    children: [
      { title: 'Gateways', path: '/websockets/gateways' },
      { title: 'Exception filters', path: '/websockets/exception-filters' },
      { title: 'Pipes', path: '/websockets/pipes' },
      { title: 'Guards', path: '/websockets/guards' },
      { title: 'Interceptors', path: '/websockets/interceptors' },
      { title: 'Adapters', path: '/websockets/adapter' },
    ],
  },
  {
    title: 'MCP',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/mcp/overview' },
      { title: 'Primitives', path: '/mcp/primitives' },
      { title: 'Transports', path: '/mcp/transports' },
      { title: 'Testing', path: '/mcp/testing' },
      { title: 'Migration', path: '/mcp/migration' },
    ],
  },
  {
    title: 'AI',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/ai/overview' },
      { title: 'Models', path: '/ai/models' },
      { title: 'Tools', path: '/ai/tools' },
      { title: 'Agents', path: '/ai/agents' },
      { title: 'Embeddings', path: '/ai/embeddings' },
      { title: 'Testing', path: '/ai/testing' },
    ],
  },
  {
    title: 'Microservices',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/microservices/basics' },
      { title: 'Redis', path: '/microservices/redis' },
      { title: 'MQTT', path: '/microservices/mqtt' },
      { title: 'NATS', path: '/microservices/nats' },
      { title: 'RabbitMQ', path: '/microservices/rabbitmq' },
      { title: 'Kafka', path: '/microservices/kafka' },
      { title: 'gRPC', path: '/microservices/grpc' },
      {
        title: 'Custom transporters',
        path: '/microservices/custom-transport',
      },
      {
        title: 'Exception filters',
        path: '/microservices/exception-filters',
      },
      { title: 'Pipes', path: '/microservices/pipes' },
      {
        title: 'Pre-request hooks',
        path: '/microservices/pre-request-hooks',
      },
      { title: 'Guards', path: '/microservices/guards' },
      { title: 'Interceptors', path: '/microservices/interceptors' },
    ],
  },
  {
    title: 'Deployment',
    path: '/deployment',
  },
  {
    title: 'Standalone apps',
    isOpened: false,
    path: '/standalone-applications',
  },
  {
    title: 'CLI',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/cli/overview' },
      { title: 'Workspaces', path: '/cli/monorepo' },
      { title: 'Libraries', path: '/cli/libraries' },
      { title: 'Usage', path: '/cli/usages' },
      { title: 'Scripts', path: '/cli/scripts' },
    ],
  },
  {
    title: 'OpenAPI',
    isOpened: false,
    children: [
      { title: 'Introduction', path: '/openapi/introduction' },
      {
        title: 'Types and Parameters',
        path: '/openapi/types-and-parameters',
      },
      { title: 'Operations', path: '/openapi/operations' },
      { title: 'Security', path: '/openapi/security' },
      { title: 'Mapped Types', path: '/openapi/mapped-types' },
      { title: 'Decorators', path: '/openapi/decorators' },
      { title: 'CLI Plugin', path: '/openapi/cli-plugin' },
      { title: 'Other features', path: '/openapi/other-features' },
    ],
  },
  {
    title: 'Recipes',
    isOpened: false,
    children: [
      { title: 'REPL', path: '/recipes/repl' },
      { title: 'CRUD generator', path: '/recipes/crud-generator' },
      { title: 'SWC (fast compiler)', path: '/recipes/swc' },
      { title: 'Passport (auth)', path: '/recipes/passport' },
      { title: 'Hot reload', path: '/recipes/hot-reload' },
      { title: 'Router module', path: '/recipes/router-module' },
      { title: 'CQRS', path: '/recipes/cqrs' },
      { title: 'Serve static', path: '/recipes/serve-static' },
      { title: 'Next.js', path: '/recipes/nextjs' },
      { title: 'Supabase', path: '/recipes/supabase' },
      { title: 'Commander', path: '/recipes/nest-commander' },
      { title: 'Async local storage', path: '/recipes/async-local-storage' },
      { title: 'Socket activation', path: '/recipes/socket-activation' },
    ],
  },
  {
    title: 'Coming to Nest',
    isOpened: false,
    children: [
      { title: 'From Express', path: '/migrating/express' },
      { title: 'From Fastify', path: '/migrating/fastify' },
      { title: 'From Spring Boot', path: '/migrating/spring-boot' },
      { title: 'From ASP.NET Core', path: '/migrating/aspnet-core' },
      { title: 'From Django', path: '/migrating/django' },
      { title: 'From FastAPI', path: '/migrating/fastapi' },
      { title: 'From Laravel', path: '/migrating/laravel' },
    ],
  },
  {
    title: 'FAQ',
    isOpened: false,
    children: [
      { title: 'Batteries included', path: '/faq/batteries-included' },
      {
        title: 'Nest vs Fastify, Express and Hono',
        path: '/faq/nest-vs-fastify-express-hono',
      },
      { title: 'Serverless', path: '/faq/serverless' },
      { title: 'Cloudflare Workers', path: '/faq/cloudflare-workers' },
      { title: 'HTTP adapter', path: '/faq/http-adapter' },
      {
        title: 'Keep-Alive connections',
        path: '/faq/keep-alive-connections',
      },
      { title: 'Global path prefix', path: '/faq/global-prefix' },
      { title: 'Raw body', path: '/faq/raw-body' },
      { title: 'Hybrid application', path: '/faq/hybrid-application' },
      { title: 'HTTPS & multiple servers', path: '/faq/multiple-servers' },
      { title: 'Request lifecycle', path: '/faq/request-lifecycle' },
      { title: 'Common errors', path: '/faq/common-errors' },
      { title: 'Version compatibility', path: '/faq/versions' },
      {
        title: 'Examples',
        externalUrl: 'https://github.com/nestjs/nest/tree/master/sample',
      },
    ],
  },
  {
    title: 'Devtools',
    isOpened: false,
    children: [
      { title: 'Overview', path: '/devtools/overview' },
      { title: 'CI/CD integration', path: '/devtools/ci-cd-integration' },
    ],
  },
  {
    title: 'Migration guide',
    isOpened: false,
    path: '/migration-guide',
  },
  {
    title: 'API Reference',
    externalUrl: 'https://api-references-nestjs.netlify.app/',
  },
  {
    title: 'Official courses',
    externalUrl: 'https://courses.nestjs.com/',
  },
  {
    title: 'Discover',
    isOpened: false,
    children: [
      { title: 'Who is using Nest?', path: '/discover/companies' },
      { title: 'Jobs board', externalUrl: 'https://jobs.nestjs.com/' },
    ],
  },
  // {
  //   title: 'T-Shirts and Hoodies',
  //   externalUrl: 'https://nestjs.threadless.com/',
  // },
  {
    title: 'Support us',
    isOpened: false,
    path: '/support',
  },
];
