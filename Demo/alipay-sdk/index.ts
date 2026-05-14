import { AlipaySdk } from "alipay-sdk";
import express from "express";
import { appId, gateway, privateKey, alipayPublicKey } from "./key.ts";

// 引入express
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); //解析post请求：因为阿里支付api返回的是编码格式，非常规的json格式，所以需要使用它进行兼容

// 初始化
const alipay = new AlipaySdk({
  appId, // 应用ID
  gateway, // 支付宝网关
  privateKey, // 应用私钥
  alipayPublicKey, // 支付宝公钥
});

// 生成订单号
const genGoodsNo = () => {
  return Date.now() + Math.random().toString(36).substring(2, 15);
};

const bizContent = {
  out_trade_no: genGoodsNo(), // 订单号，一般会使用一个算法进行生成
  product_code: "FAST_INSTANT_TRADE_PAY", // 产品码
  subject: "abc", // 订单标题
  body: "234", // 订单描述
  total_amount: "0.01", // 订单金额
};

// 支付页面接口，使用POST请求时返回 HTML 代码片段，内容为 Form 表单；使用GET请求时返回 URL 地址
const alipaySdkUrl = alipay.pageExecute("alipay.trade.page.pay", "GET", {
  bizContent,
  // returnUrl: "https://www.taobao.com", // 支付成功后跳转的页面
  notify_url: "http://localhost:3000/alipay/notify", // 支付成功后支付宝会向该地址发送异步通知: 两种方式：部署上线 / 本地开发内网穿透
});

console.log(alipaySdkUrl);

app.all("/alipay/notify", (req, res) => {
  console.log(req.body);
  res.send("success");
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
