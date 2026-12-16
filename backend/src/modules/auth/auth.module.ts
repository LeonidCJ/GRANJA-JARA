import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './infrastructure/controllers/Auth.controller';
import { LoginUseCase } from './application/use-cases/Login.use-case';
import { RegisterUseCase } from './application/use-cases/Register.use-case';
import { JwtStrategy } from './infrastructure/strategies/jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: 'secretKey', // En producción usar variable de entorno
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [AuthController],
  providers: [LoginUseCase, RegisterUseCase, JwtStrategy],
  exports: [LoginUseCase, RegisterUseCase],
})
export class AuthModule {}
