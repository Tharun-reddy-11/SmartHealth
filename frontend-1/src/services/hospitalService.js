import axiosInstance from "../api/axios";

export const getAllHospitals = async () => {

  const response = await axiosInstance.get("/hospitals");

  return response.data;
};

export const getHospitalsPaged = async (page = 0, size = 12) => {
  const response = await axiosInstance.get(`/hospitals/paged?page=${page}&size=${size}`);
  return response.data;
};

export const addHospital = async (data) => {

  const response = await axiosInstance.post(
    "/hospitals",
    data
  );

  return response.data;
};

export const updateHospital = async (hospitalId, data) => {

  const response = await axiosInstance.put(
    `/hospitals/${hospitalId}`,
    data
  );

  return response.data;
};

export const searchHospitals = async ({
  keyword = "",
  city = "",
  specialist = "",
} = {}) => {

  const response = await axiosInstance.get(
    `/hospitals/search?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(city)}&specialist=${encodeURIComponent(specialist)}`
  );

  return response.data;
};

export const searchHospitalsPaged = async ({
  keyword = "",
  city = "",
  specialist = "",
  page = 0,
  size = 12,
} = {}) => {
  const response = await axiosInstance.get(
    `/hospitals/search/paged?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(city)}&specialist=${encodeURIComponent(specialist)}&page=${page}&size=${size}`
  );
  return response.data;
};

export const getNearbyHospitals = async (latitude, longitude, radiusKm = 15) => {

  const response = await axiosInstance.get(
    `/hospitals/nearby?latitude=${latitude}&longitude=${longitude}&radiusKm=${radiusKm}`
  );

  return response.data;
};
