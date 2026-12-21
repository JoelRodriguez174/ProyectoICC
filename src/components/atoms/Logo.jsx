const Logo = ({ className = 'w-10 h-10' }) => {
  return (
    <img
      src="/logo.webp"
      alt="Logo Iglesia Casa del Alfarero"
      width="64"
      height="64"
      className={`${className} object-contain rounded-full bg-white ring-1 ring-ink/10 p-0.5`}
    />
  )
}

export default Logo
