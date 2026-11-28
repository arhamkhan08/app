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
import { UpsertOptionDto } from './options.dto';

@Controller('decisions')
@UseGuards(AuthGuard)
export class OptionsController {
  constructor(private readonly decisions: DecisionsService) {}

  @Post(':decisionId/options')
  createOption(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Body() dto: UpsertOptionDto,
  ) {
    return this.decisions.createOption(user.id, decisionId, dto);
  }

  @Patch(':decisionId/options/:optionId')
  updateOption(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('optionId') optionId: string,
    @Body() dto: UpsertOptionDto,
  ) {
    return this.decisions.updateOption(user.id, decisionId, optionId, dto);
  }

  @Delete(':decisionId/options/:optionId')
  async deleteOption(
    @CurrentUser() user: AuthenticatedUser,
    @Param('decisionId') decisionId: string,
    @Param('optionId') optionId: string,
  ) {
    await this.decisions.deleteOption(user.id, decisionId, optionId);
    return { deleted: true };
  }
}
