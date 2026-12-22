import { logger, task, wait } from "@trigger.dev/sdk";

export const helloWorld = task({
  id: "hello-world",
  run: async (payload: { name?: string }) => {
    logger.log("Hello from Trigger.dev", { payload });
    await wait.for({ seconds: 2 });
    return { message: `Hello, ${payload.name ?? "world"}!` };
  },
});
