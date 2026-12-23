import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from '../entity/Payment';
import { Reply } from '../entity/Reply';
import { SeedService } from '../service/Seed';

@Module({
  imports: [TypeOrmModule.forFeature([Reply, Payment])],
  providers: [SeedService],
})
export class SeedModule {}
