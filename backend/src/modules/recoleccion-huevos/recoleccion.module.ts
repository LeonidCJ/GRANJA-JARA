import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { RecoleccionController } from './infrastructure/controllers/Recoleccion.controller';
import { RegistrarPosturaUseCase } from './application/use-cases/RegistrarPostura.use-case';
import { DegradacionHuevosCron } from './infrastructure/tasks/DegradacionHuevos.cron';

@Module({
  imports: [
    ScheduleModule.forRoot(),
  ],
  controllers: [RecoleccionController],
  providers: [
    RegistrarPosturaUseCase,
    DegradacionHuevosCron,
  ],
})
export class RecoleccionModule {}
