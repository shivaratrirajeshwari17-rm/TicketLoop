import { FiBell } from "react-icons/fi";
export default function NotificationBell({ count = 0 }) {
  return <span className="notification-bell"><FiBell />{count > 0 && <b>{count}</b>}</span>;
}
