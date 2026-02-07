import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MokuaiModule } from './mokuai/mokuai.module';
import { UserModule } from './user/user.module';
import { ResponseModule } from './response/response.module';

@Module({
  imports: [MokuaiModule, UserModule, ResponseModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
