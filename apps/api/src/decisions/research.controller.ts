import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/current-user.decorator';
import { DecisionsService } from './decisions.service';
import { UpsertResearchDto } from './research.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class ResearchController {
  constructor(private readonly decisions: DecisionsService) {}

  @Post(':decisionId/research')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpsertResearchDto,
  ) {
    return this.decisions.createResearch(user.id, decisionId, dto);
  }

  @Patch(':decisionId/research/:researchId')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('researchId') researchId: string,
    @Body() dto: UpsertResearchDto,
  ) {
    return this.decisions.updateResearch(user.id, decisionId, researchId, dto);
  }

  @Delete(':decisionId/research/:researchId')
  delete(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('researchId') researchId: string,
  ) {
    return this.decisions.deleteResearch(user.id, decisionId, researchId);
  }
}
