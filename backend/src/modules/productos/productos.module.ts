import { Module } from '@nestjs/common';
import { ProductosController } from './infrastructure/controllers/Productos.controller';

@Module({
  controllers: [ProductosController],
})
export class ProductosModule {}
