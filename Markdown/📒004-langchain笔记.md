# SSE

## 概念：
Server-Sent Events（SSE）是一种允许服务器向客户端推送实时更新的技术。它基于HTTP协议，通过在响应头中设置特定的字段来实现。

## SSE的工作原理：
1. 客户端向服务器发送一个HTTP请求，请求中包含一个特定的字段（例如`Accept: text/event-stream`）来表明客户端支持SSE。服务器接收到请求后，会返回一个包含`Content-Type: text/event-stream`的响应，并保持连接打开。

2. 服务器通过保持连接打开，可以随时向客户端发送数据。每次发送的数据必须以`data: `开始，以两个换行符（`\n\n`）结尾，以表示一个事件的结束。

3. 客户端通过监听`message`事件来接收服务器发送的数据。每次接收到数据时，客户端会触发`message`事件，并将数据作为事件对象的`data`属性传递给事件处理函数。

## 代码demo

- 服务端：
```ts
  import express from 'express';
  import cors from 'cors';

  const app = express();
  app.use(cors()); // 允许跨域
  app.use(express.json()); // 解析json格式的请求体

  app.post('/sse', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream'); // 设置响应头，指定内容类型为SSE
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    const intervalId = setInterval(() => {
      const data = `data: ${new Date().toLocaleTimeString()}\n\n`; // 生成要发送的数据，格式为SSE要求的格式：data: <数据>\n\n
      res.write(data); // 发送数据到客户端
    })
  })
  const PORT = 3000;

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  })
```

- 客户端：
```ts
  async function connectSSE() {
    const response = await fetch('http://localhost:3000/sse', {
      method: 'POST',
      body: JSON.stringify({ name: 'Ash' }),
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true }); // 处理流式数据
      console.log(chunk);
    }
  }
  connectSSE();
```

- 说明：
  - 服务端创建HTTP服务器，并设置响应头以支持SSE。
    - `Content-Type: text/event-stream`：指定响应的内容类型为SSE。
    - `Cache-Control: no-cache`：禁用缓存。
    - `Connection: keep-alive`：保持连接打开。
    - `Access-Control-Allow-Origin: *`：允许跨域请求。
  - 服务端在接收到POST请求后，会启动一个定时器，每隔一段时间向客户端发送数据。
  - 客户端通过fetch API向服务器发送POST请求，并监听服务器的SSE流。
  - 客户端在接收到服务器的SSE流后，会处理流式数据，并在控制台打印出来。
  - 客户端在处理流式数据时，使用了TextDecoder来解码数据，并使用stream参数来处理流式数据。
  - 客户端在处理流式数据时，使用了while循环来不断读取数据，直到读取完所有数据为止。
  - 客户端在处理流式数据时，使用了done变量来判断是否读取完所有数据。
  - 客户端在处理流式数据时，使用了chunk变量来存储每次读取的数据。


# langchain

## 概念：
[LangChain](https://docs.langchain.com/oss/javascript/langchain/overview) 是一个用于构建语言模型应用程序的库。它提供了一套工具和框架，可以帮助开发者构建能够处理自然语言输入和生成自然语言输出的应用程序。

## 代码demo
- 依赖包安装命令
  - `npm install langchain @langchain/core`
  - `npm install @langchain/deepseek` # 选择deepseek模型扩展依赖包，也可以选择其他模型，如OpenAI、Google等
  - `npm install @types/cors @types/express cors express` # 选择express框架作为服务端，也可以选择其他框架，如fastify等

- 服务端
```ts
  import express from 'express'
  import cors from 'cors'
  import { key } from './key.ts' // 引入key.ts：` export const key = "sk-xxxxxxxxxx" ` 文件中的key变量
  import { ChatDeepSeek } from '@langchain/deepseek'
  import { createAgent } from 'langchain'
  const deepseek = new ChatDeepSeek({
      apiKey: key,
      model: 'deepseek-chat',
      temperature: 1.3,
      maxTokens: 1000, //500-600个汉字
      topP: 1, //设得越小，AI 说话越"死板"；设得越大，AI 说话越"放飞自我"
      frequencyPenalty: 0,//防复读机诉 AI："你别老重复同一个词！"-2   2
      presencePenalty: 0,//鼓励换话题告诉 AI："别老聊同一件事！" -2   2
  })
  const app = express()
  app.use(cors())
  app.use(express.json())


  app.post('/api/chat', async (req, res) => {
      res.setHeader('Content-Type', 'text/event-stream')
      res.setHeader('Cache-Control', 'no-cache')
      res.setHeader('Connection', 'keep-alive')
      const agent = createAgent({
          model: deepseek,
          systemPrompt: `你是一个聊天机器人，请根据用户的问题给出回答。`, // 系统提示词，用于引导AI回答问题
      })

      // 选择流式响应模式
      const result = await agent.stream({
          messages: [
              {
                  role: 'user',
                  content: req.body.message,
              }
          ]
      }, { streamMode: "messages" }) // streamMode: "messages" 表示流式响应模式，可以实时获取AI的回答

      for await (const chunk of result) {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`)
      }
      res.end()
  })



  app.listen(3000, () => {
      console.log('Server is running on port 3000')
  })
```

- 客户端
```ts
  fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: '你认识马斯克吗' })
  }).then(async res=>{
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
          const { done, value } = await reader.read()
          if (done) {
              break
          }
          const text = decoder.decode(value, { stream: true })
          console.log(text)
      }
  })
```

- 说明：
  - 服务端使用express框架创建HTTP服务器，并设置响应头以支持SSE。
  - 服务端在接收到POST请求后，会创建一个LangChain的ChatDeepSeek模型，并使用该模型来处理用户的问题。
  - 服务端在处理用户的问题时，会使用LangChain的createAgent函数来创建一个代理，并使用该代理来处理用户的问题。
  - 服务端在处理用户的问题时，会使用LangChain的stream函数来获取AI的回答，并使用流式响应模式来实时获取AI的回答。
  - 服务端在处理用户的问题时，会使用LangChain的systemPrompt来引导AI回答问题。
  - 客户端通过fetch API向服务器发送POST请求，并监听服务器的SSE流。
  - 客户端在接收到服务器的SSE流后，会处理流式数据，并在控制台打印出来。
  - 客户端在处理流式数据时，使用了TextDecoder来解码数据，并使用stream参数来处理流式数据。
  - 客户端在处理流式数据时，使用了while循环来不断读取数据，直到读取完所有数据为止。
  - 客户端在处理流式数据时，使用了done变量来判断是否读取完所有数据。
