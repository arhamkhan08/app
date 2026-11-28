import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaService } from '../common/prisma.service';
import { DecisionsController } from './decisions.controller';
import { DecisionsService } from './decisions.service';
import { OptionsController } from './options.controller';
import { CriteriaController } from './criteria.controller';
import { EvaluationsController } from './evaluations.controller';
import { OutcomesController } from './outcomes.controller';
import { ReviewsController } from './reviews.controller';
import { ResearchController } from './research.controller';

@Module({
  imports: [AuthModule],
  controllers: [
    DecisionsController,
    OptionsController,
    CriteriaController,
    EvaluationsController,
    OutcomesController,
    ReviewsController,
    ResearchController,
  ],
  providers: [DecisionsService, PrismaService],
})
export class DecisionsModule {}
