import axiosInstance from "../api/axios";

export const getAllDepartments = async () => {

  const response = await axiosInstance.get(
    "/departments"
  );

  return response.data;
};

export const getDepartmentsByHospital = async (
  hospitalId
) => {

  const response = await axiosInstance.get(
    `/departments/hospital/${hospitalId}`
  );

  return response.data;
};

export const addDepartment = async (data) => {

  const response = await axiosInstance.post(
    "/departments",
    data
  );

  return response.data;
};
