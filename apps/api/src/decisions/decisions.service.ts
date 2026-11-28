import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateDecisionDto, UpdateDecisionDto } from './dto';
import { UpsertOptionDto } from './options.dto';
import { UpsertCriterionDto } from './criteria.dto';
import { UpsertEvaluationDto } from './evaluations.dto';
import { UpsertOutcomeDto } from './outcomes.dto';
import { UpsertReviewDto } from './reviews.dto';
import { UpsertResearchDto } from './research.dto';

@Injectable()
export class DecisionsService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly categoryMap: Record<
    string,
    string
  > = {
    Education: 'EDUCATION',
    Career: 'CAREER',
    Technology: 'TECHNOLOGY',
    Purchases: 'PURCHASES',
    Business: 'BUSINESS',
    Personal: 'PERSONAL',
    Other: 'OTHER',
  };

  create(userId: string, dto: CreateDecisionDto) {
    return this.prisma.decision.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        whyItMatters: dto.whyItMatters,
        category: this.categoryMap[dto.category],
        deadline: dto.deadline ? new Date(dto.deadline) : null,
        status: 'ACTIVE',
      },
      include: {
        options: true,
        criteria: true,
        outcome: true,
        review: true,
      },
    });
  }

  async findAll(userId: string, status?: string) {
    const normalizedStatus =
      status && ['DRAFT','ACTIVE','AWAITING_COMPARISON','COMPLETED','ARCHIVED'].includes(status)
        ? status
        : undefined;
    return this.prisma.decision.findMany({
      where: {
        userId,
        status: normalizedStatus,
      },
      include: {
        _count: { select: { options: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string) {
    const decision = await this.prisma.decision.findUnique({
      where: { id },
      include: {
        options: {
          orderBy: { position: 'asc' },
          include: { evaluations: true },
        },
        criteria: { orderBy: { position: 'asc' } },
        researchItems: { orderBy: { updatedAt: 'desc' } },
        outcome: true,
        review: true,
      },
    });

    if (!decision) throw new NotFoundException('Decision not found');
    if (decision.userId !== userId) throw new ForbiddenException();
    return decision;
  }

  async update(userId: string, id: string, dto: UpdateDecisionDto) {
    await this.findOne(userId, id);
    const data: {
      title?: string;
      description?: string;
      whyItMatters?: string;
      category?: string;
      deadline?: Date | null;
      status?: 'DRAFT' | 'ACTIVE' | 'AWAITING_COMPARISON' | 'COMPLETED' | 'ARCHIVED';
    } = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.whyItMatters !== undefined) data.whyItMatters = dto.whyItMatters;
    if (dto.category !== undefined) data.category = this.categoryMap[dto.category];
    if (dto.deadline !== undefined) data.deadline = dto.deadline ? new Date(dto.deadline) : null;
    if (dto.status !== undefined) data.status = dto.status;

    return this.prisma.decision.update({
      where: { id },
      data,
    });
  }

  async remove(userId: string, id: string) {
    await this.findOne(userId, id);
    await this.prisma.decision.delete({ where: { id } });
  }

  async createOption(
    userId: string,
    decisionId: string,
    dto: UpsertOptionDto,
  ) {
    await this.findOne(userId, decisionId);
    return this.prisma.decisionOption.create({
      data: {
        decisionId,
        name: dto.name,
        description: dto.description,
        advantages: dto.advantages ?? [],
        disadvantages: dto.disadvantages ?? [],
        cost: dto.cost,
        timeRequired: dto.timeRequired,
        requirements: dto.requirements,
        notes: dto.notes,
        position: dto.position ?? 0,
      },
    });
  }

  async updateOption(
    userId: string,
    decisionId: string,
    optionId: string,
    dto: UpsertOptionDto,
  ) {
    await this.findOne(userId, decisionId);
    const option = await this.prisma.decisionOption.findFirst({
      where: { id: optionId, decisionId },
    });
    if (!option) throw new NotFoundException('Option not found');

    return this.prisma.decisionOption.update({
      where: { id: optionId },
      data: {
        name: dto.name,
        description: dto.description,
        advantages: dto.advantages,
        disadvantages: dto.disadvantages,
        cost: dto.cost,
        timeRequired: dto.timeRequired,
        requirements: dto.requirements,
        notes: dto.notes,
        position: dto.position,
      },
    });
  }

  async deleteOption(
    userId: string,
    decisionId: string,
    optionId: string,
  ) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.decisionOption.deleteMany({
      where: { id: optionId, decisionId },
    });
    if (deleted.count === 0) throw new NotFoundException('Option not found');
  }

  async createCriterion(
    userId: string,
    decisionId: string,
    dto: UpsertCriterionDto,
  ) {
    await this.findOne(userId, decisionId);
    return this.prisma.decisionCriterion.create({
      data: {
        decisionId,
        name: dto.name,
        description: dto.description,
        importance: dto.importance,
        position: dto.position ?? 0,
      },
    });
  }

  async updateCriterion(
    userId: string,
    decisionId: string,
    criterionId: string,
    dto: UpsertCriterionDto,
  ) {
    await this.findOne(userId, decisionId);
    const criterion = await this.prisma.decisionCriterion.findFirst({
      where: { id: criterionId, decisionId },
    });
    if (!criterion) throw new NotFoundException('Criterion not found');

    return this.prisma.decisionCriterion.update({
      where: { id: criterionId },
      data: {
        name: dto.name,
        description: dto.description,
        importance: dto.importance,
        position: dto.position,
      },
    });
  }

  async deleteCriterion(
    userId: string,
    decisionId: string,
    criterionId: string,
  ) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.decisionCriterion.deleteMany({
      where: { id: criterionId, decisionId },
    });
    if (deleted.count === 0) {
      throw new NotFoundException('Criterion not found');
    }
  }

  async upsertEvaluation(
    userId: string,
    decisionId: string,
    optionId: string,
    criterionId: string,
    dto: UpsertEvaluationDto,
  ) {
    await this.findOne(userId, decisionId);
    const [option, criterion] = await Promise.all([
      this.prisma.decisionOption.findFirst({ where: { id: optionId, decisionId } }),
      this.prisma.decisionCriterion.findFirst({ where: { id: criterionId, decisionId } }),
    ]);
    if (!option || !criterion) throw new NotFoundException('Option or criterion not found');

    return this.prisma.optionEvaluation.upsert({
      where: { optionId_criterionId: { optionId, criterionId } },
      create: {
        optionId,
        criterionId,
        score: dto.score,
        rationale: dto.rationale,
        evidence: dto.evidence,
      },
      update: {
        score: dto.score,
        rationale: dto.rationale,
        evidence: dto.evidence,
      },
    });
  }

  async deleteEvaluation(
    userId: string,
    decisionId: string,
    optionId: string,
    criterionId: string,
  ) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.optionEvaluation.deleteMany({
      where: {
        optionId,
        criterionId,
      },
    });
    if (deleted.count === 0) throw new NotFoundException('Evaluation not found');
  }

  async upsertOutcome(userId: string, decisionId: string, dto: UpsertOutcomeDto) {
    const decision = await this.findOne(userId, decisionId);
    const selected = decision.options.find((option) => option.id === dto.selectedOptionId);
    if (!selected) throw new BadRequestException('Selected option does not belong to this decision');

    return this.prisma.decisionOutcome.upsert({
      where: { decisionId },
      create: {
        decisionId,
        selectedOptionId: dto.selectedOptionId,
        reason: dto.reason,
        considerations: dto.considerations,
        remainingConcerns: dto.remainingConcerns,
        whatCouldChangeMind: dto.whatCouldChangeMind,
        expectedOutcome: dto.expectedOutcome,
      },
      update: {
        selectedOptionId: dto.selectedOptionId,
        reason: dto.reason,
        considerations: dto.considerations,
        remainingConcerns: dto.remainingConcerns,
        whatCouldChangeMind: dto.whatCouldChangeMind,
        expectedOutcome: dto.expectedOutcome,
      },
    });
  }

  async deleteOutcome(userId: string, decisionId: string) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.decisionOutcome.deleteMany({ where: { decisionId } });
    if (deleted.count === 0) throw new NotFoundException('Outcome not found');
  }

  async upsertReview(userId: string, decisionId: string, dto: UpsertReviewDto) {
    await this.findOne(userId, decisionId);
    return this.prisma.decisionReview.upsert({
      where: { decisionId },
      create: {
        decisionId,
        whatActuallyHappened: dto.whatActuallyHappened,
        correctExpectations: dto.correctExpectations,
        whatChanged: dto.whatChanged,
        lessonsLearned: dto.lessonsLearned,
      },
      update: {
        whatActuallyHappened: dto.whatActuallyHappened,
        correctExpectations: dto.correctExpectations,
        whatChanged: dto.whatChanged,
        lessonsLearned: dto.lessonsLearned,
      },
    });
  }

  async deleteReview(userId: string, decisionId: string) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.decisionReview.deleteMany({ where: { decisionId } });
    if (deleted.count === 0) throw new NotFoundException('Review not found');
  }

  async createResearch(userId: string, decisionId: string, dto: UpsertResearchDto) {
    await this.findOne(userId, decisionId);
    if (dto.optionId) {
      const option = await this.prisma.decisionOption.findFirst({
        where: { id: dto.optionId, decisionId },
      });
      if (!option) throw new BadRequestException('Research option does not belong to this decision');
    }
    return this.prisma.researchItem.create({
      data: {
        decisionId,
        optionId: dto.optionId,
        type: dto.type,
        title: dto.title,
        content: dto.content,
        url: dto.url,
      },
    });
  }

  async updateResearch(
    userId: string,
    decisionId: string,
    researchId: string,
    dto: UpsertResearchDto,
  ) {
    await this.findOne(userId, decisionId);
    const existing = await this.prisma.researchItem.findFirst({
      where: { id: researchId, decisionId },
    });
    if (!existing) throw new NotFoundException('Research item not found');
    if (dto.optionId) {
      const option = await this.prisma.decisionOption.findFirst({
        where: { id: dto.optionId, decisionId },
      });
      if (!option) throw new BadRequestException('Research option does not belong to this decision');
    }
    return this.prisma.researchItem.update({
      where: { id: researchId },
      data: {
        optionId: dto.optionId,
        type: dto.type,
        title: dto.title,
        content: dto.content,
        url: dto.url,
      },
    });
  }

  async deleteResearch(userId: string, decisionId: string, researchId: string) {
    await this.findOne(userId, decisionId);
    const deleted = await this.prisma.researchItem.deleteMany({
      where: { id: researchId, decisionId },
    });
    if (deleted.count === 0) throw new NotFoundException('Research item not found');
  }
}
