import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { LoginDto } from '../dto/Auth';
import { AuthService } from '../service/Auth';

@ApiTags('Acesso')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Poucas tentativas por minuto, para ninguém ficar testando senhas
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Entrar no painel' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto.senha);
  }
}
