import ActivityLog from "../../domains/activity/activity.model.js";

async function logAction({ userId, action, target, targetId, metadata }) {
  try {
    await ActivityLog.create({
      userId,
      action,
      target,
      targetId,
      metadata,
    });
  } catch (err) {
    console.error(
      JSON.stringify({
        time: new Date().toISOString(),
        level: "error",
        event: "activity_log_failed",
        action,
        message: err.message,
      }),
    );
  }
}

export { logAction };
