# 什么是monorepo？

monorepo 是一种项目结构，将多个项目放在一个代码仓库中。这种结构可以减少重复的代码，提高代码复用性，同时也可以方便地管理和部署多个项目。

传统模式是一个项目对应一个仓库，而monorepo是一个仓库对应多个项目。在monorepo中，多个项目可以共享相同的依赖库和工具，从而减少重复的工作。

- pnpm workspace：pnpm 是一个高效的包管理工具，它使用硬链接和符号链接来共享依赖库，从而减少磁盘空间的使用和提高安装速度。
- yarn workspace：yarn 是一个流行的包管理工具，它使用缓存和硬链接来共享依赖库，从而提高安装速度和减少磁盘空间的使用。与 yarn 一起使用的 yarn workspace 可以方便地管理和部署多个项目。
- lerna：Lerna 是一个用于管理 JavaScript 项目的工具，它可以帮助你管理多个包，并提供了一些有用的功能，如发布、版本控制和依赖管理。专注多包发布，常与npm、yarn 一起使用。
- turbo：Turbo 是一个用于加速 JavaScript 项目构建的工具，它使用并行构建和缓存来提高构建速度。与 Lerna 一起使用时，可以进一步提高构建速度和效率。

## monorepo 的优点

1. 根项目可以使用共享依赖：例如 A B C 三个项目都需要使用dayjs，那么在根项目下安装一次dayjs，A B C 三个项目都可以使用dayjs，而不需要在每个项目中单独安装。
2. 子项目间的依赖可以直接引用本地包，实时更新，不需要重复安装
3. ts配置文件可以统一管理，不需要每个项目单独配置，前后端共享一份tsconfig.json，后端增加字段，前端同步更新，完美避开了丢失字段的问题

# 初始化项目

## 全局安装pnpm

```shell
npm install -g pnpm
```

> 对齐项目版本号
> pnpm 10.26.1 node V24.11.1 nest v11.0.14

## 创建工作区

1. 新建apps文件夹，用于存放前端项目
   1. 进入apps文件夹，打开终端
   2. 使用`npm init vue`创建前端项目
   3. 项目名称：xxx
   4. 启用ts
   5. 选择包含的功能：jsx、pinia、router、eslint、prettier
2. 新建server文件夹，用于存放后端项目
   1. 返回根目录
   2. 使用`nest new server`创建后端项目
   3. 选择pnpm方式
   4. 进入server文件夹，打开终端
   5. 使用`nest g app ai`创建ai服务（nest g app xxx 是nest-cli内置支持微服务的命令方式）
   6. 打开nest-cli.json文件，删除："webpack": true, 取消使用webpack构建, 让他使用默认的tsc进行编译，这样开发的自动编译过程会快一些
   7. 添加： "generateOptions": {
      "spec": false
      },取消使用nest命令创建文件时自动生成的spec文件
   8. 使用`nest g lib shared`创建后端服务共享的模块，并设置别名为：@libs/shared （工具会自动创建paths别名路径）
   9. 删除文件目录内所有的spec文件以及test文件夹
   10. 使用`npx prisma init`下载并初始化prisma数据库
   11. 在server文件夹内，打开终端
   12. 使用`nest g res user --project server`命令可以在外层目录下将user模块创建在server服务的文件夹下
   13. 使用`nest g res chat --project ai`命令可以在外层目录下将chat模块创建在ai服务的文件夹下
   14. 使用`nest g mo prisma --project shared`命令可以在外层目录下将prisma模块创建在shared服务的文件夹下
   15. 使用`nest g s prisma --project shared`命令可以在外层目录下将prisma模块创建在shared服务的文件夹下
   16. 将`AshEnglish\server\libs\shared\src\shared.module.ts`使用nestjs的`@Global()`装饰器标记为全局模块
3. 新建packages文件夹，用于存放公共库
4. 新建子目录packages/common，用于存放公共类型
5. 新建子目录packages/config，用于存放公共配置
6. 创建pnpm-workspace.yaml文件，用来管理monorepo项目，内容如下：

```shell
pnpm init
```

## 创建工作区

```shell
pnpm init-workspace
```

## 创建子项目

```shell
pnpm create vite
```

## 安装依赖

```shell
pnpm install
```

## 启动项目

```shell

```
