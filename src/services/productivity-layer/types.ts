import type { TaskDataset } from "@/services/productivity-layer/shared/tasks/domain";
import type { HabitData } from "@/services/productivity-layer/shared/habits/domain";
import type { Dataset, Student } from "@/services/productivity-layer/shared/schedule/domain";

export interface ProductivityData { tasks: TaskDataset; habits: HabitData; schedule: Dataset }
export interface ProductivityContext { student: Student; data: ProductivityData }
export interface ProductivityCommand { operation: string; args: unknown[]; requestId?: string }
