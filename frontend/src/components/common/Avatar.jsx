function Avatar({ name, size = 'md' }) {
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || '؟'

  const sizeClasses = {
    sm: 'w-12 h-12 text-lg',
    md: 'w-16 h-16 text-2xl',
    lg: 'w-24 h-24 md:w-32 md:h-32 text-4xl',
  }

  return (
    <div
      className={`rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0 ${sizeClasses[size]}`}
    >
      {initial}
    </div>
  )
}

export default Avatar