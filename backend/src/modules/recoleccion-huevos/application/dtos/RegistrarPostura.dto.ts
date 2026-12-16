import { IsInt, IsEnum, IsDateString, IsOptional, Min } from 'class-validator';

export enum TipoHuevo {
  FERTIL = 'FERTIL',
  CONSUMO = 'CONSUMO',
}

export class RegistrarPosturaDto {
  @IsInt()
  loteId: number;

  @IsDateString()
  fechaPostura: string;

  @IsInt()
  @Min(0)
  cantidadRecolectada: number;

  @IsEnum(TipoHuevo)
  tipoHuevo: TipoHuevo;

  @IsInt()
  @IsOptional()
  @Min(0)
  diasCaducidadFertil?: number;
}
