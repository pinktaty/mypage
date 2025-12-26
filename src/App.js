import './App.css'
import {NavLink, Route, Routes} from "react-router-dom";
import {useContext} from "react";
import AboutMe from './components/AboutMe';
import Blog from './components/Blog';
import Post from "./components/Post";
import CV from './components/CV'
import ContactMe from './components/ContactMe';
import MenuLanguages from "./components/MenuLanguages";
import NotFound from './components/NotFound';
import {LanguageContext} from "./utils/LanguageContext";

function App() {
    const {languageData} = useContext(LanguageContext);

  return (
      <div className="bg-black h-[124vh] sm:h-[115vh]">
          <nav className="navbar p-8">
            <div>
                <ul className="sm:space-x-8 justify-end text-white sm:flex font-mono font-bold">
                    <li className="list-none mt-1.5 sm:mt-0"><NavLink to="/">{languageData.aboutMe.title}</NavLink></li>
                    <li className="list-none mt-1.5 sm:mt-0"><CV/></li>
                    <li className="list-none mt-1.5 sm:mt-0"><NavLink to="/Blog">Blog</NavLink></li>
                    <li className="list-none mt-1.5 sm:mt-0"><ContactMe/></li>
                    <li className="list-none mt-1.5 sm:mt-0"><MenuLanguages/></li>
                </ul>
            </div>
          </nav>
          <div className="content">
              <Routes>
                  <Route exact path="/" element={<AboutMe/>}/>
                  <Route path="/Blog" element={<Blog/>}/>
                  <Route path="/Blog/:slug" element={<Post />}/>
                  <Route path="/Contact-me" element={<ContactMe/>}/>
                  <Route path="*" element={<NotFound />} />
              </Routes>
          </div>
      </div>
  );
}

export default App;