# 数据库选择安装

## postgresql

[安装地址](https://www.postgresql.org/download/)
> 安装时，密码简单设置为123456即可，出现树形选项时，展开第一个然后勾选其中的第一项

## vscode扩展

- [database client](https://marketplace.visualstudio.com/items?itemName=peach.terminal-database-client)

安装好扩展后，选择postgresql数据库，输入用户名和密码，点击connect即可连接到数据库

# prisma

可以通过面向对象的方式来操作数据库，就无需再写sql语句了，是orm框架。

## vscode扩展安装
- [prisma](https://marketplace.visualstudio.com/items?itemName=Prisma.prisma)

## 环境

- nodejs v24+ 此版本可以直接运行ts文件
- 依赖项
  - `npm install prisma`
  - `npm install @prisma/client`
- 初始化项目
  - `npx prisma init`
  - `npm install --save-dev dotenv`
  - `npm install --save-dev @types/node`
  - 新建`tsconfig.json`文件，内容如下：
    ```json
      {
      "compilerOptions": {
        "types": [
          "node"
        ]
      }
      }
    ```
    用来解决安装了：`npm install --save-dev @types/node`但还是有ts报错问题：process is not defined
  - 新建`.env`文件，内容如下：
    ```json
      DATABASE_URL="postgresql://postgres:123456@localhost:5432/test_db"
    ```
  - 新建/修改`prisma/schema.prisma`文件，内容如下：(测试)
    ```prisma
      // This is your Prisma schema file,
      // learn more about it in the docs: https://pris.ly/d/prisma-schema

      // Get a free hosted Postgres database in seconds: `npx create-db`

      generator client {
        provider = "prisma-client"
        output   = "../generated/prisma"
      }

      datasource db {
        provider = "postgresql"
      }

      model User {
        id        String   @id @default(cuid()) // 默认值是 cuid
        name      String
        email     String   @unique // 值唯一
        password  String   @map("psw") // 映射到数据库中的字段名,别名
        createdAt DateTime @default(now())
        updatedAt DateTime @updatedAt
        posts     Post[] // 一对多关系,一个用户有多篇文章

        @@index([name, email]) // 创建索引,加快查询速度
        @@map("users") // 映射到数据库中的表名,别名
      }

      model Post {
        id        String   @id @default(cuid())
        title     String
        content   String? // 可选字段,可以为 null
        published Boolean  @default(false)
        author    User     @relation(fields: [authorId], references: [id], onDelete: Cascade, onUpdate: Cascade) // 定义关系,外键是 authorId,引用 User 的 id字段, onDelete: Cascade删除用户时级联删除文章, onUpdate: Cascade更新用户时级联更新文章不添加onDelete: Cascade时如果子表有数据则无法删除关联表中的数据, onUpdate: Cascade更新关联表中的数据时会级联更新子表中的数据
        authorId  String
        createdAt DateTime @default(now())
        updatedAt DateTime @updatedAt
      }
    ```
  - 运行`npx prisma migrate dev`，生成数据库表，此时，文件目录中会生成一个migrations文件夹，里面是生成的sql语句
  - 运行`npx prisma generate`，生成客户端代码，此时，文件目录中会生成一个generated文件夹，里面是生成的客户端代码
  - 安装prisma的数据库的适配器`npm install @prisma/adapter-pg`（每个数据库都不一样，7.0+版本新规则）
