import type { Confidence } from "@prisma/client";

export function confidenceLabel(confidence: Confidence): string {
  switch (confidence) {
    case "HIGH_OFFICIAL":
      return "Resmi";
    case "MEDIUM_CONTACTED":
      return "Dikonfirmasi";
    case "MEDIUM_SECONDARY":
      return "Sumber sekunder";
    case "ESTIMATED_PREVIOUS_CYCLE":
      return "Perkiraan";
    default:
      return "Belum diverifikasi";
  }
}

export function confidenceTone(
  confidence: Confidence,
): "green" | "yellow" | "orange" | "gray" {
  switch (confidence) {
    case "HIGH_OFFICIAL":
      return "green";
    case "MEDIUM_CONTACTED":
    case "MEDIUM_SECONDARY":
      return "yellow";
    case "ESTIMATED_PREVIOUS_CYCLE":
      return "orange";
    default:
      return "gray";
  }
}
