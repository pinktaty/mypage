import React from 'react';
import {createRoot} from "react-dom/client";
import './index.css';
import App from './App';
import {HashRouter} from "react-router-dom";
import LanguageProvider from "./utils/LanguageContext";

createRoot(document.getElementById('root')).render(
    <HashRouter>
        <LanguageProvider>
            <App />
        </LanguageProvider>
    </HashRouter>
);
