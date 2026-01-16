interface LoaderProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullScreen?: boolean
}

export default function Loader({ size = 'md', text, fullScreen = false }: LoaderProps) {
  const sizeClass = `loader-${size}`
  const containerClass = fullScreen ? 'loader-container-full' : 'loader-container'

  return (
    <div className={containerClass}>
      <div className={`loader ${sizeClass}`}></div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  )
}
