import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SaveReplyDto } from '../dto/Reply';
import { JwtAuthGuard } from '../guards/Jwt';
import { ReplyService } from '../service/Reply';

@ApiTags('Respostas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('respostas')
export class ReplyController {
  constructor(private readonly replyService: ReplyService) {}

  @Get()
  @ApiOperation({ summary: 'Listar as respostas cadastradas' })
  findAll() {
    return this.replyService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Cadastrar uma resposta' })
  create(@Body() dto: SaveReplyDto) {
    return this.replyService.create(dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Editar uma resposta' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: SaveReplyDto) {
    return this.replyService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Apagar uma resposta' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.replyService.remove(id);
  }
}
