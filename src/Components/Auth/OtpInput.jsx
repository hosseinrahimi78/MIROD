import { useRef } from "react";
import { digitsOnly } from "./validators";
import "./Auth.css";
export function OtpInput({ value, onChange, error }) {
    const refs = useRef([]);
    const focus = (i) => refs.current[i]?.focus();

    const setDigit = (i, digit) => {
        const next = value.slice();
        next[i] = digit;
        onChange(next);
    };

    const handleChange = (i, event) => {
        const digit = digitsOnly(event.target.value).slice(-1); 
        setDigit(i, digit);
        if (digit && i < value.length - 1) focus(i + 1);
    };

    const handleKeyDown = (i, event) => {
        if (event.key === "Backspace" && !value[i] && i > 0) {
            setDigit(i - 1, "");
            focus(i - 1);
        }
    };

    const handlePaste = (event) => {
        event.preventDefault();
        const pasted = digitsOnly(event.clipboardData.getData("text"), value.length);
        if (!pasted) return;
        onChange(value.map((_, i) => pasted[i] ?? ""));
        focus(Math.min(pasted.length, value.length - 1));
    };

    return (
        <div dir="ltr" className="otp-row" onPaste={handlePaste}>
            {value.map((digit, i) => (
                <input
                    key={i}
                    ref={(el) => (refs.current[i] = el)}
                    value={digit}
                    inputMode="numeric"
                    autoComplete={i === 0 ? "one-time-code" : "off"}
                    aria-label={`رقم ${i + 1}`}
                    placeholder="-"
                    onChange={(event) => handleChange(i, event)}
                    onKeyDown={(event) => handleKeyDown(i, event)}
                    onFocus={(event) => event.target.select()}
                    className={`otp-box ${digit ? "otp-box-filled" : ""} ${error ? "otp-box-error" : ""}`}
                />
            ))}
        </div>
    );
}
