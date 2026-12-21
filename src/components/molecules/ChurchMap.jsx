const ChurchMap = ({ mapUrl }) => {
  return (
    <div className="h-[460px] md:h-[540px] rounded-2xl border border-ink/10 overflow-hidden bg-surface shadow-sm">
      <iframe
        src={mapUrl}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        allowFullScreen=""
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title="Ubicación de la Iglesia"
        className="w-full h-full"
      />
    </div>
  )
}

export default ChurchMap
