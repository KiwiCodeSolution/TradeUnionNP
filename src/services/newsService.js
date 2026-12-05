import axios from "axios";
import { BaseURL } from "@/constants/BaseUrl";

export const deleteNews = async (slug, userId, token) => {
  try {
    const response = await axios.delete(`${BaseURL}news/${slug}/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status !== 200) {
      throw new Error("Сталася помилка при видаленні новини");
    }

    return response.data;
  } catch (error) {
    console.error("Сталася помилка при видаленні новини", error);
    throw error;
  }
};
