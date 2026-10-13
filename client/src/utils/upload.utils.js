import request from "./request.utils";

const upload = async (file) => {
  if (!file) {
    return "";
  }

  const data = new FormData();

  data.append("file", file);

  try {
    const res = await request.post("/upload", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data.data.imageUrl;
  } catch (err) {
    console.error("Image upload failed:", err);

    throw new Error(
      err.response?.data?.message || "Image upload failed"
    );
  }
};

export default upload;
