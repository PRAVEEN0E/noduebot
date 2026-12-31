
/**
 * Client
**/

import * as runtime from './runtime/library.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model Student
 * 
 */
export type Student = $Result.DefaultSelection<Prisma.$StudentPayload>
/**
 * Model Subject
 * 
 */
export type Subject = $Result.DefaultSelection<Prisma.$SubjectPayload>
/**
 * Model Attendance
 * 
 */
export type Attendance = $Result.DefaultSelection<Prisma.$AttendancePayload>
/**
 * Model InternalMark
 * 
 */
export type InternalMark = $Result.DefaultSelection<Prisma.$InternalMarkPayload>
/**
 * Model RecommendationLog
 * 
 */
export type RecommendationLog = $Result.DefaultSelection<Prisma.$RecommendationLogPayload>
/**
 * Model MockTest
 * 
 */
export type MockTest = $Result.DefaultSelection<Prisma.$MockTestPayload>
/**
 * Model MockQuestion
 * 
 */
export type MockQuestion = $Result.DefaultSelection<Prisma.$MockQuestionPayload>

/**
 * ##  Prisma Client ʲˢ
 * 
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient()
 * // Fetch zero or more Students
 * const students = await prisma.student.findMany()
 * ```
 *
 * 
 * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   * 
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient()
   * // Fetch zero or more Students
   * const students = await prisma.student.findMany()
   * ```
   *
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client).
   */

  constructor(optionsArg ?: Prisma.Subset<ClientOptions, Prisma.PrismaClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): void;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

  /**
   * Add a middleware
   * @deprecated since 4.16.0. For new code, prefer client extensions instead.
   * @see https://pris.ly/d/extensions
   */
  $use(cb: Prisma.Middleware): void

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/raw-database-access).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/concepts/components/prisma-client/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>


  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb, ExtArgs>

      /**
   * `prisma.student`: Exposes CRUD operations for the **Student** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Students
    * const students = await prisma.student.findMany()
    * ```
    */
  get student(): Prisma.StudentDelegate<ExtArgs>;

  /**
   * `prisma.subject`: Exposes CRUD operations for the **Subject** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Subjects
    * const subjects = await prisma.subject.findMany()
    * ```
    */
  get subject(): Prisma.SubjectDelegate<ExtArgs>;

  /**
   * `prisma.attendance`: Exposes CRUD operations for the **Attendance** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Attendances
    * const attendances = await prisma.attendance.findMany()
    * ```
    */
  get attendance(): Prisma.AttendanceDelegate<ExtArgs>;

  /**
   * `prisma.internalMark`: Exposes CRUD operations for the **InternalMark** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more InternalMarks
    * const internalMarks = await prisma.internalMark.findMany()
    * ```
    */
  get internalMark(): Prisma.InternalMarkDelegate<ExtArgs>;

  /**
   * `prisma.recommendationLog`: Exposes CRUD operations for the **RecommendationLog** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more RecommendationLogs
    * const recommendationLogs = await prisma.recommendationLog.findMany()
    * ```
    */
  get recommendationLog(): Prisma.RecommendationLogDelegate<ExtArgs>;

  /**
   * `prisma.mockTest`: Exposes CRUD operations for the **MockTest** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MockTests
    * const mockTests = await prisma.mockTest.findMany()
    * ```
    */
  get mockTest(): Prisma.MockTestDelegate<ExtArgs>;

  /**
   * `prisma.mockQuestion`: Exposes CRUD operations for the **MockQuestion** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more MockQuestions
    * const mockQuestions = await prisma.mockQuestion.findMany()
    * ```
    */
  get mockQuestion(): Prisma.MockQuestionDelegate<ExtArgs>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError
  export import NotFoundError = runtime.NotFoundError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
   * Metrics 
   */
  export type Metrics = runtime.Metrics
  export type Metric<T> = runtime.Metric<T>
  export type MetricHistogram = runtime.MetricHistogram
  export type MetricHistogramBucket = runtime.MetricHistogramBucket

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 5.22.0
   * Query Engine version: 605197351a3c8bdd595af2d2a9bc3025bca48ea2
   */
  export type PrismaVersion = {
    client: string
  }

  export const prismaVersion: PrismaVersion 

  /**
   * Utility Types
   */


  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    * 
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    * 
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   * 
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      (Without<T, U> & U) | (Without<U, T> & T)
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? K : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    Student: 'Student',
    Subject: 'Subject',
    Attendance: 'Attendance',
    InternalMark: 'InternalMark',
    RecommendationLog: 'RecommendationLog',
    MockTest: 'MockTest',
    MockQuestion: 'MockQuestion'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]


  export type Datasources = {
    db?: Datasource
  }

  interface TypeMapCb extends $Utils.Fn<{extArgs: $Extensions.InternalArgs, clientOptions: PrismaClientOptions }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], this['params']['clientOptions']>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, ClientOptions = {}> = {
    meta: {
      modelProps: "student" | "subject" | "attendance" | "internalMark" | "recommendationLog" | "mockTest" | "mockQuestion"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      Student: {
        payload: Prisma.$StudentPayload<ExtArgs>
        fields: Prisma.StudentFieldRefs
        operations: {
          findUnique: {
            args: Prisma.StudentFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.StudentFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          findFirst: {
            args: Prisma.StudentFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.StudentFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          findMany: {
            args: Prisma.StudentFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>[]
          }
          create: {
            args: Prisma.StudentCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          createMany: {
            args: Prisma.StudentCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.StudentCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>[]
          }
          delete: {
            args: Prisma.StudentDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          update: {
            args: Prisma.StudentUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          deleteMany: {
            args: Prisma.StudentDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.StudentUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.StudentUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$StudentPayload>
          }
          aggregate: {
            args: Prisma.StudentAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateStudent>
          }
          groupBy: {
            args: Prisma.StudentGroupByArgs<ExtArgs>
            result: $Utils.Optional<StudentGroupByOutputType>[]
          }
          count: {
            args: Prisma.StudentCountArgs<ExtArgs>
            result: $Utils.Optional<StudentCountAggregateOutputType> | number
          }
        }
      }
      Subject: {
        payload: Prisma.$SubjectPayload<ExtArgs>
        fields: Prisma.SubjectFieldRefs
        operations: {
          findUnique: {
            args: Prisma.SubjectFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.SubjectFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          findFirst: {
            args: Prisma.SubjectFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.SubjectFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          findMany: {
            args: Prisma.SubjectFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>[]
          }
          create: {
            args: Prisma.SubjectCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          createMany: {
            args: Prisma.SubjectCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.SubjectCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>[]
          }
          delete: {
            args: Prisma.SubjectDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          update: {
            args: Prisma.SubjectUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          deleteMany: {
            args: Prisma.SubjectDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.SubjectUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.SubjectUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$SubjectPayload>
          }
          aggregate: {
            args: Prisma.SubjectAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateSubject>
          }
          groupBy: {
            args: Prisma.SubjectGroupByArgs<ExtArgs>
            result: $Utils.Optional<SubjectGroupByOutputType>[]
          }
          count: {
            args: Prisma.SubjectCountArgs<ExtArgs>
            result: $Utils.Optional<SubjectCountAggregateOutputType> | number
          }
        }
      }
      Attendance: {
        payload: Prisma.$AttendancePayload<ExtArgs>
        fields: Prisma.AttendanceFieldRefs
        operations: {
          findUnique: {
            args: Prisma.AttendanceFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.AttendanceFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          findFirst: {
            args: Prisma.AttendanceFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.AttendanceFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          findMany: {
            args: Prisma.AttendanceFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>[]
          }
          create: {
            args: Prisma.AttendanceCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          createMany: {
            args: Prisma.AttendanceCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.AttendanceCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>[]
          }
          delete: {
            args: Prisma.AttendanceDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          update: {
            args: Prisma.AttendanceUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          deleteMany: {
            args: Prisma.AttendanceDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.AttendanceUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.AttendanceUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$AttendancePayload>
          }
          aggregate: {
            args: Prisma.AttendanceAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateAttendance>
          }
          groupBy: {
            args: Prisma.AttendanceGroupByArgs<ExtArgs>
            result: $Utils.Optional<AttendanceGroupByOutputType>[]
          }
          count: {
            args: Prisma.AttendanceCountArgs<ExtArgs>
            result: $Utils.Optional<AttendanceCountAggregateOutputType> | number
          }
        }
      }
      InternalMark: {
        payload: Prisma.$InternalMarkPayload<ExtArgs>
        fields: Prisma.InternalMarkFieldRefs
        operations: {
          findUnique: {
            args: Prisma.InternalMarkFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.InternalMarkFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          findFirst: {
            args: Prisma.InternalMarkFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.InternalMarkFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          findMany: {
            args: Prisma.InternalMarkFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>[]
          }
          create: {
            args: Prisma.InternalMarkCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          createMany: {
            args: Prisma.InternalMarkCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.InternalMarkCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>[]
          }
          delete: {
            args: Prisma.InternalMarkDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          update: {
            args: Prisma.InternalMarkUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          deleteMany: {
            args: Prisma.InternalMarkDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.InternalMarkUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.InternalMarkUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$InternalMarkPayload>
          }
          aggregate: {
            args: Prisma.InternalMarkAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateInternalMark>
          }
          groupBy: {
            args: Prisma.InternalMarkGroupByArgs<ExtArgs>
            result: $Utils.Optional<InternalMarkGroupByOutputType>[]
          }
          count: {
            args: Prisma.InternalMarkCountArgs<ExtArgs>
            result: $Utils.Optional<InternalMarkCountAggregateOutputType> | number
          }
        }
      }
      RecommendationLog: {
        payload: Prisma.$RecommendationLogPayload<ExtArgs>
        fields: Prisma.RecommendationLogFieldRefs
        operations: {
          findUnique: {
            args: Prisma.RecommendationLogFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.RecommendationLogFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          findFirst: {
            args: Prisma.RecommendationLogFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.RecommendationLogFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          findMany: {
            args: Prisma.RecommendationLogFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>[]
          }
          create: {
            args: Prisma.RecommendationLogCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          createMany: {
            args: Prisma.RecommendationLogCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.RecommendationLogCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>[]
          }
          delete: {
            args: Prisma.RecommendationLogDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          update: {
            args: Prisma.RecommendationLogUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          deleteMany: {
            args: Prisma.RecommendationLogDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.RecommendationLogUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.RecommendationLogUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$RecommendationLogPayload>
          }
          aggregate: {
            args: Prisma.RecommendationLogAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateRecommendationLog>
          }
          groupBy: {
            args: Prisma.RecommendationLogGroupByArgs<ExtArgs>
            result: $Utils.Optional<RecommendationLogGroupByOutputType>[]
          }
          count: {
            args: Prisma.RecommendationLogCountArgs<ExtArgs>
            result: $Utils.Optional<RecommendationLogCountAggregateOutputType> | number
          }
        }
      }
      MockTest: {
        payload: Prisma.$MockTestPayload<ExtArgs>
        fields: Prisma.MockTestFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MockTestFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MockTestFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          findFirst: {
            args: Prisma.MockTestFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MockTestFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          findMany: {
            args: Prisma.MockTestFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>[]
          }
          create: {
            args: Prisma.MockTestCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          createMany: {
            args: Prisma.MockTestCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MockTestCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>[]
          }
          delete: {
            args: Prisma.MockTestDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          update: {
            args: Prisma.MockTestUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          deleteMany: {
            args: Prisma.MockTestDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MockTestUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.MockTestUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockTestPayload>
          }
          aggregate: {
            args: Prisma.MockTestAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMockTest>
          }
          groupBy: {
            args: Prisma.MockTestGroupByArgs<ExtArgs>
            result: $Utils.Optional<MockTestGroupByOutputType>[]
          }
          count: {
            args: Prisma.MockTestCountArgs<ExtArgs>
            result: $Utils.Optional<MockTestCountAggregateOutputType> | number
          }
        }
      }
      MockQuestion: {
        payload: Prisma.$MockQuestionPayload<ExtArgs>
        fields: Prisma.MockQuestionFieldRefs
        operations: {
          findUnique: {
            args: Prisma.MockQuestionFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.MockQuestionFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          findFirst: {
            args: Prisma.MockQuestionFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.MockQuestionFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          findMany: {
            args: Prisma.MockQuestionFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>[]
          }
          create: {
            args: Prisma.MockQuestionCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          createMany: {
            args: Prisma.MockQuestionCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.MockQuestionCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>[]
          }
          delete: {
            args: Prisma.MockQuestionDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          update: {
            args: Prisma.MockQuestionUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          deleteMany: {
            args: Prisma.MockQuestionDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.MockQuestionUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          upsert: {
            args: Prisma.MockQuestionUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$MockQuestionPayload>
          }
          aggregate: {
            args: Prisma.MockQuestionAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateMockQuestion>
          }
          groupBy: {
            args: Prisma.MockQuestionGroupByArgs<ExtArgs>
            result: $Utils.Optional<MockQuestionGroupByOutputType>[]
          }
          count: {
            args: Prisma.MockQuestionCountArgs<ExtArgs>
            result: $Utils.Optional<MockQuestionCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasources?: Datasources
    /**
     * Overwrites the datasource url from your schema.prisma file
     */
    datasourceUrl?: string
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Defaults to stdout
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events
     * log: [
     *   { emit: 'stdout', level: 'query' },
     *   { emit: 'stdout', level: 'info' },
     *   { emit: 'stdout', level: 'warn' }
     *   { emit: 'stdout', level: 'error' }
     * ]
     * ```
     * Read more in our [docs](https://www.prisma.io/docs/reference/tools-and-interfaces/prisma-client/logging#the-log-option).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
  }


  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type GetLogType<T extends LogLevel | LogDefinition> = T extends LogDefinition ? T['emit'] extends 'event' ? T['level'] : never : never
  export type GetEvents<T extends any> = T extends Array<LogLevel | LogDefinition> ?
    GetLogType<T[0]> | GetLogType<T[1]> | GetLogType<T[2]> | GetLogType<T[3]>
    : never

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  /**
   * These options are being passed into the middleware as "params"
   */
  export type MiddlewareParams = {
    model?: ModelName
    action: PrismaAction
    args: any
    dataPath: string[]
    runInTransaction: boolean
  }

  /**
   * The `T` type makes sure, that the `return proceed` is not forgotten in the middleware implementation
   */
  export type Middleware<T = any> = (
    params: MiddlewareParams,
    next: (params: MiddlewareParams) => $Utils.JsPromise<T>,
  ) => $Utils.JsPromise<T>

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type MockTestCountOutputType
   */

  export type MockTestCountOutputType = {
    questions: number
  }

  export type MockTestCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    questions?: boolean | MockTestCountOutputTypeCountQuestionsArgs
  }

  // Custom InputTypes
  /**
   * MockTestCountOutputType without action
   */
  export type MockTestCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTestCountOutputType
     */
    select?: MockTestCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * MockTestCountOutputType without action
   */
  export type MockTestCountOutputTypeCountQuestionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MockQuestionWhereInput
  }


  /**
   * Models
   */

  /**
   * Model Student
   */

  export type AggregateStudent = {
    _count: StudentCountAggregateOutputType | null
    _avg: StudentAvgAggregateOutputType | null
    _sum: StudentSumAggregateOutputType | null
    _min: StudentMinAggregateOutputType | null
    _max: StudentMaxAggregateOutputType | null
  }

  export type StudentAvgAggregateOutputType = {
    semester: number | null
  }

  export type StudentSumAggregateOutputType = {
    semester: number | null
  }

  export type StudentMinAggregateOutputType = {
    id: string | null
    name: string | null
    rollNumber: string | null
    department: string | null
    semester: number | null
    createdAt: Date | null
  }

  export type StudentMaxAggregateOutputType = {
    id: string | null
    name: string | null
    rollNumber: string | null
    department: string | null
    semester: number | null
    createdAt: Date | null
  }

  export type StudentCountAggregateOutputType = {
    id: number
    name: number
    rollNumber: number
    department: number
    semester: number
    createdAt: number
    _all: number
  }


  export type StudentAvgAggregateInputType = {
    semester?: true
  }

  export type StudentSumAggregateInputType = {
    semester?: true
  }

  export type StudentMinAggregateInputType = {
    id?: true
    name?: true
    rollNumber?: true
    department?: true
    semester?: true
    createdAt?: true
  }

  export type StudentMaxAggregateInputType = {
    id?: true
    name?: true
    rollNumber?: true
    department?: true
    semester?: true
    createdAt?: true
  }

  export type StudentCountAggregateInputType = {
    id?: true
    name?: true
    rollNumber?: true
    department?: true
    semester?: true
    createdAt?: true
    _all?: true
  }

  export type StudentAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Student to aggregate.
     */
    where?: StudentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Students to fetch.
     */
    orderBy?: StudentOrderByWithRelationInput | StudentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: StudentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Students from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Students.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Students
    **/
    _count?: true | StudentCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: StudentAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: StudentSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: StudentMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: StudentMaxAggregateInputType
  }

  export type GetStudentAggregateType<T extends StudentAggregateArgs> = {
        [P in keyof T & keyof AggregateStudent]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateStudent[P]>
      : GetScalarType<T[P], AggregateStudent[P]>
  }




  export type StudentGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: StudentWhereInput
    orderBy?: StudentOrderByWithAggregationInput | StudentOrderByWithAggregationInput[]
    by: StudentScalarFieldEnum[] | StudentScalarFieldEnum
    having?: StudentScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: StudentCountAggregateInputType | true
    _avg?: StudentAvgAggregateInputType
    _sum?: StudentSumAggregateInputType
    _min?: StudentMinAggregateInputType
    _max?: StudentMaxAggregateInputType
  }

  export type StudentGroupByOutputType = {
    id: string
    name: string
    rollNumber: string
    department: string
    semester: number
    createdAt: Date
    _count: StudentCountAggregateOutputType | null
    _avg: StudentAvgAggregateOutputType | null
    _sum: StudentSumAggregateOutputType | null
    _min: StudentMinAggregateOutputType | null
    _max: StudentMaxAggregateOutputType | null
  }

  type GetStudentGroupByPayload<T extends StudentGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<StudentGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof StudentGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], StudentGroupByOutputType[P]>
            : GetScalarType<T[P], StudentGroupByOutputType[P]>
        }
      >
    >


  export type StudentSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    rollNumber?: boolean
    department?: boolean
    semester?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["student"]>

  export type StudentSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    rollNumber?: boolean
    department?: boolean
    semester?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["student"]>

  export type StudentSelectScalar = {
    id?: boolean
    name?: boolean
    rollNumber?: boolean
    department?: boolean
    semester?: boolean
    createdAt?: boolean
  }


  export type $StudentPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Student"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      rollNumber: string
      department: string
      semester: number
      createdAt: Date
    }, ExtArgs["result"]["student"]>
    composites: {}
  }

  type StudentGetPayload<S extends boolean | null | undefined | StudentDefaultArgs> = $Result.GetResult<Prisma.$StudentPayload, S>

  type StudentCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<StudentFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: StudentCountAggregateInputType | true
    }

  export interface StudentDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Student'], meta: { name: 'Student' } }
    /**
     * Find zero or one Student that matches the filter.
     * @param {StudentFindUniqueArgs} args - Arguments to find a Student
     * @example
     * // Get one Student
     * const student = await prisma.student.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends StudentFindUniqueArgs>(args: SelectSubset<T, StudentFindUniqueArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Student that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {StudentFindUniqueOrThrowArgs} args - Arguments to find a Student
     * @example
     * // Get one Student
     * const student = await prisma.student.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends StudentFindUniqueOrThrowArgs>(args: SelectSubset<T, StudentFindUniqueOrThrowArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Student that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentFindFirstArgs} args - Arguments to find a Student
     * @example
     * // Get one Student
     * const student = await prisma.student.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends StudentFindFirstArgs>(args?: SelectSubset<T, StudentFindFirstArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Student that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentFindFirstOrThrowArgs} args - Arguments to find a Student
     * @example
     * // Get one Student
     * const student = await prisma.student.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends StudentFindFirstOrThrowArgs>(args?: SelectSubset<T, StudentFindFirstOrThrowArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Students that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Students
     * const students = await prisma.student.findMany()
     * 
     * // Get first 10 Students
     * const students = await prisma.student.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const studentWithIdOnly = await prisma.student.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends StudentFindManyArgs>(args?: SelectSubset<T, StudentFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Student.
     * @param {StudentCreateArgs} args - Arguments to create a Student.
     * @example
     * // Create one Student
     * const Student = await prisma.student.create({
     *   data: {
     *     // ... data to create a Student
     *   }
     * })
     * 
     */
    create<T extends StudentCreateArgs>(args: SelectSubset<T, StudentCreateArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Students.
     * @param {StudentCreateManyArgs} args - Arguments to create many Students.
     * @example
     * // Create many Students
     * const student = await prisma.student.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends StudentCreateManyArgs>(args?: SelectSubset<T, StudentCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Students and returns the data saved in the database.
     * @param {StudentCreateManyAndReturnArgs} args - Arguments to create many Students.
     * @example
     * // Create many Students
     * const student = await prisma.student.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Students and only return the `id`
     * const studentWithIdOnly = await prisma.student.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends StudentCreateManyAndReturnArgs>(args?: SelectSubset<T, StudentCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Student.
     * @param {StudentDeleteArgs} args - Arguments to delete one Student.
     * @example
     * // Delete one Student
     * const Student = await prisma.student.delete({
     *   where: {
     *     // ... filter to delete one Student
     *   }
     * })
     * 
     */
    delete<T extends StudentDeleteArgs>(args: SelectSubset<T, StudentDeleteArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Student.
     * @param {StudentUpdateArgs} args - Arguments to update one Student.
     * @example
     * // Update one Student
     * const student = await prisma.student.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends StudentUpdateArgs>(args: SelectSubset<T, StudentUpdateArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Students.
     * @param {StudentDeleteManyArgs} args - Arguments to filter Students to delete.
     * @example
     * // Delete a few Students
     * const { count } = await prisma.student.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends StudentDeleteManyArgs>(args?: SelectSubset<T, StudentDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Students.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Students
     * const student = await prisma.student.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends StudentUpdateManyArgs>(args: SelectSubset<T, StudentUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Student.
     * @param {StudentUpsertArgs} args - Arguments to update or create a Student.
     * @example
     * // Update or create a Student
     * const student = await prisma.student.upsert({
     *   create: {
     *     // ... data to create a Student
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Student we want to update
     *   }
     * })
     */
    upsert<T extends StudentUpsertArgs>(args: SelectSubset<T, StudentUpsertArgs<ExtArgs>>): Prisma__StudentClient<$Result.GetResult<Prisma.$StudentPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Students.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentCountArgs} args - Arguments to filter Students to count.
     * @example
     * // Count the number of Students
     * const count = await prisma.student.count({
     *   where: {
     *     // ... the filter for the Students we want to count
     *   }
     * })
    **/
    count<T extends StudentCountArgs>(
      args?: Subset<T, StudentCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], StudentCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Student.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends StudentAggregateArgs>(args: Subset<T, StudentAggregateArgs>): Prisma.PrismaPromise<GetStudentAggregateType<T>>

    /**
     * Group by Student.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {StudentGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends StudentGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: StudentGroupByArgs['orderBy'] }
        : { orderBy?: StudentGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, StudentGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetStudentGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Student model
   */
  readonly fields: StudentFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Student.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__StudentClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Student model
   */ 
  interface StudentFieldRefs {
    readonly id: FieldRef<"Student", 'String'>
    readonly name: FieldRef<"Student", 'String'>
    readonly rollNumber: FieldRef<"Student", 'String'>
    readonly department: FieldRef<"Student", 'String'>
    readonly semester: FieldRef<"Student", 'Int'>
    readonly createdAt: FieldRef<"Student", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Student findUnique
   */
  export type StudentFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter, which Student to fetch.
     */
    where: StudentWhereUniqueInput
  }

  /**
   * Student findUniqueOrThrow
   */
  export type StudentFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter, which Student to fetch.
     */
    where: StudentWhereUniqueInput
  }

  /**
   * Student findFirst
   */
  export type StudentFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter, which Student to fetch.
     */
    where?: StudentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Students to fetch.
     */
    orderBy?: StudentOrderByWithRelationInput | StudentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Students.
     */
    cursor?: StudentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Students from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Students.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Students.
     */
    distinct?: StudentScalarFieldEnum | StudentScalarFieldEnum[]
  }

  /**
   * Student findFirstOrThrow
   */
  export type StudentFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter, which Student to fetch.
     */
    where?: StudentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Students to fetch.
     */
    orderBy?: StudentOrderByWithRelationInput | StudentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Students.
     */
    cursor?: StudentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Students from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Students.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Students.
     */
    distinct?: StudentScalarFieldEnum | StudentScalarFieldEnum[]
  }

  /**
   * Student findMany
   */
  export type StudentFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter, which Students to fetch.
     */
    where?: StudentWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Students to fetch.
     */
    orderBy?: StudentOrderByWithRelationInput | StudentOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Students.
     */
    cursor?: StudentWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Students from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Students.
     */
    skip?: number
    distinct?: StudentScalarFieldEnum | StudentScalarFieldEnum[]
  }

  /**
   * Student create
   */
  export type StudentCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * The data needed to create a Student.
     */
    data: XOR<StudentCreateInput, StudentUncheckedCreateInput>
  }

  /**
   * Student createMany
   */
  export type StudentCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Students.
     */
    data: StudentCreateManyInput | StudentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Student createManyAndReturn
   */
  export type StudentCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Students.
     */
    data: StudentCreateManyInput | StudentCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Student update
   */
  export type StudentUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * The data needed to update a Student.
     */
    data: XOR<StudentUpdateInput, StudentUncheckedUpdateInput>
    /**
     * Choose, which Student to update.
     */
    where: StudentWhereUniqueInput
  }

  /**
   * Student updateMany
   */
  export type StudentUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Students.
     */
    data: XOR<StudentUpdateManyMutationInput, StudentUncheckedUpdateManyInput>
    /**
     * Filter which Students to update
     */
    where?: StudentWhereInput
  }

  /**
   * Student upsert
   */
  export type StudentUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * The filter to search for the Student to update in case it exists.
     */
    where: StudentWhereUniqueInput
    /**
     * In case the Student found by the `where` argument doesn't exist, create a new Student with this data.
     */
    create: XOR<StudentCreateInput, StudentUncheckedCreateInput>
    /**
     * In case the Student was found with the provided `where` argument, update it with this data.
     */
    update: XOR<StudentUpdateInput, StudentUncheckedUpdateInput>
  }

  /**
   * Student delete
   */
  export type StudentDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
    /**
     * Filter which Student to delete.
     */
    where: StudentWhereUniqueInput
  }

  /**
   * Student deleteMany
   */
  export type StudentDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Students to delete
     */
    where?: StudentWhereInput
  }

  /**
   * Student without action
   */
  export type StudentDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Student
     */
    select?: StudentSelect<ExtArgs> | null
  }


  /**
   * Model Subject
   */

  export type AggregateSubject = {
    _count: SubjectCountAggregateOutputType | null
    _avg: SubjectAvgAggregateOutputType | null
    _sum: SubjectSumAggregateOutputType | null
    _min: SubjectMinAggregateOutputType | null
    _max: SubjectMaxAggregateOutputType | null
  }

  export type SubjectAvgAggregateOutputType = {
    semester: number | null
  }

  export type SubjectSumAggregateOutputType = {
    semester: number | null
  }

  export type SubjectMinAggregateOutputType = {
    id: string | null
    name: string | null
    code: string | null
    department: string | null
    semester: number | null
  }

  export type SubjectMaxAggregateOutputType = {
    id: string | null
    name: string | null
    code: string | null
    department: string | null
    semester: number | null
  }

  export type SubjectCountAggregateOutputType = {
    id: number
    name: number
    code: number
    department: number
    semester: number
    _all: number
  }


  export type SubjectAvgAggregateInputType = {
    semester?: true
  }

  export type SubjectSumAggregateInputType = {
    semester?: true
  }

  export type SubjectMinAggregateInputType = {
    id?: true
    name?: true
    code?: true
    department?: true
    semester?: true
  }

  export type SubjectMaxAggregateInputType = {
    id?: true
    name?: true
    code?: true
    department?: true
    semester?: true
  }

  export type SubjectCountAggregateInputType = {
    id?: true
    name?: true
    code?: true
    department?: true
    semester?: true
    _all?: true
  }

  export type SubjectAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Subject to aggregate.
     */
    where?: SubjectWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subjects to fetch.
     */
    orderBy?: SubjectOrderByWithRelationInput | SubjectOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: SubjectWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subjects from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subjects.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Subjects
    **/
    _count?: true | SubjectCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: SubjectAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: SubjectSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: SubjectMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: SubjectMaxAggregateInputType
  }

  export type GetSubjectAggregateType<T extends SubjectAggregateArgs> = {
        [P in keyof T & keyof AggregateSubject]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateSubject[P]>
      : GetScalarType<T[P], AggregateSubject[P]>
  }




  export type SubjectGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: SubjectWhereInput
    orderBy?: SubjectOrderByWithAggregationInput | SubjectOrderByWithAggregationInput[]
    by: SubjectScalarFieldEnum[] | SubjectScalarFieldEnum
    having?: SubjectScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: SubjectCountAggregateInputType | true
    _avg?: SubjectAvgAggregateInputType
    _sum?: SubjectSumAggregateInputType
    _min?: SubjectMinAggregateInputType
    _max?: SubjectMaxAggregateInputType
  }

  export type SubjectGroupByOutputType = {
    id: string
    name: string
    code: string
    department: string
    semester: number
    _count: SubjectCountAggregateOutputType | null
    _avg: SubjectAvgAggregateOutputType | null
    _sum: SubjectSumAggregateOutputType | null
    _min: SubjectMinAggregateOutputType | null
    _max: SubjectMaxAggregateOutputType | null
  }

  type GetSubjectGroupByPayload<T extends SubjectGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<SubjectGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof SubjectGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], SubjectGroupByOutputType[P]>
            : GetScalarType<T[P], SubjectGroupByOutputType[P]>
        }
      >
    >


  export type SubjectSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    code?: boolean
    department?: boolean
    semester?: boolean
  }, ExtArgs["result"]["subject"]>

  export type SubjectSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    name?: boolean
    code?: boolean
    department?: boolean
    semester?: boolean
  }, ExtArgs["result"]["subject"]>

  export type SubjectSelectScalar = {
    id?: boolean
    name?: boolean
    code?: boolean
    department?: boolean
    semester?: boolean
  }


  export type $SubjectPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Subject"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      name: string
      code: string
      department: string
      semester: number
    }, ExtArgs["result"]["subject"]>
    composites: {}
  }

  type SubjectGetPayload<S extends boolean | null | undefined | SubjectDefaultArgs> = $Result.GetResult<Prisma.$SubjectPayload, S>

  type SubjectCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<SubjectFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: SubjectCountAggregateInputType | true
    }

  export interface SubjectDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Subject'], meta: { name: 'Subject' } }
    /**
     * Find zero or one Subject that matches the filter.
     * @param {SubjectFindUniqueArgs} args - Arguments to find a Subject
     * @example
     * // Get one Subject
     * const subject = await prisma.subject.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends SubjectFindUniqueArgs>(args: SelectSubset<T, SubjectFindUniqueArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Subject that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {SubjectFindUniqueOrThrowArgs} args - Arguments to find a Subject
     * @example
     * // Get one Subject
     * const subject = await prisma.subject.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends SubjectFindUniqueOrThrowArgs>(args: SelectSubset<T, SubjectFindUniqueOrThrowArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Subject that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectFindFirstArgs} args - Arguments to find a Subject
     * @example
     * // Get one Subject
     * const subject = await prisma.subject.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends SubjectFindFirstArgs>(args?: SelectSubset<T, SubjectFindFirstArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Subject that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectFindFirstOrThrowArgs} args - Arguments to find a Subject
     * @example
     * // Get one Subject
     * const subject = await prisma.subject.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends SubjectFindFirstOrThrowArgs>(args?: SelectSubset<T, SubjectFindFirstOrThrowArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Subjects that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Subjects
     * const subjects = await prisma.subject.findMany()
     * 
     * // Get first 10 Subjects
     * const subjects = await prisma.subject.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const subjectWithIdOnly = await prisma.subject.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends SubjectFindManyArgs>(args?: SelectSubset<T, SubjectFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Subject.
     * @param {SubjectCreateArgs} args - Arguments to create a Subject.
     * @example
     * // Create one Subject
     * const Subject = await prisma.subject.create({
     *   data: {
     *     // ... data to create a Subject
     *   }
     * })
     * 
     */
    create<T extends SubjectCreateArgs>(args: SelectSubset<T, SubjectCreateArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Subjects.
     * @param {SubjectCreateManyArgs} args - Arguments to create many Subjects.
     * @example
     * // Create many Subjects
     * const subject = await prisma.subject.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends SubjectCreateManyArgs>(args?: SelectSubset<T, SubjectCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Subjects and returns the data saved in the database.
     * @param {SubjectCreateManyAndReturnArgs} args - Arguments to create many Subjects.
     * @example
     * // Create many Subjects
     * const subject = await prisma.subject.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Subjects and only return the `id`
     * const subjectWithIdOnly = await prisma.subject.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends SubjectCreateManyAndReturnArgs>(args?: SelectSubset<T, SubjectCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Subject.
     * @param {SubjectDeleteArgs} args - Arguments to delete one Subject.
     * @example
     * // Delete one Subject
     * const Subject = await prisma.subject.delete({
     *   where: {
     *     // ... filter to delete one Subject
     *   }
     * })
     * 
     */
    delete<T extends SubjectDeleteArgs>(args: SelectSubset<T, SubjectDeleteArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Subject.
     * @param {SubjectUpdateArgs} args - Arguments to update one Subject.
     * @example
     * // Update one Subject
     * const subject = await prisma.subject.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends SubjectUpdateArgs>(args: SelectSubset<T, SubjectUpdateArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Subjects.
     * @param {SubjectDeleteManyArgs} args - Arguments to filter Subjects to delete.
     * @example
     * // Delete a few Subjects
     * const { count } = await prisma.subject.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends SubjectDeleteManyArgs>(args?: SelectSubset<T, SubjectDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Subjects.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Subjects
     * const subject = await prisma.subject.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends SubjectUpdateManyArgs>(args: SelectSubset<T, SubjectUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Subject.
     * @param {SubjectUpsertArgs} args - Arguments to update or create a Subject.
     * @example
     * // Update or create a Subject
     * const subject = await prisma.subject.upsert({
     *   create: {
     *     // ... data to create a Subject
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Subject we want to update
     *   }
     * })
     */
    upsert<T extends SubjectUpsertArgs>(args: SelectSubset<T, SubjectUpsertArgs<ExtArgs>>): Prisma__SubjectClient<$Result.GetResult<Prisma.$SubjectPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Subjects.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectCountArgs} args - Arguments to filter Subjects to count.
     * @example
     * // Count the number of Subjects
     * const count = await prisma.subject.count({
     *   where: {
     *     // ... the filter for the Subjects we want to count
     *   }
     * })
    **/
    count<T extends SubjectCountArgs>(
      args?: Subset<T, SubjectCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], SubjectCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Subject.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends SubjectAggregateArgs>(args: Subset<T, SubjectAggregateArgs>): Prisma.PrismaPromise<GetSubjectAggregateType<T>>

    /**
     * Group by Subject.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {SubjectGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends SubjectGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: SubjectGroupByArgs['orderBy'] }
        : { orderBy?: SubjectGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, SubjectGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetSubjectGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Subject model
   */
  readonly fields: SubjectFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Subject.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__SubjectClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Subject model
   */ 
  interface SubjectFieldRefs {
    readonly id: FieldRef<"Subject", 'String'>
    readonly name: FieldRef<"Subject", 'String'>
    readonly code: FieldRef<"Subject", 'String'>
    readonly department: FieldRef<"Subject", 'String'>
    readonly semester: FieldRef<"Subject", 'Int'>
  }
    

  // Custom InputTypes
  /**
   * Subject findUnique
   */
  export type SubjectFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter, which Subject to fetch.
     */
    where: SubjectWhereUniqueInput
  }

  /**
   * Subject findUniqueOrThrow
   */
  export type SubjectFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter, which Subject to fetch.
     */
    where: SubjectWhereUniqueInput
  }

  /**
   * Subject findFirst
   */
  export type SubjectFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter, which Subject to fetch.
     */
    where?: SubjectWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subjects to fetch.
     */
    orderBy?: SubjectOrderByWithRelationInput | SubjectOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Subjects.
     */
    cursor?: SubjectWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subjects from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subjects.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Subjects.
     */
    distinct?: SubjectScalarFieldEnum | SubjectScalarFieldEnum[]
  }

  /**
   * Subject findFirstOrThrow
   */
  export type SubjectFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter, which Subject to fetch.
     */
    where?: SubjectWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subjects to fetch.
     */
    orderBy?: SubjectOrderByWithRelationInput | SubjectOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Subjects.
     */
    cursor?: SubjectWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subjects from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subjects.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Subjects.
     */
    distinct?: SubjectScalarFieldEnum | SubjectScalarFieldEnum[]
  }

  /**
   * Subject findMany
   */
  export type SubjectFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter, which Subjects to fetch.
     */
    where?: SubjectWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Subjects to fetch.
     */
    orderBy?: SubjectOrderByWithRelationInput | SubjectOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Subjects.
     */
    cursor?: SubjectWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Subjects from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Subjects.
     */
    skip?: number
    distinct?: SubjectScalarFieldEnum | SubjectScalarFieldEnum[]
  }

  /**
   * Subject create
   */
  export type SubjectCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * The data needed to create a Subject.
     */
    data: XOR<SubjectCreateInput, SubjectUncheckedCreateInput>
  }

  /**
   * Subject createMany
   */
  export type SubjectCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Subjects.
     */
    data: SubjectCreateManyInput | SubjectCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Subject createManyAndReturn
   */
  export type SubjectCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Subjects.
     */
    data: SubjectCreateManyInput | SubjectCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Subject update
   */
  export type SubjectUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * The data needed to update a Subject.
     */
    data: XOR<SubjectUpdateInput, SubjectUncheckedUpdateInput>
    /**
     * Choose, which Subject to update.
     */
    where: SubjectWhereUniqueInput
  }

  /**
   * Subject updateMany
   */
  export type SubjectUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Subjects.
     */
    data: XOR<SubjectUpdateManyMutationInput, SubjectUncheckedUpdateManyInput>
    /**
     * Filter which Subjects to update
     */
    where?: SubjectWhereInput
  }

  /**
   * Subject upsert
   */
  export type SubjectUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * The filter to search for the Subject to update in case it exists.
     */
    where: SubjectWhereUniqueInput
    /**
     * In case the Subject found by the `where` argument doesn't exist, create a new Subject with this data.
     */
    create: XOR<SubjectCreateInput, SubjectUncheckedCreateInput>
    /**
     * In case the Subject was found with the provided `where` argument, update it with this data.
     */
    update: XOR<SubjectUpdateInput, SubjectUncheckedUpdateInput>
  }

  /**
   * Subject delete
   */
  export type SubjectDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
    /**
     * Filter which Subject to delete.
     */
    where: SubjectWhereUniqueInput
  }

  /**
   * Subject deleteMany
   */
  export type SubjectDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Subjects to delete
     */
    where?: SubjectWhereInput
  }

  /**
   * Subject without action
   */
  export type SubjectDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Subject
     */
    select?: SubjectSelect<ExtArgs> | null
  }


  /**
   * Model Attendance
   */

  export type AggregateAttendance = {
    _count: AttendanceCountAggregateOutputType | null
    _avg: AttendanceAvgAggregateOutputType | null
    _sum: AttendanceSumAggregateOutputType | null
    _min: AttendanceMinAggregateOutputType | null
    _max: AttendanceMaxAggregateOutputType | null
  }

  export type AttendanceAvgAggregateOutputType = {
    percentage: number | null
  }

  export type AttendanceSumAggregateOutputType = {
    percentage: number | null
  }

  export type AttendanceMinAggregateOutputType = {
    id: string | null
    studentId: string | null
    subjectId: string | null
    percentage: number | null
    updatedAt: Date | null
  }

  export type AttendanceMaxAggregateOutputType = {
    id: string | null
    studentId: string | null
    subjectId: string | null
    percentage: number | null
    updatedAt: Date | null
  }

  export type AttendanceCountAggregateOutputType = {
    id: number
    studentId: number
    subjectId: number
    percentage: number
    updatedAt: number
    _all: number
  }


  export type AttendanceAvgAggregateInputType = {
    percentage?: true
  }

  export type AttendanceSumAggregateInputType = {
    percentage?: true
  }

  export type AttendanceMinAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    percentage?: true
    updatedAt?: true
  }

  export type AttendanceMaxAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    percentage?: true
    updatedAt?: true
  }

  export type AttendanceCountAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    percentage?: true
    updatedAt?: true
    _all?: true
  }

  export type AttendanceAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Attendance to aggregate.
     */
    where?: AttendanceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Attendances to fetch.
     */
    orderBy?: AttendanceOrderByWithRelationInput | AttendanceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: AttendanceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Attendances from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Attendances.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Attendances
    **/
    _count?: true | AttendanceCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: AttendanceAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: AttendanceSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: AttendanceMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: AttendanceMaxAggregateInputType
  }

  export type GetAttendanceAggregateType<T extends AttendanceAggregateArgs> = {
        [P in keyof T & keyof AggregateAttendance]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateAttendance[P]>
      : GetScalarType<T[P], AggregateAttendance[P]>
  }




  export type AttendanceGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: AttendanceWhereInput
    orderBy?: AttendanceOrderByWithAggregationInput | AttendanceOrderByWithAggregationInput[]
    by: AttendanceScalarFieldEnum[] | AttendanceScalarFieldEnum
    having?: AttendanceScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: AttendanceCountAggregateInputType | true
    _avg?: AttendanceAvgAggregateInputType
    _sum?: AttendanceSumAggregateInputType
    _min?: AttendanceMinAggregateInputType
    _max?: AttendanceMaxAggregateInputType
  }

  export type AttendanceGroupByOutputType = {
    id: string
    studentId: string
    subjectId: string
    percentage: number
    updatedAt: Date
    _count: AttendanceCountAggregateOutputType | null
    _avg: AttendanceAvgAggregateOutputType | null
    _sum: AttendanceSumAggregateOutputType | null
    _min: AttendanceMinAggregateOutputType | null
    _max: AttendanceMaxAggregateOutputType | null
  }

  type GetAttendanceGroupByPayload<T extends AttendanceGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<AttendanceGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof AttendanceGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], AttendanceGroupByOutputType[P]>
            : GetScalarType<T[P], AttendanceGroupByOutputType[P]>
        }
      >
    >


  export type AttendanceSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    percentage?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["attendance"]>

  export type AttendanceSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    percentage?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["attendance"]>

  export type AttendanceSelectScalar = {
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    percentage?: boolean
    updatedAt?: boolean
  }


  export type $AttendancePayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Attendance"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      studentId: string
      subjectId: string
      percentage: number
      updatedAt: Date
    }, ExtArgs["result"]["attendance"]>
    composites: {}
  }

  type AttendanceGetPayload<S extends boolean | null | undefined | AttendanceDefaultArgs> = $Result.GetResult<Prisma.$AttendancePayload, S>

  type AttendanceCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<AttendanceFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: AttendanceCountAggregateInputType | true
    }

  export interface AttendanceDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Attendance'], meta: { name: 'Attendance' } }
    /**
     * Find zero or one Attendance that matches the filter.
     * @param {AttendanceFindUniqueArgs} args - Arguments to find a Attendance
     * @example
     * // Get one Attendance
     * const attendance = await prisma.attendance.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends AttendanceFindUniqueArgs>(args: SelectSubset<T, AttendanceFindUniqueArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one Attendance that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {AttendanceFindUniqueOrThrowArgs} args - Arguments to find a Attendance
     * @example
     * // Get one Attendance
     * const attendance = await prisma.attendance.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends AttendanceFindUniqueOrThrowArgs>(args: SelectSubset<T, AttendanceFindUniqueOrThrowArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first Attendance that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceFindFirstArgs} args - Arguments to find a Attendance
     * @example
     * // Get one Attendance
     * const attendance = await prisma.attendance.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends AttendanceFindFirstArgs>(args?: SelectSubset<T, AttendanceFindFirstArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first Attendance that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceFindFirstOrThrowArgs} args - Arguments to find a Attendance
     * @example
     * // Get one Attendance
     * const attendance = await prisma.attendance.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends AttendanceFindFirstOrThrowArgs>(args?: SelectSubset<T, AttendanceFindFirstOrThrowArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more Attendances that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Attendances
     * const attendances = await prisma.attendance.findMany()
     * 
     * // Get first 10 Attendances
     * const attendances = await prisma.attendance.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const attendanceWithIdOnly = await prisma.attendance.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends AttendanceFindManyArgs>(args?: SelectSubset<T, AttendanceFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "findMany">>

    /**
     * Create a Attendance.
     * @param {AttendanceCreateArgs} args - Arguments to create a Attendance.
     * @example
     * // Create one Attendance
     * const Attendance = await prisma.attendance.create({
     *   data: {
     *     // ... data to create a Attendance
     *   }
     * })
     * 
     */
    create<T extends AttendanceCreateArgs>(args: SelectSubset<T, AttendanceCreateArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many Attendances.
     * @param {AttendanceCreateManyArgs} args - Arguments to create many Attendances.
     * @example
     * // Create many Attendances
     * const attendance = await prisma.attendance.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends AttendanceCreateManyArgs>(args?: SelectSubset<T, AttendanceCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Attendances and returns the data saved in the database.
     * @param {AttendanceCreateManyAndReturnArgs} args - Arguments to create many Attendances.
     * @example
     * // Create many Attendances
     * const attendance = await prisma.attendance.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Attendances and only return the `id`
     * const attendanceWithIdOnly = await prisma.attendance.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends AttendanceCreateManyAndReturnArgs>(args?: SelectSubset<T, AttendanceCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a Attendance.
     * @param {AttendanceDeleteArgs} args - Arguments to delete one Attendance.
     * @example
     * // Delete one Attendance
     * const Attendance = await prisma.attendance.delete({
     *   where: {
     *     // ... filter to delete one Attendance
     *   }
     * })
     * 
     */
    delete<T extends AttendanceDeleteArgs>(args: SelectSubset<T, AttendanceDeleteArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one Attendance.
     * @param {AttendanceUpdateArgs} args - Arguments to update one Attendance.
     * @example
     * // Update one Attendance
     * const attendance = await prisma.attendance.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends AttendanceUpdateArgs>(args: SelectSubset<T, AttendanceUpdateArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more Attendances.
     * @param {AttendanceDeleteManyArgs} args - Arguments to filter Attendances to delete.
     * @example
     * // Delete a few Attendances
     * const { count } = await prisma.attendance.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends AttendanceDeleteManyArgs>(args?: SelectSubset<T, AttendanceDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Attendances.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Attendances
     * const attendance = await prisma.attendance.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends AttendanceUpdateManyArgs>(args: SelectSubset<T, AttendanceUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one Attendance.
     * @param {AttendanceUpsertArgs} args - Arguments to update or create a Attendance.
     * @example
     * // Update or create a Attendance
     * const attendance = await prisma.attendance.upsert({
     *   create: {
     *     // ... data to create a Attendance
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Attendance we want to update
     *   }
     * })
     */
    upsert<T extends AttendanceUpsertArgs>(args: SelectSubset<T, AttendanceUpsertArgs<ExtArgs>>): Prisma__AttendanceClient<$Result.GetResult<Prisma.$AttendancePayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of Attendances.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceCountArgs} args - Arguments to filter Attendances to count.
     * @example
     * // Count the number of Attendances
     * const count = await prisma.attendance.count({
     *   where: {
     *     // ... the filter for the Attendances we want to count
     *   }
     * })
    **/
    count<T extends AttendanceCountArgs>(
      args?: Subset<T, AttendanceCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], AttendanceCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Attendance.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends AttendanceAggregateArgs>(args: Subset<T, AttendanceAggregateArgs>): Prisma.PrismaPromise<GetAttendanceAggregateType<T>>

    /**
     * Group by Attendance.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {AttendanceGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends AttendanceGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: AttendanceGroupByArgs['orderBy'] }
        : { orderBy?: AttendanceGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, AttendanceGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetAttendanceGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Attendance model
   */
  readonly fields: AttendanceFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Attendance.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__AttendanceClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Attendance model
   */ 
  interface AttendanceFieldRefs {
    readonly id: FieldRef<"Attendance", 'String'>
    readonly studentId: FieldRef<"Attendance", 'String'>
    readonly subjectId: FieldRef<"Attendance", 'String'>
    readonly percentage: FieldRef<"Attendance", 'Float'>
    readonly updatedAt: FieldRef<"Attendance", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Attendance findUnique
   */
  export type AttendanceFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter, which Attendance to fetch.
     */
    where: AttendanceWhereUniqueInput
  }

  /**
   * Attendance findUniqueOrThrow
   */
  export type AttendanceFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter, which Attendance to fetch.
     */
    where: AttendanceWhereUniqueInput
  }

  /**
   * Attendance findFirst
   */
  export type AttendanceFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter, which Attendance to fetch.
     */
    where?: AttendanceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Attendances to fetch.
     */
    orderBy?: AttendanceOrderByWithRelationInput | AttendanceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Attendances.
     */
    cursor?: AttendanceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Attendances from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Attendances.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Attendances.
     */
    distinct?: AttendanceScalarFieldEnum | AttendanceScalarFieldEnum[]
  }

  /**
   * Attendance findFirstOrThrow
   */
  export type AttendanceFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter, which Attendance to fetch.
     */
    where?: AttendanceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Attendances to fetch.
     */
    orderBy?: AttendanceOrderByWithRelationInput | AttendanceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Attendances.
     */
    cursor?: AttendanceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Attendances from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Attendances.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Attendances.
     */
    distinct?: AttendanceScalarFieldEnum | AttendanceScalarFieldEnum[]
  }

  /**
   * Attendance findMany
   */
  export type AttendanceFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter, which Attendances to fetch.
     */
    where?: AttendanceWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Attendances to fetch.
     */
    orderBy?: AttendanceOrderByWithRelationInput | AttendanceOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Attendances.
     */
    cursor?: AttendanceWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Attendances from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Attendances.
     */
    skip?: number
    distinct?: AttendanceScalarFieldEnum | AttendanceScalarFieldEnum[]
  }

  /**
   * Attendance create
   */
  export type AttendanceCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * The data needed to create a Attendance.
     */
    data: XOR<AttendanceCreateInput, AttendanceUncheckedCreateInput>
  }

  /**
   * Attendance createMany
   */
  export type AttendanceCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Attendances.
     */
    data: AttendanceCreateManyInput | AttendanceCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Attendance createManyAndReturn
   */
  export type AttendanceCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many Attendances.
     */
    data: AttendanceCreateManyInput | AttendanceCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Attendance update
   */
  export type AttendanceUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * The data needed to update a Attendance.
     */
    data: XOR<AttendanceUpdateInput, AttendanceUncheckedUpdateInput>
    /**
     * Choose, which Attendance to update.
     */
    where: AttendanceWhereUniqueInput
  }

  /**
   * Attendance updateMany
   */
  export type AttendanceUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Attendances.
     */
    data: XOR<AttendanceUpdateManyMutationInput, AttendanceUncheckedUpdateManyInput>
    /**
     * Filter which Attendances to update
     */
    where?: AttendanceWhereInput
  }

  /**
   * Attendance upsert
   */
  export type AttendanceUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * The filter to search for the Attendance to update in case it exists.
     */
    where: AttendanceWhereUniqueInput
    /**
     * In case the Attendance found by the `where` argument doesn't exist, create a new Attendance with this data.
     */
    create: XOR<AttendanceCreateInput, AttendanceUncheckedCreateInput>
    /**
     * In case the Attendance was found with the provided `where` argument, update it with this data.
     */
    update: XOR<AttendanceUpdateInput, AttendanceUncheckedUpdateInput>
  }

  /**
   * Attendance delete
   */
  export type AttendanceDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
    /**
     * Filter which Attendance to delete.
     */
    where: AttendanceWhereUniqueInput
  }

  /**
   * Attendance deleteMany
   */
  export type AttendanceDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Attendances to delete
     */
    where?: AttendanceWhereInput
  }

  /**
   * Attendance without action
   */
  export type AttendanceDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Attendance
     */
    select?: AttendanceSelect<ExtArgs> | null
  }


  /**
   * Model InternalMark
   */

  export type AggregateInternalMark = {
    _count: InternalMarkCountAggregateOutputType | null
    _avg: InternalMarkAvgAggregateOutputType | null
    _sum: InternalMarkSumAggregateOutputType | null
    _min: InternalMarkMinAggregateOutputType | null
    _max: InternalMarkMaxAggregateOutputType | null
  }

  export type InternalMarkAvgAggregateOutputType = {
    mark: number | null
    maxMark: number | null
  }

  export type InternalMarkSumAggregateOutputType = {
    mark: number | null
    maxMark: number | null
  }

  export type InternalMarkMinAggregateOutputType = {
    id: string | null
    studentId: string | null
    subjectId: string | null
    mark: number | null
    maxMark: number | null
    assessmentType: string | null
    updatedAt: Date | null
  }

  export type InternalMarkMaxAggregateOutputType = {
    id: string | null
    studentId: string | null
    subjectId: string | null
    mark: number | null
    maxMark: number | null
    assessmentType: string | null
    updatedAt: Date | null
  }

  export type InternalMarkCountAggregateOutputType = {
    id: number
    studentId: number
    subjectId: number
    mark: number
    maxMark: number
    assessmentType: number
    updatedAt: number
    _all: number
  }


  export type InternalMarkAvgAggregateInputType = {
    mark?: true
    maxMark?: true
  }

  export type InternalMarkSumAggregateInputType = {
    mark?: true
    maxMark?: true
  }

  export type InternalMarkMinAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    mark?: true
    maxMark?: true
    assessmentType?: true
    updatedAt?: true
  }

  export type InternalMarkMaxAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    mark?: true
    maxMark?: true
    assessmentType?: true
    updatedAt?: true
  }

  export type InternalMarkCountAggregateInputType = {
    id?: true
    studentId?: true
    subjectId?: true
    mark?: true
    maxMark?: true
    assessmentType?: true
    updatedAt?: true
    _all?: true
  }

  export type InternalMarkAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which InternalMark to aggregate.
     */
    where?: InternalMarkWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of InternalMarks to fetch.
     */
    orderBy?: InternalMarkOrderByWithRelationInput | InternalMarkOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: InternalMarkWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` InternalMarks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` InternalMarks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned InternalMarks
    **/
    _count?: true | InternalMarkCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: InternalMarkAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: InternalMarkSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: InternalMarkMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: InternalMarkMaxAggregateInputType
  }

  export type GetInternalMarkAggregateType<T extends InternalMarkAggregateArgs> = {
        [P in keyof T & keyof AggregateInternalMark]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateInternalMark[P]>
      : GetScalarType<T[P], AggregateInternalMark[P]>
  }




  export type InternalMarkGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: InternalMarkWhereInput
    orderBy?: InternalMarkOrderByWithAggregationInput | InternalMarkOrderByWithAggregationInput[]
    by: InternalMarkScalarFieldEnum[] | InternalMarkScalarFieldEnum
    having?: InternalMarkScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: InternalMarkCountAggregateInputType | true
    _avg?: InternalMarkAvgAggregateInputType
    _sum?: InternalMarkSumAggregateInputType
    _min?: InternalMarkMinAggregateInputType
    _max?: InternalMarkMaxAggregateInputType
  }

  export type InternalMarkGroupByOutputType = {
    id: string
    studentId: string
    subjectId: string
    mark: number
    maxMark: number
    assessmentType: string
    updatedAt: Date
    _count: InternalMarkCountAggregateOutputType | null
    _avg: InternalMarkAvgAggregateOutputType | null
    _sum: InternalMarkSumAggregateOutputType | null
    _min: InternalMarkMinAggregateOutputType | null
    _max: InternalMarkMaxAggregateOutputType | null
  }

  type GetInternalMarkGroupByPayload<T extends InternalMarkGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<InternalMarkGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof InternalMarkGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], InternalMarkGroupByOutputType[P]>
            : GetScalarType<T[P], InternalMarkGroupByOutputType[P]>
        }
      >
    >


  export type InternalMarkSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    mark?: boolean
    maxMark?: boolean
    assessmentType?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["internalMark"]>

  export type InternalMarkSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    mark?: boolean
    maxMark?: boolean
    assessmentType?: boolean
    updatedAt?: boolean
  }, ExtArgs["result"]["internalMark"]>

  export type InternalMarkSelectScalar = {
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    mark?: boolean
    maxMark?: boolean
    assessmentType?: boolean
    updatedAt?: boolean
  }


  export type $InternalMarkPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "InternalMark"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      studentId: string
      subjectId: string
      mark: number
      maxMark: number
      assessmentType: string
      updatedAt: Date
    }, ExtArgs["result"]["internalMark"]>
    composites: {}
  }

  type InternalMarkGetPayload<S extends boolean | null | undefined | InternalMarkDefaultArgs> = $Result.GetResult<Prisma.$InternalMarkPayload, S>

  type InternalMarkCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<InternalMarkFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: InternalMarkCountAggregateInputType | true
    }

  export interface InternalMarkDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['InternalMark'], meta: { name: 'InternalMark' } }
    /**
     * Find zero or one InternalMark that matches the filter.
     * @param {InternalMarkFindUniqueArgs} args - Arguments to find a InternalMark
     * @example
     * // Get one InternalMark
     * const internalMark = await prisma.internalMark.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends InternalMarkFindUniqueArgs>(args: SelectSubset<T, InternalMarkFindUniqueArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one InternalMark that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {InternalMarkFindUniqueOrThrowArgs} args - Arguments to find a InternalMark
     * @example
     * // Get one InternalMark
     * const internalMark = await prisma.internalMark.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends InternalMarkFindUniqueOrThrowArgs>(args: SelectSubset<T, InternalMarkFindUniqueOrThrowArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first InternalMark that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkFindFirstArgs} args - Arguments to find a InternalMark
     * @example
     * // Get one InternalMark
     * const internalMark = await prisma.internalMark.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends InternalMarkFindFirstArgs>(args?: SelectSubset<T, InternalMarkFindFirstArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first InternalMark that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkFindFirstOrThrowArgs} args - Arguments to find a InternalMark
     * @example
     * // Get one InternalMark
     * const internalMark = await prisma.internalMark.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends InternalMarkFindFirstOrThrowArgs>(args?: SelectSubset<T, InternalMarkFindFirstOrThrowArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more InternalMarks that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all InternalMarks
     * const internalMarks = await prisma.internalMark.findMany()
     * 
     * // Get first 10 InternalMarks
     * const internalMarks = await prisma.internalMark.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const internalMarkWithIdOnly = await prisma.internalMark.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends InternalMarkFindManyArgs>(args?: SelectSubset<T, InternalMarkFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a InternalMark.
     * @param {InternalMarkCreateArgs} args - Arguments to create a InternalMark.
     * @example
     * // Create one InternalMark
     * const InternalMark = await prisma.internalMark.create({
     *   data: {
     *     // ... data to create a InternalMark
     *   }
     * })
     * 
     */
    create<T extends InternalMarkCreateArgs>(args: SelectSubset<T, InternalMarkCreateArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many InternalMarks.
     * @param {InternalMarkCreateManyArgs} args - Arguments to create many InternalMarks.
     * @example
     * // Create many InternalMarks
     * const internalMark = await prisma.internalMark.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends InternalMarkCreateManyArgs>(args?: SelectSubset<T, InternalMarkCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many InternalMarks and returns the data saved in the database.
     * @param {InternalMarkCreateManyAndReturnArgs} args - Arguments to create many InternalMarks.
     * @example
     * // Create many InternalMarks
     * const internalMark = await prisma.internalMark.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many InternalMarks and only return the `id`
     * const internalMarkWithIdOnly = await prisma.internalMark.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends InternalMarkCreateManyAndReturnArgs>(args?: SelectSubset<T, InternalMarkCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a InternalMark.
     * @param {InternalMarkDeleteArgs} args - Arguments to delete one InternalMark.
     * @example
     * // Delete one InternalMark
     * const InternalMark = await prisma.internalMark.delete({
     *   where: {
     *     // ... filter to delete one InternalMark
     *   }
     * })
     * 
     */
    delete<T extends InternalMarkDeleteArgs>(args: SelectSubset<T, InternalMarkDeleteArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one InternalMark.
     * @param {InternalMarkUpdateArgs} args - Arguments to update one InternalMark.
     * @example
     * // Update one InternalMark
     * const internalMark = await prisma.internalMark.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends InternalMarkUpdateArgs>(args: SelectSubset<T, InternalMarkUpdateArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more InternalMarks.
     * @param {InternalMarkDeleteManyArgs} args - Arguments to filter InternalMarks to delete.
     * @example
     * // Delete a few InternalMarks
     * const { count } = await prisma.internalMark.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends InternalMarkDeleteManyArgs>(args?: SelectSubset<T, InternalMarkDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more InternalMarks.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many InternalMarks
     * const internalMark = await prisma.internalMark.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends InternalMarkUpdateManyArgs>(args: SelectSubset<T, InternalMarkUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one InternalMark.
     * @param {InternalMarkUpsertArgs} args - Arguments to update or create a InternalMark.
     * @example
     * // Update or create a InternalMark
     * const internalMark = await prisma.internalMark.upsert({
     *   create: {
     *     // ... data to create a InternalMark
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the InternalMark we want to update
     *   }
     * })
     */
    upsert<T extends InternalMarkUpsertArgs>(args: SelectSubset<T, InternalMarkUpsertArgs<ExtArgs>>): Prisma__InternalMarkClient<$Result.GetResult<Prisma.$InternalMarkPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of InternalMarks.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkCountArgs} args - Arguments to filter InternalMarks to count.
     * @example
     * // Count the number of InternalMarks
     * const count = await prisma.internalMark.count({
     *   where: {
     *     // ... the filter for the InternalMarks we want to count
     *   }
     * })
    **/
    count<T extends InternalMarkCountArgs>(
      args?: Subset<T, InternalMarkCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], InternalMarkCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a InternalMark.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends InternalMarkAggregateArgs>(args: Subset<T, InternalMarkAggregateArgs>): Prisma.PrismaPromise<GetInternalMarkAggregateType<T>>

    /**
     * Group by InternalMark.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {InternalMarkGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends InternalMarkGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: InternalMarkGroupByArgs['orderBy'] }
        : { orderBy?: InternalMarkGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, InternalMarkGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetInternalMarkGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the InternalMark model
   */
  readonly fields: InternalMarkFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for InternalMark.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__InternalMarkClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the InternalMark model
   */ 
  interface InternalMarkFieldRefs {
    readonly id: FieldRef<"InternalMark", 'String'>
    readonly studentId: FieldRef<"InternalMark", 'String'>
    readonly subjectId: FieldRef<"InternalMark", 'String'>
    readonly mark: FieldRef<"InternalMark", 'Float'>
    readonly maxMark: FieldRef<"InternalMark", 'Float'>
    readonly assessmentType: FieldRef<"InternalMark", 'String'>
    readonly updatedAt: FieldRef<"InternalMark", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * InternalMark findUnique
   */
  export type InternalMarkFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter, which InternalMark to fetch.
     */
    where: InternalMarkWhereUniqueInput
  }

  /**
   * InternalMark findUniqueOrThrow
   */
  export type InternalMarkFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter, which InternalMark to fetch.
     */
    where: InternalMarkWhereUniqueInput
  }

  /**
   * InternalMark findFirst
   */
  export type InternalMarkFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter, which InternalMark to fetch.
     */
    where?: InternalMarkWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of InternalMarks to fetch.
     */
    orderBy?: InternalMarkOrderByWithRelationInput | InternalMarkOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for InternalMarks.
     */
    cursor?: InternalMarkWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` InternalMarks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` InternalMarks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of InternalMarks.
     */
    distinct?: InternalMarkScalarFieldEnum | InternalMarkScalarFieldEnum[]
  }

  /**
   * InternalMark findFirstOrThrow
   */
  export type InternalMarkFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter, which InternalMark to fetch.
     */
    where?: InternalMarkWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of InternalMarks to fetch.
     */
    orderBy?: InternalMarkOrderByWithRelationInput | InternalMarkOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for InternalMarks.
     */
    cursor?: InternalMarkWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` InternalMarks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` InternalMarks.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of InternalMarks.
     */
    distinct?: InternalMarkScalarFieldEnum | InternalMarkScalarFieldEnum[]
  }

  /**
   * InternalMark findMany
   */
  export type InternalMarkFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter, which InternalMarks to fetch.
     */
    where?: InternalMarkWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of InternalMarks to fetch.
     */
    orderBy?: InternalMarkOrderByWithRelationInput | InternalMarkOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing InternalMarks.
     */
    cursor?: InternalMarkWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` InternalMarks from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` InternalMarks.
     */
    skip?: number
    distinct?: InternalMarkScalarFieldEnum | InternalMarkScalarFieldEnum[]
  }

  /**
   * InternalMark create
   */
  export type InternalMarkCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * The data needed to create a InternalMark.
     */
    data: XOR<InternalMarkCreateInput, InternalMarkUncheckedCreateInput>
  }

  /**
   * InternalMark createMany
   */
  export type InternalMarkCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many InternalMarks.
     */
    data: InternalMarkCreateManyInput | InternalMarkCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * InternalMark createManyAndReturn
   */
  export type InternalMarkCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many InternalMarks.
     */
    data: InternalMarkCreateManyInput | InternalMarkCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * InternalMark update
   */
  export type InternalMarkUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * The data needed to update a InternalMark.
     */
    data: XOR<InternalMarkUpdateInput, InternalMarkUncheckedUpdateInput>
    /**
     * Choose, which InternalMark to update.
     */
    where: InternalMarkWhereUniqueInput
  }

  /**
   * InternalMark updateMany
   */
  export type InternalMarkUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update InternalMarks.
     */
    data: XOR<InternalMarkUpdateManyMutationInput, InternalMarkUncheckedUpdateManyInput>
    /**
     * Filter which InternalMarks to update
     */
    where?: InternalMarkWhereInput
  }

  /**
   * InternalMark upsert
   */
  export type InternalMarkUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * The filter to search for the InternalMark to update in case it exists.
     */
    where: InternalMarkWhereUniqueInput
    /**
     * In case the InternalMark found by the `where` argument doesn't exist, create a new InternalMark with this data.
     */
    create: XOR<InternalMarkCreateInput, InternalMarkUncheckedCreateInput>
    /**
     * In case the InternalMark was found with the provided `where` argument, update it with this data.
     */
    update: XOR<InternalMarkUpdateInput, InternalMarkUncheckedUpdateInput>
  }

  /**
   * InternalMark delete
   */
  export type InternalMarkDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
    /**
     * Filter which InternalMark to delete.
     */
    where: InternalMarkWhereUniqueInput
  }

  /**
   * InternalMark deleteMany
   */
  export type InternalMarkDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which InternalMarks to delete
     */
    where?: InternalMarkWhereInput
  }

  /**
   * InternalMark without action
   */
  export type InternalMarkDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the InternalMark
     */
    select?: InternalMarkSelect<ExtArgs> | null
  }


  /**
   * Model RecommendationLog
   */

  export type AggregateRecommendationLog = {
    _count: RecommendationLogCountAggregateOutputType | null
    _avg: RecommendationLogAvgAggregateOutputType | null
    _sum: RecommendationLogSumAggregateOutputType | null
    _min: RecommendationLogMinAggregateOutputType | null
    _max: RecommendationLogMaxAggregateOutputType | null
  }

  export type RecommendationLogAvgAggregateOutputType = {
    confidenceScore: number | null
  }

  export type RecommendationLogSumAggregateOutputType = {
    confidenceScore: number | null
  }

  export type RecommendationLogMinAggregateOutputType = {
    id: string | null
    studentId: string | null
    query: string | null
    detectedIntent: string | null
    confidenceScore: number | null
    createdAt: Date | null
  }

  export type RecommendationLogMaxAggregateOutputType = {
    id: string | null
    studentId: string | null
    query: string | null
    detectedIntent: string | null
    confidenceScore: number | null
    createdAt: Date | null
  }

  export type RecommendationLogCountAggregateOutputType = {
    id: number
    studentId: number
    query: number
    detectedIntent: number
    agentsUsed: number
    fusedResponse: number
    confidenceScore: number
    studyPlan: number
    createdAt: number
    _all: number
  }


  export type RecommendationLogAvgAggregateInputType = {
    confidenceScore?: true
  }

  export type RecommendationLogSumAggregateInputType = {
    confidenceScore?: true
  }

  export type RecommendationLogMinAggregateInputType = {
    id?: true
    studentId?: true
    query?: true
    detectedIntent?: true
    confidenceScore?: true
    createdAt?: true
  }

  export type RecommendationLogMaxAggregateInputType = {
    id?: true
    studentId?: true
    query?: true
    detectedIntent?: true
    confidenceScore?: true
    createdAt?: true
  }

  export type RecommendationLogCountAggregateInputType = {
    id?: true
    studentId?: true
    query?: true
    detectedIntent?: true
    agentsUsed?: true
    fusedResponse?: true
    confidenceScore?: true
    studyPlan?: true
    createdAt?: true
    _all?: true
  }

  export type RecommendationLogAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RecommendationLog to aggregate.
     */
    where?: RecommendationLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationLogs to fetch.
     */
    orderBy?: RecommendationLogOrderByWithRelationInput | RecommendationLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: RecommendationLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned RecommendationLogs
    **/
    _count?: true | RecommendationLogCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: RecommendationLogAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: RecommendationLogSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: RecommendationLogMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: RecommendationLogMaxAggregateInputType
  }

  export type GetRecommendationLogAggregateType<T extends RecommendationLogAggregateArgs> = {
        [P in keyof T & keyof AggregateRecommendationLog]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateRecommendationLog[P]>
      : GetScalarType<T[P], AggregateRecommendationLog[P]>
  }




  export type RecommendationLogGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: RecommendationLogWhereInput
    orderBy?: RecommendationLogOrderByWithAggregationInput | RecommendationLogOrderByWithAggregationInput[]
    by: RecommendationLogScalarFieldEnum[] | RecommendationLogScalarFieldEnum
    having?: RecommendationLogScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: RecommendationLogCountAggregateInputType | true
    _avg?: RecommendationLogAvgAggregateInputType
    _sum?: RecommendationLogSumAggregateInputType
    _min?: RecommendationLogMinAggregateInputType
    _max?: RecommendationLogMaxAggregateInputType
  }

  export type RecommendationLogGroupByOutputType = {
    id: string
    studentId: string
    query: string
    detectedIntent: string
    agentsUsed: string[]
    fusedResponse: JsonValue
    confidenceScore: number
    studyPlan: JsonValue | null
    createdAt: Date
    _count: RecommendationLogCountAggregateOutputType | null
    _avg: RecommendationLogAvgAggregateOutputType | null
    _sum: RecommendationLogSumAggregateOutputType | null
    _min: RecommendationLogMinAggregateOutputType | null
    _max: RecommendationLogMaxAggregateOutputType | null
  }

  type GetRecommendationLogGroupByPayload<T extends RecommendationLogGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<RecommendationLogGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof RecommendationLogGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], RecommendationLogGroupByOutputType[P]>
            : GetScalarType<T[P], RecommendationLogGroupByOutputType[P]>
        }
      >
    >


  export type RecommendationLogSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    query?: boolean
    detectedIntent?: boolean
    agentsUsed?: boolean
    fusedResponse?: boolean
    confidenceScore?: boolean
    studyPlan?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["recommendationLog"]>

  export type RecommendationLogSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    studentId?: boolean
    query?: boolean
    detectedIntent?: boolean
    agentsUsed?: boolean
    fusedResponse?: boolean
    confidenceScore?: boolean
    studyPlan?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["recommendationLog"]>

  export type RecommendationLogSelectScalar = {
    id?: boolean
    studentId?: boolean
    query?: boolean
    detectedIntent?: boolean
    agentsUsed?: boolean
    fusedResponse?: boolean
    confidenceScore?: boolean
    studyPlan?: boolean
    createdAt?: boolean
  }


  export type $RecommendationLogPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "RecommendationLog"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      id: string
      studentId: string
      query: string
      detectedIntent: string
      agentsUsed: string[]
      fusedResponse: Prisma.JsonValue
      confidenceScore: number
      studyPlan: Prisma.JsonValue | null
      createdAt: Date
    }, ExtArgs["result"]["recommendationLog"]>
    composites: {}
  }

  type RecommendationLogGetPayload<S extends boolean | null | undefined | RecommendationLogDefaultArgs> = $Result.GetResult<Prisma.$RecommendationLogPayload, S>

  type RecommendationLogCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<RecommendationLogFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: RecommendationLogCountAggregateInputType | true
    }

  export interface RecommendationLogDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['RecommendationLog'], meta: { name: 'RecommendationLog' } }
    /**
     * Find zero or one RecommendationLog that matches the filter.
     * @param {RecommendationLogFindUniqueArgs} args - Arguments to find a RecommendationLog
     * @example
     * // Get one RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends RecommendationLogFindUniqueArgs>(args: SelectSubset<T, RecommendationLogFindUniqueArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one RecommendationLog that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {RecommendationLogFindUniqueOrThrowArgs} args - Arguments to find a RecommendationLog
     * @example
     * // Get one RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends RecommendationLogFindUniqueOrThrowArgs>(args: SelectSubset<T, RecommendationLogFindUniqueOrThrowArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first RecommendationLog that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogFindFirstArgs} args - Arguments to find a RecommendationLog
     * @example
     * // Get one RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends RecommendationLogFindFirstArgs>(args?: SelectSubset<T, RecommendationLogFindFirstArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first RecommendationLog that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogFindFirstOrThrowArgs} args - Arguments to find a RecommendationLog
     * @example
     * // Get one RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends RecommendationLogFindFirstOrThrowArgs>(args?: SelectSubset<T, RecommendationLogFindFirstOrThrowArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more RecommendationLogs that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all RecommendationLogs
     * const recommendationLogs = await prisma.recommendationLog.findMany()
     * 
     * // Get first 10 RecommendationLogs
     * const recommendationLogs = await prisma.recommendationLog.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const recommendationLogWithIdOnly = await prisma.recommendationLog.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends RecommendationLogFindManyArgs>(args?: SelectSubset<T, RecommendationLogFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a RecommendationLog.
     * @param {RecommendationLogCreateArgs} args - Arguments to create a RecommendationLog.
     * @example
     * // Create one RecommendationLog
     * const RecommendationLog = await prisma.recommendationLog.create({
     *   data: {
     *     // ... data to create a RecommendationLog
     *   }
     * })
     * 
     */
    create<T extends RecommendationLogCreateArgs>(args: SelectSubset<T, RecommendationLogCreateArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many RecommendationLogs.
     * @param {RecommendationLogCreateManyArgs} args - Arguments to create many RecommendationLogs.
     * @example
     * // Create many RecommendationLogs
     * const recommendationLog = await prisma.recommendationLog.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends RecommendationLogCreateManyArgs>(args?: SelectSubset<T, RecommendationLogCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many RecommendationLogs and returns the data saved in the database.
     * @param {RecommendationLogCreateManyAndReturnArgs} args - Arguments to create many RecommendationLogs.
     * @example
     * // Create many RecommendationLogs
     * const recommendationLog = await prisma.recommendationLog.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many RecommendationLogs and only return the `id`
     * const recommendationLogWithIdOnly = await prisma.recommendationLog.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends RecommendationLogCreateManyAndReturnArgs>(args?: SelectSubset<T, RecommendationLogCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a RecommendationLog.
     * @param {RecommendationLogDeleteArgs} args - Arguments to delete one RecommendationLog.
     * @example
     * // Delete one RecommendationLog
     * const RecommendationLog = await prisma.recommendationLog.delete({
     *   where: {
     *     // ... filter to delete one RecommendationLog
     *   }
     * })
     * 
     */
    delete<T extends RecommendationLogDeleteArgs>(args: SelectSubset<T, RecommendationLogDeleteArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one RecommendationLog.
     * @param {RecommendationLogUpdateArgs} args - Arguments to update one RecommendationLog.
     * @example
     * // Update one RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends RecommendationLogUpdateArgs>(args: SelectSubset<T, RecommendationLogUpdateArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more RecommendationLogs.
     * @param {RecommendationLogDeleteManyArgs} args - Arguments to filter RecommendationLogs to delete.
     * @example
     * // Delete a few RecommendationLogs
     * const { count } = await prisma.recommendationLog.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends RecommendationLogDeleteManyArgs>(args?: SelectSubset<T, RecommendationLogDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more RecommendationLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many RecommendationLogs
     * const recommendationLog = await prisma.recommendationLog.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends RecommendationLogUpdateManyArgs>(args: SelectSubset<T, RecommendationLogUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one RecommendationLog.
     * @param {RecommendationLogUpsertArgs} args - Arguments to update or create a RecommendationLog.
     * @example
     * // Update or create a RecommendationLog
     * const recommendationLog = await prisma.recommendationLog.upsert({
     *   create: {
     *     // ... data to create a RecommendationLog
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the RecommendationLog we want to update
     *   }
     * })
     */
    upsert<T extends RecommendationLogUpsertArgs>(args: SelectSubset<T, RecommendationLogUpsertArgs<ExtArgs>>): Prisma__RecommendationLogClient<$Result.GetResult<Prisma.$RecommendationLogPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of RecommendationLogs.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogCountArgs} args - Arguments to filter RecommendationLogs to count.
     * @example
     * // Count the number of RecommendationLogs
     * const count = await prisma.recommendationLog.count({
     *   where: {
     *     // ... the filter for the RecommendationLogs we want to count
     *   }
     * })
    **/
    count<T extends RecommendationLogCountArgs>(
      args?: Subset<T, RecommendationLogCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], RecommendationLogCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a RecommendationLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends RecommendationLogAggregateArgs>(args: Subset<T, RecommendationLogAggregateArgs>): Prisma.PrismaPromise<GetRecommendationLogAggregateType<T>>

    /**
     * Group by RecommendationLog.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {RecommendationLogGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends RecommendationLogGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: RecommendationLogGroupByArgs['orderBy'] }
        : { orderBy?: RecommendationLogGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, RecommendationLogGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetRecommendationLogGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the RecommendationLog model
   */
  readonly fields: RecommendationLogFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for RecommendationLog.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__RecommendationLogClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the RecommendationLog model
   */ 
  interface RecommendationLogFieldRefs {
    readonly id: FieldRef<"RecommendationLog", 'String'>
    readonly studentId: FieldRef<"RecommendationLog", 'String'>
    readonly query: FieldRef<"RecommendationLog", 'String'>
    readonly detectedIntent: FieldRef<"RecommendationLog", 'String'>
    readonly agentsUsed: FieldRef<"RecommendationLog", 'String[]'>
    readonly fusedResponse: FieldRef<"RecommendationLog", 'Json'>
    readonly confidenceScore: FieldRef<"RecommendationLog", 'Float'>
    readonly studyPlan: FieldRef<"RecommendationLog", 'Json'>
    readonly createdAt: FieldRef<"RecommendationLog", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * RecommendationLog findUnique
   */
  export type RecommendationLogFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter, which RecommendationLog to fetch.
     */
    where: RecommendationLogWhereUniqueInput
  }

  /**
   * RecommendationLog findUniqueOrThrow
   */
  export type RecommendationLogFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter, which RecommendationLog to fetch.
     */
    where: RecommendationLogWhereUniqueInput
  }

  /**
   * RecommendationLog findFirst
   */
  export type RecommendationLogFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter, which RecommendationLog to fetch.
     */
    where?: RecommendationLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationLogs to fetch.
     */
    orderBy?: RecommendationLogOrderByWithRelationInput | RecommendationLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RecommendationLogs.
     */
    cursor?: RecommendationLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RecommendationLogs.
     */
    distinct?: RecommendationLogScalarFieldEnum | RecommendationLogScalarFieldEnum[]
  }

  /**
   * RecommendationLog findFirstOrThrow
   */
  export type RecommendationLogFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter, which RecommendationLog to fetch.
     */
    where?: RecommendationLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationLogs to fetch.
     */
    orderBy?: RecommendationLogOrderByWithRelationInput | RecommendationLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for RecommendationLogs.
     */
    cursor?: RecommendationLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationLogs.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of RecommendationLogs.
     */
    distinct?: RecommendationLogScalarFieldEnum | RecommendationLogScalarFieldEnum[]
  }

  /**
   * RecommendationLog findMany
   */
  export type RecommendationLogFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter, which RecommendationLogs to fetch.
     */
    where?: RecommendationLogWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of RecommendationLogs to fetch.
     */
    orderBy?: RecommendationLogOrderByWithRelationInput | RecommendationLogOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing RecommendationLogs.
     */
    cursor?: RecommendationLogWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` RecommendationLogs from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` RecommendationLogs.
     */
    skip?: number
    distinct?: RecommendationLogScalarFieldEnum | RecommendationLogScalarFieldEnum[]
  }

  /**
   * RecommendationLog create
   */
  export type RecommendationLogCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * The data needed to create a RecommendationLog.
     */
    data: XOR<RecommendationLogCreateInput, RecommendationLogUncheckedCreateInput>
  }

  /**
   * RecommendationLog createMany
   */
  export type RecommendationLogCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many RecommendationLogs.
     */
    data: RecommendationLogCreateManyInput | RecommendationLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RecommendationLog createManyAndReturn
   */
  export type RecommendationLogCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many RecommendationLogs.
     */
    data: RecommendationLogCreateManyInput | RecommendationLogCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * RecommendationLog update
   */
  export type RecommendationLogUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * The data needed to update a RecommendationLog.
     */
    data: XOR<RecommendationLogUpdateInput, RecommendationLogUncheckedUpdateInput>
    /**
     * Choose, which RecommendationLog to update.
     */
    where: RecommendationLogWhereUniqueInput
  }

  /**
   * RecommendationLog updateMany
   */
  export type RecommendationLogUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update RecommendationLogs.
     */
    data: XOR<RecommendationLogUpdateManyMutationInput, RecommendationLogUncheckedUpdateManyInput>
    /**
     * Filter which RecommendationLogs to update
     */
    where?: RecommendationLogWhereInput
  }

  /**
   * RecommendationLog upsert
   */
  export type RecommendationLogUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * The filter to search for the RecommendationLog to update in case it exists.
     */
    where: RecommendationLogWhereUniqueInput
    /**
     * In case the RecommendationLog found by the `where` argument doesn't exist, create a new RecommendationLog with this data.
     */
    create: XOR<RecommendationLogCreateInput, RecommendationLogUncheckedCreateInput>
    /**
     * In case the RecommendationLog was found with the provided `where` argument, update it with this data.
     */
    update: XOR<RecommendationLogUpdateInput, RecommendationLogUncheckedUpdateInput>
  }

  /**
   * RecommendationLog delete
   */
  export type RecommendationLogDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
    /**
     * Filter which RecommendationLog to delete.
     */
    where: RecommendationLogWhereUniqueInput
  }

  /**
   * RecommendationLog deleteMany
   */
  export type RecommendationLogDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which RecommendationLogs to delete
     */
    where?: RecommendationLogWhereInput
  }

  /**
   * RecommendationLog without action
   */
  export type RecommendationLogDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the RecommendationLog
     */
    select?: RecommendationLogSelect<ExtArgs> | null
  }


  /**
   * Model MockTest
   */

  export type AggregateMockTest = {
    _count: MockTestCountAggregateOutputType | null
    _avg: MockTestAvgAggregateOutputType | null
    _sum: MockTestSumAggregateOutputType | null
    _min: MockTestMinAggregateOutputType | null
    _max: MockTestMaxAggregateOutputType | null
  }

  export type MockTestAvgAggregateOutputType = {
    totalQ: number | null
    score: number | null
    maxScore: number | null
    percentage: number | null
    timeTaken: number | null
  }

  export type MockTestSumAggregateOutputType = {
    totalQ: number | null
    score: number | null
    maxScore: number | null
    percentage: number | null
    timeTaken: number | null
  }

  export type MockTestMinAggregateOutputType = {
    submittedAt: Date | null
    id: string | null
    studentId: string | null
    subjectId: string | null
    subjectCode: string | null
    subjectName: string | null
    totalQ: number | null
    score: number | null
    maxScore: number | null
    percentage: number | null
    timeTaken: number | null
    createdAt: Date | null
  }

  export type MockTestMaxAggregateOutputType = {
    submittedAt: Date | null
    id: string | null
    studentId: string | null
    subjectId: string | null
    subjectCode: string | null
    subjectName: string | null
    totalQ: number | null
    score: number | null
    maxScore: number | null
    percentage: number | null
    timeTaken: number | null
    createdAt: Date | null
  }

  export type MockTestCountAggregateOutputType = {
    submittedAt: number
    id: number
    studentId: number
    subjectId: number
    subjectCode: number
    subjectName: number
    weakTopics: number
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt: number
    _all: number
  }


  export type MockTestAvgAggregateInputType = {
    totalQ?: true
    score?: true
    maxScore?: true
    percentage?: true
    timeTaken?: true
  }

  export type MockTestSumAggregateInputType = {
    totalQ?: true
    score?: true
    maxScore?: true
    percentage?: true
    timeTaken?: true
  }

  export type MockTestMinAggregateInputType = {
    submittedAt?: true
    id?: true
    studentId?: true
    subjectId?: true
    subjectCode?: true
    subjectName?: true
    totalQ?: true
    score?: true
    maxScore?: true
    percentage?: true
    timeTaken?: true
    createdAt?: true
  }

  export type MockTestMaxAggregateInputType = {
    submittedAt?: true
    id?: true
    studentId?: true
    subjectId?: true
    subjectCode?: true
    subjectName?: true
    totalQ?: true
    score?: true
    maxScore?: true
    percentage?: true
    timeTaken?: true
    createdAt?: true
  }

  export type MockTestCountAggregateInputType = {
    submittedAt?: true
    id?: true
    studentId?: true
    subjectId?: true
    subjectCode?: true
    subjectName?: true
    weakTopics?: true
    totalQ?: true
    score?: true
    maxScore?: true
    percentage?: true
    timeTaken?: true
    createdAt?: true
    _all?: true
  }

  export type MockTestAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MockTest to aggregate.
     */
    where?: MockTestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockTests to fetch.
     */
    orderBy?: MockTestOrderByWithRelationInput | MockTestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MockTestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockTests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockTests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MockTests
    **/
    _count?: true | MockTestCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: MockTestAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: MockTestSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MockTestMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MockTestMaxAggregateInputType
  }

  export type GetMockTestAggregateType<T extends MockTestAggregateArgs> = {
        [P in keyof T & keyof AggregateMockTest]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMockTest[P]>
      : GetScalarType<T[P], AggregateMockTest[P]>
  }




  export type MockTestGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MockTestWhereInput
    orderBy?: MockTestOrderByWithAggregationInput | MockTestOrderByWithAggregationInput[]
    by: MockTestScalarFieldEnum[] | MockTestScalarFieldEnum
    having?: MockTestScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MockTestCountAggregateInputType | true
    _avg?: MockTestAvgAggregateInputType
    _sum?: MockTestSumAggregateInputType
    _min?: MockTestMinAggregateInputType
    _max?: MockTestMaxAggregateInputType
  }

  export type MockTestGroupByOutputType = {
    submittedAt: Date | null
    id: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics: string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt: Date
    _count: MockTestCountAggregateOutputType | null
    _avg: MockTestAvgAggregateOutputType | null
    _sum: MockTestSumAggregateOutputType | null
    _min: MockTestMinAggregateOutputType | null
    _max: MockTestMaxAggregateOutputType | null
  }

  type GetMockTestGroupByPayload<T extends MockTestGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MockTestGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MockTestGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MockTestGroupByOutputType[P]>
            : GetScalarType<T[P], MockTestGroupByOutputType[P]>
        }
      >
    >


  export type MockTestSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    submittedAt?: boolean
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    subjectCode?: boolean
    subjectName?: boolean
    weakTopics?: boolean
    totalQ?: boolean
    score?: boolean
    maxScore?: boolean
    percentage?: boolean
    timeTaken?: boolean
    createdAt?: boolean
    questions?: boolean | MockTest$questionsArgs<ExtArgs>
    _count?: boolean | MockTestCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mockTest"]>

  export type MockTestSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    submittedAt?: boolean
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    subjectCode?: boolean
    subjectName?: boolean
    weakTopics?: boolean
    totalQ?: boolean
    score?: boolean
    maxScore?: boolean
    percentage?: boolean
    timeTaken?: boolean
    createdAt?: boolean
  }, ExtArgs["result"]["mockTest"]>

  export type MockTestSelectScalar = {
    submittedAt?: boolean
    id?: boolean
    studentId?: boolean
    subjectId?: boolean
    subjectCode?: boolean
    subjectName?: boolean
    weakTopics?: boolean
    totalQ?: boolean
    score?: boolean
    maxScore?: boolean
    percentage?: boolean
    timeTaken?: boolean
    createdAt?: boolean
  }

  export type MockTestInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    questions?: boolean | MockTest$questionsArgs<ExtArgs>
    _count?: boolean | MockTestCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type MockTestIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $MockTestPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MockTest"
    objects: {
      questions: Prisma.$MockQuestionPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      submittedAt: Date | null
      id: string
      studentId: string
      subjectId: string
      subjectCode: string
      subjectName: string
      weakTopics: string[]
      totalQ: number
      score: number
      maxScore: number
      percentage: number
      timeTaken: number
      createdAt: Date
    }, ExtArgs["result"]["mockTest"]>
    composites: {}
  }

  type MockTestGetPayload<S extends boolean | null | undefined | MockTestDefaultArgs> = $Result.GetResult<Prisma.$MockTestPayload, S>

  type MockTestCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<MockTestFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: MockTestCountAggregateInputType | true
    }

  export interface MockTestDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MockTest'], meta: { name: 'MockTest' } }
    /**
     * Find zero or one MockTest that matches the filter.
     * @param {MockTestFindUniqueArgs} args - Arguments to find a MockTest
     * @example
     * // Get one MockTest
     * const mockTest = await prisma.mockTest.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MockTestFindUniqueArgs>(args: SelectSubset<T, MockTestFindUniqueArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one MockTest that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {MockTestFindUniqueOrThrowArgs} args - Arguments to find a MockTest
     * @example
     * // Get one MockTest
     * const mockTest = await prisma.mockTest.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MockTestFindUniqueOrThrowArgs>(args: SelectSubset<T, MockTestFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first MockTest that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestFindFirstArgs} args - Arguments to find a MockTest
     * @example
     * // Get one MockTest
     * const mockTest = await prisma.mockTest.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MockTestFindFirstArgs>(args?: SelectSubset<T, MockTestFindFirstArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first MockTest that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestFindFirstOrThrowArgs} args - Arguments to find a MockTest
     * @example
     * // Get one MockTest
     * const mockTest = await prisma.mockTest.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MockTestFindFirstOrThrowArgs>(args?: SelectSubset<T, MockTestFindFirstOrThrowArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more MockTests that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MockTests
     * const mockTests = await prisma.mockTest.findMany()
     * 
     * // Get first 10 MockTests
     * const mockTests = await prisma.mockTest.findMany({ take: 10 })
     * 
     * // Only select the `submittedAt`
     * const mockTestWithSubmittedAtOnly = await prisma.mockTest.findMany({ select: { submittedAt: true } })
     * 
     */
    findMany<T extends MockTestFindManyArgs>(args?: SelectSubset<T, MockTestFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a MockTest.
     * @param {MockTestCreateArgs} args - Arguments to create a MockTest.
     * @example
     * // Create one MockTest
     * const MockTest = await prisma.mockTest.create({
     *   data: {
     *     // ... data to create a MockTest
     *   }
     * })
     * 
     */
    create<T extends MockTestCreateArgs>(args: SelectSubset<T, MockTestCreateArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many MockTests.
     * @param {MockTestCreateManyArgs} args - Arguments to create many MockTests.
     * @example
     * // Create many MockTests
     * const mockTest = await prisma.mockTest.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MockTestCreateManyArgs>(args?: SelectSubset<T, MockTestCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MockTests and returns the data saved in the database.
     * @param {MockTestCreateManyAndReturnArgs} args - Arguments to create many MockTests.
     * @example
     * // Create many MockTests
     * const mockTest = await prisma.mockTest.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MockTests and only return the `submittedAt`
     * const mockTestWithSubmittedAtOnly = await prisma.mockTest.createManyAndReturn({ 
     *   select: { submittedAt: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MockTestCreateManyAndReturnArgs>(args?: SelectSubset<T, MockTestCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a MockTest.
     * @param {MockTestDeleteArgs} args - Arguments to delete one MockTest.
     * @example
     * // Delete one MockTest
     * const MockTest = await prisma.mockTest.delete({
     *   where: {
     *     // ... filter to delete one MockTest
     *   }
     * })
     * 
     */
    delete<T extends MockTestDeleteArgs>(args: SelectSubset<T, MockTestDeleteArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one MockTest.
     * @param {MockTestUpdateArgs} args - Arguments to update one MockTest.
     * @example
     * // Update one MockTest
     * const mockTest = await prisma.mockTest.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MockTestUpdateArgs>(args: SelectSubset<T, MockTestUpdateArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more MockTests.
     * @param {MockTestDeleteManyArgs} args - Arguments to filter MockTests to delete.
     * @example
     * // Delete a few MockTests
     * const { count } = await prisma.mockTest.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MockTestDeleteManyArgs>(args?: SelectSubset<T, MockTestDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MockTests.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MockTests
     * const mockTest = await prisma.mockTest.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MockTestUpdateManyArgs>(args: SelectSubset<T, MockTestUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one MockTest.
     * @param {MockTestUpsertArgs} args - Arguments to update or create a MockTest.
     * @example
     * // Update or create a MockTest
     * const mockTest = await prisma.mockTest.upsert({
     *   create: {
     *     // ... data to create a MockTest
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MockTest we want to update
     *   }
     * })
     */
    upsert<T extends MockTestUpsertArgs>(args: SelectSubset<T, MockTestUpsertArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of MockTests.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestCountArgs} args - Arguments to filter MockTests to count.
     * @example
     * // Count the number of MockTests
     * const count = await prisma.mockTest.count({
     *   where: {
     *     // ... the filter for the MockTests we want to count
     *   }
     * })
    **/
    count<T extends MockTestCountArgs>(
      args?: Subset<T, MockTestCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MockTestCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MockTest.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends MockTestAggregateArgs>(args: Subset<T, MockTestAggregateArgs>): Prisma.PrismaPromise<GetMockTestAggregateType<T>>

    /**
     * Group by MockTest.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockTestGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends MockTestGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MockTestGroupByArgs['orderBy'] }
        : { orderBy?: MockTestGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, MockTestGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMockTestGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MockTest model
   */
  readonly fields: MockTestFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MockTest.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MockTestClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    questions<T extends MockTest$questionsArgs<ExtArgs> = {}>(args?: Subset<T, MockTest$questionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findMany"> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the MockTest model
   */ 
  interface MockTestFieldRefs {
    readonly submittedAt: FieldRef<"MockTest", 'DateTime'>
    readonly id: FieldRef<"MockTest", 'String'>
    readonly studentId: FieldRef<"MockTest", 'String'>
    readonly subjectId: FieldRef<"MockTest", 'String'>
    readonly subjectCode: FieldRef<"MockTest", 'String'>
    readonly subjectName: FieldRef<"MockTest", 'String'>
    readonly weakTopics: FieldRef<"MockTest", 'String[]'>
    readonly totalQ: FieldRef<"MockTest", 'Int'>
    readonly score: FieldRef<"MockTest", 'Int'>
    readonly maxScore: FieldRef<"MockTest", 'Int'>
    readonly percentage: FieldRef<"MockTest", 'Float'>
    readonly timeTaken: FieldRef<"MockTest", 'Int'>
    readonly createdAt: FieldRef<"MockTest", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * MockTest findUnique
   */
  export type MockTestFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter, which MockTest to fetch.
     */
    where: MockTestWhereUniqueInput
  }

  /**
   * MockTest findUniqueOrThrow
   */
  export type MockTestFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter, which MockTest to fetch.
     */
    where: MockTestWhereUniqueInput
  }

  /**
   * MockTest findFirst
   */
  export type MockTestFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter, which MockTest to fetch.
     */
    where?: MockTestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockTests to fetch.
     */
    orderBy?: MockTestOrderByWithRelationInput | MockTestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MockTests.
     */
    cursor?: MockTestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockTests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockTests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MockTests.
     */
    distinct?: MockTestScalarFieldEnum | MockTestScalarFieldEnum[]
  }

  /**
   * MockTest findFirstOrThrow
   */
  export type MockTestFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter, which MockTest to fetch.
     */
    where?: MockTestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockTests to fetch.
     */
    orderBy?: MockTestOrderByWithRelationInput | MockTestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MockTests.
     */
    cursor?: MockTestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockTests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockTests.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MockTests.
     */
    distinct?: MockTestScalarFieldEnum | MockTestScalarFieldEnum[]
  }

  /**
   * MockTest findMany
   */
  export type MockTestFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter, which MockTests to fetch.
     */
    where?: MockTestWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockTests to fetch.
     */
    orderBy?: MockTestOrderByWithRelationInput | MockTestOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MockTests.
     */
    cursor?: MockTestWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockTests from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockTests.
     */
    skip?: number
    distinct?: MockTestScalarFieldEnum | MockTestScalarFieldEnum[]
  }

  /**
   * MockTest create
   */
  export type MockTestCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * The data needed to create a MockTest.
     */
    data: XOR<MockTestCreateInput, MockTestUncheckedCreateInput>
  }

  /**
   * MockTest createMany
   */
  export type MockTestCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MockTests.
     */
    data: MockTestCreateManyInput | MockTestCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MockTest createManyAndReturn
   */
  export type MockTestCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many MockTests.
     */
    data: MockTestCreateManyInput | MockTestCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MockTest update
   */
  export type MockTestUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * The data needed to update a MockTest.
     */
    data: XOR<MockTestUpdateInput, MockTestUncheckedUpdateInput>
    /**
     * Choose, which MockTest to update.
     */
    where: MockTestWhereUniqueInput
  }

  /**
   * MockTest updateMany
   */
  export type MockTestUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MockTests.
     */
    data: XOR<MockTestUpdateManyMutationInput, MockTestUncheckedUpdateManyInput>
    /**
     * Filter which MockTests to update
     */
    where?: MockTestWhereInput
  }

  /**
   * MockTest upsert
   */
  export type MockTestUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * The filter to search for the MockTest to update in case it exists.
     */
    where: MockTestWhereUniqueInput
    /**
     * In case the MockTest found by the `where` argument doesn't exist, create a new MockTest with this data.
     */
    create: XOR<MockTestCreateInput, MockTestUncheckedCreateInput>
    /**
     * In case the MockTest was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MockTestUpdateInput, MockTestUncheckedUpdateInput>
  }

  /**
   * MockTest delete
   */
  export type MockTestDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
    /**
     * Filter which MockTest to delete.
     */
    where: MockTestWhereUniqueInput
  }

  /**
   * MockTest deleteMany
   */
  export type MockTestDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MockTests to delete
     */
    where?: MockTestWhereInput
  }

  /**
   * MockTest.questions
   */
  export type MockTest$questionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    where?: MockQuestionWhereInput
    orderBy?: MockQuestionOrderByWithRelationInput | MockQuestionOrderByWithRelationInput[]
    cursor?: MockQuestionWhereUniqueInput
    take?: number
    skip?: number
    distinct?: MockQuestionScalarFieldEnum | MockQuestionScalarFieldEnum[]
  }

  /**
   * MockTest without action
   */
  export type MockTestDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockTest
     */
    select?: MockTestSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockTestInclude<ExtArgs> | null
  }


  /**
   * Model MockQuestion
   */

  export type AggregateMockQuestion = {
    _count: MockQuestionCountAggregateOutputType | null
    _avg: MockQuestionAvgAggregateOutputType | null
    _sum: MockQuestionSumAggregateOutputType | null
    _min: MockQuestionMinAggregateOutputType | null
    _max: MockQuestionMaxAggregateOutputType | null
  }

  export type MockQuestionAvgAggregateOutputType = {
    correctAnswer: number | null
    studentAnswer: number | null
  }

  export type MockQuestionSumAggregateOutputType = {
    correctAnswer: number | null
    studentAnswer: number | null
  }

  export type MockQuestionMinAggregateOutputType = {
    id: string | null
    mockTestId: string | null
    questionText: string | null
    correctAnswer: number | null
    studentAnswer: number | null
    isCorrect: boolean | null
    explanation: string | null
    topic: string | null
    difficulty: string | null
  }

  export type MockQuestionMaxAggregateOutputType = {
    id: string | null
    mockTestId: string | null
    questionText: string | null
    correctAnswer: number | null
    studentAnswer: number | null
    isCorrect: boolean | null
    explanation: string | null
    topic: string | null
    difficulty: string | null
  }

  export type MockQuestionCountAggregateOutputType = {
    id: number
    mockTestId: number
    questionText: number
    options: number
    correctAnswer: number
    studentAnswer: number
    isCorrect: number
    explanation: number
    topic: number
    difficulty: number
    _all: number
  }


  export type MockQuestionAvgAggregateInputType = {
    correctAnswer?: true
    studentAnswer?: true
  }

  export type MockQuestionSumAggregateInputType = {
    correctAnswer?: true
    studentAnswer?: true
  }

  export type MockQuestionMinAggregateInputType = {
    id?: true
    mockTestId?: true
    questionText?: true
    correctAnswer?: true
    studentAnswer?: true
    isCorrect?: true
    explanation?: true
    topic?: true
    difficulty?: true
  }

  export type MockQuestionMaxAggregateInputType = {
    id?: true
    mockTestId?: true
    questionText?: true
    correctAnswer?: true
    studentAnswer?: true
    isCorrect?: true
    explanation?: true
    topic?: true
    difficulty?: true
  }

  export type MockQuestionCountAggregateInputType = {
    id?: true
    mockTestId?: true
    questionText?: true
    options?: true
    correctAnswer?: true
    studentAnswer?: true
    isCorrect?: true
    explanation?: true
    topic?: true
    difficulty?: true
    _all?: true
  }

  export type MockQuestionAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MockQuestion to aggregate.
     */
    where?: MockQuestionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockQuestions to fetch.
     */
    orderBy?: MockQuestionOrderByWithRelationInput | MockQuestionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: MockQuestionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockQuestions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockQuestions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned MockQuestions
    **/
    _count?: true | MockQuestionCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: MockQuestionAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: MockQuestionSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: MockQuestionMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: MockQuestionMaxAggregateInputType
  }

  export type GetMockQuestionAggregateType<T extends MockQuestionAggregateArgs> = {
        [P in keyof T & keyof AggregateMockQuestion]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateMockQuestion[P]>
      : GetScalarType<T[P], AggregateMockQuestion[P]>
  }




  export type MockQuestionGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: MockQuestionWhereInput
    orderBy?: MockQuestionOrderByWithAggregationInput | MockQuestionOrderByWithAggregationInput[]
    by: MockQuestionScalarFieldEnum[] | MockQuestionScalarFieldEnum
    having?: MockQuestionScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: MockQuestionCountAggregateInputType | true
    _avg?: MockQuestionAvgAggregateInputType
    _sum?: MockQuestionSumAggregateInputType
    _min?: MockQuestionMinAggregateInputType
    _max?: MockQuestionMaxAggregateInputType
  }

  export type MockQuestionGroupByOutputType = {
    id: string
    mockTestId: string
    questionText: string
    options: string[]
    correctAnswer: number
    studentAnswer: number | null
    isCorrect: boolean | null
    explanation: string
    topic: string
    difficulty: string
    _count: MockQuestionCountAggregateOutputType | null
    _avg: MockQuestionAvgAggregateOutputType | null
    _sum: MockQuestionSumAggregateOutputType | null
    _min: MockQuestionMinAggregateOutputType | null
    _max: MockQuestionMaxAggregateOutputType | null
  }

  type GetMockQuestionGroupByPayload<T extends MockQuestionGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<MockQuestionGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof MockQuestionGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], MockQuestionGroupByOutputType[P]>
            : GetScalarType<T[P], MockQuestionGroupByOutputType[P]>
        }
      >
    >


  export type MockQuestionSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    mockTestId?: boolean
    questionText?: boolean
    options?: boolean
    correctAnswer?: boolean
    studentAnswer?: boolean
    isCorrect?: boolean
    explanation?: boolean
    topic?: boolean
    difficulty?: boolean
    mockTest?: boolean | MockTestDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mockQuestion"]>

  export type MockQuestionSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    mockTestId?: boolean
    questionText?: boolean
    options?: boolean
    correctAnswer?: boolean
    studentAnswer?: boolean
    isCorrect?: boolean
    explanation?: boolean
    topic?: boolean
    difficulty?: boolean
    mockTest?: boolean | MockTestDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["mockQuestion"]>

  export type MockQuestionSelectScalar = {
    id?: boolean
    mockTestId?: boolean
    questionText?: boolean
    options?: boolean
    correctAnswer?: boolean
    studentAnswer?: boolean
    isCorrect?: boolean
    explanation?: boolean
    topic?: boolean
    difficulty?: boolean
  }

  export type MockQuestionInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    mockTest?: boolean | MockTestDefaultArgs<ExtArgs>
  }
  export type MockQuestionIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    mockTest?: boolean | MockTestDefaultArgs<ExtArgs>
  }

  export type $MockQuestionPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "MockQuestion"
    objects: {
      mockTest: Prisma.$MockTestPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: string
      mockTestId: string
      questionText: string
      options: string[]
      correctAnswer: number
      studentAnswer: number | null
      isCorrect: boolean | null
      explanation: string
      topic: string
      difficulty: string
    }, ExtArgs["result"]["mockQuestion"]>
    composites: {}
  }

  type MockQuestionGetPayload<S extends boolean | null | undefined | MockQuestionDefaultArgs> = $Result.GetResult<Prisma.$MockQuestionPayload, S>

  type MockQuestionCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = 
    Omit<MockQuestionFindManyArgs, 'select' | 'include' | 'distinct'> & {
      select?: MockQuestionCountAggregateInputType | true
    }

  export interface MockQuestionDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['MockQuestion'], meta: { name: 'MockQuestion' } }
    /**
     * Find zero or one MockQuestion that matches the filter.
     * @param {MockQuestionFindUniqueArgs} args - Arguments to find a MockQuestion
     * @example
     * // Get one MockQuestion
     * const mockQuestion = await prisma.mockQuestion.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends MockQuestionFindUniqueArgs>(args: SelectSubset<T, MockQuestionFindUniqueArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findUnique"> | null, null, ExtArgs>

    /**
     * Find one MockQuestion that matches the filter or throw an error with `error.code='P2025'` 
     * if no matches were found.
     * @param {MockQuestionFindUniqueOrThrowArgs} args - Arguments to find a MockQuestion
     * @example
     * // Get one MockQuestion
     * const mockQuestion = await prisma.mockQuestion.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends MockQuestionFindUniqueOrThrowArgs>(args: SelectSubset<T, MockQuestionFindUniqueOrThrowArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findUniqueOrThrow">, never, ExtArgs>

    /**
     * Find the first MockQuestion that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionFindFirstArgs} args - Arguments to find a MockQuestion
     * @example
     * // Get one MockQuestion
     * const mockQuestion = await prisma.mockQuestion.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends MockQuestionFindFirstArgs>(args?: SelectSubset<T, MockQuestionFindFirstArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findFirst"> | null, null, ExtArgs>

    /**
     * Find the first MockQuestion that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionFindFirstOrThrowArgs} args - Arguments to find a MockQuestion
     * @example
     * // Get one MockQuestion
     * const mockQuestion = await prisma.mockQuestion.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends MockQuestionFindFirstOrThrowArgs>(args?: SelectSubset<T, MockQuestionFindFirstOrThrowArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findFirstOrThrow">, never, ExtArgs>

    /**
     * Find zero or more MockQuestions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all MockQuestions
     * const mockQuestions = await prisma.mockQuestion.findMany()
     * 
     * // Get first 10 MockQuestions
     * const mockQuestions = await prisma.mockQuestion.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const mockQuestionWithIdOnly = await prisma.mockQuestion.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends MockQuestionFindManyArgs>(args?: SelectSubset<T, MockQuestionFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "findMany">>

    /**
     * Create a MockQuestion.
     * @param {MockQuestionCreateArgs} args - Arguments to create a MockQuestion.
     * @example
     * // Create one MockQuestion
     * const MockQuestion = await prisma.mockQuestion.create({
     *   data: {
     *     // ... data to create a MockQuestion
     *   }
     * })
     * 
     */
    create<T extends MockQuestionCreateArgs>(args: SelectSubset<T, MockQuestionCreateArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "create">, never, ExtArgs>

    /**
     * Create many MockQuestions.
     * @param {MockQuestionCreateManyArgs} args - Arguments to create many MockQuestions.
     * @example
     * // Create many MockQuestions
     * const mockQuestion = await prisma.mockQuestion.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends MockQuestionCreateManyArgs>(args?: SelectSubset<T, MockQuestionCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many MockQuestions and returns the data saved in the database.
     * @param {MockQuestionCreateManyAndReturnArgs} args - Arguments to create many MockQuestions.
     * @example
     * // Create many MockQuestions
     * const mockQuestion = await prisma.mockQuestion.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many MockQuestions and only return the `id`
     * const mockQuestionWithIdOnly = await prisma.mockQuestion.createManyAndReturn({ 
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends MockQuestionCreateManyAndReturnArgs>(args?: SelectSubset<T, MockQuestionCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "createManyAndReturn">>

    /**
     * Delete a MockQuestion.
     * @param {MockQuestionDeleteArgs} args - Arguments to delete one MockQuestion.
     * @example
     * // Delete one MockQuestion
     * const MockQuestion = await prisma.mockQuestion.delete({
     *   where: {
     *     // ... filter to delete one MockQuestion
     *   }
     * })
     * 
     */
    delete<T extends MockQuestionDeleteArgs>(args: SelectSubset<T, MockQuestionDeleteArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "delete">, never, ExtArgs>

    /**
     * Update one MockQuestion.
     * @param {MockQuestionUpdateArgs} args - Arguments to update one MockQuestion.
     * @example
     * // Update one MockQuestion
     * const mockQuestion = await prisma.mockQuestion.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends MockQuestionUpdateArgs>(args: SelectSubset<T, MockQuestionUpdateArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "update">, never, ExtArgs>

    /**
     * Delete zero or more MockQuestions.
     * @param {MockQuestionDeleteManyArgs} args - Arguments to filter MockQuestions to delete.
     * @example
     * // Delete a few MockQuestions
     * const { count } = await prisma.mockQuestion.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends MockQuestionDeleteManyArgs>(args?: SelectSubset<T, MockQuestionDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more MockQuestions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many MockQuestions
     * const mockQuestion = await prisma.mockQuestion.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends MockQuestionUpdateManyArgs>(args: SelectSubset<T, MockQuestionUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create or update one MockQuestion.
     * @param {MockQuestionUpsertArgs} args - Arguments to update or create a MockQuestion.
     * @example
     * // Update or create a MockQuestion
     * const mockQuestion = await prisma.mockQuestion.upsert({
     *   create: {
     *     // ... data to create a MockQuestion
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the MockQuestion we want to update
     *   }
     * })
     */
    upsert<T extends MockQuestionUpsertArgs>(args: SelectSubset<T, MockQuestionUpsertArgs<ExtArgs>>): Prisma__MockQuestionClient<$Result.GetResult<Prisma.$MockQuestionPayload<ExtArgs>, T, "upsert">, never, ExtArgs>


    /**
     * Count the number of MockQuestions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionCountArgs} args - Arguments to filter MockQuestions to count.
     * @example
     * // Count the number of MockQuestions
     * const count = await prisma.mockQuestion.count({
     *   where: {
     *     // ... the filter for the MockQuestions we want to count
     *   }
     * })
    **/
    count<T extends MockQuestionCountArgs>(
      args?: Subset<T, MockQuestionCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], MockQuestionCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a MockQuestion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends MockQuestionAggregateArgs>(args: Subset<T, MockQuestionAggregateArgs>): Prisma.PrismaPromise<GetMockQuestionAggregateType<T>>

    /**
     * Group by MockQuestion.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {MockQuestionGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends MockQuestionGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: MockQuestionGroupByArgs['orderBy'] }
        : { orderBy?: MockQuestionGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, MockQuestionGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetMockQuestionGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the MockQuestion model
   */
  readonly fields: MockQuestionFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for MockQuestion.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__MockQuestionClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    mockTest<T extends MockTestDefaultArgs<ExtArgs> = {}>(args?: Subset<T, MockTestDefaultArgs<ExtArgs>>): Prisma__MockTestClient<$Result.GetResult<Prisma.$MockTestPayload<ExtArgs>, T, "findUniqueOrThrow"> | Null, Null, ExtArgs>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the MockQuestion model
   */ 
  interface MockQuestionFieldRefs {
    readonly id: FieldRef<"MockQuestion", 'String'>
    readonly mockTestId: FieldRef<"MockQuestion", 'String'>
    readonly questionText: FieldRef<"MockQuestion", 'String'>
    readonly options: FieldRef<"MockQuestion", 'String[]'>
    readonly correctAnswer: FieldRef<"MockQuestion", 'Int'>
    readonly studentAnswer: FieldRef<"MockQuestion", 'Int'>
    readonly isCorrect: FieldRef<"MockQuestion", 'Boolean'>
    readonly explanation: FieldRef<"MockQuestion", 'String'>
    readonly topic: FieldRef<"MockQuestion", 'String'>
    readonly difficulty: FieldRef<"MockQuestion", 'String'>
  }
    

  // Custom InputTypes
  /**
   * MockQuestion findUnique
   */
  export type MockQuestionFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter, which MockQuestion to fetch.
     */
    where: MockQuestionWhereUniqueInput
  }

  /**
   * MockQuestion findUniqueOrThrow
   */
  export type MockQuestionFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter, which MockQuestion to fetch.
     */
    where: MockQuestionWhereUniqueInput
  }

  /**
   * MockQuestion findFirst
   */
  export type MockQuestionFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter, which MockQuestion to fetch.
     */
    where?: MockQuestionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockQuestions to fetch.
     */
    orderBy?: MockQuestionOrderByWithRelationInput | MockQuestionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MockQuestions.
     */
    cursor?: MockQuestionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockQuestions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockQuestions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MockQuestions.
     */
    distinct?: MockQuestionScalarFieldEnum | MockQuestionScalarFieldEnum[]
  }

  /**
   * MockQuestion findFirstOrThrow
   */
  export type MockQuestionFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter, which MockQuestion to fetch.
     */
    where?: MockQuestionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockQuestions to fetch.
     */
    orderBy?: MockQuestionOrderByWithRelationInput | MockQuestionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for MockQuestions.
     */
    cursor?: MockQuestionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockQuestions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockQuestions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of MockQuestions.
     */
    distinct?: MockQuestionScalarFieldEnum | MockQuestionScalarFieldEnum[]
  }

  /**
   * MockQuestion findMany
   */
  export type MockQuestionFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter, which MockQuestions to fetch.
     */
    where?: MockQuestionWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of MockQuestions to fetch.
     */
    orderBy?: MockQuestionOrderByWithRelationInput | MockQuestionOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing MockQuestions.
     */
    cursor?: MockQuestionWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` MockQuestions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` MockQuestions.
     */
    skip?: number
    distinct?: MockQuestionScalarFieldEnum | MockQuestionScalarFieldEnum[]
  }

  /**
   * MockQuestion create
   */
  export type MockQuestionCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * The data needed to create a MockQuestion.
     */
    data: XOR<MockQuestionCreateInput, MockQuestionUncheckedCreateInput>
  }

  /**
   * MockQuestion createMany
   */
  export type MockQuestionCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many MockQuestions.
     */
    data: MockQuestionCreateManyInput | MockQuestionCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * MockQuestion createManyAndReturn
   */
  export type MockQuestionCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * The data used to create many MockQuestions.
     */
    data: MockQuestionCreateManyInput | MockQuestionCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * MockQuestion update
   */
  export type MockQuestionUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * The data needed to update a MockQuestion.
     */
    data: XOR<MockQuestionUpdateInput, MockQuestionUncheckedUpdateInput>
    /**
     * Choose, which MockQuestion to update.
     */
    where: MockQuestionWhereUniqueInput
  }

  /**
   * MockQuestion updateMany
   */
  export type MockQuestionUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update MockQuestions.
     */
    data: XOR<MockQuestionUpdateManyMutationInput, MockQuestionUncheckedUpdateManyInput>
    /**
     * Filter which MockQuestions to update
     */
    where?: MockQuestionWhereInput
  }

  /**
   * MockQuestion upsert
   */
  export type MockQuestionUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * The filter to search for the MockQuestion to update in case it exists.
     */
    where: MockQuestionWhereUniqueInput
    /**
     * In case the MockQuestion found by the `where` argument doesn't exist, create a new MockQuestion with this data.
     */
    create: XOR<MockQuestionCreateInput, MockQuestionUncheckedCreateInput>
    /**
     * In case the MockQuestion was found with the provided `where` argument, update it with this data.
     */
    update: XOR<MockQuestionUpdateInput, MockQuestionUncheckedUpdateInput>
  }

  /**
   * MockQuestion delete
   */
  export type MockQuestionDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
    /**
     * Filter which MockQuestion to delete.
     */
    where: MockQuestionWhereUniqueInput
  }

  /**
   * MockQuestion deleteMany
   */
  export type MockQuestionDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which MockQuestions to delete
     */
    where?: MockQuestionWhereInput
  }

  /**
   * MockQuestion without action
   */
  export type MockQuestionDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the MockQuestion
     */
    select?: MockQuestionSelect<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: MockQuestionInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const StudentScalarFieldEnum: {
    id: 'id',
    name: 'name',
    rollNumber: 'rollNumber',
    department: 'department',
    semester: 'semester',
    createdAt: 'createdAt'
  };

  export type StudentScalarFieldEnum = (typeof StudentScalarFieldEnum)[keyof typeof StudentScalarFieldEnum]


  export const SubjectScalarFieldEnum: {
    id: 'id',
    name: 'name',
    code: 'code',
    department: 'department',
    semester: 'semester'
  };

  export type SubjectScalarFieldEnum = (typeof SubjectScalarFieldEnum)[keyof typeof SubjectScalarFieldEnum]


  export const AttendanceScalarFieldEnum: {
    id: 'id',
    studentId: 'studentId',
    subjectId: 'subjectId',
    percentage: 'percentage',
    updatedAt: 'updatedAt'
  };

  export type AttendanceScalarFieldEnum = (typeof AttendanceScalarFieldEnum)[keyof typeof AttendanceScalarFieldEnum]


  export const InternalMarkScalarFieldEnum: {
    id: 'id',
    studentId: 'studentId',
    subjectId: 'subjectId',
    mark: 'mark',
    maxMark: 'maxMark',
    assessmentType: 'assessmentType',
    updatedAt: 'updatedAt'
  };

  export type InternalMarkScalarFieldEnum = (typeof InternalMarkScalarFieldEnum)[keyof typeof InternalMarkScalarFieldEnum]


  export const RecommendationLogScalarFieldEnum: {
    id: 'id',
    studentId: 'studentId',
    query: 'query',
    detectedIntent: 'detectedIntent',
    agentsUsed: 'agentsUsed',
    fusedResponse: 'fusedResponse',
    confidenceScore: 'confidenceScore',
    studyPlan: 'studyPlan',
    createdAt: 'createdAt'
  };

  export type RecommendationLogScalarFieldEnum = (typeof RecommendationLogScalarFieldEnum)[keyof typeof RecommendationLogScalarFieldEnum]


  export const MockTestScalarFieldEnum: {
    submittedAt: 'submittedAt',
    id: 'id',
    studentId: 'studentId',
    subjectId: 'subjectId',
    subjectCode: 'subjectCode',
    subjectName: 'subjectName',
    weakTopics: 'weakTopics',
    totalQ: 'totalQ',
    score: 'score',
    maxScore: 'maxScore',
    percentage: 'percentage',
    timeTaken: 'timeTaken',
    createdAt: 'createdAt'
  };

  export type MockTestScalarFieldEnum = (typeof MockTestScalarFieldEnum)[keyof typeof MockTestScalarFieldEnum]


  export const MockQuestionScalarFieldEnum: {
    id: 'id',
    mockTestId: 'mockTestId',
    questionText: 'questionText',
    options: 'options',
    correctAnswer: 'correctAnswer',
    studentAnswer: 'studentAnswer',
    isCorrect: 'isCorrect',
    explanation: 'explanation',
    topic: 'topic',
    difficulty: 'difficulty'
  };

  export type MockQuestionScalarFieldEnum = (typeof MockQuestionScalarFieldEnum)[keyof typeof MockQuestionScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const JsonNullValueInput: {
    JsonNull: typeof JsonNull
  };

  export type JsonNullValueInput = (typeof JsonNullValueInput)[keyof typeof JsonNullValueInput]


  export const NullableJsonNullValueInput: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull
  };

  export type NullableJsonNullValueInput = (typeof NullableJsonNullValueInput)[keyof typeof NullableJsonNullValueInput]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const JsonNullValueFilter: {
    DbNull: typeof DbNull,
    JsonNull: typeof JsonNull,
    AnyNull: typeof AnyNull
  };

  export type JsonNullValueFilter = (typeof JsonNullValueFilter)[keyof typeof JsonNullValueFilter]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  /**
   * Field references 
   */


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    


  /**
   * Reference to a field of type 'Json'
   */
  export type JsonFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Json'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    
  /**
   * Deep Input Types
   */


  export type StudentWhereInput = {
    AND?: StudentWhereInput | StudentWhereInput[]
    OR?: StudentWhereInput[]
    NOT?: StudentWhereInput | StudentWhereInput[]
    id?: StringFilter<"Student"> | string
    name?: StringFilter<"Student"> | string
    rollNumber?: StringFilter<"Student"> | string
    department?: StringFilter<"Student"> | string
    semester?: IntFilter<"Student"> | number
    createdAt?: DateTimeFilter<"Student"> | Date | string
  }

  export type StudentOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    rollNumber?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    createdAt?: SortOrder
  }

  export type StudentWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    rollNumber?: string
    AND?: StudentWhereInput | StudentWhereInput[]
    OR?: StudentWhereInput[]
    NOT?: StudentWhereInput | StudentWhereInput[]
    name?: StringFilter<"Student"> | string
    department?: StringFilter<"Student"> | string
    semester?: IntFilter<"Student"> | number
    createdAt?: DateTimeFilter<"Student"> | Date | string
  }, "id" | "rollNumber">

  export type StudentOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    rollNumber?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    createdAt?: SortOrder
    _count?: StudentCountOrderByAggregateInput
    _avg?: StudentAvgOrderByAggregateInput
    _max?: StudentMaxOrderByAggregateInput
    _min?: StudentMinOrderByAggregateInput
    _sum?: StudentSumOrderByAggregateInput
  }

  export type StudentScalarWhereWithAggregatesInput = {
    AND?: StudentScalarWhereWithAggregatesInput | StudentScalarWhereWithAggregatesInput[]
    OR?: StudentScalarWhereWithAggregatesInput[]
    NOT?: StudentScalarWhereWithAggregatesInput | StudentScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Student"> | string
    name?: StringWithAggregatesFilter<"Student"> | string
    rollNumber?: StringWithAggregatesFilter<"Student"> | string
    department?: StringWithAggregatesFilter<"Student"> | string
    semester?: IntWithAggregatesFilter<"Student"> | number
    createdAt?: DateTimeWithAggregatesFilter<"Student"> | Date | string
  }

  export type SubjectWhereInput = {
    AND?: SubjectWhereInput | SubjectWhereInput[]
    OR?: SubjectWhereInput[]
    NOT?: SubjectWhereInput | SubjectWhereInput[]
    id?: StringFilter<"Subject"> | string
    name?: StringFilter<"Subject"> | string
    code?: StringFilter<"Subject"> | string
    department?: StringFilter<"Subject"> | string
    semester?: IntFilter<"Subject"> | number
  }

  export type SubjectOrderByWithRelationInput = {
    id?: SortOrder
    name?: SortOrder
    code?: SortOrder
    department?: SortOrder
    semester?: SortOrder
  }

  export type SubjectWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: SubjectWhereInput | SubjectWhereInput[]
    OR?: SubjectWhereInput[]
    NOT?: SubjectWhereInput | SubjectWhereInput[]
    name?: StringFilter<"Subject"> | string
    code?: StringFilter<"Subject"> | string
    department?: StringFilter<"Subject"> | string
    semester?: IntFilter<"Subject"> | number
  }, "id">

  export type SubjectOrderByWithAggregationInput = {
    id?: SortOrder
    name?: SortOrder
    code?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    _count?: SubjectCountOrderByAggregateInput
    _avg?: SubjectAvgOrderByAggregateInput
    _max?: SubjectMaxOrderByAggregateInput
    _min?: SubjectMinOrderByAggregateInput
    _sum?: SubjectSumOrderByAggregateInput
  }

  export type SubjectScalarWhereWithAggregatesInput = {
    AND?: SubjectScalarWhereWithAggregatesInput | SubjectScalarWhereWithAggregatesInput[]
    OR?: SubjectScalarWhereWithAggregatesInput[]
    NOT?: SubjectScalarWhereWithAggregatesInput | SubjectScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Subject"> | string
    name?: StringWithAggregatesFilter<"Subject"> | string
    code?: StringWithAggregatesFilter<"Subject"> | string
    department?: StringWithAggregatesFilter<"Subject"> | string
    semester?: IntWithAggregatesFilter<"Subject"> | number
  }

  export type AttendanceWhereInput = {
    AND?: AttendanceWhereInput | AttendanceWhereInput[]
    OR?: AttendanceWhereInput[]
    NOT?: AttendanceWhereInput | AttendanceWhereInput[]
    id?: StringFilter<"Attendance"> | string
    studentId?: StringFilter<"Attendance"> | string
    subjectId?: StringFilter<"Attendance"> | string
    percentage?: FloatFilter<"Attendance"> | number
    updatedAt?: DateTimeFilter<"Attendance"> | Date | string
  }

  export type AttendanceOrderByWithRelationInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    percentage?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: AttendanceWhereInput | AttendanceWhereInput[]
    OR?: AttendanceWhereInput[]
    NOT?: AttendanceWhereInput | AttendanceWhereInput[]
    studentId?: StringFilter<"Attendance"> | string
    subjectId?: StringFilter<"Attendance"> | string
    percentage?: FloatFilter<"Attendance"> | number
    updatedAt?: DateTimeFilter<"Attendance"> | Date | string
  }, "id">

  export type AttendanceOrderByWithAggregationInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    percentage?: SortOrder
    updatedAt?: SortOrder
    _count?: AttendanceCountOrderByAggregateInput
    _avg?: AttendanceAvgOrderByAggregateInput
    _max?: AttendanceMaxOrderByAggregateInput
    _min?: AttendanceMinOrderByAggregateInput
    _sum?: AttendanceSumOrderByAggregateInput
  }

  export type AttendanceScalarWhereWithAggregatesInput = {
    AND?: AttendanceScalarWhereWithAggregatesInput | AttendanceScalarWhereWithAggregatesInput[]
    OR?: AttendanceScalarWhereWithAggregatesInput[]
    NOT?: AttendanceScalarWhereWithAggregatesInput | AttendanceScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"Attendance"> | string
    studentId?: StringWithAggregatesFilter<"Attendance"> | string
    subjectId?: StringWithAggregatesFilter<"Attendance"> | string
    percentage?: FloatWithAggregatesFilter<"Attendance"> | number
    updatedAt?: DateTimeWithAggregatesFilter<"Attendance"> | Date | string
  }

  export type InternalMarkWhereInput = {
    AND?: InternalMarkWhereInput | InternalMarkWhereInput[]
    OR?: InternalMarkWhereInput[]
    NOT?: InternalMarkWhereInput | InternalMarkWhereInput[]
    id?: StringFilter<"InternalMark"> | string
    studentId?: StringFilter<"InternalMark"> | string
    subjectId?: StringFilter<"InternalMark"> | string
    mark?: FloatFilter<"InternalMark"> | number
    maxMark?: FloatFilter<"InternalMark"> | number
    assessmentType?: StringFilter<"InternalMark"> | string
    updatedAt?: DateTimeFilter<"InternalMark"> | Date | string
  }

  export type InternalMarkOrderByWithRelationInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    mark?: SortOrder
    maxMark?: SortOrder
    assessmentType?: SortOrder
    updatedAt?: SortOrder
  }

  export type InternalMarkWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: InternalMarkWhereInput | InternalMarkWhereInput[]
    OR?: InternalMarkWhereInput[]
    NOT?: InternalMarkWhereInput | InternalMarkWhereInput[]
    studentId?: StringFilter<"InternalMark"> | string
    subjectId?: StringFilter<"InternalMark"> | string
    mark?: FloatFilter<"InternalMark"> | number
    maxMark?: FloatFilter<"InternalMark"> | number
    assessmentType?: StringFilter<"InternalMark"> | string
    updatedAt?: DateTimeFilter<"InternalMark"> | Date | string
  }, "id">

  export type InternalMarkOrderByWithAggregationInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    mark?: SortOrder
    maxMark?: SortOrder
    assessmentType?: SortOrder
    updatedAt?: SortOrder
    _count?: InternalMarkCountOrderByAggregateInput
    _avg?: InternalMarkAvgOrderByAggregateInput
    _max?: InternalMarkMaxOrderByAggregateInput
    _min?: InternalMarkMinOrderByAggregateInput
    _sum?: InternalMarkSumOrderByAggregateInput
  }

  export type InternalMarkScalarWhereWithAggregatesInput = {
    AND?: InternalMarkScalarWhereWithAggregatesInput | InternalMarkScalarWhereWithAggregatesInput[]
    OR?: InternalMarkScalarWhereWithAggregatesInput[]
    NOT?: InternalMarkScalarWhereWithAggregatesInput | InternalMarkScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"InternalMark"> | string
    studentId?: StringWithAggregatesFilter<"InternalMark"> | string
    subjectId?: StringWithAggregatesFilter<"InternalMark"> | string
    mark?: FloatWithAggregatesFilter<"InternalMark"> | number
    maxMark?: FloatWithAggregatesFilter<"InternalMark"> | number
    assessmentType?: StringWithAggregatesFilter<"InternalMark"> | string
    updatedAt?: DateTimeWithAggregatesFilter<"InternalMark"> | Date | string
  }

  export type RecommendationLogWhereInput = {
    AND?: RecommendationLogWhereInput | RecommendationLogWhereInput[]
    OR?: RecommendationLogWhereInput[]
    NOT?: RecommendationLogWhereInput | RecommendationLogWhereInput[]
    id?: StringFilter<"RecommendationLog"> | string
    studentId?: StringFilter<"RecommendationLog"> | string
    query?: StringFilter<"RecommendationLog"> | string
    detectedIntent?: StringFilter<"RecommendationLog"> | string
    agentsUsed?: StringNullableListFilter<"RecommendationLog">
    fusedResponse?: JsonFilter<"RecommendationLog">
    confidenceScore?: FloatFilter<"RecommendationLog"> | number
    studyPlan?: JsonNullableFilter<"RecommendationLog">
    createdAt?: DateTimeFilter<"RecommendationLog"> | Date | string
  }

  export type RecommendationLogOrderByWithRelationInput = {
    id?: SortOrder
    studentId?: SortOrder
    query?: SortOrder
    detectedIntent?: SortOrder
    agentsUsed?: SortOrder
    fusedResponse?: SortOrder
    confidenceScore?: SortOrder
    studyPlan?: SortOrderInput | SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationLogWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: RecommendationLogWhereInput | RecommendationLogWhereInput[]
    OR?: RecommendationLogWhereInput[]
    NOT?: RecommendationLogWhereInput | RecommendationLogWhereInput[]
    studentId?: StringFilter<"RecommendationLog"> | string
    query?: StringFilter<"RecommendationLog"> | string
    detectedIntent?: StringFilter<"RecommendationLog"> | string
    agentsUsed?: StringNullableListFilter<"RecommendationLog">
    fusedResponse?: JsonFilter<"RecommendationLog">
    confidenceScore?: FloatFilter<"RecommendationLog"> | number
    studyPlan?: JsonNullableFilter<"RecommendationLog">
    createdAt?: DateTimeFilter<"RecommendationLog"> | Date | string
  }, "id">

  export type RecommendationLogOrderByWithAggregationInput = {
    id?: SortOrder
    studentId?: SortOrder
    query?: SortOrder
    detectedIntent?: SortOrder
    agentsUsed?: SortOrder
    fusedResponse?: SortOrder
    confidenceScore?: SortOrder
    studyPlan?: SortOrderInput | SortOrder
    createdAt?: SortOrder
    _count?: RecommendationLogCountOrderByAggregateInput
    _avg?: RecommendationLogAvgOrderByAggregateInput
    _max?: RecommendationLogMaxOrderByAggregateInput
    _min?: RecommendationLogMinOrderByAggregateInput
    _sum?: RecommendationLogSumOrderByAggregateInput
  }

  export type RecommendationLogScalarWhereWithAggregatesInput = {
    AND?: RecommendationLogScalarWhereWithAggregatesInput | RecommendationLogScalarWhereWithAggregatesInput[]
    OR?: RecommendationLogScalarWhereWithAggregatesInput[]
    NOT?: RecommendationLogScalarWhereWithAggregatesInput | RecommendationLogScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"RecommendationLog"> | string
    studentId?: StringWithAggregatesFilter<"RecommendationLog"> | string
    query?: StringWithAggregatesFilter<"RecommendationLog"> | string
    detectedIntent?: StringWithAggregatesFilter<"RecommendationLog"> | string
    agentsUsed?: StringNullableListFilter<"RecommendationLog">
    fusedResponse?: JsonWithAggregatesFilter<"RecommendationLog">
    confidenceScore?: FloatWithAggregatesFilter<"RecommendationLog"> | number
    studyPlan?: JsonNullableWithAggregatesFilter<"RecommendationLog">
    createdAt?: DateTimeWithAggregatesFilter<"RecommendationLog"> | Date | string
  }

  export type MockTestWhereInput = {
    AND?: MockTestWhereInput | MockTestWhereInput[]
    OR?: MockTestWhereInput[]
    NOT?: MockTestWhereInput | MockTestWhereInput[]
    submittedAt?: DateTimeNullableFilter<"MockTest"> | Date | string | null
    id?: StringFilter<"MockTest"> | string
    studentId?: StringFilter<"MockTest"> | string
    subjectId?: StringFilter<"MockTest"> | string
    subjectCode?: StringFilter<"MockTest"> | string
    subjectName?: StringFilter<"MockTest"> | string
    weakTopics?: StringNullableListFilter<"MockTest">
    totalQ?: IntFilter<"MockTest"> | number
    score?: IntFilter<"MockTest"> | number
    maxScore?: IntFilter<"MockTest"> | number
    percentage?: FloatFilter<"MockTest"> | number
    timeTaken?: IntFilter<"MockTest"> | number
    createdAt?: DateTimeFilter<"MockTest"> | Date | string
    questions?: MockQuestionListRelationFilter
  }

  export type MockTestOrderByWithRelationInput = {
    submittedAt?: SortOrderInput | SortOrder
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    subjectCode?: SortOrder
    subjectName?: SortOrder
    weakTopics?: SortOrder
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
    createdAt?: SortOrder
    questions?: MockQuestionOrderByRelationAggregateInput
  }

  export type MockTestWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: MockTestWhereInput | MockTestWhereInput[]
    OR?: MockTestWhereInput[]
    NOT?: MockTestWhereInput | MockTestWhereInput[]
    submittedAt?: DateTimeNullableFilter<"MockTest"> | Date | string | null
    studentId?: StringFilter<"MockTest"> | string
    subjectId?: StringFilter<"MockTest"> | string
    subjectCode?: StringFilter<"MockTest"> | string
    subjectName?: StringFilter<"MockTest"> | string
    weakTopics?: StringNullableListFilter<"MockTest">
    totalQ?: IntFilter<"MockTest"> | number
    score?: IntFilter<"MockTest"> | number
    maxScore?: IntFilter<"MockTest"> | number
    percentage?: FloatFilter<"MockTest"> | number
    timeTaken?: IntFilter<"MockTest"> | number
    createdAt?: DateTimeFilter<"MockTest"> | Date | string
    questions?: MockQuestionListRelationFilter
  }, "id">

  export type MockTestOrderByWithAggregationInput = {
    submittedAt?: SortOrderInput | SortOrder
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    subjectCode?: SortOrder
    subjectName?: SortOrder
    weakTopics?: SortOrder
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
    createdAt?: SortOrder
    _count?: MockTestCountOrderByAggregateInput
    _avg?: MockTestAvgOrderByAggregateInput
    _max?: MockTestMaxOrderByAggregateInput
    _min?: MockTestMinOrderByAggregateInput
    _sum?: MockTestSumOrderByAggregateInput
  }

  export type MockTestScalarWhereWithAggregatesInput = {
    AND?: MockTestScalarWhereWithAggregatesInput | MockTestScalarWhereWithAggregatesInput[]
    OR?: MockTestScalarWhereWithAggregatesInput[]
    NOT?: MockTestScalarWhereWithAggregatesInput | MockTestScalarWhereWithAggregatesInput[]
    submittedAt?: DateTimeNullableWithAggregatesFilter<"MockTest"> | Date | string | null
    id?: StringWithAggregatesFilter<"MockTest"> | string
    studentId?: StringWithAggregatesFilter<"MockTest"> | string
    subjectId?: StringWithAggregatesFilter<"MockTest"> | string
    subjectCode?: StringWithAggregatesFilter<"MockTest"> | string
    subjectName?: StringWithAggregatesFilter<"MockTest"> | string
    weakTopics?: StringNullableListFilter<"MockTest">
    totalQ?: IntWithAggregatesFilter<"MockTest"> | number
    score?: IntWithAggregatesFilter<"MockTest"> | number
    maxScore?: IntWithAggregatesFilter<"MockTest"> | number
    percentage?: FloatWithAggregatesFilter<"MockTest"> | number
    timeTaken?: IntWithAggregatesFilter<"MockTest"> | number
    createdAt?: DateTimeWithAggregatesFilter<"MockTest"> | Date | string
  }

  export type MockQuestionWhereInput = {
    AND?: MockQuestionWhereInput | MockQuestionWhereInput[]
    OR?: MockQuestionWhereInput[]
    NOT?: MockQuestionWhereInput | MockQuestionWhereInput[]
    id?: StringFilter<"MockQuestion"> | string
    mockTestId?: StringFilter<"MockQuestion"> | string
    questionText?: StringFilter<"MockQuestion"> | string
    options?: StringNullableListFilter<"MockQuestion">
    correctAnswer?: IntFilter<"MockQuestion"> | number
    studentAnswer?: IntNullableFilter<"MockQuestion"> | number | null
    isCorrect?: BoolNullableFilter<"MockQuestion"> | boolean | null
    explanation?: StringFilter<"MockQuestion"> | string
    topic?: StringFilter<"MockQuestion"> | string
    difficulty?: StringFilter<"MockQuestion"> | string
    mockTest?: XOR<MockTestRelationFilter, MockTestWhereInput>
  }

  export type MockQuestionOrderByWithRelationInput = {
    id?: SortOrder
    mockTestId?: SortOrder
    questionText?: SortOrder
    options?: SortOrder
    correctAnswer?: SortOrder
    studentAnswer?: SortOrderInput | SortOrder
    isCorrect?: SortOrderInput | SortOrder
    explanation?: SortOrder
    topic?: SortOrder
    difficulty?: SortOrder
    mockTest?: MockTestOrderByWithRelationInput
  }

  export type MockQuestionWhereUniqueInput = Prisma.AtLeast<{
    id?: string
    AND?: MockQuestionWhereInput | MockQuestionWhereInput[]
    OR?: MockQuestionWhereInput[]
    NOT?: MockQuestionWhereInput | MockQuestionWhereInput[]
    mockTestId?: StringFilter<"MockQuestion"> | string
    questionText?: StringFilter<"MockQuestion"> | string
    options?: StringNullableListFilter<"MockQuestion">
    correctAnswer?: IntFilter<"MockQuestion"> | number
    studentAnswer?: IntNullableFilter<"MockQuestion"> | number | null
    isCorrect?: BoolNullableFilter<"MockQuestion"> | boolean | null
    explanation?: StringFilter<"MockQuestion"> | string
    topic?: StringFilter<"MockQuestion"> | string
    difficulty?: StringFilter<"MockQuestion"> | string
    mockTest?: XOR<MockTestRelationFilter, MockTestWhereInput>
  }, "id">

  export type MockQuestionOrderByWithAggregationInput = {
    id?: SortOrder
    mockTestId?: SortOrder
    questionText?: SortOrder
    options?: SortOrder
    correctAnswer?: SortOrder
    studentAnswer?: SortOrderInput | SortOrder
    isCorrect?: SortOrderInput | SortOrder
    explanation?: SortOrder
    topic?: SortOrder
    difficulty?: SortOrder
    _count?: MockQuestionCountOrderByAggregateInput
    _avg?: MockQuestionAvgOrderByAggregateInput
    _max?: MockQuestionMaxOrderByAggregateInput
    _min?: MockQuestionMinOrderByAggregateInput
    _sum?: MockQuestionSumOrderByAggregateInput
  }

  export type MockQuestionScalarWhereWithAggregatesInput = {
    AND?: MockQuestionScalarWhereWithAggregatesInput | MockQuestionScalarWhereWithAggregatesInput[]
    OR?: MockQuestionScalarWhereWithAggregatesInput[]
    NOT?: MockQuestionScalarWhereWithAggregatesInput | MockQuestionScalarWhereWithAggregatesInput[]
    id?: StringWithAggregatesFilter<"MockQuestion"> | string
    mockTestId?: StringWithAggregatesFilter<"MockQuestion"> | string
    questionText?: StringWithAggregatesFilter<"MockQuestion"> | string
    options?: StringNullableListFilter<"MockQuestion">
    correctAnswer?: IntWithAggregatesFilter<"MockQuestion"> | number
    studentAnswer?: IntNullableWithAggregatesFilter<"MockQuestion"> | number | null
    isCorrect?: BoolNullableWithAggregatesFilter<"MockQuestion"> | boolean | null
    explanation?: StringWithAggregatesFilter<"MockQuestion"> | string
    topic?: StringWithAggregatesFilter<"MockQuestion"> | string
    difficulty?: StringWithAggregatesFilter<"MockQuestion"> | string
  }

  export type StudentCreateInput = {
    id?: string
    name: string
    rollNumber: string
    department: string
    semester: number
    createdAt?: Date | string
  }

  export type StudentUncheckedCreateInput = {
    id?: string
    name: string
    rollNumber: string
    department: string
    semester: number
    createdAt?: Date | string
  }

  export type StudentUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rollNumber?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StudentUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rollNumber?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StudentCreateManyInput = {
    id?: string
    name: string
    rollNumber: string
    department: string
    semester: number
    createdAt?: Date | string
  }

  export type StudentUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rollNumber?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type StudentUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    rollNumber?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type SubjectCreateInput = {
    id?: string
    name: string
    code: string
    department: string
    semester: number
  }

  export type SubjectUncheckedCreateInput = {
    id?: string
    name: string
    code: string
    department: string
    semester: number
  }

  export type SubjectUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
  }

  export type SubjectUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
  }

  export type SubjectCreateManyInput = {
    id?: string
    name: string
    code: string
    department: string
    semester: number
  }

  export type SubjectUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
  }

  export type SubjectUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    name?: StringFieldUpdateOperationsInput | string
    code?: StringFieldUpdateOperationsInput | string
    department?: StringFieldUpdateOperationsInput | string
    semester?: IntFieldUpdateOperationsInput | number
  }

  export type AttendanceCreateInput = {
    id?: string
    studentId: string
    subjectId: string
    percentage: number
    updatedAt?: Date | string
  }

  export type AttendanceUncheckedCreateInput = {
    id?: string
    studentId: string
    subjectId: string
    percentage: number
    updatedAt?: Date | string
  }

  export type AttendanceUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    percentage?: FloatFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    percentage?: FloatFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceCreateManyInput = {
    id?: string
    studentId: string
    subjectId: string
    percentage: number
    updatedAt?: Date | string
  }

  export type AttendanceUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    percentage?: FloatFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type AttendanceUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    percentage?: FloatFieldUpdateOperationsInput | number
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type InternalMarkCreateInput = {
    id?: string
    studentId: string
    subjectId: string
    mark: number
    maxMark: number
    assessmentType: string
    updatedAt?: Date | string
  }

  export type InternalMarkUncheckedCreateInput = {
    id?: string
    studentId: string
    subjectId: string
    mark: number
    maxMark: number
    assessmentType: string
    updatedAt?: Date | string
  }

  export type InternalMarkUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    mark?: FloatFieldUpdateOperationsInput | number
    maxMark?: FloatFieldUpdateOperationsInput | number
    assessmentType?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type InternalMarkUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    mark?: FloatFieldUpdateOperationsInput | number
    maxMark?: FloatFieldUpdateOperationsInput | number
    assessmentType?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type InternalMarkCreateManyInput = {
    id?: string
    studentId: string
    subjectId: string
    mark: number
    maxMark: number
    assessmentType: string
    updatedAt?: Date | string
  }

  export type InternalMarkUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    mark?: FloatFieldUpdateOperationsInput | number
    maxMark?: FloatFieldUpdateOperationsInput | number
    assessmentType?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type InternalMarkUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    mark?: FloatFieldUpdateOperationsInput | number
    maxMark?: FloatFieldUpdateOperationsInput | number
    assessmentType?: StringFieldUpdateOperationsInput | string
    updatedAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationLogCreateInput = {
    id?: string
    studentId: string
    query: string
    detectedIntent: string
    agentsUsed?: RecommendationLogCreateagentsUsedInput | string[]
    fusedResponse: JsonNullValueInput | InputJsonValue
    confidenceScore: number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type RecommendationLogUncheckedCreateInput = {
    id?: string
    studentId: string
    query: string
    detectedIntent: string
    agentsUsed?: RecommendationLogCreateagentsUsedInput | string[]
    fusedResponse: JsonNullValueInput | InputJsonValue
    confidenceScore: number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type RecommendationLogUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    query?: StringFieldUpdateOperationsInput | string
    detectedIntent?: StringFieldUpdateOperationsInput | string
    agentsUsed?: RecommendationLogUpdateagentsUsedInput | string[]
    fusedResponse?: JsonNullValueInput | InputJsonValue
    confidenceScore?: FloatFieldUpdateOperationsInput | number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationLogUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    query?: StringFieldUpdateOperationsInput | string
    detectedIntent?: StringFieldUpdateOperationsInput | string
    agentsUsed?: RecommendationLogUpdateagentsUsedInput | string[]
    fusedResponse?: JsonNullValueInput | InputJsonValue
    confidenceScore?: FloatFieldUpdateOperationsInput | number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationLogCreateManyInput = {
    id?: string
    studentId: string
    query: string
    detectedIntent: string
    agentsUsed?: RecommendationLogCreateagentsUsedInput | string[]
    fusedResponse: JsonNullValueInput | InputJsonValue
    confidenceScore: number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: Date | string
  }

  export type RecommendationLogUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    query?: StringFieldUpdateOperationsInput | string
    detectedIntent?: StringFieldUpdateOperationsInput | string
    agentsUsed?: RecommendationLogUpdateagentsUsedInput | string[]
    fusedResponse?: JsonNullValueInput | InputJsonValue
    confidenceScore?: FloatFieldUpdateOperationsInput | number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type RecommendationLogUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    query?: StringFieldUpdateOperationsInput | string
    detectedIntent?: StringFieldUpdateOperationsInput | string
    agentsUsed?: RecommendationLogUpdateagentsUsedInput | string[]
    fusedResponse?: JsonNullValueInput | InputJsonValue
    confidenceScore?: FloatFieldUpdateOperationsInput | number
    studyPlan?: NullableJsonNullValueInput | InputJsonValue
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MockTestCreateInput = {
    submittedAt?: Date | string | null
    id?: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics?: MockTestCreateweakTopicsInput | string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt?: Date | string
    questions?: MockQuestionCreateNestedManyWithoutMockTestInput
  }

  export type MockTestUncheckedCreateInput = {
    submittedAt?: Date | string | null
    id?: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics?: MockTestCreateweakTopicsInput | string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt?: Date | string
    questions?: MockQuestionUncheckedCreateNestedManyWithoutMockTestInput
  }

  export type MockTestUpdateInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    questions?: MockQuestionUpdateManyWithoutMockTestNestedInput
  }

  export type MockTestUncheckedUpdateInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
    questions?: MockQuestionUncheckedUpdateManyWithoutMockTestNestedInput
  }

  export type MockTestCreateManyInput = {
    submittedAt?: Date | string | null
    id?: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics?: MockTestCreateweakTopicsInput | string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt?: Date | string
  }

  export type MockTestUpdateManyMutationInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MockTestUncheckedUpdateManyInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MockQuestionCreateInput = {
    id?: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
    mockTest: MockTestCreateNestedOneWithoutQuestionsInput
  }

  export type MockQuestionUncheckedCreateInput = {
    id?: string
    mockTestId: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
  }

  export type MockQuestionUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
    mockTest?: MockTestUpdateOneRequiredWithoutQuestionsNestedInput
  }

  export type MockQuestionUncheckedUpdateInput = {
    id?: StringFieldUpdateOperationsInput | string
    mockTestId?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }

  export type MockQuestionCreateManyInput = {
    id?: string
    mockTestId: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
  }

  export type MockQuestionUpdateManyMutationInput = {
    id?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }

  export type MockQuestionUncheckedUpdateManyInput = {
    id?: StringFieldUpdateOperationsInput | string
    mockTestId?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type StudentCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    rollNumber?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    createdAt?: SortOrder
  }

  export type StudentAvgOrderByAggregateInput = {
    semester?: SortOrder
  }

  export type StudentMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    rollNumber?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    createdAt?: SortOrder
  }

  export type StudentMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    rollNumber?: SortOrder
    department?: SortOrder
    semester?: SortOrder
    createdAt?: SortOrder
  }

  export type StudentSumOrderByAggregateInput = {
    semester?: SortOrder
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type SubjectCountOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    code?: SortOrder
    department?: SortOrder
    semester?: SortOrder
  }

  export type SubjectAvgOrderByAggregateInput = {
    semester?: SortOrder
  }

  export type SubjectMaxOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    code?: SortOrder
    department?: SortOrder
    semester?: SortOrder
  }

  export type SubjectMinOrderByAggregateInput = {
    id?: SortOrder
    name?: SortOrder
    code?: SortOrder
    department?: SortOrder
    semester?: SortOrder
  }

  export type SubjectSumOrderByAggregateInput = {
    semester?: SortOrder
  }

  export type FloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type AttendanceCountOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    percentage?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceAvgOrderByAggregateInput = {
    percentage?: SortOrder
  }

  export type AttendanceMaxOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    percentage?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceMinOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    percentage?: SortOrder
    updatedAt?: SortOrder
  }

  export type AttendanceSumOrderByAggregateInput = {
    percentage?: SortOrder
  }

  export type FloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }

  export type InternalMarkCountOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    mark?: SortOrder
    maxMark?: SortOrder
    assessmentType?: SortOrder
    updatedAt?: SortOrder
  }

  export type InternalMarkAvgOrderByAggregateInput = {
    mark?: SortOrder
    maxMark?: SortOrder
  }

  export type InternalMarkMaxOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    mark?: SortOrder
    maxMark?: SortOrder
    assessmentType?: SortOrder
    updatedAt?: SortOrder
  }

  export type InternalMarkMinOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    mark?: SortOrder
    maxMark?: SortOrder
    assessmentType?: SortOrder
    updatedAt?: SortOrder
  }

  export type InternalMarkSumOrderByAggregateInput = {
    mark?: SortOrder
    maxMark?: SortOrder
  }

  export type StringNullableListFilter<$PrismaModel = never> = {
    equals?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    has?: string | StringFieldRefInput<$PrismaModel> | null
    hasEvery?: string[] | ListStringFieldRefInput<$PrismaModel>
    hasSome?: string[] | ListStringFieldRefInput<$PrismaModel>
    isEmpty?: boolean
  }
  export type JsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonFilterBase<$PrismaModel>>, 'path'>>

  export type JsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }
  export type JsonNullableFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type RecommendationLogCountOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    query?: SortOrder
    detectedIntent?: SortOrder
    agentsUsed?: SortOrder
    fusedResponse?: SortOrder
    confidenceScore?: SortOrder
    studyPlan?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationLogAvgOrderByAggregateInput = {
    confidenceScore?: SortOrder
  }

  export type RecommendationLogMaxOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    query?: SortOrder
    detectedIntent?: SortOrder
    confidenceScore?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationLogMinOrderByAggregateInput = {
    id?: SortOrder
    studentId?: SortOrder
    query?: SortOrder
    detectedIntent?: SortOrder
    confidenceScore?: SortOrder
    createdAt?: SortOrder
  }

  export type RecommendationLogSumOrderByAggregateInput = {
    confidenceScore?: SortOrder
  }
  export type JsonWithAggregatesFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedJsonFilter<$PrismaModel>
    _max?: NestedJsonFilter<$PrismaModel>
  }
  export type JsonNullableWithAggregatesFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, Exclude<keyof Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>,
        Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<JsonNullableWithAggregatesFilterBase<$PrismaModel>>, 'path'>>

  export type JsonNullableWithAggregatesFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedJsonNullableFilter<$PrismaModel>
    _max?: NestedJsonNullableFilter<$PrismaModel>
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type MockQuestionListRelationFilter = {
    every?: MockQuestionWhereInput
    some?: MockQuestionWhereInput
    none?: MockQuestionWhereInput
  }

  export type MockQuestionOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type MockTestCountOrderByAggregateInput = {
    submittedAt?: SortOrder
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    subjectCode?: SortOrder
    subjectName?: SortOrder
    weakTopics?: SortOrder
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
    createdAt?: SortOrder
  }

  export type MockTestAvgOrderByAggregateInput = {
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
  }

  export type MockTestMaxOrderByAggregateInput = {
    submittedAt?: SortOrder
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    subjectCode?: SortOrder
    subjectName?: SortOrder
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
    createdAt?: SortOrder
  }

  export type MockTestMinOrderByAggregateInput = {
    submittedAt?: SortOrder
    id?: SortOrder
    studentId?: SortOrder
    subjectId?: SortOrder
    subjectCode?: SortOrder
    subjectName?: SortOrder
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
    createdAt?: SortOrder
  }

  export type MockTestSumOrderByAggregateInput = {
    totalQ?: SortOrder
    score?: SortOrder
    maxScore?: SortOrder
    percentage?: SortOrder
    timeTaken?: SortOrder
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type BoolNullableFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableFilter<$PrismaModel> | boolean | null
  }

  export type MockTestRelationFilter = {
    is?: MockTestWhereInput
    isNot?: MockTestWhereInput
  }

  export type MockQuestionCountOrderByAggregateInput = {
    id?: SortOrder
    mockTestId?: SortOrder
    questionText?: SortOrder
    options?: SortOrder
    correctAnswer?: SortOrder
    studentAnswer?: SortOrder
    isCorrect?: SortOrder
    explanation?: SortOrder
    topic?: SortOrder
    difficulty?: SortOrder
  }

  export type MockQuestionAvgOrderByAggregateInput = {
    correctAnswer?: SortOrder
    studentAnswer?: SortOrder
  }

  export type MockQuestionMaxOrderByAggregateInput = {
    id?: SortOrder
    mockTestId?: SortOrder
    questionText?: SortOrder
    correctAnswer?: SortOrder
    studentAnswer?: SortOrder
    isCorrect?: SortOrder
    explanation?: SortOrder
    topic?: SortOrder
    difficulty?: SortOrder
  }

  export type MockQuestionMinOrderByAggregateInput = {
    id?: SortOrder
    mockTestId?: SortOrder
    questionText?: SortOrder
    correctAnswer?: SortOrder
    studentAnswer?: SortOrder
    isCorrect?: SortOrder
    explanation?: SortOrder
    topic?: SortOrder
    difficulty?: SortOrder
  }

  export type MockQuestionSumOrderByAggregateInput = {
    correctAnswer?: SortOrder
    studentAnswer?: SortOrder
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type BoolNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableWithAggregatesFilter<$PrismaModel> | boolean | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedBoolNullableFilter<$PrismaModel>
    _max?: NestedBoolNullableFilter<$PrismaModel>
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type FloatFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type RecommendationLogCreateagentsUsedInput = {
    set: string[]
  }

  export type RecommendationLogUpdateagentsUsedInput = {
    set?: string[]
    push?: string | string[]
  }

  export type MockTestCreateweakTopicsInput = {
    set: string[]
  }

  export type MockQuestionCreateNestedManyWithoutMockTestInput = {
    create?: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput> | MockQuestionCreateWithoutMockTestInput[] | MockQuestionUncheckedCreateWithoutMockTestInput[]
    connectOrCreate?: MockQuestionCreateOrConnectWithoutMockTestInput | MockQuestionCreateOrConnectWithoutMockTestInput[]
    createMany?: MockQuestionCreateManyMockTestInputEnvelope
    connect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
  }

  export type MockQuestionUncheckedCreateNestedManyWithoutMockTestInput = {
    create?: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput> | MockQuestionCreateWithoutMockTestInput[] | MockQuestionUncheckedCreateWithoutMockTestInput[]
    connectOrCreate?: MockQuestionCreateOrConnectWithoutMockTestInput | MockQuestionCreateOrConnectWithoutMockTestInput[]
    createMany?: MockQuestionCreateManyMockTestInputEnvelope
    connect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type MockTestUpdateweakTopicsInput = {
    set?: string[]
    push?: string | string[]
  }

  export type MockQuestionUpdateManyWithoutMockTestNestedInput = {
    create?: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput> | MockQuestionCreateWithoutMockTestInput[] | MockQuestionUncheckedCreateWithoutMockTestInput[]
    connectOrCreate?: MockQuestionCreateOrConnectWithoutMockTestInput | MockQuestionCreateOrConnectWithoutMockTestInput[]
    upsert?: MockQuestionUpsertWithWhereUniqueWithoutMockTestInput | MockQuestionUpsertWithWhereUniqueWithoutMockTestInput[]
    createMany?: MockQuestionCreateManyMockTestInputEnvelope
    set?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    disconnect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    delete?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    connect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    update?: MockQuestionUpdateWithWhereUniqueWithoutMockTestInput | MockQuestionUpdateWithWhereUniqueWithoutMockTestInput[]
    updateMany?: MockQuestionUpdateManyWithWhereWithoutMockTestInput | MockQuestionUpdateManyWithWhereWithoutMockTestInput[]
    deleteMany?: MockQuestionScalarWhereInput | MockQuestionScalarWhereInput[]
  }

  export type MockQuestionUncheckedUpdateManyWithoutMockTestNestedInput = {
    create?: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput> | MockQuestionCreateWithoutMockTestInput[] | MockQuestionUncheckedCreateWithoutMockTestInput[]
    connectOrCreate?: MockQuestionCreateOrConnectWithoutMockTestInput | MockQuestionCreateOrConnectWithoutMockTestInput[]
    upsert?: MockQuestionUpsertWithWhereUniqueWithoutMockTestInput | MockQuestionUpsertWithWhereUniqueWithoutMockTestInput[]
    createMany?: MockQuestionCreateManyMockTestInputEnvelope
    set?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    disconnect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    delete?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    connect?: MockQuestionWhereUniqueInput | MockQuestionWhereUniqueInput[]
    update?: MockQuestionUpdateWithWhereUniqueWithoutMockTestInput | MockQuestionUpdateWithWhereUniqueWithoutMockTestInput[]
    updateMany?: MockQuestionUpdateManyWithWhereWithoutMockTestInput | MockQuestionUpdateManyWithWhereWithoutMockTestInput[]
    deleteMany?: MockQuestionScalarWhereInput | MockQuestionScalarWhereInput[]
  }

  export type MockQuestionCreateoptionsInput = {
    set: string[]
  }

  export type MockTestCreateNestedOneWithoutQuestionsInput = {
    create?: XOR<MockTestCreateWithoutQuestionsInput, MockTestUncheckedCreateWithoutQuestionsInput>
    connectOrCreate?: MockTestCreateOrConnectWithoutQuestionsInput
    connect?: MockTestWhereUniqueInput
  }

  export type MockQuestionUpdateoptionsInput = {
    set?: string[]
    push?: string | string[]
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableBoolFieldUpdateOperationsInput = {
    set?: boolean | null
  }

  export type MockTestUpdateOneRequiredWithoutQuestionsNestedInput = {
    create?: XOR<MockTestCreateWithoutQuestionsInput, MockTestUncheckedCreateWithoutQuestionsInput>
    connectOrCreate?: MockTestCreateOrConnectWithoutQuestionsInput
    upsert?: MockTestUpsertWithoutQuestionsInput
    connect?: MockTestWhereUniqueInput
    update?: XOR<XOR<MockTestUpdateToOneWithWhereWithoutQuestionsInput, MockTestUpdateWithoutQuestionsInput>, MockTestUncheckedUpdateWithoutQuestionsInput>
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedFloatWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedFloatFilter<$PrismaModel>
    _min?: NestedFloatFilter<$PrismaModel>
    _max?: NestedFloatFilter<$PrismaModel>
  }
  export type NestedJsonFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<NestedJsonFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }
  export type NestedJsonNullableFilter<$PrismaModel = never> = 
    | PatchUndefined<
        Either<Required<NestedJsonNullableFilterBase<$PrismaModel>>, Exclude<keyof Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>,
        Required<NestedJsonNullableFilterBase<$PrismaModel>>
      >
    | OptionalFlat<Omit<Required<NestedJsonNullableFilterBase<$PrismaModel>>, 'path'>>

  export type NestedJsonNullableFilterBase<$PrismaModel = never> = {
    equals?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
    path?: string[]
    string_contains?: string | StringFieldRefInput<$PrismaModel>
    string_starts_with?: string | StringFieldRefInput<$PrismaModel>
    string_ends_with?: string | StringFieldRefInput<$PrismaModel>
    array_contains?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_starts_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    array_ends_with?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | null
    lt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    lte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gt?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    gte?: InputJsonValue | JsonFieldRefInput<$PrismaModel>
    not?: InputJsonValue | JsonFieldRefInput<$PrismaModel> | JsonNullValueFilter
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedBoolNullableFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableFilter<$PrismaModel> | boolean | null
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedBoolNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel> | null
    not?: NestedBoolNullableWithAggregatesFilter<$PrismaModel> | boolean | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedBoolNullableFilter<$PrismaModel>
    _max?: NestedBoolNullableFilter<$PrismaModel>
  }

  export type MockQuestionCreateWithoutMockTestInput = {
    id?: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
  }

  export type MockQuestionUncheckedCreateWithoutMockTestInput = {
    id?: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
  }

  export type MockQuestionCreateOrConnectWithoutMockTestInput = {
    where: MockQuestionWhereUniqueInput
    create: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput>
  }

  export type MockQuestionCreateManyMockTestInputEnvelope = {
    data: MockQuestionCreateManyMockTestInput | MockQuestionCreateManyMockTestInput[]
    skipDuplicates?: boolean
  }

  export type MockQuestionUpsertWithWhereUniqueWithoutMockTestInput = {
    where: MockQuestionWhereUniqueInput
    update: XOR<MockQuestionUpdateWithoutMockTestInput, MockQuestionUncheckedUpdateWithoutMockTestInput>
    create: XOR<MockQuestionCreateWithoutMockTestInput, MockQuestionUncheckedCreateWithoutMockTestInput>
  }

  export type MockQuestionUpdateWithWhereUniqueWithoutMockTestInput = {
    where: MockQuestionWhereUniqueInput
    data: XOR<MockQuestionUpdateWithoutMockTestInput, MockQuestionUncheckedUpdateWithoutMockTestInput>
  }

  export type MockQuestionUpdateManyWithWhereWithoutMockTestInput = {
    where: MockQuestionScalarWhereInput
    data: XOR<MockQuestionUpdateManyMutationInput, MockQuestionUncheckedUpdateManyWithoutMockTestInput>
  }

  export type MockQuestionScalarWhereInput = {
    AND?: MockQuestionScalarWhereInput | MockQuestionScalarWhereInput[]
    OR?: MockQuestionScalarWhereInput[]
    NOT?: MockQuestionScalarWhereInput | MockQuestionScalarWhereInput[]
    id?: StringFilter<"MockQuestion"> | string
    mockTestId?: StringFilter<"MockQuestion"> | string
    questionText?: StringFilter<"MockQuestion"> | string
    options?: StringNullableListFilter<"MockQuestion">
    correctAnswer?: IntFilter<"MockQuestion"> | number
    studentAnswer?: IntNullableFilter<"MockQuestion"> | number | null
    isCorrect?: BoolNullableFilter<"MockQuestion"> | boolean | null
    explanation?: StringFilter<"MockQuestion"> | string
    topic?: StringFilter<"MockQuestion"> | string
    difficulty?: StringFilter<"MockQuestion"> | string
  }

  export type MockTestCreateWithoutQuestionsInput = {
    submittedAt?: Date | string | null
    id?: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics?: MockTestCreateweakTopicsInput | string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt?: Date | string
  }

  export type MockTestUncheckedCreateWithoutQuestionsInput = {
    submittedAt?: Date | string | null
    id?: string
    studentId: string
    subjectId: string
    subjectCode: string
    subjectName: string
    weakTopics?: MockTestCreateweakTopicsInput | string[]
    totalQ: number
    score: number
    maxScore: number
    percentage: number
    timeTaken: number
    createdAt?: Date | string
  }

  export type MockTestCreateOrConnectWithoutQuestionsInput = {
    where: MockTestWhereUniqueInput
    create: XOR<MockTestCreateWithoutQuestionsInput, MockTestUncheckedCreateWithoutQuestionsInput>
  }

  export type MockTestUpsertWithoutQuestionsInput = {
    update: XOR<MockTestUpdateWithoutQuestionsInput, MockTestUncheckedUpdateWithoutQuestionsInput>
    create: XOR<MockTestCreateWithoutQuestionsInput, MockTestUncheckedCreateWithoutQuestionsInput>
    where?: MockTestWhereInput
  }

  export type MockTestUpdateToOneWithWhereWithoutQuestionsInput = {
    where?: MockTestWhereInput
    data: XOR<MockTestUpdateWithoutQuestionsInput, MockTestUncheckedUpdateWithoutQuestionsInput>
  }

  export type MockTestUpdateWithoutQuestionsInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MockTestUncheckedUpdateWithoutQuestionsInput = {
    submittedAt?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    id?: StringFieldUpdateOperationsInput | string
    studentId?: StringFieldUpdateOperationsInput | string
    subjectId?: StringFieldUpdateOperationsInput | string
    subjectCode?: StringFieldUpdateOperationsInput | string
    subjectName?: StringFieldUpdateOperationsInput | string
    weakTopics?: MockTestUpdateweakTopicsInput | string[]
    totalQ?: IntFieldUpdateOperationsInput | number
    score?: IntFieldUpdateOperationsInput | number
    maxScore?: IntFieldUpdateOperationsInput | number
    percentage?: FloatFieldUpdateOperationsInput | number
    timeTaken?: IntFieldUpdateOperationsInput | number
    createdAt?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type MockQuestionCreateManyMockTestInput = {
    id?: string
    questionText: string
    options?: MockQuestionCreateoptionsInput | string[]
    correctAnswer: number
    studentAnswer?: number | null
    isCorrect?: boolean | null
    explanation: string
    topic: string
    difficulty: string
  }

  export type MockQuestionUpdateWithoutMockTestInput = {
    id?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }

  export type MockQuestionUncheckedUpdateWithoutMockTestInput = {
    id?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }

  export type MockQuestionUncheckedUpdateManyWithoutMockTestInput = {
    id?: StringFieldUpdateOperationsInput | string
    questionText?: StringFieldUpdateOperationsInput | string
    options?: MockQuestionUpdateoptionsInput | string[]
    correctAnswer?: IntFieldUpdateOperationsInput | number
    studentAnswer?: NullableIntFieldUpdateOperationsInput | number | null
    isCorrect?: NullableBoolFieldUpdateOperationsInput | boolean | null
    explanation?: StringFieldUpdateOperationsInput | string
    topic?: StringFieldUpdateOperationsInput | string
    difficulty?: StringFieldUpdateOperationsInput | string
  }



  /**
   * Aliases for legacy arg types
   */
    /**
     * @deprecated Use MockTestCountOutputTypeDefaultArgs instead
     */
    export type MockTestCountOutputTypeArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = MockTestCountOutputTypeDefaultArgs<ExtArgs>
    /**
     * @deprecated Use StudentDefaultArgs instead
     */
    export type StudentArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = StudentDefaultArgs<ExtArgs>
    /**
     * @deprecated Use SubjectDefaultArgs instead
     */
    export type SubjectArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = SubjectDefaultArgs<ExtArgs>
    /**
     * @deprecated Use AttendanceDefaultArgs instead
     */
    export type AttendanceArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = AttendanceDefaultArgs<ExtArgs>
    /**
     * @deprecated Use InternalMarkDefaultArgs instead
     */
    export type InternalMarkArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = InternalMarkDefaultArgs<ExtArgs>
    /**
     * @deprecated Use RecommendationLogDefaultArgs instead
     */
    export type RecommendationLogArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = RecommendationLogDefaultArgs<ExtArgs>
    /**
     * @deprecated Use MockTestDefaultArgs instead
     */
    export type MockTestArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = MockTestDefaultArgs<ExtArgs>
    /**
     * @deprecated Use MockQuestionDefaultArgs instead
     */
    export type MockQuestionArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = MockQuestionDefaultArgs<ExtArgs>

  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}