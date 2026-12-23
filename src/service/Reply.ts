import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SaveReplyDto } from '../dto/Reply';
import { Reply } from '../entity/Reply';
import { EntityNotFoundException } from '../exceptions/entity-not-found.exception';

@Injectable()
export class ReplyService {
  constructor(
    @InjectRepository(Reply)
    private replyRepository: Repository<Reply>,
  ) {}

  findAll(): Promise<Reply[]> {
    return this.replyRepository.find({ order: { id: 'ASC' } });
  }

  create(dto: SaveReplyDto): Promise<Reply> {
    return this.replyRepository.save(this.replyRepository.create(dto));
  }

  async update(id: number, dto: SaveReplyDto): Promise<Reply> {
    const reply = await this.findOne(id);
    return this.replyRepository.save({ ...reply, ...dto });
  }

  async remove(id: number): Promise<void> {
    await this.replyRepository.remove(await this.findOne(id));
  }

  private async findOne(id: number): Promise<Reply> {
    const reply = await this.replyRepository.findOneBy({ id });
    if (!reply) throw new EntityNotFoundException('Resposta', id);
    return reply;
  }
}
