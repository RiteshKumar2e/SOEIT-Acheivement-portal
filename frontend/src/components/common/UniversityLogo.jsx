// Official Arka Jain University logo (JGi mark, name, NAAC Grade A) used on the sign-in pages.
const UniversityLogo = ({ tag }) => (
    <div className="auth-header auth-header-logo">
        <picture>
            <source srcSet="/aju-logo.webp" type="image/webp" />
            <img
                src="/aju-logo.png"
                alt="Arka Jain University, Jharkhand. NAAC Grade A accredited"
                className="auth-university-logo"
                width="502"
                height="100"
            />
        </picture>
        {tag && <div className="auth-naac-badge">{tag}</div>}
    </div>
);

export default UniversityLogo;
