export type Role = "ADMIN" | "RECEPTIONIST" | "DOCTOR";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";

export type User = {
  id: string;
  clinicId: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  isActive: boolean;
  doctorId: string | null;
};

export type Doctor = {
  id: string;
  clinicId: string;
  userId: string | null;
  firstName: string;
  lastName: string;
  specialization: string;
  phone: string;
  email: string | null;
  appointmentDurationMinutes: number;
  isActive: boolean;
  schedules?: DoctorSchedule[];
  createdAt: string;
};

export type DoctorSchedule = {
  id: string;
  weekday: number;
  startTime: string;
  endTime: string;
  breakStart: string | null;
  breakEnd: string | null;
  isActive: boolean;
};

export type Patient = {
  id: string;
  clinicId: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  notes: string | null;
  createdAt: string;
};

export type Appointment = {
  id: string;
  patientId: string;
  doctorId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  receptionistNotes: string | null;
  patient: Pick<Patient, "id" | "firstName" | "lastName" | "phone" | "email">;
  doctor: Pick<Doctor, "id" | "firstName" | "lastName" | "specialization" | "phone">;
};

export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type AvailableSlot = {
  startAt: string;
  endAt: string;
  localStart: string;
  localEnd: string;
};

export type Notification = {
  id: string;
  type: "NEW_APPOINTMENT" | "APPOINTMENT_CANCELLED" | "APPOINTMENT_RESCHEDULED" | "NEW_PATIENT" | "DOCTOR_SCHEDULE_CHANGED";
  title: string;
  body: string;
  readAt: string | null;
  createdAt: string;
  appointmentId: string | null;
};

export type WhatsAppSettings = { timezone: string; whatsappEnabled: boolean; reminderMinutes: number; mode?: "mock" | "cloud" };
