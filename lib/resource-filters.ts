export const gradeOptions = [
  { value: "pp1", label: "Pre-Primary 1 · Early Years", levelSlug: "pre-primary" },
  { value: "pp2", label: "Pre-Primary 2 · Early Years", levelSlug: "pre-primary" },
  { value: "grade-1", label: "Grade 1 · Lower Primary", levelSlug: "primary-school" },
  { value: "grade-2", label: "Grade 2 · Lower Primary", levelSlug: "primary-school" },
  { value: "grade-3", label: "Grade 3 · Lower Primary", levelSlug: "primary-school" },
  { value: "grade-4", label: "Grade 4 · Upper Primary", levelSlug: "primary-school" },
  { value: "grade-5", label: "Grade 5 · Upper Primary", levelSlug: "primary-school" },
  { value: "grade-6", label: "Grade 6 · Upper Primary", levelSlug: "primary-school" },
  { value: "grade-7", label: "Grade 7 · Junior School", levelSlug: "junior-school" },
  { value: "grade-8", label: "Grade 8 · Junior School", levelSlug: "junior-school" },
  { value: "grade-9", label: "Grade 9 · Junior School", levelSlug: "junior-school" },
  { value: "grade-10", label: "Grade 10 · Senior School", levelSlug: "secondary-school" },
  { value: "grade-11", label: "Grade 11 · Senior School", levelSlug: "secondary-school" },
  { value: "grade-12", label: "Grade 12 · Senior School", levelSlug: "secondary-school" }
] as const;

export const learningAreas = [
  "English",
  "Kiswahili",
  "Mathematics",
  "Science and Technology",
  "Agriculture",
  "Social Studies",
  "Creative Arts",
  "Christian Religious Education",
  "Hindu Religious Education",
  "Islamic Religious Education",
  "Indigenous Language",
  "Arabic",
  "Mandarin",
  "French",
  "German"
] as const;

export function getGradeLabel(value: string) {
  return gradeOptions.find((grade) => grade.value === value)?.label.split(" · ")[0] ?? "";
}
