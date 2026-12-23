import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ example: 'Qual é o horário de atendimento?' })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Escreva uma mensagem' })
  @IsNotEmpty({ message: 'Escreva uma mensagem' })
  @MaxLength(300, { message: 'A mensagem pode ter até 300 caracteres' })
  text: string;
}
