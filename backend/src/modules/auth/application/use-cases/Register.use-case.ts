import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';

@Injectable()
export class RegisterUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(email: string, pass: string, nombre: string) {
    const existing = await this.prisma.usuario.findUnique({
      where: { email },
    });

    if (existing) {
      throw new BadRequestException('El correo ya está registrado');
    }

    const passwordHash = await bcrypt.hash(pass, 10);

    const usuario = await this.prisma.usuario.create({
      data: {
        email,
        password: passwordHash,
        nombre,
        role: Role.CLIENTE,
      },
    });

    return {
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      role: usuario.role,
    };
  }
}
