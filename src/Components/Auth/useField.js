import { useState } from "react";

/*
  One input = one useField.
  - sanitize: cleans what the user types (e.g. digits only)
  - validate: returns an error message or ""
  The error only shows after the user leaves the field (blur) or after touch() is called on submit.
*/
export function useField({ sanitize = (v) => v, validate }) {
    const [value, setValue] = useState("");
    const [touched, setTouched] = useState(false);
    const message = validate(value);

    return {
        value,
        setValue,
        error: touched ? message : "",
        valid: touched && !message,
        isValid: !message,
        touch: () => setTouched(true),
        props: {
            value,
            onChange: (event) => setValue(sanitize(event.target.value)),
            onBlur: () => setTouched(true),
        },
    };
}
