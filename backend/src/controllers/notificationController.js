import { prisma } from "../config/prisma.js";

export async function listNotifications(req, res) {
  const notifications = await prisma.notification.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return res.json({ notifications });
}

export async function sendNotification(req, res) {
  const { userId, title, message, type = "SYSTEM", link = null } = req.body;
  if (!userId || !title || !message) {
    return res
      .status(400)
      .json({ error: "userId, title, and message are required." });
  }
  const notification = await prisma.notification.create({
    data: { userId, title, message, type, link },
  });
  return res.status(201).json({ notification });
}

export async function markAllRead(req, res) {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, read: false },
    data: { read: true },
  });
  return res.json({ ok: true });
}
