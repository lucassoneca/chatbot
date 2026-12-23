import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class SaveReplyDto {
  @ApiProperty({ example: 'Formas de pagamento' })
  @IsString()
  @IsNotEmpty({ message: 'Informe o título' })
  @MaxLength(60, { message: 'O título pode ter até 60 caracteres' })
  title: string;

  @ApiProperty({ example: ['pix', 'cartao', 'boleto'] })
  @IsArray({ message: 'Informe as palavras-chave' })
  @ArrayMinSize(1, { message: 'Informe pelo menos uma palavra-chave' })
  @ArrayMaxSize(30, { message: 'Use no máximo 30 palavras-chave' })
  @IsString({ each: true })
  @IsNotEmpty({
    each: true,
    message: 'As palavras-chave não podem ficar vazias',
  })
  @MaxLength(40, {
    each: true,
    message: 'Cada palavra-chave pode ter até 40 caracteres',
  })
  keywords: string[];

  @ApiProperty({ example: 'Você pode pagar com PIX, cartão ou boleto.' })
  @IsString()
  @IsNotEmpty({ message: 'Escreva a resposta' })
  @MaxLength(600, { message: 'A resposta pode ter até 600 caracteres' })
  text: string;
}
