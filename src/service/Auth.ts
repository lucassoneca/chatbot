import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHash, timingSafeEqual } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private config: ConfigService,
    private jwtService: JwtService,
  ) {}

  /** O painel tem uma senha só, definida em ADMIN_SENHA. */
  login(senha: string): { token: string } {
    // Compara os hashes em tempo constante, para o tempo de resposta não dar pistas da senha
    const hash = (valor: string) => createHash('sha256').update(valor).digest();
    if (
      !timingSafeEqual(
        hash(senha),
        hash(this.config.getOrThrow<string>('admin.senha')),
      )
    ) {
      throw new UnauthorizedException('Senha incorreta.');
    }
    return { token: this.jwtService.sign({ sub: 'admin' }) };
  }
}
