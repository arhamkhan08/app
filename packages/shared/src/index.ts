import { z } from "zod";

export const decisionCategories = [
  "Education",
  "Career",
  "Technology",
  "Purchases",
  "Business",
  "Personal",
  "Other",
] as const;

export const decisionCategorySchema = z.enum(decisionCategories);

export const createDecisionSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional(),
  category: decisionCategorySchema,
  whyItMatters: z.string().trim().max(2000).optional(),
  deadline: z.string().datetime().optional(),
});

export type CreateDecisionInput = z.infer<typeof createDecisionSchema>;

export function getWeightedScore(
  evaluations: Array<{ score: number; importance: number }>,
) {
  const totalImportance = evaluations.reduce(
    (total, evaluation) => total + evaluation.importance,
    0,
  );

  if (totalImportance === 0) {
    return null;
  }

  const weightedTotal = evaluations.reduce(
    (total, evaluation) =>
      total + evaluation.score * evaluation.importance,
    0,
  );

  return weightedTotal / totalImportance;
}
