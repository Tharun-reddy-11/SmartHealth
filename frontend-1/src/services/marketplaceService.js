import axiosInstance from "../api/axios";

export const submitPartnerApplication = async (data) => {
  const response = await axiosInstance.post(
    "/marketplace/partner-applications",
    data
  );

  return response.data;
};

export const getPartnerApplications = async () => {
  const response = await axiosInstance.get(
    "/marketplace/partner-applications"
  );

  return response.data;
};

export const updatePartnerApplicationStatus = async (id, status) => {
  const response = await axiosInstance.patch(
    `/marketplace/partner-applications/${id}/status?status=${status}`
  );

  return response.data;
};

export const createCareRequest = async (data) => {
  const response = await axiosInstance.post(
    "/marketplace/care-requests",
    data
  );

  return response.data;
};

export const getPatientCareRequests = async (patientId) => {
  const response = await axiosInstance.get(
    `/marketplace/care-requests/patient/${patientId}`
  );

  return response.data;
};

export const getPatientCareRequestsPaged = async (patientId, page = 0, size = 8) => {
  const response = await axiosInstance.get(
    `/marketplace/care-requests/patient/${patientId}/paged?page=${page}&size=${size}`
  );
  return response.data;
};

export const getAllCareRequests = async () => {
  const response = await axiosInstance.get(
    "/marketplace/care-requests"
  );

  return response.data;
};

export const getAllCareRequestsPaged = async (page = 0, size = 10) => {
  const response = await axiosInstance.get(
    `/marketplace/care-requests/paged?page=${page}&size=${size}`
  );
  return response.data;
};

export const getHospitalCareRequests = async (hospitalId) => {
  const response = await axiosInstance.get(
    `/marketplace/care-requests/hospital/${hospitalId}`
  );

  return response.data;
};

export const getHospitalCareRequestsPaged = async (hospitalId, page = 0, size = 10) => {
  const response = await axiosInstance.get(
    `/marketplace/care-requests/hospital/${hospitalId}/paged?page=${page}&size=${size}`
  );
  return response.data;
};

export const updateCareRequestStatus = async (id, status) => {
  const response = await axiosInstance.patch(
    `/marketplace/care-requests/${id}/status?status=${status}`
  );

  return response.data;
};

export const routeCareRequest = async (id, data) => {
  const response = await axiosInstance.patch(
    `/marketplace/care-requests/${id}/routing`,
    data
  );

  return response.data;
};

export const payCareRequest = async (id, data = {}) => {
  const response = await axiosInstance.patch(
    `/marketplace/care-requests/${id}/payment`,
    data
  );

  return response.data;
};
