import { app } from "./app";
import { config } from "./config";
import { intDB } from "./db";

export const main = async () => {
  try {
    await intDB();
    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Error starting server", error);
    process.exit(1);
  }
};

main();
