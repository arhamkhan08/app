import { Body, Controller, Delete, Param, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/current-user.decorator';
import { DecisionsService } from './decisions.service';
import { UpsertOutcomeDto } from './outcomes.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class OutcomesController {
  constructor(private readonly decisions: DecisionsService) {}

  @Put(':decisionId/outcome')
  upsert(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpsertOutcomeDto,
  ) {
    return this.decisions.upsertOutcome(user.id, decisionId, dto);
  }

  @Delete(':decisionId/outcome')
  delete(@CurrentUser() user: AuthenticatedUser, @Param('decisionId') decisionId: string) {
    return this.decisions.deleteOutcome(user.id, decisionId);
  }
}
