export type Performer = {
  id: string;
  name: string;
};

export type EventFormData = {
  eventName: string;
  date: string;
  openTime: string;
  startTime: string;
  venue: string;
  advanceTicketPrice: string;
  doorTicketPrice: string;
  otherTicketInfo: string;
  reservationLink: string;
  performers: Performer[];
};

export type PresetKey = "simple" | "pop";

export type StyleType = "preset" | "custom";

export type UserFormat = {
  styleType: StyleType;
  presetKey: PresetKey | null;
  xExample: string;
  instagramExample: string;
  reservationLink: string;
};

export type ExtractedEventData = {
  eventName: string;
  date: string;
  openTime: string;
  startTime: string;
  venue: string;
  advanceTicketPrice: string;
  doorTicketPrice: string;
  otherTicketInfo: string;
  reservationLink: string;
  performerNames: string[];
};

export type GenerateResult = {
  x: string;
  instagram: string;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  error: string | null;
};

export const INITIAL_FORM_DATA: EventFormData = {
  eventName: "",
  date: "",
  openTime: "",
  startTime: "",
  venue: "",
  advanceTicketPrice: "",
  doorTicketPrice: "",
  otherTicketInfo: "",
  reservationLink: "",
  performers: [
    { id: "performer-initial-1", name: "" },
    { id: "performer-initial-2", name: "" },
  ],
};
