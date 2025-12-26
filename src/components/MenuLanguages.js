import { useContext, useRef, useState } from "react";
import { LanguageContext } from "../utils/LanguageContext";
import useClickOutside from "../utils/useClickOutside";

function MenuLanguages() {
    const [open, setOpen] = useState(false);
    const { changeLanguage, languageData } = useContext(LanguageContext);

    const toggleMenu = () => setOpen(!open);

    const ref = useRef(null);
    useClickOutside(ref, () => setOpen(false));

    const changeLanguageAux = (language) => {
        changeLanguage(language);
        setOpen(false);
    };

    const createButtons = (languages) => {
        return languages.map((lang, i) => (
            <button
                key={lang}
                onClick={() => changeLanguageAux(lang)}
                className="sm:my-1 w-full text-center rounded-md p-1.5 text-sm hover:bg-gray-600 hover:text-white font-mono"
            >
                <img className="w-5 absolute" src={`/images/${lang}.svg`} alt={languageData.language.types[i]} />
                <span className="ml-5">{lang}</span>
            </button>
        ));
    };

    return (
        <div ref={ref} className="relative inline-block text-left">
            <button onClick={toggleMenu} className="flex items-center mr-1.5 font-mono">
                {languageData.language.title}
            </button>

            <div className={`${open ? "block" : "hidden"} absolute mt-2 right-0 w-22 sm:mt-3`}>
                {createButtons(["en", "es"])}
            </div>
        </div>
    );
}

export default MenuLanguages;