import { Body, Controller, Delete, Param, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/current-user.decorator';
import { DecisionsService } from './decisions.service';
import { UpsertReviewDto } from './reviews.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class ReviewsController {
  constructor(private readonly decisions: DecisionsService) {}

  @Put(':decisionId/review')
  upsert(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpsertReviewDto,
  ) {
    return this.decisions.upsertReview(user.id, decisionId, dto);
  }

  @Delete(':decisionId/review')
  delete(@CurrentUser() user: AuthenticatedUser, @Param('decisionId') decisionId: string) {
    return this.decisions.deleteReview(user.id, decisionId);
  }
}
