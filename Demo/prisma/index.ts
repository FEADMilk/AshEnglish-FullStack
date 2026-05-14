import { PrismaClient } from './generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const connectionString = process.env.DATABASE_URL || ''
const adapter = new PrismaPg({ connectionString })
const prisma = new PrismaClient({ adapter })

const main = async () => {
  try {
    await prisma.$connect()
    console.log('Connected to the database successfully!')

    // 创建
    // const user = await prisma.user.create({
    //   data: {
    //     name: 'Ash Blaze Li',
    //     email: 'test1@test.com',
    //     password: 'password1234',
    //     posts: {
    //       create: [
    //         {
    //           title: 'My first post',
    //           content: 'This is the content of my first post.',
    //         },
    //         { title: 'My second post', content: 'This is the content of my second post.' },
    //       ],
    //     },
    //   }
    // })
    // console.log('User created successfully!', user)

    // 查询
    // const users = await prisma.user.findMany({
    //   include: {
    //     posts: true, // include: true,
    //   },
    // })
    // console.log('Users:', users)

    // 更新
    // const updatedUser = await prisma.user.update({
    //   where: { id: 'cmnfj1kqz00008o4z56jcmqi1' },
    //   data: {
    //     name: 'Ash Blaze Li',
    //     email: 'test2@test.com',
    //     password: '54321',
    //     posts: {
    //       create: [
    //         { title: 'My third post', content: 'This is the content of my third post.' },
    //       ],
    //     },
    //   },
    // })
    // console.log('User updated successfully!', updatedUser)

    // 删除
    const deletedUser = await prisma.user.delete({
      where: { id: 'cmnfj1kqz00008o4z56jcmqi1' },
    })
    console.log('User deleted successfully!', deletedUser)
  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()
