export const getCurrentUser = () => ({
  id: Number(localStorage.getItem("userId")) || null,
  name: localStorage.getItem("name") || "",
  email: localStorage.getItem("email") || "",
  phone: localStorage.getItem("phone") || "",
  age: Number(localStorage.getItem("age")) || null,
  weight: Number(localStorage.getItem("weight")) || null,
  gender: localStorage.getItem("gender") || "",
  bloodGroup: localStorage.getItem("bloodGroup") || "",
  role: localStorage.getItem("role") || "",
  hospitalId: Number(localStorage.getItem("hospitalId")) || null,
  token: localStorage.getItem("token") || "",
});

export const saveAuthSession = (data) => {
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.role);
  localStorage.setItem("name", data.name || "");
  localStorage.setItem("email", data.email || "");
  localStorage.setItem("phone", data.phone || "");
  localStorage.setItem("age", String(data.age || ""));
  localStorage.setItem("weight", String(data.weight || ""));
  localStorage.setItem("gender", data.gender || "");
  localStorage.setItem("bloodGroup", data.bloodGroup || "");
  localStorage.setItem("hospitalId", String(data.hospitalId || ""));
  localStorage.setItem("userId", String(data.id || ""));
};

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("name");
  localStorage.removeItem("email");
  localStorage.removeItem("phone");
  localStorage.removeItem("age");
  localStorage.removeItem("weight");
  localStorage.removeItem("gender");
  localStorage.removeItem("bloodGroup");
  localStorage.removeItem("hospitalId");
  localStorage.removeItem("userId");
};

export const getDashboardPath = (role) => {
  if (role === "ROLE_ADMIN" || role === "ROLE_SUPER_ADMIN") {
    return "/admin/dashboard";
  }

  if (role === "ROLE_HOSPITAL") {
    return "/hospital-partner/dashboard";
  }

  if (role === "ROLE_DOCTOR") {
    return "/doctor/dashboard";
  }

  return "/patient/dashboard";
};
