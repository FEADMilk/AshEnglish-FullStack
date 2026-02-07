import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { map, Observable } from 'rxjs';

// 多种类型数据转换函数
const transformData = (data: any): any => {
  // 如果数据是 BigInt 类型，转换为字符串
  if (typeof data === 'bigint') {
    return data.toString();
  }

  // 如果数据是数组，递归调用 transformData
  if (Array.isArray(data)) {
    return data.map(transformData);
  }

  // 如果数据是对象，递归调用 transformData
  if (typeof data === 'object' && data !== null) {
    // 如果数据是 Date 类型，直接返回
    if (data instanceof Date) {
      return data;
    }

    // 其他对象类型，递归转换其属性
    return Object.fromEntries(Object.entries(data).map(([key, value]) => [key, transformData(value)]));
  }

  // 其他类型的数据直接返回
  return data;
};

@Injectable()
export class DiyInterceptorInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(map((data) => {
      const ctx = context.switchToHttp();
      const request = ctx.getRequest<Request>();
      // Do something with the data
      console.log('Intercepted data:', data);
      return {
        timestamp: new Date().toISOString(),
        data: transformData(data),
        path: request.url,
        message: 'success',
        code: 200,
        success: true,
      };
    }));
  }
}
