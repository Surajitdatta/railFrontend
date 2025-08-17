// apiService.js
import { toast } from "react-toastify";

const API_URL = "https://railbackend-ochre.vercel.app/api/ntxr";
const VIDEO_URL = "https://railbackend-ochre.vercel.app/api/video"

// Fetch all data
export const fetchDataAPI = async () => {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    const json = await res.json();

    return Array.isArray(json.data)
      ? json.data.filter(item => item && typeof item === "object")
      : [];
  } catch (err) {
    console.error("Failed to load data:", err.message);
    toast.error("Failed to load data from server");
    return [];
  }
};

// Submit new data
export const submitDataAPI = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to submit data");
  }

  return await response.json();
};

//video api service
export const getVideoData = async(payload) =>{
  const res = await fetch(VIDEO_URL)
  if(!res.ok) throw new Error("Server error", res.status)
  const json = await res.json()
  return json.data

}
// POST request
export const postVideoData = async (payload) => {
  const res = await fetch(VIDEO_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error("Server error: " + res.status);
  const json = await res.json();
  return json;
};

// del req 
export const deleteVideoAPI = async (id) => {
  try {
    const res = await fetch(`${VIDEO_URL}/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    const json = await res.json();
    return json; 
  } catch (err) {
    console.error("Delete request failed:", err);
    throw err;
  }
};
