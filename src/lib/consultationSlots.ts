export {
  CONSULTATION_TIME_ZONE,
  consultationDayLabel,
  listConsultationSlots,
} from "../../shared/consultationSlots.js";

export type ConsultationSlot = {
  start: string;
  israelLabel: string;
  visitorLabel: string;
  dayKey: string;
  israelDayKey?: string;
};
