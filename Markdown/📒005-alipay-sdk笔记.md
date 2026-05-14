# alipay npm 文档

[alipay-sdk](https://www.npmjs.com/package/alipay-sdk)

## 安装

```bash
npm install alipay-sdk --save
```

## 配置

1. 在[支付宝开放平台](https://open.alipay.com/)上创建应用，选择自定义密钥
2. 通过官方的[生成密钥工具](https://docs.open.alipay.com/291/105971)生成应用私钥和公钥，并下载保存
3. 将下载的公钥上传到支付宝开放平台，并获取支付宝公钥
4. 非java环境下，需要使用【支付宝开放平台密钥工具V2.0.4】-格式转换：将应用私钥格式转换为PKCS1格式
5. 将应用私钥、支付宝公钥、应用ID、支付宝网关等配置到项目中

## 使用

> 使用import方式引入，需要在package.json中添加：type: "module"

```js
import { AlipaySdk } from "alipay-sdk";

// 初始化
const alipay = new AlipaySdk({
  appId, // 应用ID
  gateway, // 支付宝网关
  privateKey, // 应用私钥
  alipayPublicKey, // 支付宝公钥
});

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

// 前端跳转支付页面：alipaySdkUrl为支付宝支付页面接口，返回的 HTML 代码片段，内容为 Form 表单

// 后端设计接口接收支付宝的支付状态的异步通知
// 引入express
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); //解析post请求：因为阿里支付api返回的是编码格式，非常规的json格式，所以需要使用它进行兼容
app.all("/alipay/notify", (req, res) => {
  console.log(req.body);
  res.send("success");
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
```

