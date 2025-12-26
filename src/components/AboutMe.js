import { useContext, useEffect, useRef, useState } from "react";
import { LanguageContext } from "../utils/LanguageContext";

function AboutMe() {
    const { languageData } = useContext(LanguageContext);
    const adjectives = languageData.aboutMe.adjectives;

    const [displayText, setDisplayText] = useState("");
    const [selectedText, setSelectedText] = useState("");

    const adjectiveIndex = useRef(0);
    const charIndex = useRef(0);
    const isTyping = useRef(true);
    const animation = useRef(null);

    useEffect(() => {
        // Reset animation when language changes
        adjectiveIndex.current = 0;
        charIndex.current = 0;
        isTyping.current = true;
        setDisplayText("");
        setSelectedText("");

        const animate = () => {
            const currentAdjective = adjectives[adjectiveIndex.current];

            if (isTyping.current) {
                if (charIndex.current < currentAdjective.length) {
                    setDisplayText(currentAdjective.slice(0, charIndex.current + 1));
                    charIndex.current++;
                } else {
                    isTyping.current = false;
                }
            } else {
                if (charIndex.current > 0) {
                    charIndex.current--;
                    setDisplayText(currentAdjective.slice(0, charIndex.current));
                    setSelectedText(currentAdjective.slice(charIndex.current));
                } else {
                    adjectiveIndex.current = (adjectiveIndex.current + 1) % adjectives.length;
                    isTyping.current = true;
                    setSelectedText("");
                }
            }

            animation.current = setTimeout(animate, 200);
        };

        animation.current = setTimeout(animate, 200);

        return () => {
            if (animation.current) {
                clearTimeout(animation.current);
            }
        };
    }, [adjectives]);

    return (
        <div className="about-me ml-9">
            <h1 className="md:text-3xl text-xl text-white mt-[10rem] font-press-start mr-7">
                {languageData.aboutMe.presentation} {displayText}
                <span>|</span>
                <span className="bg-gray-100 text-black font-press-start">
                    {selectedText}
                </span>
            </h1>
            <h1 className="md:text-3xl text-xl text-white mt-[5rem] mr-7 font-press-start">
                {languageData.aboutMe.description} Lilith Díaz
            </h1>
        </div>
    );
}

export default AboutMe;