import axiosInstance from "../api/axios";

export const getPatientMedicalHistory =
  async (patientId) => {

    const response =
      await axiosInstance.get(
        `/medical-records/patient/${patientId}`
      );

    return response.data;
};

export const createMedicalRecord =
  async (data) => {

    const response =
      await axiosInstance.post(
        "/medical-records",
        data
      );

    return response.data;
};