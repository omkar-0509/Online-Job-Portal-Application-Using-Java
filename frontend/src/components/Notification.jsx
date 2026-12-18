import { FiCheckCircle, FiInfo, FiAlertTriangle, FiX, FiXCircle } from 'react-icons/fi';
import useNotification from '../hooks/useNotification';

const ICON_MAP = {
  success: FiCheckCircle,
  danger: FiXCircle,
  warning: FiAlertTriangle,
  info: FiInfo,
};

export default function Notification() {
  const { notifications, dismiss } = useNotification();

  if (notifications.length === 0) return null;

  return (
    <div className="cb-toast-stack" aria-live="polite">
      {notifications.map((item) => {
        const Icon = ICON_MAP[item.variant] || FiInfo;
        return (
          <div
            key={item.id}
            className={`alert alert-${item.variant} shadow d-flex align-items-start justify-content-between gap-2 mb-0 py-2 px-3`}
            role="alert"
          >
            <div className="d-flex align-items-start gap-2 small fw-medium">
              <Icon className="mt-1 flex-shrink-0" size={16} />
              <span>{item.message}</span>
            </div>
            <button
              type="button"
              className="btn btn-link p-0 text-reset"
              aria-label="Close notification"
              onClick={() => dismiss(item.id)}
            >
              <FiX size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
