import { useEffect } from "react";

function useClickOutside(ref, handler) {
    useEffect(() => {
        const listener = (event) => {
            // Ignorar clics dentro del elemento
            if (!ref.current || ref.current.contains(event.target)) return;
            handler(event);
        };

        document.addEventListener("mousedown", listener);
        return () => document.removeEventListener("mousedown", listener);
    }, [ref, handler]);
}

export default useClickOutside;