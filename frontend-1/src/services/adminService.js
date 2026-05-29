import axiosInstance from "../api/axios";

export const getPatients = async () => {
  const response = await axiosInstance.get("/admin/patients");
  return response.data;
};

export const deletePatient = async (patientId) => {
  const response = await axiosInstance.delete(`/admin/patients/${patientId}`);
  return response.data;
};

export const getFinanceSummary = async () => {
  const response = await axiosInstance.get("/admin/finance");
  return response.data;
};
