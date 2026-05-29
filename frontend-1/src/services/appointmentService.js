import axiosInstance from "../api/axios";

export const bookAppointment = async (data) => {

  const response = await axiosInstance.post(
    "/appointments",
    data
  );

  return response.data;
};

export const getPatientAppointments = async (
  patientId
) => {

  const response = await axiosInstance.get(
    `/appointments/patient/${patientId}`
  );

  return response.data;
};

export const getAllAppointments = async () => {

  const response = await axiosInstance.get(
    "/appointments"
  );

  return response.data;
};

export const getDoctorAppointments = async (
  doctorId,
  date
) => {

  const response = await axiosInstance.get(
    `/appointments/doctor/${doctorId}?date=${date}`
  );

  return response.data;
};

export const getHospitalAppointments = async (
  hospitalId
) => {

  const response = await axiosInstance.get(
    `/appointments/hospital/${hospitalId}`
  );

  return response.data;
};

export const updateAppointmentStatus = async (
  appointmentId,
  status
) => {

  const response = await axiosInstance.patch(
    `/appointments/${appointmentId}/status?status=${status}`
  );

  return response.data;
};
