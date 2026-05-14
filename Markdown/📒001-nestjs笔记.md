# 安装nestjs与项目创建

## 脚手架创建项目
```bash
$ npm i -g @nestjs/cli
$ nest new project-name
```

## 说明
脚手架创建项目一般都是默认开启同步创建单元测试文件，如果不需要，则可以在`nest-cli.json`中添加配置：
```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true
  },
  // 添加以下配置，默认为true即开启状态
  "generateOptions": {
    "spec": false
  }
}
```

## 自定义创建项目

>
> 原文地址：[从零开始创建一个最基本的 NestJS 应用的 5 步！](https://dev.to/micalevisk/5-steps-to-create-a-bare-minimum-nestjs-app-from-scratch-5c3b)

# 项目目录结构说明

```markdown
./
├─.gitignore
├─.prettierrc
├─eslint.config.mjs
├─nest-cli.json
├─package-lock.json
├─package.json
├─README.md
├─result.md
├─tsconfig.build.json ts项目打包的配置文件
├─tsconfig.json ts项目开发的配置文件
├─test 单元测试
|  ├─app.e2e-spec.ts
|  └jest-e2e.json
├─src
|  ├─app.controller.spec.ts 单元测试文件
|  ├─app.controller.ts 控制层：类似于前端的路由
|  ├─app.module.ts 模块：协调控制层与服务层
|  ├─app.service.ts 服务层：具体业务实现的地方
|  └main.ts


src/
├── app.controller.ts # 应用级路由（如 /、/health）
├── app.service.ts # 应用级服务逻辑
├── app.module.ts # 根模块，导入所有功能模块
├── main.ts # 应用入口
├── common/ # 全局共享工具：装饰器、守卫、拦截器、管道、过滤器、工具方法等
│ ├── decorators/
│ ├── guards/
│ ├── interceptors/
│ ├── pipes/
│ ├── filters/
│ ├── utils/
│ └── common.module.ts
└──
```

# 项目目录结构拆解说明

## app.module.ts

`app.module.ts`文件是`NestJS`应用程序的根模块，它定义了应用程序的主要结构和依赖关系。 所有的模块、控制器和服务都将通过根模块进行注册和管理。

```js
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ConfigModule } from "@nestjs/config";
import { UsersModule } from "./users/users.module";
import { ProductsModule } from "./products/products.module";

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot(),
    UsersModule,
    ProductsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

在上面的例子中，`AppModule`导入了`UsersModule`和`ProductsModule`，使它们成为应用程序的一部分。

## main.ts

`main.ts`文件是`NestJS`应用程序的入口文件。它负责引导应用程序并启动NestJS的HTTP服务器。

```js
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3000);
}
bootstrap();
```

在上面的例子中，`main.ts`文件使用`NestFactory`创建了一个基于`AppModule`的`NestJS`应用程序，并让其监听3000端口。

## controllers

`控制器（Controllers）`是`NestJS`中用于处理`HTTP`请求的类。每个控制器都会定义一组路由，这些路由对应于不同的请求路径和方法。

```js
import { Controller, Get, Post, Body, Param } from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";

@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.usersService.findOne(+id);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }
}
```

在上面的例子中，`UsersController`定义了处理`/users路径`的三个路由：`GET /users`、`GET /users/:id`和`POST /users`。

## services

`服务（Services）`是`NestJS`中用于处理业务逻辑的类。服务通常会被注入到控制器中，以处理请求并返回数据。

```js
import { Injectable } from "@nestjs/common";
import { User } from "./user.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateUserDto } from "./dto/create-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  findAll(): Promise<User[]> {
    return this.usersRepository.find();
  }

  findOne(id: number): Promise<User> {
    return this.usersRepository.findOneBy({ id });
  }

  create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }
}
```

在上面的例子中，`UsersService`使用`TypeORM`处理`User`实体的`CRUD`操作，并提供了`findAll`、`findOne`和`create`方法。

## modules

`模块（Modules）`是`NestJS`中用于组织应用程序结构的类。每个模块可以包含多个控制器和服务，并且可以导入其他模块。

```js
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { User } from "./user.entity";

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
```

在上面的例子中，`UsersModule`导入了`TypeOrmModule`并注册了`User`实体，同时还定义了`UsersController`和`UsersService`。


### 模块中的几种属性

1. @Module() = 容器 + 组织模块结构
2. providers = 当前模块提供的可注入服务
3. controllers = 当前模块的控制器
4. imports = 导入其他模块的导出 providers
5. exports = 暴露当前模块的 providers 给其他模块
> DI 的魔力就在于：模块之间解耦，provider 生命周期由容器统一管理，控制器只关注业务逻辑


| 属性        | 说明                                                    |
| ----------- | ------------------------------------------------------- |
| providers   | 定义当前模块提供的服务（可以被注入的类、值、工厂等）    |
| controllers | 定义当前模块的控制器（接受请求、调用服务等）            |
| imports     | 导入其他模块，使得他们导出的providers可以被当前模块使用 |
| exports     | 将当前模块中的providers暴露给被导入的模块使用           |

> 简单理解：
>
> 模块 = 容器，负责收集 provider、控制器、导入的依赖。
> 每个模块内部的 provider 默认只能在模块内部使用，除非> 用 exports 暴露。
> 模块之间通过 imports 和 exports 建立依赖关系。

### providers的作用
providers就是模块可注入对象的清单🧾

支持的类型：

1. 类（最常用）
```js
// 被引入的服务类模块
@Injectable()
export class UserService {}

// 在目标模块中引用
@Module({
  providers: [UserService],
})
```
2. 值（useValue）
```js
@Module({
  providers: [
    { provide: 'API_KEY', useValue: '123456' },
  ],
})

```
3. 工厂函数（useFactory）
```js
@Module({
  providers: [
    {
      provide: DatabaseService,
      useFactory: () => new DatabaseService(process.env.DB_URL),
    },
  ],
})
```
4. 替代实现（useClass）
```js
@Module({
  providers: [
    { provide: Logger, useClass: FileLogger },
  ],
})
```

> 所有的provider最终都会注册到模块的IOC容器中，供构造函数注入使用

#### IOC控制反转

> IOC容器（Inversion of Control，控制反转）是一种设计思想，旨在通过将对象的创建和依赖关系的管理交由容器处理，从而实现组件之间的解耦。它是Spring框架的核心组件，广泛用于简化对象管理和提高系统的可维护性。

##### DI依赖注入

> 依赖注入（Dependency Injection，DI）是一种设计模式，旨在通过将依赖关系的管理交由容器处理，从而实现组件之间的解耦。它是Spring框架的核心组件，广泛用于简化对象管理和提高系统的可维护性。

> IOC和DI是相辅相成的，IOC是一种设计思想，而DI是实现IOC的一种方式。通过DI，可以将对象的创建和依赖关系的管理交由容器处理，从而实现组件之间的解耦。

##### IOC和DI的demo代码示例
```js
// IOC容器
class Container {
  constructor() {
    this.providers = {};
  }

  // 注册provider
  registerProvider(key, provider) {
    this.providers[key] = provider;
  }

  // 获取provider
  getProvider(key) {
    if (!this.providers[key]) {
      throw new Error(`Provider ${key} not found`);
    }
    return this.providers[key];
  }
}

// 服务类
class UserService {
  constructor() {
    console.log("UserService created");
  }
}

// 控制器类
class UserController {
  constructor(private userService: UserService) {
    console.log("UserController created");
  }
}

// 创建IOC容器
const container = new Container();

// 注册UserService到IOC容器
container.registerProvider("UserService", new UserService());

// 从IOC容器中获取UserService
const userService = container.getProvider("UserService");

// 注册UserController到IOC容器
container.registerProvider("UserController", {
  provide: "UserController",
  useFactory: () => new UserController(userService), // 使用工厂函数创建UserController实例，并注入UserService
}
```

### imports的作用

> imports是模块间依赖的桥梁
>
> - 当一个模块需要使用其他模块的 provider 时，就要通过 imports 导入那个模块。
>
> - 被导入模块必须通过 exports 将需要共享的 provider 暴露。

###### 示例
```js
// database.module.ts
@Module({
  providers: [DatabaseService],
  exports: [DatabaseService], // 暴露给其他模块
})
export class DatabaseModule {}

// user.module.ts
@Module({
  imports: [DatabaseModule], // 导入 DatabaseModule
  providers: [UserService], // UserService 依赖 DatabaseService
})
export class UserModule {}
```

Nest 启动时，容器会：

1. 加载 UserModule；
2. 发现它导入了 DatabaseModule；
3. 从 DatabaseModule.exports 中注册 DatabaseService；
4. UserService 的构造函数依赖 DatabaseService，容器自动注入。

> 总结：imports + exports = 模块间依赖共享机制。

### provider和module的关联
```js
@Module({
  imports: [...],     // 导入模块，获取它们 exports 的 providers
  providers: [...],   // 当前模块自己的 providers
  controllers: [...], // 当前模块控制器
  exports: [...]      // 将当前模块的 providers 暴露给其他模块
})
```

依赖注入流程：

1. 容器扫描模块的 providers → 注册到模块容器。
2. 容器扫描模块的 imports → 取到导入模块的 exports → 合并到当前模块容器。
3. 当控制器或 provider 需要依赖时，容器从模块容器中查找 provider 实例。


## 多个模块之间的协作

在实际项目中，多个模块之间需要进行协作。下面我们以`UsersModule`和`ProductsModule`为例，说明如何在一个模块中使用另一个模块的服务。

首先，创建一个ProductsModule：

```bash
nest generate module products
nest generate controller products
nest generate service products
```

定义Product实体：

```js
import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  price: number;
}
```

配置ProductsModule：

```js
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProductsController } from "./products.controller";
import { ProductsService } from "./products.service";
import { Product } from "./product.entity";
import { UsersModule } from "../users/users.module"; // 导入UsersModule

@Module({
  imports: [TypeOrmModule.forFeature([Product]), UsersModule], // 导入UsersModule
  controllers: [ProductsController],
  providers: [ProductsService],
})
export class ProductsModule {}
```

在`ProductsService`中使用`UsersService`：

```js
import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Product } from "./product.entity";
import { UsersService } from "../users/users.service"; // 导入UsersService

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
    private usersService: UsersService, // 注入UsersService
  ) {}

  findAll(): Promise<Product[]> {
    return this.productsRepository.find();
  }

  findOne(id: number): Promise<Product> {
    return this.productsRepository.findOneBy({ id });
  }

  async create(name: string, price: number): Promise<Product> {
    const user = await this.usersService.findOne(1); // 使用UsersService
    if (user) {
      const product = this.productsRepository.create({ name, price });
      return this.productsRepository.save(product);
    }
    return null;
  }
}
```

在上面的例子中，`ProductsService`通过构造函数注入`UsersService`，并在`create`方法中使用`UsersService`的方法。


# cli脚手架的命令

以下是使用 Markdown 表格语法输出的内容：

以下是 NestJS CLI 常用命令及其参数的完整表格，可直接选中复制使用：

| 命令                                            | 参数示例                                                | 说明                                                                                                |
| ----------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `nest new`                                      | `nest new project-name`<br>`nest new my-app --strict`   | 创建新项目。`--strict` 启用严格模式，`--skip-git` 跳过 git 初始化，`--package-manager` 指定包管理器 |
| `nest generate module`<br>`nest g mo`           | `nest g mo users`<br>`nest g mo users --flat --no-spec` | 生成模块。`--flat` 不创建独立目录，`--no-spec` 跳过测试文件，`--dry-run` 预览变更                   |
| `nest generate controller`<br>`nest g co`       | `nest g co users`<br>`nest g co users/user --flat`      | 生成控制器。`--flat` 将文件放在当前目录，`--no-spec` 跳过测试                                       |
| `nest generate service`<br>`nest g s`           | `nest g s users`<br>`nest g s users/user --no-spec`     | 生成服务。`--flat` 扁平化文件结构，`--no-spec` 跳过测试                                             |
| `nest generate resource`<br>`nest g res`        | `nest g res product`<br>`nest g res post --no-spec`     | 生成完整的 REST/GraphQL 资源（模块、控制器、服务、实体等）。交互式选择传输层及是否生成 CRUD 入口点  |
| `nest generate class`<br>`nest g cl`            | `nest g cl helpers/logger`                              | 生成普通类。`--flat` 和 `--no-spec` 同样适用                                                        |
| `nest generate interface`<br>`nest g interface` | `nest g interface models/user`                          | 生成 TypeScript 接口                                                                                |
| `nest generate enum`<br>`nest g enum`           | `nest g enum roles`                                     | 生成枚举                                                                                            |
| `nest generate guard`<br>`nest g gu`            | `nest g gu auth`<br>`nest g gu auth --flat`             | 生成守卫（Guard）。`--flat` 不创建额外目录                                                          |
| `nest generate interceptor`<br>`nest g itc`     | `nest g itc logging`                                    | 生成拦截器（Interceptor）                                                                           |
| `nest generate pipe`<br>`nest g pi`             | `nest g pi validation`                                  | 生成管道（Pipe）                                                                                    |
| `nest generate middleware`<br>`nest g mid`      | `nest g mid logger`                                     | 生成中间件（Middleware）                                                                            |
| `nest generate filter`<br>`nest g f`            | `nest g f http-exception`                               | 生成异常过滤器（Exception Filter）                                                                  |
| `nest generate decorator`<br>`nest g d`         | `nest g d roles`                                        | 生成自定义装饰器（Decorator）                                                                       |
| `nest build`                                    | `nest build`<br>`nest build --watch --webpack`          | 编译项目到 `dist` 目录。`--watch` 监听文件变化，`--webpack` 使用 webpack 编译                       |
| `nest start`                                    | `nest start`<br>`nest start --watch --debug 9229`       | 启动应用。`--watch` 热重载，`--debug` 开启调试端口，`--preserveWatchOutput` 保留控制台输出          |
| `nest info`<br>`nest i`                         | `nest info`                                             | 显示当前系统、Node.js、Nest 包版本等信息                                                            |
| `nest add`                                      | `nest add @nestjs/typeorm`                              | 添加 Nest 库并自动执行安装原理图（如配置模块）                                                      |
| `nest update`<br>`nest u`                       | `nest update`<br>`nest update --force`                  | 更新项目依赖到最新稳定版本。`--force` 强制更新                                                      |

> **提示**：所有 `generate` 子命令均支持 `--dry-run`（预览生成结果）和 `--force`（强制覆盖已有文件）。可通过 `nest generate [schematic] --help` 查看完整参数说明。

> 以上命令均可通过 `nest <command> --help` 查看更详细的用法和可用选项

## 常用命令

```bash
# 生成
nest g mo [模块名称]
nest g s [服务名称]
nest g co [控制名称]
## 合成式的生成：包含了 mo co s dto(数据验证层) entities（实体层） - 一般选择 REST API 风格、websockets -
nest g res [通用模版模块名称]
```

### nest g res xxx 创建出来的dto和entities是什么？

#### entities（实体）：数据的“真实身份”

1. 含义
entity就是*数据模型*，他直接对应数据库中的某一张表。通过`typeorm、prisma`等orm，实体类里的每个属性都映射到表的一个字段，用来定义数据在数据库里如何存储。
2. 作用
   - 定义表结构（字段名、类型、长度、是否必填等）
   - 处理数据持久化（增删改查操作）
   - 可以包含关联关系（一对一、一对多等）
3. 通俗类比
entities就像公司的*员工档案*，里面记录了所有的信息：工号、姓名、身份证号...这些信息只存在于公司内部系统，需要完整且真实
4. 示例（typeorm风格）
```ts
// user.entity.ts
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({ select: false }) // 查询时默认不返回密码
  password: string;

  @Column({ default: true })
  isActive: boolean;
}
```

#### dto(Data Transfer Object)：数据的“对外名片”

1. 含义
dto是*数据传输对象*，用于在不同层级（比如HTTP请求 -> 控制器 -> 服务）之间的传递数据。它*不负责数据的持久化*，只负责*规定输入/输出的数据格式*，通常结合`class-validator`库进行参数校验
2. 作用
- 输入验证：限制/验证数据格式
- 输出过滤：隐藏敏感字段，避免把整个实体直接返回给前端
- 版本控制：API升级时可以灵活调整DTO而不影响数据库结构
3. 通俗类比
dto就像*对外递出的名片*，名片上只会印着姓名、联系方式等，不会印身份证号和银行卡等信息。
4. 示例
```ts
// create-user.dto.ts
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(6)
  password: string;
}
```

#### 为什么dto和entities要分开？

| 维度     | 实体（Entity）        | DTO                      |
| -------- | --------------------- | ------------------------ |
| 职责     | 数据持久化（存库）    | 数据传输（API入参/出参） |
| 内容     | 完整字段 + 数据库映射 | 按需字段 + 验证规则      |
| 是否暴露 | 仅后端内部使用        | 直接暴露给客户端         |
| 变化频率 | 低，随数据库变动      | 高，随接口需求变动       |

**最佳实践**
- 永远不要把实体直接作为接口返回值（容易泄露敏感信息）。
- 使用 `class-validator` 在 DTO 中校验输入，保持实体干净。
- 对于大型项目，可以进一步拆分 **创建 DTO**、**更新 DTO**、**响应 DTO**，实现更精细的控制。

# dto校验库 class-validator 的常用校验装饰器

| 装饰器                               | 说明                                                           | 示例                                                                           |
| ------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `@IsString()`                        | 验证值是否为字符串                                             | `@IsString()` <br> `name: string;`                                             |
| `@IsNumber()`                        | 验证值是否为数字（默认不检查是否为整数）                       | `@IsNumber()` <br> `age: number;`                                              |
| `@IsInt()`                           | 验证值是否为整数                                               | `@IsInt()` <br> `count: number;`                                               |
| `@IsBoolean()`                       | 验证值是否为布尔值                                             | `@IsBoolean()` <br> `isActive: boolean;`                                       |
| `@IsOptional()`                      | 字段可选，不传时不验证                                         | `@IsOptional()` <br> `@IsString()` <br> `nickname?: string;`                   |
| `@IsNotEmpty()`                      | 验证字段不为空（字符串不能为空串，数组不能为空，对象不能为空） | `@IsNotEmpty()` <br> `title: string;`                                          |
| `@IsEmail()`                         | 验证是否为邮箱格式                                             | `@IsEmail()` <br> `email: string;`                                             |
| `@IsUrl()`                           | 验证是否为 URL 格式                                            | `@IsUrl()` <br> `website: string;`                                             |
| `@Min(value)`                        | 数字最小值（包含）                                             | `@Min(18)` <br> `age: number;`                                                 |
| `@Max(value)`                        | 数字最大值（包含）                                             | `@Max(100)` <br> `age: number;`                                                |
| `@Length(min, max)`                  | 字符串长度范围                                                 | `@Length(6, 20)` <br> `password: string;`                                      |
| `@MinLength(min)`                    | 字符串最小长度                                                 | `@MinLength(3)` <br> `username: string;`                                       |
| `@MaxLength(max)`                    | 字符串最大长度                                                 | `@MaxLength(50)` <br> `bio: string;`                                           |
| `@Matches(pattern, flags?)`          | 字符串匹配正则表达式                                           | `@Matches(/^[a-z]+$/i)` <br> `slug: string;`                                   |
| `@IsEnum(enumObject)`                | 验证值是否属于枚举中的某个值                                   | `enum Role { ADMIN, USER }` <br> `@IsEnum(Role)` <br> `role: Role;`            |
| `@IsDate()`                          | 验证值是否为有效日期                                           | `@IsDate()` <br> `birthday: Date;`                                             |
| `@IsArray()`                         | 验证值是否为数组                                               | `@IsArray()` <br> `tags: string[];`                                            |
| `@IsObject()`                        | 验证值是否为对象                                               | `@IsObject()` <br> `profile: object;`                                          |
| `@ValidateNested()`                  | 验证嵌套对象，需与 `@Type()` 配合                              | `@ValidateNested()` <br> `@Type(() => AddressDto)` <br> `address: AddressDto;` |
| `@IsPositive()`                      | 验证数字是否为正数                                             | `@IsPositive()` <br> `price: number;`                                          |
| `@IsNegative()`                      | 验证数字是否为负数                                             | `@IsNegative()` <br> `debt: number;`                                           |
| `@IsUUID(version?)`                  | 验证是否为 UUID 格式（version 可选：'3','4','5','all'）        | `@IsUUID()` <br> `id: string;`                                                 |
| `@IsPhoneNumber(region?)`            | 验证是否为有效手机号（需要安装 `libphonenumber-js`）           | `@IsPhoneNumber('CN')` <br> `mobile: string;`                                  |
| `@IsArray()` + `@ArrayMinSize(size)` | 验证数组最小长度                                               | `@IsArray()` <br> `@ArrayMinSize(1)` <br> `items: string[];`                   |
| `@IsArray()` + `@ArrayMaxSize(size)` | 验证数组最大长度                                               | `@IsArray()` <br> `@ArrayMaxSize(10)` <br> `items: string[];`                  |
| `@IsJSON()`                          | 验证是否为有效的 JSON 字符串                                   | `@IsJSON()` <br> `config: string;`                                             |
| `@IsDateString()`                    | 验证是否为 ISO 8601 日期字符串                                 | `@IsDateString()` <br> `createdAt: string;`                                    |

> **提示**：
> - 使用 `@ValidateNested()` 时，必须配合 `@Type(() => Type)` 从 `class-transformer` 导入，否则嵌套对象不会被正确转换和验证。
> - 所有装饰器都支持传入可选参数对象，例如 `@IsString({ each: true })` 可验证数组中的每个元素。
> - 通过 `@Allow()` 可显式允许未定义装饰器的字段（但通常建议使用 `@IsOptional()` 处理可选字段）。

# vscode 扩展插件使用推荐

`REST Client`

# 拦截器

脚手架命令生成拦截器：`nest g itc [拦截器名称]`

## 概念

在`nestjs`中，拦截器（interceptor）是一个强大的功能，它基于AOP（面向切面编程）思想，允许你在方法执行的前后注入额外的逻辑。与中间件、守卫、管道等组件相比，拦截器拥有对请求/响应流的完全控制权，并且可以访问`rxjs`操作符来惊喜处理异步流。在不侵入业务代码的前提下，优雅地实现日志、缓存、响应格式化、权限过滤等通用需求。合理使用拦截器可以让你的代码更加整洁、可维护，并提升开发效率。

## 作用

1. 在方法执行前后添加业务逻辑（日志、性能监控、事务管理等）
2. 转换响应数据（统一数据格式、脱敏敏感字段）
3. 异常映射（将异常转换为统一的错误结构）
4. 扩展功能（缓存、超时处理、重试机制）
5. 流式操作（利用`rxjs`操作符组合、延迟、拦截相应流）

## 使用
每个拦截器都必须通过`implements`关键字实现`NestInterceptor`接口，并定义`intercept(context: ExecutionContext,next: CallHandler): Observable<any>`方法。
- `ExecutionContext`：提供当前请求的上下文信息（类似守卫、管道等）
- `CallHandler`：调用`handle()`方法返回一个`Observable`，代表原始路由处理器的执行流

你可以通过`pipe`操作符在返回的`Observable`上添加各种逻辑

## 简单示例

记录执行时间
```ts
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    return next
      .handle()
      .pipe(
        tap(() => console.log(`Execution time: ${Date.now() - now}ms`)),
      );
  }
}
```

## 拦截器的绑定方式

| 方式         | 范围                 | 用法                                                                                                          |
| ------------ | -------------------- | ------------------------------------------------------------------------------------------------------------- |
| **控制器级** | 单个控制器内所有路由 | `@UseInterceptors(MyInterceptor)` 放在控制器类上                                                              |
| **方法级**   | 单个路由方法         | `@UseInterceptors(MyInterceptor)` 放在方法上                                                                  |
| **全局级**   | 所有路由             | 在 `main.ts` 中使用 `app.useGlobalInterceptors(new MyInterceptor())`，或在模块中通过 `APP_INTERCEPTOR` 提供者 |


## 拦截器最佳实践与示例

### 1. 统一响应格式（TransformInterceptor）
在实际项目中，通常希望所有成功响应都遵循统一结构，如：
```json
{
  "code": 0,
  "data": { ... },
  "message": "success"
}
```
**实现：**
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  code: number;
  data: T;
  message: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(
      map(data => ({
        code: 0,
        data,
        message: 'success',
      })),
    );
  }
}
```
**应用**：全局注册后，所有控制器返回的数据都会被包装。

### 2. 敏感字段过滤（ExcludeFieldsInterceptor）
当实体中有密码等字段时，可以在拦截器中自动删除这些字段，避免手动处理。
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';

@Injectable()
export class ExcludeFieldsInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map(data => {
        // 如果返回的是对象或数组，递归排除字段
        if (Array.isArray(data)) {
          return data.map(item => this.exclude(item));
        }
        return this.exclude(data);
      }),
    );
  }

  private exclude(obj: any) {
    if (obj && obj.password) {
      const { password, ...rest } = obj;
      return rest;
    }
    return obj;
  }
}
```
**进阶**：结合自定义装饰器 `@ExcludeFields('password', 'secret')` 动态指定排除字段。

### 3. 缓存拦截器（CacheInterceptor）
对于频繁请求且数据变动不大的接口，可以在拦截器内实现内存缓存。
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private cache = new Map<string, any>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const key = `${request.method}-${request.url}`;

    if (this.cache.has(key)) {
      return of(this.cache.get(key));
    }

    return next.handle().pipe(
      tap(data => this.cache.set(key, data)),
    );
  }
}
```
**注意**：实际生产应使用 Redis 等，并设置过期时间。

### 4. 超时处理（TimeoutInterceptor）
防止某些请求因后端处理时间过长导致连接挂起。
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, RequestTimeoutException } from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly defaultTimeout: number = 5000) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      timeout(this.defaultTimeout),
      catchError(err => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutException());
        }
        return throwError(() => err);
      }),
    );
  }
}
```

### 5. 权限二次校验（角色拦截器）
在守卫之后，可以在拦截器中对返回结果进行基于角色的数据过滤。
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RoleFilterInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user; // 假设已由守卫注入

    return next.handle().pipe(
      map(data => {
        // 如果用户不是 admin，隐藏某些字段
        if (user.role !== 'admin' && data && data.sensitiveField) {
          const { sensitiveField, ...rest } = data;
          return rest;
        }
        return data;
      }),
    );
  }
}
```

### 6. 日志记录与性能监控（LoggingInterceptor）
在生产环境中，记录每个请求的耗时、请求参数、响应状态等至关重要。
```typescript
import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, query, params } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          this.logger.log(
            `${method} ${url} +${Date.now() - now}ms - Response: ${JSON.stringify(data)}`,
          );
        },
        error: (err) => {
          this.logger.error(
            `${method} ${url} +${Date.now() - now}ms - Error: ${err.message}`,
            err.stack,
          );
        },
      }),
    );
  }
}
```

---

## 拦截器的执行顺序

当多个拦截器同时应用时（如全局、控制器级、方法级），执行顺序如下：
- **请求进入** → 全局拦截器1 → 全局拦截器2 → ... → 控制器级拦截器 → 方法级拦截器 → **路由处理器**
- **响应返回** → 方法级拦截器 → 控制器级拦截器 → 全局拦截器 → 客户端

每个拦截器的 `intercept` 方法中，`next.handle()` 之前的代码按 **注册顺序** 执行，之后的代码（`pipe` 中的操作）按 **逆序** 执行。

## 注意事项

1. **不要过度使用拦截器**：复杂的业务逻辑应放在服务层，拦截器适合处理横切关注点（cross-cutting concerns）。
2. **异常处理**：在 `pipe` 中使用 `catchError` 捕获异常并重新抛出，否则异常可能被吞没。
3. **性能影响**：每个拦截器都会增加一次函数调用和 RxJS 流操作，注意不要嵌套过深。
4. **依赖注入**：拦截器可以通过构造函数注入其他服务（如 Reflector、Logger），实现灵活配置。

# 流处理库rxjs的常用方法

## 一、创建类

| 分类 | API                            | 说明                                             | 示例                                  |
| ---- | ------------------------------ | ------------------------------------------------ | ------------------------------------- |
| 创建 | `of(...args)`                  | 将参数依次发射为数据流                           | `of(1, 2, 3)` → 1,2,3                 |
| 创建 | `from(iterable)`               | 将数组、类数组、Promise、迭代器转换为 Observable | `from([10,20,30])` → 10,20,30         |
| 创建 | `fromEvent(target, eventName)` | 将 DOM 事件转换为 Observable                     | `fromEvent(button, 'click')`          |
| 创建 | `interval(period)`             | 每隔指定毫秒发射递增数字                         | `interval(1000)` → 0,1,2,...          |
| 创建 | `timer(initialDelay, period?)` | 延迟后发射，可周期性发射                         | `timer(2000, 1000)` → 2s 后 0,1,2,... |
| 创建 | `empty()`                      | 立即完成，不发射任何值                           | `empty()` → (complete)                |
| 创建 | `never()`                      | 永远不发射也不完成                               | 用于测试或占位                        |
| 创建 | `throwError(error)`            | 发射一个错误                                     | `throwError(() => new Error('...'))`  |
| 创建 | `defer(() => Observable)`      | 每次订阅时动态创建 Observable                    | `defer(() => of(Math.random()))`      |
| 创建 | `range(start, count)`          | 发射指定范围的整数序列                           | `range(5, 3)` → 5,6,7                 |

---

## 二、转换类

| 分类 | API                               | 说明                                                     | 示例                                      |
| ---- | --------------------------------- | -------------------------------------------------------- | ----------------------------------------- |
| 转换 | `map(x => f(x))`                  | 对每个值应用投影函数                                     | `map(x => x * 10)`                        |
| 转换 | `mapTo(value)`                    | 将所有值映射为同一个常量                                 | `mapTo('click')`                          |
| 转换 | `scan(acc, curr => newAcc, seed)` | 类似于 reduce，但每次发射累积值                          | `scan((acc, x) => acc + x, 0)`            |
| 转换 | `mergeMap` (别名 `flatMap`)       | 将每个值映射为 Observable，并合并其值                    | `mergeMap(x => of(x * 2))`                |
| 转换 | `switchMap`                       | 将每个值映射为 Observable，并只保留最新的内部 Observable | 适用于搜索等场景                          |
| 转换 | `concatMap`                       | 将每个值映射为 Observable，按顺序串行执行                | `concatMap(x => of(x).pipe(delay(1000)))` |
| 转换 | `exhaustMap`                      | 当前内部 Observable 未完成时忽略新值                     | 用于节流提交按钮                          |
| 转换 | `buffer`                          | 收集一段时间/条件内的值，作为数组发射                    | `buffer(interval(1000))`                  |
| 转换 | `bufferCount(size)`               | 收集指定数量值的缓冲区                                   | `bufferCount(3)`                          |
| 转换 | `bufferTime(ms)`                  | 收集指定时间内的值                                       | `bufferTime(2000)`                        |
| 转换 | `pluck(key)`                      | 提取对象属性（已废弃，推荐使用 `map`）                   | `pluck('name')`                           |

---

## 三、过滤类

| 分类 | API                      | 说明                                    | 示例                     |
| ---- | ------------------------ | --------------------------------------- | ------------------------ |
| 过滤 | `filter(predicate)`      | 只发射满足条件的值                      | `filter(x => x > 5)`     |
| 过滤 | `first(predicate?)`      | 发射第一个值（或满足条件的第一个）      | `first()`                |
| 过滤 | `last(predicate?)`       | 发射最后一个值                          | `last()`                 |
| 过滤 | `take(n)`                | 只取前 n 个值                           | `take(3)`                |
| 过滤 | `takeUntil(notifier)`    | 当 notifier 发射时停止发射              | `takeUntil(stop$)`       |
| 过滤 | `takeWhile(predicate)`   | 当条件为 true 时取值，一旦 false 即完成 | `takeWhile(x => x < 10)` |
| 过滤 | `skip(n)`                | 跳过前 n 个值                           | `skip(2)`                |
| 过滤 | `skipUntil(notifier)`    | 跳过直到 notifier 发射                  | `skipUntil(click$)`      |
| 过滤 | `skipWhile(predicate)`   | 跳过直到条件变为 false                  | `skipWhile(x => x < 5)`  |
| 过滤 | `distinctUntilChanged()` | 仅当当前值与上次不同时才发射            | `distinctUntilChanged()` |
| 过滤 | `debounceTime(ms)`       | 停止输入 ms 毫秒后才发射最新的值        | `debounceTime(300)`      |
| 过滤 | `throttleTime(ms)`       | 每 ms 毫秒内只发射第一个值              | `throttleTime(1000)`     |
| 过滤 | `sample(notifier)`       | 当 notifier 发射时取最近的值            | `sample(interval(1000))` |

---

## 四、组合类

| 分类 | API                             | 说明                                                         | 示例                                 |
| ---- | ------------------------------- | ------------------------------------------------------------ | ------------------------------------ |
| 组合 | `merge(...observables)`         | 将多个 Observable 合并并行发射                               | `merge(a$, b$)`                      |
| 组合 | `concat(...observables)`        | 将多个 Observable 串行连接                                   | `concat(a$, b$)`                     |
| 组合 | `combineLatest(...observables)` | 所有 Observable 都至少发射一次后，每次任一发射时组合最新值   | `combineLatest([a$, b$])`            |
| 组合 | `withLatestFrom(...others)`     | 当主 Observable 发射时，与 others 的最新值组合               | `click$.pipe(withLatestFrom(data$))` |
| 组合 | `zip(...observables)`           | 按索引对齐组合多个 Observable 的发射值                       | `zip(a$, b$)`                        |
| 组合 | `forkJoin(...observables)`      | 等待所有 Observable 完成，发射最后一个值（类似 Promise.all） | `forkJoin([a$, b$])`                 |
| 组合 | `race(...observables)`          | 取最先发射的 Observable 的值                                 | `race(a$, b$)`                       |
| 组合 | `startWith(value)`              | 在数据流开头插入指定值                                       | `startWith(0)`                       |
| 组合 | `endWith(value)`                | 在数据流结尾插入指定值                                       | `endWith('done')`                    |

---

## 五、错误处理类

| 分类     | API                   | 说明                          | 示例                                            |
| -------- | --------------------- | ----------------------------- | ----------------------------------------------- |
| 错误处理 | `catchError(fn)`      | 捕获错误，返回备用 Observable | `catchError(err => of(null))`                   |
| 错误处理 | `retry(count)`        | 发生错误时重试指定次数        | `retry(3)`                                      |
| 错误处理 | `retryWhen(notifier)` | 自定义重试策略                | `retryWhen(errors => errors.pipe(delay(1000)))` |

---

## 六、工具类

| 分类 | API            | 说明                                  | 示例                                     |
| ---- | -------------- | ------------------------------------- | ---------------------------------------- |
| 工具 | `tap(fn)`      | 执行副作用，不影响数据流              | `tap(console.log)`                       |
| 工具 | `delay(ms)`    | 延迟每个值的发射                      | `delay(1000)`                            |
| 工具 | `timeout(ms)`  | 超时抛出错误                          | `timeout(5000)`                          |
| 工具 | `finalize(fn)` | 流完成或错误时执行回调                | `finalize(() => console.log('cleanup'))` |
| 工具 | `repeat(n)`    | 重复订阅源 Observable n 次            | `repeat(3)`                              |
| 工具 | `toArray()`    | 将发射的值收集为数组（在完成时）      | `toArray()`                              |
| 工具 | `subscribe`    | 订阅 Observable（不是操作符，但常用） | `source$.subscribe(...)`                 |

---

## 七、高阶 Observable 处理

| 分类 | API            | 说明                                                 | 示例                                         |
| ---- | -------------- | ---------------------------------------------------- | -------------------------------------------- |
| 高阶 | `mergeAll()`   | 将高阶 Observable 展平为并行内部订阅                 | `mergeMap(x => inner$).pipe(mergeAll())`     |
| 高阶 | `concatAll()`  | 将高阶 Observable 展平为串行内部订阅                 | `concatMap(x => inner$).pipe(concatAll())`   |
| 高阶 | `switchAll()`  | 将高阶 Observable 展平，只保留最新的内部订阅         | `switchMap(x => inner$).pipe(switchAll())`   |
| 高阶 | `exhaustAll()` | 将高阶 Observable 展平，当前内部订阅未完成时忽略新值 | `exhaustMap(x => inner$).pipe(exhaustAll())` |

> **注意**：`mergeMap`、`switchMap`、`concatMap`、`exhaustMap` 已经是上述高阶操作符与 `map` 的组合，可直接使用。

---

## 八、常用 Subject 类型

| API               | 说明                                         |
| ----------------- | -------------------------------------------- |
| `Subject`         | 多播，可手动调用 `next`、`error`、`complete` |
| `BehaviorSubject` | 需初始值，保存当前值，新订阅立即收到当前值   |
| `ReplaySubject`   | 可缓存指定数量的历史值或时间窗口内的值       |
| `AsyncSubject`    | 仅在完成时发射最后一个值                     |

# 业务处理

# 业务合并

## 业务状态码统一封装管理

## 前后端接口数据格式统一


# nestjs的common包中常用的api文档表格


