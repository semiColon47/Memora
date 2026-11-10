import styles from "./Button.module.css"
export default function Button({children, onClick, type, className, htmlType="button"}) {
  return (
    <button type={htmlType} onClick={onClick} className={`${styles.btn} ${styles[type]} ${className}`}>
      {children}
    </button>
  )
}
