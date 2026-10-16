import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { ScrollVideoHero } from '../components/ScrollVideoHero';
import { CoachBio } from '../components/CoachBio';
import { FitnessPrograms } from '../components/FitnessPrograms';
import { VideoMosaic } from '../components/VideoMosaic';
import { CallToAction } from '../components/CallToAction';
import { Footer } from '../components/Footer';

export function Home() {
  const [videoMode, setVideoMode] = useState('1080p'); // '1080p' for ultra-responsive seek, '4k' for raw asset
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [location.hash]);

  const handleOpenConsultation = () => {
    navigate('/inquire');
  };

  const handleSelectProgram = () => {
    navigate('/inquire');
  };

  const handleToggleVideoMode = () => {
    setVideoMode((prev) => (prev === '1080p' ? '4k' : '1080p'));
  };

  return (
    <div className="homepage-wrapper">
      {/* Navigation */}
      <Navbar
        onOpenConsultation={handleOpenConsultation}
        activeVideoMode={videoMode}
        onToggleVideoMode={handleToggleVideoMode}
      />

      {/* Main Cinematic Scroll-Controlled Video Hero */}
      <main>
        <ScrollVideoHero activeVideoMode={videoMode} />

        {/* Coach Biography Section — Utsav */}
        <CoachBio />

        {/* Section D: Client Transformations */}
        <FitnessPrograms onSelectProgram={handleSelectProgram} />

        {/* Section E: Cinematic Video Mosaic */}
        <VideoMosaic />

        {/* Section F: Call to Action */}
        <CallToAction onOpenConsultation={handleOpenConsultation} />
      </main>

      {/* Footer */}
      <Footer onOpenConsultation={handleOpenConsultation} />
    </div>
  );
}
