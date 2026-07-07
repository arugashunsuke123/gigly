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
  performers: Performer[];
};

export type PresetKey = "simple" | "lively" | "polite";

export type StyleType = "preset" | "custom";

export type UserFormat = {
  styleType: StyleType;
  presetKey: PresetKey | null;
  xExample: string;
  instagramExample: string;
};

export const MAX_PERFORMERS = 10;

export const INITIAL_FORM_DATA: EventFormData = {
  eventName: "",
  date: "",
  openTime: "",
  startTime: "",
  venue: "",
  advanceTicketPrice: "",
  doorTicketPrice: "",
  performers: [
    { id: "performer-initial-1", name: "" },
    { id: "performer-initial-2", name: "" },
  ],
};
