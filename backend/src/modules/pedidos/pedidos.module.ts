import { Module } from '@nestjs/common';
import { PedidosController } from './infrastructure/controllers/Pedidos.controller';
import { ProcesarCheckoutUseCase } from './application/use-cases/ProcesarCheckout.use-case';

@Module({
  controllers: [PedidosController],
  providers: [ProcesarCheckoutUseCase],
})
export class PedidosModule {}
