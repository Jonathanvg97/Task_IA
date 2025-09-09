import type { Priority } from "../types/task.interface";

  // Obtener texto de prioridad en español
  export const getPriorityText = (priority: Priority) => {
    switch (priority) {
      case "high":
        return "Alta";
      case "medium":
        return "Media";
      case "low":
        return "Baja";
      default:
        return priority;
    }
  };