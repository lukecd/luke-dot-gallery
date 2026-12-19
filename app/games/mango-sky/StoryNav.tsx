import { FaApple } from "react-icons/fa6";
import { FiChevronDown, FiGlobe } from "react-icons/fi";
import { chapters, copy, type Language } from "./story";
import styles from "./story.module.css";

type Props = { active: number; language: Language; setLanguage: (value: Language) => void };

export function StoryNav({ active, language, setLanguage }: Props) {
  const labels = copy[language];
  return <>
    <header className={styles.header}>
      <span><FaApple aria-hidden />{labels.platform}</span>
      <label>
        <FiGlobe aria-hidden />{language === "en" ? "English" : "ไทย"}<FiChevronDown aria-hidden />
        <select aria-label={labels.language} value={language}
          onChange={event => setLanguage(event.target.value as Language)}>
          <option lang="en" value="en">English</option>
          <option lang="th" value="th">ไทย</option>
        </select>
      </label>
    </header>
    <nav className={styles.nav} aria-label={labels.navigation}>
      {chapters.map(({ id, ...names }, index) =>
        <a key={id} href={"#" + id} aria-current={active === index ? "step" : undefined}
          aria-label={names[language]} title={names[language]} />
      )}
    </nav>
  </>;
}
