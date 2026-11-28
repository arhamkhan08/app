import { DecisionsService } from './decisions.service';

describe('DecisionsService', () => {
  it('does not overwrite omitted fields when updating a decision', async () => {
    const prisma = {
      decision: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'decision-1',
          userId: 'user-1',
        }),
        update: jest.fn().mockResolvedValue({ id: 'decision-1', status: 'COMPLETED' }),
      },
    };
    const service = new DecisionsService(prisma as any);

    await service.update('user-1', 'decision-1', { status: 'COMPLETED' });

    expect(prisma.decision.update).toHaveBeenCalledWith({
      where: { id: 'decision-1' },
      data: { status: 'COMPLETED' },
    });
  });
});
