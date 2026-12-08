import { useLocation } from 'react-router-dom'
import BookingHistory from './bookinghistory/BookingHistory.jsx'
import PaymentHistory from './paymenthistory/PaymentHistory.jsx'
import UserDetails from './userdetails/UserDetails.jsx'
import UserList from './userlist/userlist.jsx'
import './usermanagement.css'

function UserManagementLayout() {
  const { pathname } = useLocation()
  const detailMatch = pathname.match(/^\/users\/details\/([^/]+)(?:\/(bookings|payments))?\/?$/)
  const userId = detailMatch ? decodeURIComponent(detailMatch[1]) : undefined

  const screen = pathname === '/users'
    ? <UserList />
    : detailMatch?.[2] === 'bookings'
      ? <BookingHistory userId={userId} />
      : detailMatch?.[2] === 'payments'
        ? <PaymentHistory userId={userId} />
        : detailMatch
          ? <UserDetails userId={userId} />
          : <UserList />

  return (
    <div className="admin-shell">
      <div className="admin-main">
        <div className="admin-page-content">{screen}</div>
      </div>
    </div>
  )
}

export default UserManagementLayout
