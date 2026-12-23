import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { Conversation, Step } from '../entity/Conversation';
import { Message } from '../entity/Message';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception';
import { MatcherService } from './Matcher';
import { PaymentService } from './Payment';
import { ReplyService } from './Reply';

interface Answer {
  text: string;
  rule: string;
  options?: string[];
  matched?: string[];
  /** Próxima etapa. Se não vier, volta para o menu. */
  step?: Step;
}

const PAYMENT_OPTION = 'Consultar pagamento';
const BACK_OPTION = 'Voltar ao menu';
const PAYMENT_KEYWORDS = [
  'pagamento',
  'lote',
  'vencimento',
  'venceu',
  'pendencia',
  'paguei',
];
const HOURS_TO_KEEP = 24;

@Injectable()
export class ConversationService {
  constructor(
    @InjectRepository(Conversation)
    private conversationRepository: Repository<Conversation>,
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
    private replyService: ReplyService,
    private paymentService: PaymentService,
    private matcher: MatcherService,
  ) {}

  /** Abre uma conversa com a mensagem de boas-vindas e apaga as antigas. */
  async start(): Promise<Conversation> {
    const limit = new Date(Date.now() - HOURS_TO_KEEP * 60 * 60 * 1000);
    await this.conversationRepository.delete({ createdAt: LessThan(limit) });

    const conversation = await this.conversationRepository.save(
      this.conversationRepository.create(),
    );
    const welcome = await this.saveAnswer(conversation, {
      text: 'Olá! Sou o atendente virtual. Escreva sua dúvida ou escolha uma opção.',
      rule: 'Boas-vindas',
      options: await this.menuOptions(),
    });
    return { ...conversation, messages: [welcome] };
  }

  async findOne(id: string): Promise<Conversation> {
    const conversation = await this.conversationRepository.findOne({
      where: { id },
      relations: { messages: true },
      order: { messages: { id: 'ASC' } },
    });
    if (!conversation) throw new EntityNotFoundException('Conversa', id);
    return conversation;
  }

  /** Grava a mensagem do cliente e devolve ela junto com a resposta. */
  async send(id: string, text: string): Promise<Message[]> {
    const conversation = await this.conversationRepository.findOneBy({ id });
    if (!conversation) throw new EntityNotFoundException('Conversa', id);

    const received = await this.messageRepository.save(
      this.messageRepository.create({
        conversationId: id,
        from: 'cliente',
        text,
        options: [],
        matched: [],
      }),
    );
    const answer = await this.answer(conversation.step, text);
    await this.conversationRepository.update(id, {
      step: answer.step ?? Step.MENU,
    });
    return [received, await this.saveAnswer(conversation, answer)];
  }

  /** As regras, na ordem em que são testadas. */
  private async answer(step: Step, text: string): Promise<Answer> {
    const normalized = this.matcher.normalize(text);

    if (
      [
        'menu',
        'voltar',
        'inicio',
        this.matcher.normalize(BACK_OPTION),
      ].includes(normalized)
    ) {
      return {
        text: 'Certo. Como posso ajudar?',
        rule: 'Menu',
        options: await this.menuOptions(),
      };
    }

    const batch = this.matcher.findBatch(text);
    const paymentWords = PAYMENT_KEYWORDS.filter((word) =>
      ` ${normalized} `.includes(` ${word} `),
    );
    if (batch && (step === Step.WAITING_BATCH || paymentWords.length > 0)) {
      return this.answerPayment(batch);
    }

    const match = this.matcher.findReply(
      text,
      await this.replyService.findAll(),
    );
    if (match && match.words.length >= paymentWords.length) {
      return {
        text: match.reply.text,
        rule: match.reply.title,
        matched: match.words,
        options: [BACK_OPTION],
      };
    }

    if (paymentWords.length > 0) {
      return {
        text: 'Qual é o número do lote? Nesta demonstração, use 1001, 1002 ou 1003.',
        rule: 'Consulta de pagamento',
        matched: paymentWords,
        options: ['1001', '1002', '1003', BACK_OPTION],
        step: Step.WAITING_BATCH,
      };
    }

    if (step === Step.WAITING_BATCH) {
      return {
        text: 'O número do lote tem de 4 a 6 dígitos, como 1001. Pode mandar de novo?',
        rule: 'Lote em formato inválido',
        options: [BACK_OPTION],
        step: Step.WAITING_BATCH,
      };
    }

    return {
      text: 'Ainda não sei responder isso. Tente com outras palavras ou escolha um assunto.',
      rule: 'Nenhuma regra combinou',
      options: await this.menuOptions(),
    };
  }

  private async answerPayment(batch: string): Promise<Answer> {
    const description = await this.paymentService.describe(batch);
    if (description) {
      return {
        text: description,
        rule: 'Consulta de pagamento',
        matched: [batch],
        options: [PAYMENT_OPTION, BACK_OPTION],
      };
    }
    return {
      text: `Não encontrei o lote ${batch}. Confira o número e mande de novo.`,
      rule: 'Lote não encontrado',
      matched: [batch],
      options: ['1001', BACK_OPTION],
      step: Step.WAITING_BATCH,
    };
  }

  private async menuOptions(): Promise<string[]> {
    const replies = await this.replyService.findAll();
    return [PAYMENT_OPTION, ...replies.slice(0, 4).map((reply) => reply.title)];
  }

  private saveAnswer(
    conversation: Conversation,
    answer: Answer,
  ): Promise<Message> {
    return this.messageRepository.save(
      this.messageRepository.create({
        conversationId: conversation.id,
        from: 'bot',
        text: answer.text,
        rule: answer.rule,
        options: answer.options ?? [],
        matched: answer.matched ?? [],
      }),
    );
  }
}
