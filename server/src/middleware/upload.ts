import fs from "node:fs";
import path from "node:path";
import multer from "multer";

const publicDir = path.resolve("uploads/public");
const privateDir = path.resolve("uploads/private");

for (const dir of [publicDir, privateDir]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function storage(destination: string) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destination),
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
      cb(null, `${Date.now()}-${safe}`);
    },
  });
}

const imageFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    cb(new Error("Only image files are allowed for thumbnails and previews."));
    return;
  }
  cb(null, true);
};

const productFileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
  const allowed = [
    "application/zip",
    "application/x-zip-compressed",
    "application/pdf",
    "application/octet-stream",
    "image/png",
    "image/jpeg",
    "application/x-photoshop",
    "font/ttf",
    "font/otf",
  ];
  if (!allowed.includes(file.mimetype) && !file.originalname.match(/\.(zip|rar|7z|pdf|fig|sketch|psd|ai|xd|ttf|otf)$/i)) {
    cb(new Error("Unsupported digital product file type."));
    return;
  }
  cb(null, true);
};

export const uploadProductAssets = multer({
  storage: multer.diskStorage({
    destination: (_req, file, cb) => {
      cb(null, file.fieldname === "productFile" ? privateDir : publicDir);
    },
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "-");
      cb(null, `${Date.now()}-${safe}`);
    },
  }),
  limits: { fileSize: 80 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "productFile") return productFileFilter(req, file, cb);
    return imageFilter(req, file, cb);
  },
}).fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "previewImages", maxCount: 6 },
  { name: "productFile", maxCount: 1 },
]);

export const uploadAvatar = multer({
  storage: storage(publicDir),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: imageFilter,
}).single("avatar");
