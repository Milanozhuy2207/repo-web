// Chuyển _id -> id, bỏ __v khi trả JSON
export const jsonOptions = {
  virtuals: false,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
};
