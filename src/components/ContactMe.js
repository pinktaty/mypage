import { useContext, useRef, useState } from "react";
import { LanguageContext } from "../utils/LanguageContext";
import useClickOutside from "../utils/useClickOutside";

function ContactMe() {
    const [open, setOpen] = useState(false);
    const { languageData } = useContext(LanguageContext);

    const socials = [
        { name: "linkedin", link: "https://www.linkedin.com/in/diaz-lilith04" },
        { name: "github", link: "https://github.com/pinktaty" }
    ];

    const toggleMenu = () => setOpen(!open);

    const ref = useRef(null);
    useClickOutside(ref, () => setOpen(false));

    const createSocials = (socials) =>
        socials.map((s) => (
            <a
                key={s.name}
                className="ml-2"
                href={s.link}
                target="_blank"
                rel="noopener noreferrer"
            >
                <button
                    onClick={() => setOpen(false)}
                    className="rounded-md hover:bg-gray-600 p-1.5 sm:ml-6"
                >
                    <img className="w-5" src={`/images/${s.name}.svg`} alt={s.name} />
                </button>
            </a>
        ));

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button
                onClick={toggleMenu}
                className="flex items-center mr-1.5 font-mono"
            >
                {languageData.contactMe.title}
            </button>

            <div
                className={`${
                    open ? "block" : "hidden"
                } inline-block mt-1 w-22 sm:absolute sm:mt-3`}
            >
                {createSocials(socials)}
            </div>
        </div>
    );
}

export default ContactMe;