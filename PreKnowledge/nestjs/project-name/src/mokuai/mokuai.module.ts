import { Module } from '@nestjs/common';
import { MokuaiService } from './mokuai.service';
import { MokuaiController } from './mokuai.controller';

@Module({
  providers: [MokuaiService],
  controllers: [MokuaiController]
})
export class MokuaiModule {}
