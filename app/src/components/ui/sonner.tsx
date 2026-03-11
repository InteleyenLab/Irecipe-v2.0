import { Toaster as Sonner } from "sonner"
import { useAppStore } from '@/store/appStore'
import { useResolvedTheme } from '@/hooks/useResolvedTheme'

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const tema = useAppStore((state) => state.configuracion?.tema)
  const temaResuelto = useResolvedTheme(tema)

  return (
    <Sonner
      theme={temaResuelto === 'oscuro' ? 'dark' : 'light'}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-[#FF6B6B] group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
