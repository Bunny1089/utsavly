import mongoose from "mongoose";

export async function connectDB(uriOverride) {
  const mongoUri =
    uriOverride ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/utsavly";

  const conn = await mongoose.connect(mongoUri);

  console.log(
    `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
  );

  return conn;
}