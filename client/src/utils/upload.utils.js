// import axios from "axios";

// const upload = async (file) => {
//   const data = new FormData();
//   data.append("file", file);
//   data.append("upload_preset", "fiverr");

//   try {
//     const res = await axios.post(
//       "https://api.cloudinary.com/v1_1/vighnesh/image/upload",
//       data
//     );
//     const { secure_url } = res.data;
//     return secure_url;
//   } catch (err) {
//     console.log(err);
//     console.log(err.message);
//   }
// };

// export default upload;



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
