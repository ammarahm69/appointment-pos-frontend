import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Appointment, AvailableSlot, Doctor, Notification, Paginated, Patient, WhatsAppSettings } from "../types";

export const useDoctors = (search = "") => useQuery({
  queryKey: ["doctors", search],
  queryFn: async () => (await api.get<{ items: Doctor[] }>("/doctors", { params: { search, pageSize: 100 } })).data.items
});

export const usePatients = (search = "") => useQuery({
  queryKey: ["patients", search],
  queryFn: async () => (await api.get<Paginated<Patient>>("/patients", { params: { search, pageSize: 100 } })).data
});

export const useAppointments = (params: Record<string, string | number> = {}) => useQuery({
  queryKey: ["appointments", params],
  queryFn: async () => (await api.get<Paginated<Appointment>>("/appointments", { params: { pageSize: 100, ...params } })).data
});

export const useAvailableSlots = (doctorId: string, date: string) => useQuery({
  queryKey: ["available-slots", doctorId, date],
  queryFn: async () => (await api.get<{ slots: AvailableSlot[] }>(`/doctors/${doctorId}/available-slots`, { params: { date } })).data,
  enabled: Boolean(doctorId && date)
});

export const useNotifications = (unreadOnly = false) => useQuery({
  queryKey: ["notifications", unreadOnly],
  queryFn: async () => (await api.get<Paginated<Notification>>("/notifications", { params: { unreadOnly, pageSize: 30 } })).data
});

export const useMarkNotificationRead = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (id: string) => api.patch(`/notifications/${id}/read`), onSuccess: () => client.invalidateQueries({ queryKey: ["notifications"] }) });
};

export const useWhatsAppSettings = () => useQuery({ queryKey: ["whatsapp-settings"], queryFn: async () => (await api.get<{ settings: WhatsAppSettings; mode: string }>("/whatsapp/settings")).data });

export const useUpdateWhatsAppSettings = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: WhatsAppSettings) => api.put("/whatsapp/settings", payload), onSuccess: () => client.invalidateQueries({ queryKey: ["whatsapp-settings"] }) });
};

export const useCreatePatient = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: Partial<Patient>) => api.post("/patients", payload), onSuccess: () => client.invalidateQueries({ queryKey: ["patients"] }) });
};

export const useUpdatePatient = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, ...payload }: Partial<Patient> & { id: string }) => api.put(`/patients/${id}`, payload), onSuccess: () => client.invalidateQueries({ queryKey: ["patients"] }) });
};

export const useCreateDoctor = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: Partial<Doctor>) => api.post("/doctors", payload), onSuccess: () => client.invalidateQueries({ queryKey: ["doctors"] }) });
};

export const useUpdateDoctor = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, ...payload }: Partial<Doctor> & { id: string }) => api.put(`/doctors/${id}`, payload), onSuccess: () => client.invalidateQueries({ queryKey: ["doctors"] }) });
};

export const useDoctorSchedules = (doctorId: string) => useQuery({
  queryKey: ["doctor-schedules", doctorId],
  queryFn: async () => (await api.get<{ schedules: Doctor["schedules"] }>(`/doctors/${doctorId}/schedules`)).data.schedules ?? [],
  enabled: Boolean(doctorId)
});

export const useUpdateDoctorSchedules = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ doctorId, schedules }: { doctorId: string; schedules: Array<Record<string, unknown>> }) => api.put(`/doctors/${doctorId}/schedules`, { schedules }), onSuccess: (_data, variables) => { client.invalidateQueries({ queryKey: ["doctor-schedules", variables.doctorId] }); client.invalidateQueries({ queryKey: ["available-slots"] }); } });
};

export const useCreateAppointment = () => {
  const client = useQueryClient();
  return useMutation({ mutationFn: (payload: Record<string, unknown>) => api.post("/appointments", payload), onSuccess: () => { client.invalidateQueries({ queryKey: ["appointments"] }); client.invalidateQueries({ queryKey: ["available-slots"] }); } });
};

export const useAppointmentAction = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, payload = {} }: { id: string; action: "cancel" | "status" | "reschedule"; payload?: Record<string, unknown> }) => api.patch(`/appointments/${id}/${action}`, payload),
    onSuccess: () => { client.invalidateQueries({ queryKey: ["appointments"] }); client.invalidateQueries({ queryKey: ["available-slots"] }); }
  });
};
