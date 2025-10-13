import { Server } from "http";
import app from "./app";
import { env } from "./app/configs/env";

let server: Server;

// call main server function  to start the server:
const main = async () => {
  server = app.listen(env?.PORT, () => {
    console.log("ENV", env);
    console.log(
      `Server is running on port ${process.env.PORT || 5000} in ${
        process.env.NODE_ENV
      } mode`
    );
  });
};

main();

// ✅ Better error handling for development
process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);

  // Only exit in production
  if (env.NODE_ENV === "production") {
    if (server) {
      server.close(() => {
        process.exit(1);
      });
    } else {
      process.exit(1);
    }
  }
  // In development, just log the error and continue
});

process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
  console.error(err.stack);

  // Only exit in production
  if (env.NODE_ENV === "production") {
    process.exit(1);
  }
  // In development, just log the error and continue
});
