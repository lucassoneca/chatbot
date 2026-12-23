import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConversationController } from '../controller/Conversation';
import { Conversation } from '../entity/Conversation';
import { Message } from '../entity/Message';
import { Payment } from '../entity/Payment';
import { ConversationService } from '../service/Conversation';
import { MatcherService } from '../service/Matcher';
import { PaymentService } from '../service/Payment';
import { ReplyModule } from './Reply';

@Module({
  imports: [
    TypeOrmModule.forFeature([Conversation, Message, Payment]),
    ReplyModule,
  ],
  controllers: [ConversationController],
  providers: [ConversationService, MatcherService, PaymentService],
})
export class ConversationModule {}
