export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="py-14 px-4 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-full bg-[#F0EEFF] text-[#5A34FD] flex items-center justify-center mx-auto mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <p className="text-sm font-semibold text-gray-900">{title}</p>
      {text && <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
