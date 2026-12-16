import { Module } from '@nestjs/common';
import { ClientesController } from './infrastructure/controllers/Clientes.controller';

@Module({
  controllers: [ClientesController],
})
export class ClientesModule {}
