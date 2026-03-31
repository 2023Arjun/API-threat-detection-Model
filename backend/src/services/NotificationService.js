import { Notification } from "../models/index.js";

class NotificationService {
  async getMyNotifications(userId) {
    return await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']]
    });
  }

  async markAsRead(notificationId, userId) {
    // Find notification and verify ownership
    const notification = await Notification.findByPk(notificationId);
    if (!notification) {
      throw new Error("Notification not found");
    }

    if (notification.userId !== userId) {
      throw new Error("Unauthorized to mark this notification as read");
    }

    await notification.update({ isRead: true });
    return notification;
  }
}

export default new NotificationService();

