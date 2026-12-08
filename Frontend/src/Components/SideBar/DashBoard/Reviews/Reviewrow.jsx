import "./Reviewrow.css";

const ReviewRow = ({ review }) => {
  // Support both normalized frontend and backend DTO fields
  const userName =
    review.user?.name || review.userName || "Unknown User";

  const username =
    review.user?.username || review.username || "";

  const avatar =
    review.user?.avatar || review.avatar || "";

  const eventName =
    review.event || review.categoryName || "";

  const textReview =
    review.textReview ?? review.reviewComment ?? "";

  const rating = Number(review.rating ?? 0);

  const status =
    review.status
      ? review.status.charAt(0).toUpperCase() +
        review.status.slice(1).toLowerCase()
      : "Pending";

  // Handle normalized date/time or backend createdAt
  let reviewDate = review.date || "";
  let reviewTime = review.time || "";

  if (review.createdAt && !reviewDate) {
    const createdAt = new Date(review.createdAt);

    if (!Number.isNaN(createdAt.getTime())) {
      reviewDate = createdAt.toLocaleDateString();

      reviewTime = createdAt.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
  }

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);

    return (
      <div className="rating-cell">
        <div className="stars small">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={star <= fullStars ? "star filled" : "star"}
            >
              ★
            </span>
          ))}
        </div>

        <span className="rating-number">
          {rating.toFixed(1)}
        </span>
      </div>
    );
  };

  return (
    <tr>
      <td>
        <div className="user-cell">
          <img
            src={avatar || undefined}
            alt={userName}
            className="avatar"
          />

          <div>
            <div className="user-name">{userName}</div>
            <div className="user-username">{username}</div>
          </div>
        </div>
      </td>

      <td className="event-cell">{eventName}</td>

      <td>{renderStars(rating)}</td>

      <td className="text-review">{textReview}</td>

      <td>
        <div className="date-cell">
          <div>{reviewDate}</div>
          <div className="time">{reviewTime}</div>
        </div>
      </td>

      <td>
        <span className={`status-badge ${status.toLowerCase()}`}>
          {status}
        </span>
      </td>
    </tr>
  );
};

export default ReviewRow;