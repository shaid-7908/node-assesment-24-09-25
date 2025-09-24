import env from "dotenv";

env.config();

const envConfig = {
  PORT: process.env.PORT as string,
  MONGODB_URL: process.env.MONGODB_URL as string,
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_ACCESSTOKEN_TIME: process.env.JWT_ACCESSTOKEN_TIME as string,
  JWT_REFRESHTOKEN_TIME: process.env.JWT_REFRESHTOKEN_TIME as string,
  HOST_ENVIORMENT: process.env.HOST_ENVIORMENT as string,
};

export default envConfig;
