import axiosInstance from "../api/axios";

export const addFamilyMember =
  async (data) => {

    const response =
      await axiosInstance.post(
        "/family",
        data
      );

    return response.data;
};

export const getFamilyMembers =
  async (guardianId) => {

    const response =
      await axiosInstance.get(
        `/family/${guardianId}`
      );

    return response.data;
};