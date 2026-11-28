import { Body, Controller, Delete, Param, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/current-user.decorator';
import { DecisionsService } from './decisions.service';
import { UpsertEvaluationDto } from './evaluations.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class EvaluationsController {
  constructor(private readonly decisions: DecisionsService) {}

  @Put(':decisionId/options/:optionId/criteria/:criterionId/evaluation')
  upsert(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('optionId') optionId: string,
    @Param('criterionId') criterionId: string,
    @Body() dto: UpsertEvaluationDto,
  ) {
    return this.decisions.upsertEvaluation(user.id, decisionId, optionId, criterionId, dto);
  }

  @Delete(':decisionId/options/:optionId/criteria/:criterionId/evaluation')
  delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('optionId') optionId: string,
    @Param('criterionId') criterionId: string,
  ) {
    return this.decisions.deleteEvaluation(user.id, decisionId, optionId, criterionId);
  }
}
