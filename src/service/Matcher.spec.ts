import { Reply } from '../entity/Reply';
import { MatcherService } from './Matcher';

const reply = (id: number, ...keywords: string[]): Reply => ({
  id,
  title: `R${id}`,
  keywords,
  text: '',
});

describe('MatcherService', () => {
  const matcher = new MatcherService();

  it('ignora acentos, maiúsculas e pontuação', () => {
    expect(matcher.normalize('  Qual o HORÁRIO, por favor?! ')).toBe(
      'qual o horario por favor',
    );
  });

  it('escolhe a resposta com mais palavras na frase', () => {
    const match = matcher.findReply('perdi o boleto, quero a segunda via', [
      reply(1, 'boleto', 'pix'),
      reply(2, 'boleto', 'segunda via'),
    ]);
    expect(match?.reply.id).toBe(2);
    expect(match?.words).toEqual(['boleto', 'segunda via']);
  });

  it('não confunde uma palavra com parte de outra', () => {
    expect(matcher.findReply('pixel', [reply(1, 'pix')])).toBeNull();
  });

  it('devolve null quando nada combina', () => {
    expect(matcher.findReply('???', [reply(1, 'pix', '!!')])).toBeNull();
  });

  it.each([
    ['meu lote é 1001', '1001'],
    ['12', null],
    ['1234567', null],
  ])('procura o lote em "%s"', (text, expected) => {
    expect(matcher.findBatch(text)).toBe(expected);
  });
});
