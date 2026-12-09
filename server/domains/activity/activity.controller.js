import ActivityLog from "./activity.model.js";

// GET /api/activity?page=1&limit=25, newest first (ROADMAP item 22)
const getActivityLogs = async (req, res) => {
  const requestedPage = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 25);
  if (!Number.isInteger(requestedPage) || requestedPage < 1) {
    return res.status(400).json({ error: "page must be 1 or more" });
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: "limit must be from 1 to 100" });
  }

  try {
    const total = await ActivityLog.countDocuments({});
    const totalPages = Math.max(1, Math.ceil(total / limit));
    // Past the end shows the last page; the response says which page it is
    const page = Math.min(requestedPage, totalPages);

    // Only the username: moderators can read the log but not the user list.
    // From the stored before/after copies, only the fields that can hold a
    // name (content, articles, characters, users)
    const logs = await ActivityLog.find({})
      .select([
        "action",
        "target",
        "targetId",
        "userId",
        "createdAt",
        "metadata.before.name",
        "metadata.before.title",
        "metadata.before.identity.name",
        "metadata.before.username",
        "metadata.after.name",
        "metadata.after.title",
        "metadata.after.identity.name",
        "metadata.after.username",
      ])
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("userId", "username")
      .lean();

    res.status(200).json({
      logs: logs.map(({ metadata, ...log }) => {
        // A delete has no "after", so fall back to the copy from before
        const record = metadata?.after ?? metadata?.before;
        return {
          ...log,
          name:
            record?.name ??
            record?.title ??
            record?.identity?.name ??
            record?.username ??
            null,
        };
      }),
      page,
      totalPages,
      total,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch logs" });
  }
};

export { getActivityLogs };
