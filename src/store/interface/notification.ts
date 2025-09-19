export interface INotificationInitialState {
  notification: INotificationData;
}

export interface INotificationData {
  data: INotification[];
  totalCount: number;
  unreadCount: number;
}

export interface INotification {
  id: number;
  title: string;
  content: string;
  receiver_id: number;
  createdDate: string;
  updatedDate: string;
  is_read: boolean;
}
