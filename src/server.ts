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

process.on("unhandledRejection", (reason) => {
  console.log(reason);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});

process.on("uncaughtException", (err) => {
  console.log(`Uncaught Exception Happened!!!`);
  console.log(err);
  process.exit(1);
});
