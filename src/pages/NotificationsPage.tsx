import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../services/appContext';
import { markNotificationRead } from '../services/notificationService';

export function NotificationsPage() {
  const { state, currentUser, updateState } = useApp();
  const notifications = state.notifications.filter((item) => item.userId === currentUser?.id);

  return (
    <div className="page">
      <h1>Центр уведомлений</h1>
      {notifications.length === 0 ? <EmptyState title="Уведомлений нет" text="Здесь появятся записи, дедлайны и результаты проверки." /> : (
        <section className="grid one">
          {notifications.map((notification) => (
            <Card key={notification.id}>
              <div className="list-row">
                <div>
                  <StatusBadge value={notification.read ? 'прочитано' : 'новое'} />
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>
                </div>
                <Button disabled={notification.read} onClick={() => updateState((draft) => markNotificationRead(draft, notification.id), 'Уведомление отмечено прочитанным')}>
                  Отметить прочитанным
                </Button>
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
