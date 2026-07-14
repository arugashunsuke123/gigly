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
  /** X用の文字数制限（超過時の出演者自動短縮）を適用するか。Premium等で長文投稿できる人はオフにできる */
  xLimitEnabled: boolean;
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
