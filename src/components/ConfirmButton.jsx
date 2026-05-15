function ConfirmButton({
  children = 'Eliminar',
  message = '¿Seguro que deseas eliminar este registro?',
  onConfirm,
  className = 'btn btn-danger',
  disabled = false
}) {
  function handleClick() {
    const confirmed = window.confirm(message);

    if (confirmed && onConfirm) {
      onConfirm();
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export default ConfirmButton;