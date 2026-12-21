export default function StatCard({ icon: Icon, label, value, hint, tone = "blue" }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </span>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        {hint && <small className="stat-hint">{hint}</small>}
      </div>
    </div>
  );
}
