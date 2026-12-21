const InfoCard = ({ title, icon: Icon, children }) => {
  return (
    <div className="h-full rounded-2xl border border-ink/10 p-7 sm:p-8 bg-surface shadow-sm">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-accent mb-5 flex items-center gap-2">
        {Icon && <Icon size={16} strokeWidth={1.75} />} {title}
      </h3>
      <div className="text-ink text-base leading-relaxed">{children}</div>
    </div>
  )
}

export default InfoCard
