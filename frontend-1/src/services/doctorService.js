import axiosInstance from "../api/axios";

export const addDoctor = async (data) => {

  const response = await axiosInstance.post(
    "/doctors",
    data
  );

  return response.data;
};

export const getDoctorsByHospital = async (hospitalId) => {

  const response = await axiosInstance.get(
    `/doctors/hospital/${hospitalId}`
  );

  return response.data;
};

export const getManageableDoctorsByHospital = async (hospitalId) => {

  const response = await axiosInstance.get(
    `/doctors/hospital/${hospitalId}/manage`
  );

  return response.data;
};

export const getDoctorsByDepartment = async (
  departmentId
) => {

  const response = await axiosInstance.get(
    `/doctors/department/${departmentId}`
  );

  return response.data;
};

export const getDoctorById = async (doctorId) => {

  const response = await axiosInstance.get(
    `/doctors/${doctorId}`
  );

  return response.data;
};

export const getDoctorsForReview = async () => {

  const response = await axiosInstance.get(
    "/doctors/review-queue"
  );

  return response.data;
};

export const reviewDoctor = async (doctorId, data) => {

  const response = await axiosInstance.patch(
    `/doctors/${doctorId}/review`,
    data
  );

  return response.data;
};
