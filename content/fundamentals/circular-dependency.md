### Circular dependency

A circular dependency occurs when two classes depend on each other. For example, class A needs class B, and class B also needs class A. Circular dependencies can arise in Nest between modules and between providers.

Avoid circular dependencies where possible, but you can't always do so. In such cases, Nest lets you resolve circular dependencies between providers in two ways: with **forward referencing**, or by using the **ModuleRef** class to retrieve a provider instance from the DI container. This chapter describes both techniques, as well as how to resolve circular dependencies between modules.

> warning **Warning** A circular dependency can also be caused by using "barrel files" (`index.ts` files) to group imports. Avoid barrel files for module and provider classes. In particular, don't use a barrel file to import files within the same directory as the barrel file, i.e., `cats/cats.controller` should not import `cats` to import the `cats/cats.service` file. For more details, see [this GitHub issue on barrel files and circular dependencies](https://github.com/nestjs/nest/issues/1181#issuecomment-430197191).

#### Forward reference

A **forward reference**, created with the `forwardRef()` utility function, lets Nest reference classes that aren't defined yet. For example, if `CatsService` and `CommonService` depend on each other, both sides of the relationship can use `@Inject()` and the `forwardRef()` utility to resolve the circular dependency. Otherwise, Nest won't instantiate them, because not all of the essential metadata will be available. Here's an example:

```typescript
@@filename(cats.service)
@Injectable()
export class CatsService {
  constructor(
    @Inject(forwardRef(() => CommonService))
    private commonService: WrapperType<CommonService>,
  ) {}
}
@@switch
@Injectable()
@Dependencies(forwardRef(() => CommonService))
export class CatsService {
  constructor(commonService) {
    this.commonService = commonService;
  }
}
```

> info **Hint** The `forwardRef()` function is imported from the `@nestjs/common` package. `WrapperType` is a type you define yourself, as shown below.

That covers one side of the relationship. Now do the same with `CommonService`:

```typescript
@@filename(common.service)
@Injectable()
export class CommonService {
  constructor(
    @Inject(forwardRef(() => CatsService))
    private catsService: WrapperType<CatsService>,
  ) {}
}
@@switch
@Injectable()
@Dependencies(forwardRef(() => CatsService))
export class CommonService {
  constructor(catsService) {
    this.catsService = catsService;
  }
}
```

Define `WrapperType` in its own file, such as `wrapper-type.ts`, and import it with `import type` in both services:

```typescript
@@filename(wrapper-type)
export type WrapperType<T> = T;
```

> warning **Warning** Use `WrapperType` on both sides. Without it, TypeScript records the class itself as the parameter's type while the file loads. In ESM projects (the default), two files that import each other then fail at startup with a `ReferenceError` (e.g., "Cannot access 'CatsService' before initialization"), even though the build and the unit tests can pass.

> warning **Warning** The order of instantiation is indeterminate. Make sure your code does not depend on which constructor is called first. Circular dependencies that depend on providers with `Scope.REQUEST` can lead to undefined dependencies. See [this GitHub issue on request-scoped circular dependencies](https://github.com/nestjs/nest/issues/5778) for more information.

> warning **Warning** A class with a `forwardRef()` constructor dependency isn't injected as the object its constructor ran on. Nest injects a placeholder created before the constructor ran, and copies the properties the constructor set onto it. As a result, the class can't use `#private` fields, and `this` captured in its constructor (for example, in an event listener or a timer) refers to an object the rest of the application never receives. This applies even when `forwardRef()` is only used to work around the order of imports. Circular dependencies come with quirks like this one and are a bad practice in general, so restructure your code to remove the cycle whenever you can.

> warning **Warning** With request-scoped and [durable](/fundamentals/injection-scopes#durable-providers) providers, don't read a class that has a `forwardRef()` dependency in the constructor of a class that injects it. Its own constructor may not have run yet, so a value copied from it there can be `undefined`, and a durable provider keeps that copy for later requests. Read the value when you need it instead.

#### ModuleRef class alternative

An alternative to `forwardRef()` is to refactor your code and use the `ModuleRef` class to retrieve a provider on one side of the (otherwise) circular relationship. Learn more about the `ModuleRef` utility class in the [module reference](/fundamentals/module-ref) chapter.

#### Module forward reference

To resolve circular dependencies between modules, use the same `forwardRef()` utility function on both sides of the module association. For example:

```typescript
@@filename(common.module)
@Module({
  imports: [forwardRef(() => CatsModule)],
})
export class CommonModule {}
```

That covers one side of the relationship. Now do the same with `CatsModule`:

```typescript
@@filename(cats.module)
@Module({
  imports: [forwardRef(() => CommonModule)],
})
export class CatsModule {}
```
