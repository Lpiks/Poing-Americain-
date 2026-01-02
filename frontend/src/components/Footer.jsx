import React from 'react'

import { useTranslation } from 'react-i18next';

function Footer() {
    const { t } = useTranslation();
    return (
        <footer className="bg-[var(--bg-secondary)] border-t border-[var(--border-color)] text-gray-400 py-10 mt-10">
            <div className="text-center font-['Oswald'] tracking-wider uppercase text-sm">
                <p>&copy; {new Date().getFullYear()} Poing <span className="text-[var(--accent-gold)]">Amerique</span>. All Rights Reserved.</p>
            </div>
        </footer>
    )
}

export default Footer