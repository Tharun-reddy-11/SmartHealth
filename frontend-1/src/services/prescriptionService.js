import axiosInstance from "../api/axios";

export const getPatientPrescriptions =
  async (patientId) => {

    const response =
      await axiosInstance.get(
        `/prescriptions/patient/${patientId}`
      );

    return response.data;
};

export const addPrescription =
  async (data) => {

    const response =
      await axiosInstance.post(
        "/prescriptions",
        data
      );

    return response.data;
};

export const markMedicineTaken =
  async (prescriptionId) => {

    const response =
      await axiosInstance.put(
        `/prescriptions/${prescriptionId}/taken`
      );

    return response.data;
};