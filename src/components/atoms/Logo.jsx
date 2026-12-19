const Logo = ({ className = 'w-14 h-14' }) => {
  return (
    <img
      src="/logo.webp"
      alt="Logo Iglesia Casa del Alfarero"
      width="64"
      height="64"
      className={`${className} object-contain rounded-full bg-white p-0.5`}
    />
  )
}

export default Logo
