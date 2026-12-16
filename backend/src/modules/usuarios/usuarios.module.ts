import { Module } from '@nestjs/common';
import { UsuariosController } from './infrastructure/controllers/Usuarios.controller';

@Module({
  controllers: [UsuariosController],
})
export class UsuariosModule {}
