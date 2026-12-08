import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  deleteUser as deleteUserRequest,
  fetchUser,
  fetchUserBookings,
  fetchUserPayments,
  updateUserStatus,
} from '../../../API/userManagementApi.js'
import './userdetails.css'

function ProfileSummary({ user, onStatusChange, onDelete }) {
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')

  return (
    <>
      <section className="details-profile">
        <div className="details-person">
          <div className="details-avatar" aria-hidden="true">{initials}</div>
          <div className="details-identity">
            <div className="details-name-row">
              <h2>{user.name}</h2>
              <span className="role-badge">Customer</span>
              <span className={`details-status details-status--${user.status.toLowerCase()}`}>{user.status}</span>
            </div>
            <div className="details-contact">
              <p>{user.email}</p>
              <span aria-hidden="true">·</span>
              <p>{user.mobile}</p>
            </div>
          </div>
        </div>
        <div className="details-actions">
          <button
            className={`pill-button ${user.status === 'Blocked' ? 'pill-button--green' : 'pill-button--red'}`}
            onClick={onStatusChange}
            type="button"
          >
            {user.status === 'Blocked' ? 'Unblock User' : 'Block User'}
          </button>
          <button className="pill-button pill-button--pink" onClick={onDelete} type="button">Delete User</button>
        </div>
      </section>
      <section className="details-meta" aria-label="User account overview">
        <div className="meta-card">
          <span className="meta-icon" aria-hidden="true">▦</span>
          <span><b>Registration Date</b><small>{user.joined}</small></span>
        </div>
        <div className="meta-card">
          <span className="meta-icon" aria-hidden="true">⌖</span>
          <span><b>Location</b><small>{user.location}</small></span>
        </div>
      </section>
    </>
  )
}

function InfoRows({ user }) {
  const userInfo = [
    ['User ID', user.id],
    ['Full Name', user.name],
    ['Email Address', user.email],
    ['Phone Number', user.mobile],
    ['Role', 'Customer'],
    ['Account Status', user.status],
    ['Register Date', user.joined],
    ['Location', user.location],
  ]

  return (
    <section className="personal-info">
      <h2>Personal Information</h2>
      <dl>
        {userInfo.map(([label, value]) => (
          <div className="info-row" key={label}>
            <dt>{label}</dt>
            <dd className={label === 'Account Status' ? `info-status info-status--${user.status.toLowerCase()}` : ''}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function UserDetails({ userId }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [loadedUserId, setLoadedUserId] = useState(null)
  const loading = loadedUserId !== userId
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    Promise.allSettled([
      fetchUser(userId),
      fetchUserBookings(userId),
      fetchUserPayments(userId),
    ]).then(([userResult, bookingResult, paymentResult]) => {
      if (!active) return
      if (userResult.status === 'rejected') {
        setErrorMessage(userResult.reason.message || 'Could not load user details.')
        return
      }
      setErrorMessage('')
      setUser(userResult.value)
      if (bookingResult.status === 'fulfilled') {
        setBookings(bookingResult.value.bookings)
      } else {
        setErrorMessage(bookingResult.reason.message || 'Could not load booking history.')
      }
      if (paymentResult.status === 'fulfilled') {
        setPayments(paymentResult.value.payments)
      } else {
        setErrorMessage(paymentResult.reason.message || 'Could not load payment history.')
      }
    }).finally(() => {
      if (active) setLoadedUserId(userId)
    })
    return () => { active = false }
  }, [userId])

  if (loading) {
    return <main className="details-page"><p role="status">Loading user details…</p></main>
  }

  if (!user) {
    return (
      <main className="details-page">
        <p role="alert">{errorMessage || 'User not found.'}</p>
        <button className="history-back-button" onClick={() => navigate('/users')} type="button">
          Back to User List
        </button>
      </main>
    )
  }

  const changeStatus = async () => {
    const blocking = user.status !== 'Blocked'
    const nextStatus = blocking ? 'Blocked' : 'Active'
    const action = blocking ? 'block' : 'unblock'
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) {
      return
    }

    setErrorMessage('')
    try {
      await updateUserStatus(user.id, action)
      setUser((current) => ({ ...current, status: nextStatus }))
      setMessage(`Account ${action}ed successfully.`)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || 'Could not update account status.')
    }
  }

  const handleDeleteUser = async () => {
    if (!window.confirm(`Permanently delete ${user.name}? This action cannot be undone.`)) {
      return
    }

    setErrorMessage('')
    try {
      await deleteUserRequest(user.id)
      navigate('/users')
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || 'Could not delete user.')
    }
  }

  return (
    <main className="details-page">
      <button
        className="history-back-button"
        onClick={() => navigate('/users')}
        type="button"
      >
        Back to User List
      </button>
      <header className="details-heading">
        <h1 className="page-heading">User Details</h1>
        <p className="page-subtitle">View and manage the details of the selected user</p>
      </header>
      <ProfileSummary
        user={user}
        onStatusChange={changeStatus}
        onDelete={handleDeleteUser}
      />
      <nav className="details-history-actions" aria-label="User history">
        <button
          className="pill-button pill-button--purple"
          onClick={() => navigate(`/users/details/${user.id}/bookings`)}
          type="button"
        >
          Booking History
        </button>
        <button
          className="pill-button pill-button--purple"
          onClick={() => navigate(`/users/details/${user.id}/payments`)}
          type="button"
        >
          Payment History
        </button>
      </nav>
      {message && <p className="details-message" role="status">{message}</p>}
      {errorMessage && <p className="details-message" role="alert">{errorMessage}</p>}
      <div className="details-tab-content">
        <div className="user-information-content">
          <section className="account-summary" aria-label="User account summary">
            <article className="account-summary-card">
              <span>Bookings</span>
              <strong>{bookings.length}</strong>
              <small>{bookings.filter((booking) => ['Complete', 'Completed'].includes(booking.status)).length} completed</small>
            </article>
            <article className="account-summary-card">
              <span>Successful payments</span>
              <strong>{payments.filter((payment) => payment.status === 'Success').length}</strong>
              <small>{payments.length} total transactions</small>
            </article>
          </section>
          <InfoRows user={user} />
        </div>
      </div>
    </main>
  )
}

export default UserDetails
