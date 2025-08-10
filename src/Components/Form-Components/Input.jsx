function Input({
  name,
  type,
  value,
  placeholder,
  onChange,
  onKeyDown,
  ref,
  accept,
  required,
  textColor,
}) {
  return (
    <>
      <input
        name={name}
        type={type}
        ref={ref || null}
        accept={accept && accept}
        required={required && required}
        value={value || ""}
        onChange={(event) => onChange(event)}
        onKeyDown={onKeyDown ? (event) => onKeyDown(event) : null}
        className={`w-full text-sm border ${
          textColor && "caret-white"
        } border-slate-300 px-4 py-3 pr-8 rounded-md outline-blue-600 ${
          textColor ? textColor : "text-black"
        }`}
        placeholder={placeholder}
      />
    </>
  );
}

export default Input;
