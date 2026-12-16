import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { RegistrarPosturaUseCase } from '../../application/use-cases/RegistrarPostura.use-case';
import { RegistrarPosturaDto } from '../../application/dtos/RegistrarPostura.dto';
import { JwtAuthGuard } from '../../../auth/infrastructure/guards/jwt-auth.guard';

@Controller('recoleccion')
export class RecoleccionController {
  constructor(private readonly registrarPosturaUseCase: RegistrarPosturaUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async registrar(@Body() dto: RegistrarPosturaDto, @Request() req: any) {
    return this.registrarPosturaUseCase.execute(dto, req.user.userId);
  }
}
