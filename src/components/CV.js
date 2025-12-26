import { useRef, useState } from "react";
import useClickOutside from "../utils/useClickOutside";

function CV() {
    const [open, setOpen] = useState(false);

    const toggleMenu = () => setOpen(!open);

    const ref = useRef(null);
    useClickOutside(ref, () => setOpen(false));

    const download = () => {
        const link = document.createElement("a");
        link.href = "./CV_LilithDiaz.pdf";
        link.download = "CV_LilithDiaz.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setOpen(false);
    };

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button onClick={toggleMenu} className="flex items-center mr-1.5 font-mono">
                CV
            </button>

            <div className={`${open ? "block" : "hidden"} inline-block mt-1 w-22 sm:absolute sm:mt-3`}>
                <button
                    onClick={download}
                    className="w-full rounded-md hover:bg-gray-600 p-0.5"
                >
                    <img className="h-5" src="/images/download.svg" alt="download" />
                </button>
            </div>
        </div>
    );
}

export default CV;