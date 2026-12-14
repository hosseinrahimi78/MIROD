import "../Auth/Auth.css";

// White-ish card with an icon + title. Used for all three profile sections.
export function ProfileSection({ icon, title, className = "", children }) {
    return (
        <section className={`profile-card ${className}`}>
            <h2 className="profile-card-title">
                <img src={icon} alt="" className="h-6 w-6" />
                {title}
            </h2>
            {children}
        </section>
    );
}
