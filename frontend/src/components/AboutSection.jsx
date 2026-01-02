import React from "react";
import { Truck, ShieldCheck, Banknote } from "lucide-react";
import { useTranslation } from "react-i18next";

const AboutSection = () => {
    const { t } = useTranslation();

    return (
        <section id="about" className="bg-[var(--bg-secondary)] py-20 border-t border-[var(--border-color)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                <div className="text-center mb-16">
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter font-['Oswald']">
                        {t('about.title')} <span className="text-[var(--accent-gold)]">{t('about.title_highlight')}</span>
                    </h2>
                    <p className="text-gray-400 mt-4 max-w-2xl mx-auto text-lg font-light tracking-wide">
                        {t('about.subtitle')}
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-10">

                    {/* Card 1: Delivery focus */}
                    <div className="flex flex-col items-center text-center p-8 bg-[var(--bg-card)] border border-transparent hover:border-[var(--accent-gold)] transition-all duration-300 rounded-sm group hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                        <div className="w-16 h-16 bg-black border border-[var(--accent-gold)] text-[var(--accent-gold)] rounded-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Truck className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide font-['Oswald']">{t('about.features.delivery.title')}</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            {t('about.features.delivery.description')}
                        </p>
                    </div>

                    {/* Card 2: Trust focus (Cash on Delivery) */}
                    <div className="flex flex-col items-center text-center p-8 bg-[var(--bg-card)] border border-transparent hover:border-[var(--accent-gold)] transition-all duration-300 rounded-sm group hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                        <div className="w-16 h-16 bg-black border border-[var(--accent-gold)] text-[var(--accent-gold)] rounded-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <Banknote className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide font-['Oswald']">{t('about.features.payment.title')}</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            {t('about.features.payment.description')}
                        </p>
                    </div>

                    {/* Card 3: Product Focus */}
                    <div className="flex flex-col items-center text-center p-8 bg-[var(--bg-card)] border border-transparent hover:border-[var(--accent-gold)] transition-all duration-300 rounded-sm group hover:shadow-[0_0_20px_rgba(212,175,55,0.1)]">
                        <div className="w-16 h-16 bg-black border border-[var(--accent-gold)] text-[var(--accent-gold)] rounded-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-3 uppercase tracking-wide font-['Oswald']">{t('about.features.quality.title')}</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            {t('about.features.quality.description')}
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default AboutSection;