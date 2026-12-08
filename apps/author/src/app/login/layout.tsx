export default function LoginLayout({ children }: LayoutProps<"/login">) {
  return (
    <div className="w-full h-full bg-color-surface inline-flex justify-start items-start overflow-hidden">
      children
    </div>
  )
}