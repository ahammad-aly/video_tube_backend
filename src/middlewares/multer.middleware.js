import multer from "multer";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/temp");
  },
  filename: function (req, file, cb) {
    // console.log("middle file deteils: ", file);
    cb(null, file.originalname);
  },
});

export const upload = multer({ storage });
