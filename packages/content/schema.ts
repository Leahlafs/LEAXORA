import { z } from 'zod';

export const languageSchema = z.enum(['python', 'javascript']);
export type Language = z.infer<typeof languageSchema>;
export const stageSchema = z.enum(['theory', 'anatomy', 'execution', 'practice', 'assessment']);
export type Stage = z.infer<typeof stageSchema>;
const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const text = z.string().min(1).max(12000);
export const questionSchema = z.object({
  id, prompt: text, options: z.array(text).min(2).max(5), correct: z.number().int().min(0), explanation: text, hint: text,
}).refine((q) => q.correct < q.options.length, 'Respuesta fuera de opciones');
export type Question = z.infer<typeof questionSchema>;
export const simulationKindSchema = z.enum(['instruction', 'variables', 'operators', 'control', 'functions', 'collections', 'modules', 'professional', 'loops']);
export type SimulationKind = z.infer<typeof simulationKindSchema>;
export const sectionSchema = z.object({
  id, title: text, paragraphs: z.array(text).min(2), term: text, definition: text,
  variant: z.number().int().min(0).max(3), checkpoint: questionSchema,
});
export const lessonSchema = z.object({
  id, version: z.literal(1), rubricVersion: z.literal(1), title: text, objective: text, transfer: text,
  languageNote: text, kind: simulationKindSchema, prerequisite: id.nullable(), xp: z.number().int().positive(),
  sections: z.array(sectionSchema).length(4),
  anatomy: questionSchema, execution: questionSchema, practice: z.array(questionSchema).length(2), assessment: z.array(questionSchema).length(3),
});
export type Lesson = z.infer<typeof lessonSchema>;

export function validateCatalog(value: unknown): Lesson[] {
  const lessons = z.array(lessonSchema).min(1).parse(value);
  const ids = new Set<string>();
  for (const lesson of lessons) {
    if (ids.has(lesson.id)) throw new Error('Identificador de lección duplicado');
    if (lesson.prerequisite && !ids.has(lesson.prerequisite)) throw new Error('Prerrequisito inexistente o fuera de orden');
    ids.add(lesson.id);
    const questions = [...lesson.sections.map((s) => s.checkpoint), lesson.anatomy, lesson.execution, ...lesson.practice, ...lesson.assessment];
    if (new Set(questions.map((q) => q.id)).size !== questions.length) throw new Error('Pregunta duplicada');
    if (new Set(lesson.sections.map((s) => s.id)).size !== 4) throw new Error('Sección duplicada');
  }
  return lessons;
}
