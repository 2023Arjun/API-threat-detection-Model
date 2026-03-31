import notificationService from '../services/NotificationService.js';

export const getMyNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const notifications = await notificationService.getMyNotifications(userId);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const userId = req.user.id;
    
    const notification = await notificationService.markAsRead(id, userId);
    res.json(notification);
  } catch (error) {
    next(error);
  }
};

