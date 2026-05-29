import axios from "axios";

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const token = localStorage.getItem("token");
  const response = await axios.post("http://localhost:8080/api/uploads/image", formData, {
    headers: {
      Authorization: token ? `Bearer ${token}` : undefined,
    },
  });
  return `http://localhost:8080${response.data.url}`;
};
