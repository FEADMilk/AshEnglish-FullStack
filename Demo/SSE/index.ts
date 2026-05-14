import express from "express";
import cors from "cors";

const app = express();
app.use(cors()); // 允许跨域
app.use(express.json()); // 解析json格式的请求体

app.post("/sse", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream"); // 设置响应头，指定内容类型为SSE
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  const intervalId = setInterval(() => {
    const data = `data: ${new Date().toLocaleTimeString()}\n\n`; // 生成要发送的数据，格式为SSE要求的格式：data: <数据>\n\n
    res.write(data); // 发送数据到客户端
  });
});
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
