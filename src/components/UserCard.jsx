import cardStyles from './UserCard.module.css'

const UserCard = ({ userData, onSelect }) => {
    const nameParts = [userData.Surname, userData['Other Names']]
        .map(part => (part || '').trim())
        .filter(Boolean)
    const name = nameParts.join(' ') || 'Unnamed candidate'
    const appliedDate = userData.Timestamp ? new Date(userData.Timestamp) : null
    const formattedDate = appliedDate && !Number.isNaN(appliedDate.getTime())
        ? appliedDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
        : null
    const position = userData['Position Applying for']?.trim() || 'Position not specified'
    const gender = userData.Gender?.trim()

    return (
        <article className={cardStyles.card}>
            <div className={cardStyles.identity}>
                <h2 className={cardStyles.name}>{name}</h2>
                {formattedDate && <p className={cardStyles.date}>Applied {formattedDate}</p>}
                <span className={cardStyles.label}>Applied for</span>
                <p className={cardStyles.position}>{position}</p>
            </div>

            <div className={cardStyles.footer}>
                {gender && <span className={cardStyles.gender}>{gender}</span>}
                <button
                    className={cardStyles.viewButton}
                    type="button"
                    onClick={onSelect}
                    aria-label={`View profile for ${name}`}
                >
                    <span>View profile</span>
                    <svg viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M48 128h160M144 64l64 64-64 64" />
                    </svg>
                </button>
            </div>
        </article>
    )
}

export default UserCard
