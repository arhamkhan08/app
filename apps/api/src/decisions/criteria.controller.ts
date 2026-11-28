import {
  Body,
  Controller,
  Delete,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import {
  CurrentUser,
} from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/current-user.decorator';
import { DecisionsService } from './decisions.service';
import { UpsertCriterionDto } from './criteria.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class CriteriaController {
  constructor(private readonly decisions: DecisionsService) {}

  @Post(':decisionId/criteria')
  createCriterion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpsertCriterionDto,
  ) {
    return this.decisions.createCriterion(user.id, decisionId, dto);
  }

  @Patch(':decisionId/criteria/:criterionId')
  updateCriterion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('criterionId') criterionId: string,
    @Body() dto: UpsertCriterionDto,
  ) {
    return this.decisions.updateCriterion(
      user.id,
      decisionId,
      criterionId,
      dto,
    );
  }

  @Delete(':decisionId/criteria/:criterionId')
  async deleteCriterion(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('criterionId') criterionId: string,
  ) {
    await this.decisions.deleteCriterion(user.id, decisionId, criterionId);
    return { deleted: true };
  }
}
