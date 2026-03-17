'use client';

import { create } from 'zustand';

interface NotificationSnapshot {
  id: string;
  title: string;
  read: boolean;
  createdAt: string;
}

interface NotificationStoreState {
  unreadCount: number;
  notifications: NotificationSnapshot[];
  setNotifications: (notifications: NotificationSnapshot[]) => void;
  markAllRead: () => void;
}

export const useNotificationStore = create<NotificationStoreState>((set) => ({
  unreadCount: 0,
  notifications: [],
  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((notification) => !notification.read).length,
    }),
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((notification) => ({ ...notification, read: true })),
      unreadCount: 0,
    })),
}));
