function Icon({ children, className = 'size-6' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function WheatIcon({ className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22v-9" />
      <path d="M12 13C9 10 6 9 6 9s1 4 6 4z" />
      <path d="M12 13C15 10 18 9 18 9s-1 4-6 4z" />
      <path d="M12 18C9 15 6 14 6 14s1 4 6 4z" />
      <path d="M12 18C15 15 18 14 18 14s-1 4-6 4z" />
      <path d="M12 8C9 5 6 4 6 4s1 4 6 4z" />
      <path d="M12 8C15 5 18 4 18 4s-1 4-6 4z" />
    </svg>
  )
}

export function ChevronUpDownIcon({ className }) {
  return <Icon className={className}><path d="m7.5 9.5 4.5-4.5 4.5 4.5M7.5 14.5l4.5 4.5 4.5-4.5" /></Icon>
}

export function CheckIcon({ className }) {
  return <Icon className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></Icon>
}

export function MinusIcon({ className }) {
  return <Icon className={className}><path d="M5 12h14" /></Icon>
}

export function PlusIcon({ className }) {
  return <Icon className={className}><path d="M5 12h14M12 5v14" /></Icon>
}

export function PencilIcon({ className }) {
  return <Icon className={className}><path d="m4 20 1-4.5L16 4.5l3.5 3.5L8.5 19 4 20ZM13.5 7l3.5 3.5" /></Icon>
}

export function CloseIcon({ className }) {
  return <Icon className={className}><path d="M6 6l12 12M18 6 6 18" /></Icon>
}
