import { Controller, Post, Body } from '@nestjs/common';
import { LoginUseCase } from '../../application/use-cases/Login.use-case';
import { RegisterUseCase } from '../../application/use-cases/Register.use-case';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly registerUseCase: RegisterUseCase,
  ) {}

  @Post('login')
  async login(@Body() body: any) {
    return this.loginUseCase.execute(body.email, body.password);
  }

  @Post('register')
  async register(@Body() body: any) {
    return this.registerUseCase.execute(body.email, body.password, body.nombre);
  }
}
