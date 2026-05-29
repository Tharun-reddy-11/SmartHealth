import axiosInstance from "../api/axios";

export const createPregnancy =
  async (data) => {

    const response =
      await axiosInstance.post(
        "/pregnancy",
        data
      );

    return response.data;
};

export const getMotherPregnancies =
  async (motherId) => {

    const response =
      await axiosInstance.get(
        `/pregnancy/mother/${motherId}`
      );

    return response.data;
};