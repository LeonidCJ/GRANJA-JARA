import { Module } from '@nestjs/common';
import { LotesController } from './infrastructure/controllers/Lotes.controller';

@Module({
  controllers: [LotesController],
})
export class LotesModule {}
