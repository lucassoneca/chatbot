import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendMessageDto } from '../dto/Conversation';
import { ConversationService } from '../service/Conversation';

@ApiTags('Conversas')
@Controller('conversas')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  @ApiOperation({ summary: 'Começar uma conversa' })
  start() {
    return this.conversationService.start();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Ver uma conversa com todas as mensagens' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.conversationService.findOne(id);
  }

  @Post(':id/mensagens')
  @ApiOperation({ summary: 'Enviar uma mensagem e receber a resposta do bot' })
  send(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SendMessageDto) {
    return this.conversationService.send(id, dto.text);
  }
}
